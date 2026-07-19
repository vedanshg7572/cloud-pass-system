import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import BusPass from '../models/BusPass.js';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import ScanLog from '../models/ScanLog.js';
import { calculateFare } from '../utils/fareCalculator.js';
import { sendPassAppliedEmail } from '../utils/emailService.js';

// Apply for a new bus pass
export const applyPass = async (req, res, next) => {
  const { passType, route, duration } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Require document upload before pass application
    if (!user.verificationDoc) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an identity verification document in your profile before applying for a pass.',
      });
    }

    // Strict constraint check: Only one active or pending pass allowed at a time
    const existingActivePass = await BusPass.findOne({
      user: user._id,
      status: { $in: ['pending', 'approved'] },
    });

    if (existingActivePass) {
      return res.status(400).json({
        success: false,
        message: `You already have a pass application that is ${existingActivePass.status}. Multi-pass bookings are disallowed.`,
      });
    }

    // Backend price computation
    const price = calculateFare(passType, duration);

    // Cryptographic unique Pass ID (e.g. MTS-A8F2K)
    const passRandomHash = crypto.randomBytes(3).toString('hex').toUpperCase();
    const passId = `MTS-${passRandomHash}`;

    // Create bus pass application (starts as pending admin review)
    const busPass = await BusPass.create({
      user: user._id,
      passId,
      passType,
      route,
      duration,
      price,
      status: 'pending',
    });

    // Send confirmation email
    await sendPassAppliedEmail(user, busPass);

    // Audit log activity
    await ActivityLog.create({
      user: user._id,
      action: 'APPLY_PASS',
      details: `Applied for a ${passType} pass (${duration}) on route: ${route}. Pass ID: ${passId}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(201).json({
      success: true,
      message: 'Bus pass application submitted successfully.',
      pass: busPass,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve current logged in user's passes
export const getMyPass = async (req, res, next) => {
  try {
    const today = new Date();
    // Auto-expire approved passes that have reached/surpassed validTo bounds
    await BusPass.updateMany(
      {
        user: req.user.id,
        status: 'approved',
        validTo: { $lt: today },
      },
      {
        $set: { status: 'expired' }
      }
    );

    // Fetch user's passes, newest first
    const passes = await BusPass.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      passes,
    });
  } catch (error) {
    next(error);
  }
};

// Renew pass
export const renewPass = async (req, res, next) => {
  const { passId } = req.body;

  try {
    const user = await User.findById(req.user.id);
    const pass = await BusPass.findOne({ passId, user: req.user.id });

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Active pass for renewal not found.',
      });
    }

    // Define expiry validation. Renewal is allowed if pass is expired OR expires in under 7 days
    const today = new Date();
    const isExpired = pass.status === 'expired' || (pass.validTo && new Date(pass.validTo) < today);
    const isNearExpiry = pass.validTo && (new Date(pass.validTo).getTime() - today.getTime()) / (1000 * 60 * 60 * 24) <= 7;

    if (!isExpired && !isNearExpiry) {
      return res.status(400).json({
        success: false,
        message: 'Your current pass is active and not close to expiry. Renewal is only permitted within 7 days of expiration.',
      });
    }

    // Reset status to pending so admin verifies it, or auto-renew if user is already verified
    // For premium flow, we will reset to 'pending' to ensure administrative validation for new dates
    pass.status = 'pending';
    pass.renewalCount += 1;
    
    // Recalculate price in case fares changed
    pass.price = calculateFare(pass.passType, pass.duration);
    
    await pass.save();

    await ActivityLog.create({
      user: user._id,
      action: 'RENEW_PASS',
      details: `Requested renewal for pass ID: ${pass.passId}. Renewal iteration: ${pass.renewalCount}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Pass renewal application submitted. Awaiting admin validation.',
      pass,
    });
  } catch (error) {
    next(error);
  }
};

// Scan verification callback (conductor QR scan verification)
export const verifyPass = async (req, res, next) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: 'Scanned verification token is missing.',
    });
  }

  try {
    const secret = process.env.JWT_ACCESS_SECRET || 'super_secret_access_token_key_123456789_abcdef';
    let decoded;

    try {
      decoded = jwt.verify(token, secret);
    } catch (err) {
      await ScanLog.create({
        scannedBy: req.user.id,
        status: 'invalid',
        details: `Scan failed: Cryptographic token validation error (${err.message})`,
      });

      return res.status(400).json({
        success: false,
        status: 'invalid',
        message: 'Pass verification failed. QR code signature is invalid or expired.',
      });
    }

    const { passId } = decoded;

    // Fetch pass and passenger details
    const pass = await BusPass.findOne({ passId }).populate('user');
    if (!pass) {
      await ScanLog.create({
        scannedBy: req.user.id,
        status: 'invalid',
        details: `Scan failed: Pass ID ${passId} does not exist in databases`,
      });

      return res.status(404).json({
        success: false,
        status: 'invalid',
        message: 'Transit pass record not found in system databases.',
      });
    }

    const passenger = pass.user;

    // Check suspension status
    if (passenger.status === 'suspended') {
      await ScanLog.create({
        pass: pass._id,
        passId: pass.passId,
        scannedBy: req.user.id,
        status: 'suspended',
        details: `Pass scanned: Passenger account (${passenger.email}) is currently suspended`,
      });

      return res.status(451).json({
        success: false,
        status: 'suspended',
        message: 'Access Denied. Passenger account has been suspended by administration.',
        passengerName: passenger.name,
        passId: pass.passId,
      });
    }

    // Check pass dates expiry
    const today = new Date();
    if (pass.validTo && new Date(pass.validTo) < today) {
      pass.status = 'expired';
      await pass.save();

      await ScanLog.create({
        pass: pass._id,
        passId: pass.passId,
        scannedBy: req.user.id,
        status: 'expired',
        details: `Pass scanned: Pass expired on ${new Date(pass.validTo).toLocaleDateString()}`,
      });

      return res.status(200).json({
        success: true,
        status: 'expired',
        message: 'Access Denied. Transit pass has expired.',
        passengerName: passenger.name,
        passId: pass.passId,
        validTo: pass.validTo,
      });
    }

    // Check pass approval status
    if (pass.status !== 'approved') {
      await ScanLog.create({
        pass: pass._id,
        passId: pass.passId,
        scannedBy: req.user.id,
        status: 'invalid',
        details: `Pass scanned: Pass holds non-approved status (${pass.status})`,
      });

      return res.status(200).json({
        success: true,
        status: 'invalid',
        message: `Access Denied. Pass is not active. Status: ${pass.status}`,
        passengerName: passenger.name,
        passId: pass.passId,
      });
    }

    // VALID PASS!
    await ScanLog.create({
      pass: pass._id,
      passId: pass.passId,
      scannedBy: req.user.id,
      status: 'valid',
      details: 'Transit pass verified successfully',
    });

    await ActivityLog.create({
      user: req.user.id,
      action: 'SCAN_PASS',
      details: `Scanned and verified valid pass ID: ${pass.passId} for user: ${passenger.email}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      status: 'valid',
      message: 'Access Granted. Transit pass is valid.',
      passengerName: passenger.name,
      passId: pass.passId,
      passType: pass.passType,
      route: pass.route,
      validTo: pass.validTo,
    });
  } catch (error) {
    next(error);
  }
};
