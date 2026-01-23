const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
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

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/verify-payment', verifyPayment);
router.post('/:orderId/mock-payment', processMockPayment);
router.get('/:orderId/invoice', downloadInvoice);

module.exports = router;
