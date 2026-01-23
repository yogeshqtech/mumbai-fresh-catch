const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

// @desc    Get public settings (no auth required)
// @route   GET /api/settings
// @access  Public
router.get('/', async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    // Return only public-facing settings
    res.json({
      success: true,
      data: {
        freeDeliveryThreshold: settings.freeDeliveryThreshold,
        deliveryCharge: settings.deliveryCharge,
        packagingCharge: settings.packagingCharge,
        businessName: settings.businessName,
        tagline: settings.tagline,
        heroText: settings.heroText,
        phone: settings.phone,
        email: settings.email,
        address: settings.address,
        minOrderAmount: settings.minOrderAmount,
        operatingHours: settings.operatingHours,
        socialLinks: settings.socialLinks
      }
    });
  } catch (error) {
    console.error('Get Settings Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings'
    });
  }
});

// @desc    Get all settings (admin only)
// @route   GET /api/settings/admin
// @access  Private/Admin
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Get Admin Settings Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings'
    });
  }
});

// @desc    Update settings
// @route   PUT /api/settings
// @access  Private/Admin
router.put('/', protect, adminOnly, async (req, res) => {
  try {
    const allowedUpdates = [
      'freeDeliveryThreshold',
      'deliveryCharge',
      'packagingCharge',
      'businessName',
      'tagline',
      'heroText',
      'phone',
      'email',
      'address',
      'minOrderAmount',
      'operatingHours',
      'socialLinks'
    ];

    // Filter only allowed fields
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const settings = await Settings.updateSettings(updates);

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Update Settings Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings'
    });
  }
});

module.exports = router;
