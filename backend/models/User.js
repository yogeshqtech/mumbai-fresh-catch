const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label: {
    type: String,
    default: 'Home'
  },
  fullName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  addressLine1: {
    type: String,
    required: true
  },
  addressLine2: String,
  landmark: String,
  area: {
    type: String,
    required: true
  },
  city: {
    type: String,
    default: 'Mumbai'
  },
  state: {
    type: String,
    default: 'Maharashtra'
  },
  pincode: {
    type: String,
    required: true,
    match: [/^[0-9]{6}$/, 'Please enter a valid 6-digit pincode']
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, { _id: true });

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  profilePicture: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    match: [/^\+91[0-9]{10}$/, 'Please enter a valid Indian phone number (+91XXXXXXXXXX)']
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  phoneOTP: {
    code: String,
    expiresAt: Date
  },
  password: {
    type: String,
    minlength: [12, 'Password must be at least 12 characters'],
    validate: {
      validator: function(v) {
        if (!v) return true; // Allow no password for Google OAuth users
        // Require: 1 uppercase, 1 lowercase, 1 number, 1 special char
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{}|;:',.<>\/\\])[A-Za-z\d@$!%*?&#^()_+\-=\[\]{}|;:',.<>\/\\]{12,}$/;
        return passwordRegex.test(v);
      },
      message: 'Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special character'
    },
    select: false
  },
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer'
  },
  addresses: [addressSchema],
  cart: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    quantity: {
      type: Number,
      default: 1,
      min: [0.5, 'Minimum quantity is 0.5 kg']
    },
    unit: {
      type: String,
      enum: ['kg', 'piece'],
      default: 'kg'
    },
    // Processing options selected by customer
    processing: {
      cleaning: { type: Boolean, default: false },
      peeling: { type: Boolean, default: false },
      cutting: { type: Boolean, default: false },
      deveining: { type: Boolean, default: false }
    }
  }],
  wishlist: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  }],
  orderHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ phone: 1 });

// Hash password before saving (for admin users with password)
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get default address
userSchema.methods.getDefaultAddress = function() {
  return this.addresses.find(addr => addr.isDefault) || this.addresses[0];
};

// Add address and set as default if first
userSchema.methods.addAddress = function(addressData) {
  if (this.addresses.length === 0) {
    addressData.isDefault = true;
  }
  this.addresses.push(addressData);
  return this.save();
};

// Set address as default
userSchema.methods.setDefaultAddress = function(addressId) {
  this.addresses.forEach(addr => {
    addr.isDefault = addr._id.toString() === addressId.toString();
  });
  return this.save();
};

// Virtual for full phone display
userSchema.virtual('formattedPhone').get(function() {
  if (!this.phone) return '';
  return this.phone.replace(/^\+91/, '+91 ').replace(/(\d{5})(\d{5})/, '$1 $2');
});

// Virtual for profile picture with default fallback
userSchema.virtual('avatar').get(function() {
  if (this.profilePicture && this.profilePicture.length > 0) {
    return this.profilePicture;
  }
  // Generate a default avatar using UI Avatars API based on user's name
  const name = encodeURIComponent(this.name || 'User');
  return `https://ui-avatars.com/api/?name=${name}&background=0c4a6e&color=fff&size=128&bold=true`;
});

// Ensure virtuals are included in JSON
userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
