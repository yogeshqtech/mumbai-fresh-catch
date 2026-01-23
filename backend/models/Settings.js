const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Delivery settings
  freeDeliveryThreshold: {
    type: Number,
    default: 500,
    min: [0, 'Free delivery threshold cannot be negative']
  },
  deliveryCharge: {
    type: Number,
    default: 40,
    min: [0, 'Delivery charge cannot be negative']
  },
  packagingCharge: {
    type: Number,
    default: 20,
    min: [0, 'Packaging charge cannot be negative']
  },

  // Business info
  businessName: {
    type: String,
    default: 'Mumbai Fresh Catch'
  },
  tagline: {
    type: String,
    default: 'Fresh daily catch from Mumbai\'s seas'
  },
  heroText: {
    type: String,
    default: 'Get the freshest catch delivered to your doorstep.'
  },

  // Contact info
  phone: {
    type: String,
    default: '+91 9876543210'
  },
  email: {
    type: String,
    default: 'contact@mumbaifreshcatch.com'
  },
  address: {
    type: String,
    default: 'Versova Fishing Village, Mumbai'
  },

  // Order settings
  minOrderAmount: {
    type: Number,
    default: 0,
    min: [0, 'Minimum order amount cannot be negative']
  },

  // Operating hours (array to support multiple lines)
  operatingHours: {
    type: [String],
    default: ['6:00 AM - 8:00 PM']
  },

  // Social links
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    whatsapp: { type: String, default: '' }
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

// Update settings
settingsSchema.statics.updateSettings = async function(updates) {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create(updates);
  } else {
    Object.assign(settings, updates);
    await settings.save();
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);
