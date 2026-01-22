const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const {
  getProducts,
  getProductById,
  getFeaturedProducts,
  searchProducts,
  getProductsByCategory
} = require('../controllers/productController');

// Public routes
router.get('/', optionalAuth, getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/search', searchProducts);
router.get('/category/:categorySlug', getProductsByCategory);
router.get('/:id', optionalAuth, getProductById);

module.exports = router;
