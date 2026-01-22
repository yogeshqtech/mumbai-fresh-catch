const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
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

// Public routes
router.post('/google', googleAuth);
router.post('/admin/login', adminLogin);

// Protected routes
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/logout', protect, logout);

// Phone verification
router.post('/verify-phone', protect, sendPhoneOTP);
router.post('/confirm-phone', protect, verifyPhoneOTP);

// Address management
router.post('/addresses', protect, addAddress);
router.put('/addresses/:addressId', protect, updateAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);
router.put('/addresses/:addressId/default', protect, setDefaultAddress);

module.exports = router;
