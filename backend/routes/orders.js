const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate, validations } = require('../middleware/validators');
const { orderLimiter, apiLimiter } = require('../middleware/rateLimiter');
const {
  createOrder,
  verifyPayment,
  processMockPayment,
  getOrders,
  getOrderById,
  downloadInvoice
} = require('../controllers/orderController');

// All routes require authentication
router.use(protect);

// Apply API rate limiting
router.use(apiLimiter);

router.post('/', orderLimiter, validations.createOrder, validate, createOrder);
router.get('/', getOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/verify-payment', verifyPayment);
router.post('/:orderId/mock-payment', processMockPayment);
router.get('/:orderId/invoice', downloadInvoice);

module.exports = router;
