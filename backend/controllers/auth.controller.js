const User = require('../models/User.model');
const PendingUser = require('../models/PendingUser.model');
const { generateToken } = require('../config/jwt');
const { sendVerificationEmail, sendWelcomeEmail } = require('../utils/emailService');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate input
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate role
    if (!['candidate', 'employer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be either candidate or employer'
      });
    }

    // Check if user already exists in main database
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Check if there's already a pending registration
    const existingPending = await PendingUser.findOne({ email });
    if (existingPending) {
      return res.status(400).json({
        success: false,
        message: 'A verification email has already been sent to this address. Please check your inbox or wait for it to expire.'
      });
    }

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Hash password before storing in pending users
    const hashedPassword = await bcrypt.hash(password, 12);

    // Store in pending users collection (NOT in main User collection yet)
    const pendingUser = await PendingUser.create({
      name,
      email,
      password: hashedPassword,
      role,
      verificationToken: verificationToken,
      verificationExpires: verificationExpires
    });

    // Send verification email
    try {
      await sendVerificationEmail(email, name, verificationToken);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Delete the pending user if email fails to send
      await PendingUser.findByIdAndDelete(pendingUser._id);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please try again later.'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email to verify your account. The link will expire in 24 hours.',
      email: email
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    console.log('Login attempt - User found:', user ? 'Yes' : 'No');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. If you just registered, please verify your email first.'
      });
    }

    console.log('User details:', {
      email: user.email,
      authProvider: user.authProvider,
      hasPassword: !!user.password,
      isEmailVerified: user.isEmailVerified,
      userRole: user.role,
      attemptedRole: role
    });

    // Check if role matches (if role is provided)
    if (role && user.role !== role) {
      return res.status(401).json({
        success: false,
        message: `This account is registered as a ${user.role}. Please select the correct account type.`
      });
    }

    // Note: No need to check isEmailVerified since users are only created after verification

    // Check if user registered with Google
    if (user.authProvider === 'google' && !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Please sign in with Google'
      });
    }

    // Check password
    console.log('Comparing password...');
    const isPasswordValid = await user.comparePassword(password);
    console.log('Password valid:', isPasswordValid);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        authProvider: user.authProvider,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data'
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    // With JWT, logout is mainly handled on client side by removing the token
    // But we can implement token blacklist if needed in the future
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging out'
    });
  }
};

// @desc    Verify email with token
// @route   GET /api/auth/verify-email/:token
// @access  Public
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Find pending user with this token
    const pendingUser = await PendingUser.findOne({
      verificationToken: token,
      verificationExpires: { $gt: Date.now() }
    });

    if (!pendingUser) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token. Please register again.'
      });
    }

    // Check if user already exists (edge case)
    const existingUser = await User.findOne({ email: pendingUser.email });
    if (existingUser) {
      // Clean up pending user
      await PendingUser.findByIdAndDelete(pendingUser._id);
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // NOW create the actual user in the main database
    // Using insertMany to bypass the pre-save hook that would double-hash the password
    const [user] = await User.insertMany([{
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password, // Already hashed in PendingUser
      role: pendingUser.role, // Transfer role from pending user
      authProvider: 'local',
      isEmailVerified: true // Mark as verified since they just verified
    }], { rawResult: false });

    // Delete the pending user record
    await PendingUser.findByIdAndDelete(pendingUser._id);

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Don't fail the verification if welcome email fails
    }

    // Generate token for auto-login
    const authToken = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! Your account has been created. You can now log in.',
      token: authToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        authProvider: user.authProvider,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying email',
      error: error.message
    });
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email address'
      });
    }

    // Check if user already exists and is verified
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified. You can login now.'
      });
    }

    if (existingUser && !existingUser.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Account exists but something went wrong. Please contact support.'
      });
    }

    // Find pending user
    const pendingUser = await PendingUser.findOne({ email });

    if (!pendingUser) {
      return res.status(404).json({
        success: false,
        message: 'No pending registration found for this email. Please register first.'
      });
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    pendingUser.verificationToken = verificationToken;
    pendingUser.verificationExpires = verificationExpires;
    await pendingUser.save();

    // Send verification email
    try {
      await sendVerificationEmail(pendingUser.email, pendingUser.name, verificationToken);
    } catch (emailError) {
      console.error('Failed to resend verification email:', emailError);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email. Please try again later.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Verification email sent! Please check your inbox.'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resending verification email',
      error: error.message
    });
  }
};
