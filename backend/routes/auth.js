const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { loginLimiter, otpLimiter, registerLimiter } = require('../middleware/rateLimiter');
const { validate, validations } = require('../middleware/validators');
const {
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
} = require('../controllers/authController');

// Public routes (with rate limiting and validation)
router.post('/google', registerLimiter, googleAuth);
router.post('/admin/login', loginLimiter, validations.adminLogin, validate, adminLogin);

// Protected routes
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/logout', protect, logout);

// Phone verification (with rate limiting and validation)
router.post('/verify-phone', protect, otpLimiter, validations.phoneOTP, validate, sendPhoneOTP);
router.post('/confirm-phone', protect, loginLimiter, validations.verifyOTP, validate, verifyPhoneOTP);

// Address management (with validation)
router.post('/addresses', protect, validations.address, validate, addAddress);
router.put('/addresses/:addressId', protect, updateAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);
router.put('/addresses/:addressId/default', protect, setDefaultAddress);

module.exports = router;
