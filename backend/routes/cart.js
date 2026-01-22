const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image stock isAvailable unit');

    // Filter out unavailable products and calculate totals
    const validCartItems = user.cart.filter(item =>
      item.product && item.product.isAvailable && item.product.stock > 0
    );

    // Update cart if any items were removed
    if (validCartItems.length !== user.cart.length) {
      user.cart = validCartItems;
      await user.save();
    }

    // Calculate totals
    const subtotal = validCartItems.reduce((sum, item) => {
      return sum + (item.product.price * item.quantity);
    }, 0);

    const deliveryCharge = subtotal >= 500 ? 0 : 40;
    const packagingCharge = 20;
    const total = subtotal + deliveryCharge + packagingCharge;

    res.json({
      success: true,
      data: {
        items: validCartItems,
        summary: {
          itemCount: validCartItems.length,
          subtotal,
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
    const { productId, quantity, unit = 'kg' } = req.body;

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

    // Find user and update cart
    const user = await User.findById(req.user._id);

    // Check if product already in cart
    const existingItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity
      const newQuantity = user.cart[existingItemIndex].quantity + quantity;

      // Check stock for total quantity
      if (product.stock < newQuantity) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more. Only ${product.stock} ${product.unit} available`
        });
      }

      user.cart[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item
      user.cart.push({ product: productId, quantity, unit });
    }

    await user.save();

    // Return updated cart
    const updatedUser = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image stock isAvailable unit');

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
    const { quantity } = req.body;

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
      // Check stock
      const product = await Product.findById(user.cart[itemIndex].product);
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} ${product.unit} available`
        });
      }

      user.cart[itemIndex].quantity = quantity;
    }

    await user.save();

    // Return updated cart
    const updatedUser = await User.findById(req.user._id)
      .populate('cart.product', 'name slug price image stock isAvailable unit');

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
