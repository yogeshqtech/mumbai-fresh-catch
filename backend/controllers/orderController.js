const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Settings = require('../models/Settings');
const { createRazorpayOrder, verifyRazorpayPayment, simulateMockPayment, isMockMode } = require('../services/paymentService');
const { sendOrderConfirmation, sendOrderToAdmin } = require('../services/emailService');
const { generateInvoice } = require('../services/pdfService');
const path = require('path');
const fs = require('fs');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { addressId, paymentMethod = 'razorpay', specialInstructions, deliverySlot } = req.body;

    // Get user with cart
    const user = await User.findById(req.user._id)
      .populate('cart.product');

    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty'
      });
    }

    // Get delivery address
    const deliveryAddress = user.addresses.find(
      addr => addr._id.toString() === addressId
    );

    if (!deliveryAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid delivery address'
      });
    }

    // Validate and prepare order items
    const orderItems = [];
    let subtotal = 0;
    let processingTotal = 0;

    for (const cartItem of user.cart) {
      const product = await Product.findById(cartItem.product._id);

      if (!product || !product.isActive || !product.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${cartItem.product.name} is no longer available`
        });
      }

      if (product.stock < cartItem.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} ${product.unit} of ${product.name} available`
        });
      }

      // Validate minimum quantity
      const minQty = product.minQuantity || 0.5;
      if (cartItem.quantity < minQty) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase quantity for ${product.name} is ${minQty} ${product.unit}`
        });
      }

      // Validate quantity step (check if quantity follows the step increment)
      const step = product.quantityStep || 0.5;
      const remainder = ((cartItem.quantity - minQty) * 100) % (step * 100);
      if (remainder !== 0) {
        return res.status(400).json({
          success: false,
          message: `${product.name} must be purchased in increments of ${step} ${product.unit}`
        });
      }

      const itemSubtotal = product.price * cartItem.quantity;

      // Calculate processing charges for this item
      let itemProcessingCharge = 0;
      const processing = cartItem.processing || {};
      const po = product.processingOptions || {};

      if (processing.cleaning && po.cleaningAvailable && po.cleaningCharge) {
        itemProcessingCharge += po.cleaningCharge * cartItem.quantity;
      }
      if (processing.peeling && po.peelingAvailable && po.peelingCharge) {
        itemProcessingCharge += po.peelingCharge * cartItem.quantity;
      }
      if (processing.cutting && po.cuttingAvailable && po.cuttingCharge) {
        itemProcessingCharge += po.cuttingCharge * cartItem.quantity;
      }
      if (processing.deveining && po.deveiningAvailable && po.deveiningCharge) {
        itemProcessingCharge += po.deveiningCharge * cartItem.quantity;
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: cartItem.quantity,
        unit: cartItem.unit || product.unit,
        subtotal: itemSubtotal,
        processing: {
          cleaning: processing.cleaning || false,
          peeling: processing.peeling || false,
          cutting: processing.cutting || false,
          deveining: processing.deveining || false
        },
        processingCharge: itemProcessingCharge
      });

      subtotal += itemSubtotal;
      processingTotal += itemProcessingCharge;
    }

    // Get settings for pricing
    const settings = await Settings.getSettings();

    // Calculate pricing (free delivery based on subtotal + processing)
    const orderSubtotal = subtotal + processingTotal;
    const deliveryCharge = orderSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryCharge;
    const packagingCharge = settings.packagingCharge;
    const total = orderSubtotal + deliveryCharge + packagingCharge;

    // Create order
    const order = new Order({
      user: user._id,
      items: orderItems,
      deliveryAddress: {
        fullName: deliveryAddress.fullName,
        phone: deliveryAddress.phone,
        addressLine1: deliveryAddress.addressLine1,
        addressLine2: deliveryAddress.addressLine2,
        landmark: deliveryAddress.landmark,
        area: deliveryAddress.area,
        city: deliveryAddress.city,
        state: deliveryAddress.state,
        pincode: deliveryAddress.pincode
      },
      pricing: {
        subtotal,
        processingCharge: processingTotal,
        deliveryCharge,
        packagingCharge,
        total
      },
      payment: {
        method: paymentMethod,
        status: 'pending'
      },
      specialInstructions,
      deliverySlot
    });

    await order.save();

    // Create Razorpay order if payment method is razorpay
    let razorpayOrder = null;
    if (paymentMethod === 'razorpay') {
      razorpayOrder = await createRazorpayOrder(order._id, total);
      order.payment.razorpayOrderId = razorpayOrder.id;
      await order.save();
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          items: order.items,
          pricing: order.pricing,
          status: order.status,
          payment: order.payment
        },
        razorpayOrder,
        mockMode: isMockMode() || (razorpayOrder && razorpayOrder.mock)
      }
    });
  } catch (error) {
    console.error('Create Order Error:', error);
    console.error('Error Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Simulate mock payment (for demo/testing)
// @route   POST /api/orders/:orderId/mock-payment
// @access  Private
const processMockPayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId).populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    if (order.payment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Payment already completed'
      });
    }

    // Generate mock payment credentials
    const mockPayment = simulateMockPayment(order.payment.razorpayOrderId);

    res.json({
      success: true,
      message: 'Mock payment generated',
      data: mockPayment
    });
  } catch (error) {
    console.error('Mock Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing mock payment'
    });
  }
};

// @desc    Verify payment and complete order
// @route   POST /api/orders/:orderId/verify-payment
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const order = await Order.findById(orderId).populate('user', 'name email phone');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    // Verify payment signature
    const isValid = verifyRazorpayPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      order.payment.status = 'failed';
      await order.save();

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }

    // Mark payment as complete
    await order.markPaymentComplete({
      razorpay_payment_id,
      razorpay_signature
    });

    // Update product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity }
      });
    }

    // Clear user's cart
    await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });

    // Generate invoice
    const invoicePath = await generateInvoice(order);
    order.invoicePath = invoicePath;
    await order.save();

    // Send notifications
    const io = req.app.get('io');
    if (io) {
      io.emitNewOrder(order);
    }

    // Send email notifications (async, don't wait)
    sendOrderConfirmation(order).catch(err => console.error('Email error:', err));
    sendOrderToAdmin(order).catch(err => console.error('Admin email error:', err));

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          payment: order.payment
        }
      }
    });
  } catch (error) {
    console.error('Verify Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment'
    });
  }
};

// @desc    Get user's orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const orders = await Order.getUserOrders(req.user._id, page, limit);
    const total = await Order.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get Orders Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:orderId
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId)
      .populate('items.product', 'name slug image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check ownership or admin
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this order'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    console.error('Get Order Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order'
    });
  }
};

// @desc    Download order invoice
// @route   GET /api/orders/:orderId/invoice
// @access  Private
const downloadInvoice = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check ownership
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Check if invoice exists
    if (!order.invoicePath || !fs.existsSync(order.invoicePath)) {
      // Generate invoice if not exists
      const invoicePath = await generateInvoice(order);
      order.invoicePath = invoicePath;
      await order.save();
    }

    res.download(order.invoicePath, `invoice-${order.orderNumber}.pdf`);
  } catch (error) {
    console.error('Download Invoice Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error downloading invoice'
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  processMockPayment,
  getOrders,
  getOrderById,
  downloadInvoice
};
