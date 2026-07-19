import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// Helper to sign JWT Access Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_ACCESS_SECRET || 'super_secret_access_token_key_123456789_abcdef', 
    { expiresIn: '1d' } // 24 hours expiry for dev usability
  );
};

// Register user
export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with that email already exists.',
      });
    }

    // Set role (enforce passenger/student role for public registrations)
    const assignedRole = role && ['passenger', 'student', 'conductor'].includes(role) ? role : 'passenger';

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
    });

    const token = generateToken(user._id);

    // Log registration activity
    await ActivityLog.create({
      user: user._id,
      action: 'REGISTER',
      details: `User registered successfully with role: ${assignedRole}`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        profileAvatar: user.profileAvatar,
        verificationDoc: user.verificationDoc,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      // Create log for failed login attempts
      await ActivityLog.create({
        action: 'FAILED_LOGIN_ATTEMPT',
        details: `Failed login attempt for email: ${email} (User not found)`,
        ipAddress: req.ip || req.headers['x-forwarded-for'],
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Check if user is suspended
    if (user.status === 'suspended') {
      await ActivityLog.create({
        user: user._id,
        action: 'SUSPENDED_LOGIN_ATTEMPT',
        details: `Login block: Suspended account attempted login for ${email}`,
        ipAddress: req.ip || req.headers['x-forwarded-for'],
      });

      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact administration.',
      });
    }

    // Validate password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      await ActivityLog.create({
        user: user._id,
        action: 'FAILED_LOGIN_ATTEMPT',
        details: `Failed login attempt for ${email} (Incorrect password)`,
        ipAddress: req.ip || req.headers['x-forwarded-for'],
      });

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id);

    // Log successful login
    await ActivityLog.create({
      user: user._id,
      action: 'LOGIN',
      details: `User logged in successfully`,
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        profileAvatar: user.profileAvatar,
        verificationDoc: user.verificationDoc,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get current profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Update profile details and avatar image
export const updateProfile = async (req, res, next) => {
  const { name, profileAvatar, verificationDoc } = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Update text fields
    if (name) user.name = name;

    // Handle avatar uploads (base64 image buffer)
    if (profileAvatar && profileAvatar.startsWith('data:image')) {
      const mimeType = profileAvatar.match(/data:([^;]+);/)[1];
      const base64Data = profileAvatar.replace(/^data:image\/\w+;base64,/, '');
      const fileBuffer = Buffer.from(base64Data, 'base64');
      const filename = `avatar_${user._id}_${Date.now()}.png`;

      const uploadResult = await uploadToCloudinary(fileBuffer, 'avatars', filename);
      user.profileAvatar = uploadResult.secure_url;
    }

    // Handle document verification uploads (base64 buffer/document)
    if (verificationDoc && verificationDoc.startsWith('data:')) {
      const base64Data = verificationDoc.replace(/^data:.+;base64,/, '');
      const fileBuffer = Buffer.from(base64Data, 'base64');
      const filename = `id_doc_${user._id}_${Date.now()}.png`;

      const uploadResult = await uploadToCloudinary(fileBuffer, 'verification_docs', filename);
      user.verificationDoc = uploadResult.secure_url;
      user.isVerified = false; // Reset verification status upon new document upload
    }

    await user.save();

    await ActivityLog.create({
      user: user._id,
      action: 'UPDATE_PROFILE',
      details: 'User updated profile attributes',
      ipAddress: req.ip || req.headers['x-forwarded-for'],
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        profileAvatar: user.profileAvatar,
        verificationDoc: user.verificationDoc,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Logout User
export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await ActivityLog.create({
        user: req.user._id,
        action: 'LOGOUT',
        details: 'User logged out',
        ipAddress: req.ip || req.headers['x-forwarded-for'],
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};
