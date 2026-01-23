const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  localName: {
    type: String,
    trim: true,
    maxlength: [100, 'Local name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  image: {
    type: String,
    default: ''
  },
  images: [{
    type: String
  }],
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price cannot be negative']
  },
  unit: {
    type: String,
    enum: ['kg', 'piece', '500g', '250g'],
    default: 'kg'
  },
  minQuantity: {
    type: Number,
    default: 0.5,
    min: [0.25, 'Minimum quantity is 0.25']
  },
  maxQuantity: {
    type: Number,
    default: 10,
    max: [50, 'Maximum quantity is 50']
  },
  quantityStep: {
    type: Number,
    default: 0.5
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 5
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isSeasonalBest: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  origin: {
    type: String,
    default: 'Mumbai Coast'
  },
  catchDate: {
    type: Date
  },
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    fat: Number,
    omega3: Number
  },
  cookingTips: {
    type: String,
    maxlength: [500, 'Cooking tips cannot exceed 500 characters']
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  soldCount: {
    type: Number,
    default: 0
  },

  // Processing/Preparation services
  processingOptions: {
    // Cleaning service
    cleaningAvailable: {
      type: Boolean,
      default: false
    },
    cleaningCharge: {
      type: Number,
      default: 0,
      min: [0, 'Cleaning charge cannot be negative']
    },
    cleaningChargeType: {
      type: String,
      enum: ['per_kg', 'per_unit', 'flat'],
      default: 'per_kg'
    },
    // Peeling service (for prawns, shrimp, etc.)
    peelingAvailable: {
      type: Boolean,
      default: false
    },
    peelingCharge: {
      type: Number,
      default: 0,
      min: [0, 'Peeling charge cannot be negative']
    },
    peelingChargeType: {
      type: String,
      enum: ['per_kg', 'per_unit', 'flat'],
      default: 'per_kg'
    },
    // Cutting service
    cuttingAvailable: {
      type: Boolean,
      default: false
    },
    cuttingCharge: {
      type: Number,
      default: 0,
      min: [0, 'Cutting charge cannot be negative']
    },
    cuttingChargeType: {
      type: String,
      enum: ['per_kg', 'per_unit', 'flat'],
      default: 'per_kg'
    },
    // De-veining (for prawns)
    deveiningAvailable: {
      type: Boolean,
      default: false
    },
    deveiningCharge: {
      type: Number,
      default: 0,
      min: [0, 'Deveining charge cannot be negative']
    },
    deveiningChargeType: {
      type: String,
      enum: ['per_kg', 'per_unit', 'flat'],
      default: 'per_kg'
    }
  }
}, {
  timestamps: true
});

// Create slug from name before saving
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

// Update category product count after save
productSchema.post('save', async function() {
  const Category = mongoose.model('Category');
  await Category.updateProductCount(this.category);
});

// Indexes for faster queries
productSchema.index({ slug: 1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isActive: 1, isAvailable: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for stock status
productSchema.virtual('stockStatus').get(function() {
  if (this.stock === 0) return 'out_of_stock';
  if (this.stock <= this.lowStockThreshold) return 'low_stock';
  return 'in_stock';
});

// Virtual for discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

// Check if product is in stock
productSchema.methods.isInStock = function(requestedQty = 1) {
  return this.stock >= requestedQty && this.isAvailable && this.isActive;
};

// Update stock
productSchema.methods.updateStock = async function(quantity, operation = 'subtract') {
  if (operation === 'subtract') {
    if (this.stock < quantity) {
      throw new Error('Insufficient stock');
    }
    this.stock -= quantity;
  } else if (operation === 'add') {
    this.stock += quantity;
  }

  this.isAvailable = this.stock > 0;
  return this.save();
};

// Static method to get available products
productSchema.statics.getAvailableProducts = function(filters = {}) {
  const query = {
    isActive: true,
    isAvailable: true,
    stock: { $gt: 0 },
    ...filters
  };

  return this.find(query)
    .populate('category', 'name slug')
    .sort({ isFeatured: -1, createdAt: -1 });
};

// Static method to get featured products
productSchema.statics.getFeaturedProducts = function(limit = 8) {
  return this.find({
    isActive: true,
    isAvailable: true,
    isFeatured: true,
    stock: { $gt: 0 }
  })
    .populate('category', 'name slug')
    .limit(limit)
    .sort({ createdAt: -1 });
};

// Static method for search
productSchema.statics.searchProducts = function(searchTerm) {
  return this.find({
    $text: { $search: searchTerm },
    isActive: true
  })
    .populate('category', 'name slug')
    .sort({ score: { $meta: 'textScore' } });
};

// Ensure virtuals are included in JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);
