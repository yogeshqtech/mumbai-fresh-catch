const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  image: String,
  price: {
    type: Number,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [0.25, 'Minimum quantity is 0.25']
  },
  unit: {
    type: String,
    enum: ['kg', 'piece', '500g', '250g'],
    default: 'kg'
  },
  subtotal: {
    type: Number,
    required: true
  },
  processing: {
    cleaning: { type: Boolean, default: false },
    peeling: { type: Boolean, default: false },
    cutting: { type: Boolean, default: false },
    deveining: { type: Boolean, default: false }
  },
  processingCharge: {
    type: Number,
    default: 0
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true
    // Not required - auto-generated in pre-save hook
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  deliveryAddress: {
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
      required: true
    }
  },
  pricing: {
    subtotal: {
      type: Number,
      required: true
    },
    processingCharge: {
      type: Number,
      default: 0
    },
    deliveryCharge: {
      type: Number,
      default: 0
    },
    packagingCharge: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  payment: {
    method: {
      type: String,
      enum: ['razorpay', 'cod', 'upi'],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    transactionId: String,
    paidAt: Date
  },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  deliverySlot: {
    date: Date,
    timeSlot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening'],
      default: 'morning'
    }
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Special instructions cannot exceed 500 characters']
  },
  invoicePath: String,
  estimatedDelivery: Date,
  actualDelivery: Date,
  cancelReason: String,
  cancelledAt: Date,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (this.isNew) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    // Count orders today for sequence
    const todayStart = new Date(date.setHours(0, 0, 0, 0));
    const todayEnd = new Date(date.setHours(23, 59, 59, 999));

    const orderCount = await this.constructor.countDocuments({
      createdAt: { $gte: todayStart, $lte: todayEnd }
    });

    const sequence = (orderCount + 1).toString().padStart(4, '0');
    this.orderNumber = `MFC${year}${month}${day}${sequence}`;

    // Add initial status to history
    this.statusHistory.push({
      status: this.status,
      note: 'Order placed'
    });
  }
  next();
});

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ createdAt: -1 });

// Virtual for formatted order date
orderSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
});

// Update status with history tracking
orderSchema.methods.updateStatus = function(newStatus, note = '', updatedBy = null) {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    note,
    updatedBy,
    timestamp: new Date()
  });

  if (newStatus === 'delivered') {
    this.actualDelivery = new Date();
  }

  if (newStatus === 'cancelled') {
    this.cancelledAt = new Date();
    this.cancelledBy = updatedBy;
    this.cancelReason = note;
  }

  return this.save();
};

// Mark payment as completed
orderSchema.methods.markPaymentComplete = function(paymentDetails) {
  this.payment.status = 'completed';
  this.payment.razorpayPaymentId = paymentDetails.razorpay_payment_id;
  this.payment.razorpaySignature = paymentDetails.razorpay_signature;
  this.payment.paidAt = new Date();
  this.status = 'confirmed';

  this.statusHistory.push({
    status: 'confirmed',
    note: 'Payment received',
    timestamp: new Date()
  });

  return this.save();
};

// Calculate totals
orderSchema.methods.calculateTotals = function() {
  this.pricing.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
  this.pricing.processingCharge = this.items.reduce((sum, item) => sum + (item.processingCharge || 0), 0);

  // Free delivery for orders above 500 (including processing charges)
  const orderSubtotal = this.pricing.subtotal + this.pricing.processingCharge;
  this.pricing.deliveryCharge = orderSubtotal >= 500 ? 0 : 40;

  // Packaging charge
  this.pricing.packagingCharge = 20;

  // Calculate total
  this.pricing.total = this.pricing.subtotal +
                       this.pricing.processingCharge +
                       this.pricing.deliveryCharge +
                       this.pricing.packagingCharge -
                       this.pricing.discount;

  return this;
};

// Static method to get user orders
orderSchema.statics.getUserOrders = function(userId, page = 1, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('items.product', 'name image slug');
};

// Static method for admin to get all orders
orderSchema.statics.getAllOrders = function(filters = {}, page = 1, limit = 20) {
  const query = {};

  if (filters.status) query.status = filters.status;
  if (filters.paymentStatus) query['payment.status'] = filters.paymentStatus;
  if (filters.startDate && filters.endDate) {
    query.createdAt = {
      $gte: new Date(filters.startDate),
      $lte: new Date(filters.endDate)
    };
  }

  return this.find(query)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

// Ensure virtuals are included in JSON
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', orderSchema);
