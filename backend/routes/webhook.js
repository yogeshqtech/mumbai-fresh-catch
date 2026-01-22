const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { verifyWebhookSignature } = require('../services/paymentService');
const { sendOrderConfirmation, sendOrderToAdmin } = require('../services/emailService');
const { generateInvoice } = require('../services/pdfService');

// Razorpay webhook - needs raw body
router.post('/razorpay', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];

    // Verify webhook signature
    const isValid = verifyWebhookSignature(req.body.toString(), signature);

    if (!isValid) {
      console.error('Invalid Razorpay webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = JSON.parse(req.body.toString());

    console.log('Razorpay webhook event:', event.event);

    switch (event.event) {
      case 'payment.captured': {
        const payment = event.payload.payment.entity;
        const orderId = payment.notes?.orderId;

        if (!orderId) {
          console.error('No orderId in payment notes');
          return res.json({ status: 'ok' });
        }

        // Find and update order
        const order = await Order.findById(orderId).populate('user', 'name email phone');

        if (!order) {
          console.error('Order not found:', orderId);
          return res.json({ status: 'ok' });
        }

        // Skip if already processed
        if (order.payment.status === 'completed') {
          return res.json({ status: 'ok', message: 'Already processed' });
        }

        // Update order payment status
        order.payment.status = 'completed';
        order.payment.razorpayPaymentId = payment.id;
        order.payment.paidAt = new Date();
        order.status = 'confirmed';

        order.statusHistory.push({
          status: 'confirmed',
          note: 'Payment received via Razorpay webhook',
          timestamp: new Date()
        });

        await order.save();

        // Update product stock
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity, soldCount: item.quantity }
          });
        }

        // Clear user's cart
        await User.findByIdAndUpdate(order.user._id, { $set: { cart: [] } });

        // Generate invoice
        const invoicePath = await generateInvoice(order);
        order.invoicePath = invoicePath;
        await order.save();

        // Send notifications
        sendOrderConfirmation(order).catch(err => console.error('Email error:', err));
        sendOrderToAdmin(order).catch(err => console.error('Admin email error:', err));

        // Emit real-time update
        const io = req.app.get('io');
        if (io) {
          io.emitNewOrder(order);
          io.emitOrderStatusUpdate(order.user._id.toString(), order);
        }

        console.log('Order confirmed via webhook:', order.orderNumber);
        break;
      }

      case 'payment.failed': {
        const payment = event.payload.payment.entity;
        const orderId = payment.notes?.orderId;

        if (orderId) {
          const order = await Order.findById(orderId);
          if (order && order.payment.status !== 'completed') {
            order.payment.status = 'failed';
            order.statusHistory.push({
              status: 'payment_failed',
              note: `Payment failed: ${payment.error_description || 'Unknown error'}`,
              timestamp: new Date()
            });
            await order.save();
          }
        }
        break;
      }

      case 'refund.created': {
        const refund = event.payload.refund.entity;
        const paymentId = refund.payment_id;

        // Find order by payment ID
        const order = await Order.findOne({ 'payment.razorpayPaymentId': paymentId });
        if (order) {
          order.payment.status = 'refunded';
          order.status = 'cancelled';
          order.statusHistory.push({
            status: 'refunded',
            note: `Refund processed: ${refund.id}`,
            timestamp: new Date()
          });
          await order.save();
        }
        break;
      }

      default:
        console.log('Unhandled webhook event:', event.event);
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

module.exports = router;
