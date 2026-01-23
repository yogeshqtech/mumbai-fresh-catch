const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');
const upload = require('../config/multer');
const {
  // Products
  createProduct,
  updateProduct,
  updateInventory,
  deleteProduct,
  getLowStockProducts,
  uploadImage,

  // Categories
  createCategory,
  updateCategory,
  deleteCategory,

  // Orders
  getAllOrders,
  updateOrderStatus,

  // Dashboard
  getDashboardStats,

  // Customers
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
  getCustomerStats
} = require('../controllers/adminController');

// All routes require admin authentication
router.use(protect);
router.use(adminOnly);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Product routes
router.get('/products/low-stock', getLowStockProducts);
router.post('/products', upload.array('images', 5), createProduct);
router.put('/products/:id', upload.array('images', 5), updateProduct);
router.put('/products/:id/inventory', updateInventory);
router.delete('/products/:id', deleteProduct);

// Image upload (single or multiple)
router.post('/upload', upload.array('images', 5), uploadImage);

// Category routes
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Order routes
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Customer routes
router.get('/customers/stats', getCustomerStats);
router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerById);
router.put('/customers/:id/status', updateCustomerStatus);

module.exports = router;
