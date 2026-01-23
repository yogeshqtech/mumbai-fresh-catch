const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate, validations } = require('../middleware/validators');
const User = require('../models/User');
const Product = require('../models/Product');
const Settings = require('../models/Settings');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image images stock isAvailable unit minQuantity quantityStep processingOptions');

    // Filter out unavailable products and calculate totals
    const validCartItems = user.cart.filter(item =>
      item.product && item.product.isAvailable && item.product.stock > 0
    );

    // Update cart if any items were removed
    if (validCartItems.length !== user.cart.length) {
      user.cart = validCartItems;
      await user.save();
    }

    // Get settings for delivery calculation
    const settings = await Settings.getSettings();

    // Calculate totals including processing charges
    let subtotal = 0;
    let processingTotal = 0;

    validCartItems.forEach(item => {
      const itemPrice = item.product.price * item.quantity;
      subtotal += itemPrice;

      // Calculate processing charges
      const po = item.product.processingOptions || {};
      const processing = item.processing || {};

      if (processing.cleaning && po.cleaningAvailable && po.cleaningCharge) {
        processingTotal += po.cleaningCharge * item.quantity;
      }
      if (processing.peeling && po.peelingAvailable && po.peelingCharge) {
        processingTotal += po.peelingCharge * item.quantity;
      }
      if (processing.cutting && po.cuttingAvailable && po.cuttingCharge) {
        processingTotal += po.cuttingCharge * item.quantity;
      }
      if (processing.deveining && po.deveiningAvailable && po.deveiningCharge) {
        processingTotal += po.deveiningCharge * item.quantity;
      }
    });

    const orderSubtotal = subtotal + processingTotal;
    const deliveryCharge = orderSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryCharge;
    const packagingCharge = settings.packagingCharge;
    const total = orderSubtotal + deliveryCharge + packagingCharge;

    res.json({
      success: true,
      data: {
        items: validCartItems,
        summary: {
          itemCount: validCartItems.length,
          subtotal,
          processingCharge: processingTotal,
          deliveryCharge,
          packagingCharge,
          total
        }
      }
    });
  } catch (error) {
    console.error('Get Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart'
    });
  }
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity, unit = 'kg', processing = {} } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    // Validate product
    const product = await Product.findById(productId);
    if (!product || !product.isActive || !product.isAvailable) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable'
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} ${product.unit} available`
      });
    }

    // Validate minimum quantity
    const minQty = product.minQuantity || 0.5;
    if (quantity < minQty) {
      return res.status(400).json({
        success: false,
        message: `Minimum purchase quantity is ${minQty} ${product.unit}`
      });
    }

    // Validate quantity step
    const step = product.quantityStep || 0.5;
    const remainder = ((quantity - minQty) * 100) % (step * 100);
    if (remainder !== 0) {
      return res.status(400).json({
        success: false,
        message: `Quantity must be in increments of ${step} ${product.unit}`
      });
    }

    // Find user and update cart
    const user = await User.findById(req.user._id);

    // Check if product already in cart
    const existingItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity and processing options
      const newQuantity = user.cart[existingItemIndex].quantity + quantity;

      // Check stock for total quantity
      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. Only ${product.stock} ${product.unit} available`
        });
      }

      user.cart[existingItemIndex].quantity = newQuantity;
      // Update processing options if provided
      if (Object.keys(processing).length > 0) {
        user.cart[existingItemIndex].processing = {
          cleaning: processing.cleaning || false,
          peeling: processing.peeling || false,
          cutting: processing.cutting || false,
          deveining: processing.deveining || false
        };
      }
    } else {
      // Add new item with processing options
      user.cart.push({
        product: productId,
        quantity,
        unit,
        processing: {
          cleaning: processing.cleaning || false,
          peeling: processing.peeling || false,
          cutting: processing.cutting || false,
          deveining: processing.deveining || false
        }
      });
    }

    await user.save();

    // Return updated cart
    const updatedUser = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image images stock isAvailable unit minQuantity quantityStep processingOptions');

    res.json({
      success: true,
      message: 'Item added to cart',
      data: { cart: updatedUser.cart }
    });
  } catch (error) {
    console.error('Add to Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding item to cart'
    });
  }
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
router.put('/:itemId', protect, async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity, processing } = req.body;

    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required'
      });
    }

    const user = await User.findById(req.user._id);

    const itemIndex = user.cart.findIndex(
      item => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // If quantity is 0, remove item
    if (quantity === 0) {
      user.cart.splice(itemIndex, 1);
    } else {
      // Check stock and validate quantity
      const product = await Product.findById(user.cart[itemIndex].product);
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} ${product.unit} available`
        });
      }

      // Validate minimum quantity
      const minQty = product.minQuantity || 0.5;
      if (quantity < minQty) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase quantity is ${minQty} ${product.unit}`
        });
      }

      // Validate quantity step
      const step = product.quantityStep || 0.5;
      const remainder = ((quantity - minQty) * 100) % (step * 100);
      if (remainder !== 0) {
        return res.status(400).json({
          success: false,
          message: `Quantity must be in increments of ${step} ${product.unit}`
        });
      }

      user.cart[itemIndex].quantity = quantity;

      // Update processing options if provided
      if (processing) {
        user.cart[itemIndex].processing = {
          cleaning: processing.cleaning || false,
          peeling: processing.peeling || false,
          cutting: processing.cutting || false,
          deveining: processing.deveining || false
        };
      }
    }

    await user.save();

    // Return updated cart
    const updatedUser = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image images stock isAvailable unit minQuantity quantityStep processingOptions');

    res.json({
      success: true,
      message: 'Cart updated',
      data: { cart: updatedUser.cart }
    });
  } catch (error) {
    console.error('Update Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cart'
    });
  }
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
router.delete('/:itemId', protect, async (req, res) => {
  try {
    const { itemId } = req.params;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { cart: { _id: itemId } }
    });

    res.json({
      success: true,
      message: 'Item removed from cart'
    });
  } catch (error) {
    console.error('Remove from Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing item from cart'
    });
  }
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
router.delete('/', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: { cart: [] }
    });

    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('Clear Cart Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing cart'
    });
  }
});

module.exports = router;
