const User = require('../models/User');
const { generateToken, createSession, revokeSession } = require('../middleware/auth');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @desc    Google OAuth - Verify token from frontend
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential is required'
      });
    }

    // Verify the Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Check if user exists
    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      // Update user info if needed
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (!user.profilePicture && picture) {
        user.profilePicture = picture;
      }
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        googleId,
        email,
        name,
        profilePicture: picture || '',
        lastLogin: new Date()
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    // Create session with device tracking
    await createSession(user._id, token, req);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
          phone: user.phone,
          phoneVerified: user.phoneVerified,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid Google token'
    });
  }
};

// @desc    Admin login with email/password
// @route   POST /api/auth/admin/login
// @access  Public
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find admin user
    const user = await User.findOne({ email, role: 'admin' }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Create session with device tracking
    await createSession(user._id, token, req);

    res.json({
      success: true,
      message: 'Admin login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -phoneOTP')
      .populate('cart.product', 'name price image stock isAvailable');

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePicture: user.profilePicture,
          phone: user.phone,
          phoneVerified: user.phoneVerified,
          role: user.role,
          addresses: user.addresses,
          cart: user.cart
        }
      }
    });
  } catch (error) {
    console.error('Get Me Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data'
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (phone) {
      // Validate Indian phone format
      const phoneRegex = /^\+91[0-9]{10}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid Indian phone number (+91XXXXXXXXXX)'
        });
      }
      updates.phone = phone;
      updates.phoneVerified = false; // Reset verification when phone changes
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password -phoneOTP');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// @desc    Send phone verification OTP (Mock mode)
// @route   POST /api/auth/verify-phone
// @access  Private
const sendPhoneOTP = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Validate Indian phone format
    const phoneRegex = /^\+91[0-9]{10}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Indian phone number (+91XXXXXXXXXX)'
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to user
    await User.findByIdAndUpdate(req.user._id, {
      phone,
      phoneOTP: { code: otp, expiresAt }
    });

    // In mock mode, log OTP to console only (never expose in response)
    const isMockMode = process.env.SMS_ENABLED !== 'true';

    if (isMockMode) {
      console.log(`[MOCK SMS] OTP for ${phone}: ${otp}`);
    }

    res.json({
      success: true,
      message: isMockMode
        ? 'OTP sent (Mock Mode - check server console)'
        : 'OTP sent to your phone number'
    });
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP'
    });
  }
};

// @desc    Verify phone OTP
// @route   POST /api/auth/confirm-phone
// @access  Private
const verifyPhoneOTP = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({
        success: false,
        message: 'OTP is required'
      });
    }

    const user = await User.findById(req.user._id);

    if (!user.phoneOTP || !user.phoneOTP.code) {
      return res.status(400).json({
        success: false,
        message: 'No OTP request found. Please request a new OTP.'
      });
    }

    if (new Date() > user.phoneOTP.expiresAt) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP.'
      });
    }

    if (user.phoneOTP.code !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Mark phone as verified
    user.phoneVerified = true;
    user.phoneOTP = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Phone number verified successfully'
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP'
    });
  }
};

// @desc    Add delivery address
// @route   POST /api/auth/addresses
// @access  Private
const addAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    await user.addAddress(req.body);

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    console.error('Add Address Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding address'
    });
  }
};

// @desc    Update delivery address
// @route   PUT /api/auth/addresses/:addressId
// @access  Private
const updateAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);

    const addressIndex = user.addresses.findIndex(
      addr => addr._id.toString() === addressId
    );

    if (addressIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Update address fields
    Object.assign(user.addresses[addressIndex], req.body);
    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    console.error('Update Address Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating address'
    });
  }
};

// @desc    Delete delivery address
// @route   DELETE /api/auth/addresses/:addressId
// @access  Private
const deleteAddress = async (req, res) => {
  try {
    const { addressId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { addresses: { _id: addressId } }
    });

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Delete Address Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting address'
    });
  }
};

// @desc    Set default address
// @route   PUT /api/auth/addresses/:addressId/default
// @access  Private
const setDefaultAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    await user.setDefaultAddress(addressId);

    res.json({
      success: true,
      message: 'Default address updated',
      data: { addresses: user.addresses }
    });
  } catch (error) {
    console.error('Set Default Address Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting default address'
    });
  }
};

// @desc    Logout - revokes current session token
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    // Revoke the current session token
    if (req.token) {
      await revokeSession(req.token);
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout Error:', error);
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
};

module.exports = {
  googleAuth,
  adminLogin,
  getMe,
  updateProfile,
  sendPhoneOTP,
  verifyPhoneOTP,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  logout
};
