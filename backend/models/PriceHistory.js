const mongoose = require('mongoose');

const priceHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  previousPrice: {
    type: Number,
    required: true
  },
  newPrice: {
    type: Number,
    required: true
  },
  previousStock: Number,
  newStock: Number,
  reason: {
    type: String,
    enum: ['daily_update', 'promotion', 'stock_clearance', 'seasonal', 'market_rate', 'other'],
    default: 'daily_update'
  },
  note: {
    type: String,
    maxlength: [200, 'Note cannot exceed 200 characters']
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  changePercentage: {
    type: Number
  }
}, {
  timestamps: true
});

// Calculate change percentage before saving
priceHistorySchema.pre('save', function(next) {
  if (this.previousPrice && this.newPrice) {
    this.changePercentage = ((this.newPrice - this.previousPrice) / this.previousPrice) * 100;
  }
  next();
});

// Indexes
priceHistorySchema.index({ product: 1 });
priceHistorySchema.index({ createdAt: -1 });
priceHistorySchema.index({ changedBy: 1 });

// Static method to get price history for a product
priceHistorySchema.statics.getProductHistory = function(productId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.find({
    product: productId,
    createdAt: { $gte: startDate }
  })
    .populate('changedBy', 'name')
    .sort({ createdAt: -1 });
};

// Static method to log price change
priceHistorySchema.statics.logPriceChange = async function(product, newPrice, newStock, changedBy, reason = 'daily_update', note = '') {
  const history = new this({
    product: product._id,
    previousPrice: product.price,
    newPrice,
    previousStock: product.stock,
    newStock: newStock !== undefined ? newStock : product.stock,
    reason,
    note,
    changedBy
  });

  return history.save();
};

// Static method to get daily price summary
priceHistorySchema.statics.getDailySummary = function(date = new Date()) {
  const startOfDay = new Date(date.setHours(0, 0, 0, 0));
  const endOfDay = new Date(date.setHours(23, 59, 59, 999));

  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startOfDay, $lte: endOfDay }
      }
    },
    {
      $group: {
        _id: '$product',
        changes: { $sum: 1 },
        lastPrice: { $last: '$newPrice' },
        firstPrice: { $first: '$previousPrice' }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'productDetails'
      }
    },
    {
      $unwind: '$productDetails'
    },
    {
      $project: {
        productName: '$productDetails.name',
        changes: 1,
        priceChange: { $subtract: ['$lastPrice', '$firstPrice'] },
        lastPrice: 1
      }
    }
  ]);
};

module.exports = mongoose.model('PriceHistory', priceHistorySchema);
