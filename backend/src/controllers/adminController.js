import User from '../models/User.js';
import BusPass from '../models/BusPass.js';
import ActivityLog from '../models/ActivityLog.js';
import { generateSignedQrCode } from '../utils/qrGenerator.js';
import { generatePassPdf } from '../utils/pdfGenerator.js';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { sendPassApprovedEmail, sendPassRejectedEmail } from '../utils/emailService.js';

// Retrieve all users (with search, filter, pagination)
export const getAllUsers = async (req, res, next) => {
  const { page = 1, limit = 10, search = '', role = '', status = '' } = req.query;

  try {
    const query = {};

    // Search query mapping
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Role filter
    if (role) {
      query.role = role;
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const totalUsers = await User.countDocuments(query);
    const users = await User.find(query)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      pagination: {
        total: totalUsers,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalUsers / limitNum),
      },
      users,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all bus pass applications (with search, filter, pagination)
export const getAllApplications = async (req, res, next) => {
  const { page = 1, limit = 10, search = '', status = '', passType = '' } = req.query;

  try {
    const today = new Date();
    // Auto-expire approved passes that have reached/surpassed validTo bounds
    await BusPass.updateMany(
      {
        status: 'approved',
        validTo: { $lt: today },
      },
      {
        $set: { status: 'expired' }
      }
    );

    const query = {};

    // Filter by pass status
    if (status) {
      query.status = status;
    }

    // Filter by pass type
    if (passType) {
      query.passType = passType;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    // If search term is present, we must resolve user matching IDs first or match passId
    if (search) {
      const users = await User.find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      });

      const userIds = users.map((u) => u._id);

      query.$or = [
        { passId: { $regex: search, $options: 'i' } },
        { route: { $regex: search, $options: 'i' } },
        { user: { $in: userIds } },
      ];
    }

    const totalApplications = await BusPass.countDocuments(query);
    const applications = await BusPass.find(query)
      .populate('user', 'name email profileAvatar verificationDoc isVerified status')
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      pagination: {
        total: totalApplications,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalApplications / limitNum),
      },
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// Approve pass application (generate QR, compile PDF, upload to Cloudinary, update state, notify user)
export const approveApplication = async (req, res, next) => {
  const { id } = req.params;

  try {
    const pass = await BusPass.findById(id).populate('user');
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Bus pass application not found.',
      });
    }

    const user = pass.user;

    // Dates calculations (valid from today)
    const validFrom = new Date();
    const validTo = new Date();

    if (pass.duration === 'monthly') {
      validTo.setDate(validFrom.getDate() + 30);
    } else if (pass.duration === 'quarterly') {
      validTo.setDate(validFrom.getDate() + 90);
    } else if (pass.duration === 'yearly') {
      validTo.setDate(validFrom.getDate() + 365);
    }

    // Set pass dates temporarily so helpers can capture validTo details
    pass.validFrom = validFrom;
    pass.validTo = validTo;

    // 1. Generate Signed QR Token containing pass details
    const { verificationToken, qrCodeDataUrl } = await generateSignedQrCode({
      passId: pass.passId,
      userId: user._id,
      passType: pass.passType,
      route: pass.route,
      validTo,
    });

    // Convert QR Code base64 data url into a buffer for upload
    const base64Data = qrCodeDataUrl.replace(/^data:image\/\w+;base64,/, '');
    const qrBuffer = Buffer.from(base64Data, 'base64');
    
    // Upload QR Code to Cloudinary
    const qrUpload = await uploadToCloudinary(qrBuffer, 'qr_codes', `qr_${pass.passId}.png`);

    // 2. Generate PDF Pass
    const pdfBuffer = await generatePassPdf(pass, user, qrCodeDataUrl);

    // Upload PDF to Cloudinary
    const pdfUpload = await uploadToCloudinary(pdfBuffer, 'passes_pdf', `pass_${pass.passId}.pdf`);

    // 3. Update Database Documents
    pass.status = 'approved';
    pass.qrCodeUrl = qrUpload.secure_url;
    pass.pdfUrl = pdfUpload.secure_url;
    await pass.save();

    // Verify user in database
    user.isVerified = true;
    await user.save();

    // Send Approval Notification Email
    await sendPassApprovedEmail(user, pass);

    // Log administrative action
    await ActivityLog.create({
      user: req.user._id,
      action: 'APPROVE_PASS',
      details: `Approved pass application for user ${user.email}. Pass ID: ${pass.passId}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Bus pass application approved, documents generated successfully.',
      pass,
    });
  } catch (error) {
    next(error);
  }
};

// Reject pass application
export const rejectApplication = async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a reason for rejecting the application.',
    });
  }

  try {
    const pass = await BusPass.findById(id).populate('user');
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Bus pass application not found.',
      });
    }

    pass.status = 'rejected';
    pass.rejectionReason = reason;
    await pass.save();

    // Send Rejection Notification Email
    await sendPassRejectedEmail(pass.user, pass, reason);

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      action: 'REJECT_PASS',
      details: `Rejected pass ID: ${pass.passId} for user ${pass.user.email}. Reason: ${reason}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Application rejected successfully.',
      pass,
    });
  } catch (error) {
    next(error);
  }
};

// Delete application
export const deleteApplication = async (req, res, next) => {
  const { id } = req.params;

  try {
    const pass = await BusPass.findById(id).populate('user');
    if (!pass) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const passId = pass.passId;
    const userEmail = pass.user ? pass.user.email : 'Deleted User';

    await BusPass.findByIdAndDelete(id);

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      action: 'DELETE_PASS_APPLICATION',
      details: `Deleted pass application log for Pass ID: ${passId} (User: ${userEmail})`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// Suspend/Unsuspend user
export const suspendUser = async (req, res, next) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Administrative accounts cannot be suspended.',
      });
    }

    // Toggle suspension state
    const newStatus = user.status === 'suspended' ? 'active' : 'suspended';
    user.status = newStatus;
    await user.save();

    // Log administrative action
    await ActivityLog.create({
      user: req.user._id,
      action: newStatus === 'suspended' ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
      details: `${newStatus === 'suspended' ? 'Suspended' : 'Unsuspended'} user account: ${user.email}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: `User account successfully ${newStatus === 'suspended' ? 'suspended' : 'activated'}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// View System Statistics & Analytics
export const getAnalytics = async (req, res, next) => {
  try {
    // 1. Core metric counters
    const totalUsers = await User.countDocuments({ role: 'passenger' });
    const totalPasses = await BusPass.countDocuments();
    const activePasses = await BusPass.countDocuments({ status: 'approved' });
    const pendingPasses = await BusPass.countDocuments({ status: 'pending' });

    // Calculate revenue (approved passes)
    const revenueResult = await BusPass.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // 2. Pass Type Distribution
    const distributionResult = await BusPass.aggregate([
      { $group: { _id: '$passType', count: { $sum: 1 } } },
    ]);
    const passDistribution = { student: 0, general: 0, senior: 0 };
    distributionResult.forEach((item) => {
      if (item._id in passDistribution) {
        passDistribution[item._id] = item.count;
      }
    });

    // 3. Recent system activity logs (last 20 events)
    const recentActivity = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ timestamp: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        totalPasses,
        activePasses,
        pendingPasses,
        totalRevenue,
        passDistribution,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};
