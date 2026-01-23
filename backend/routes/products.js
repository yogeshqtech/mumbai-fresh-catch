const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const { validate, validations } = require('../middleware/validators');
const {
  getProducts,
  getProductById,
  getFeaturedProducts,
  searchProducts,
  getProductsByCategory
} = require('../controllers/productController');

// Public routes (with validation)
router.get('/', optionalAuth, validations.productSearch, validate, getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/search', validations.productSearch, validate, searchProducts);
router.get('/category/:categorySlug', getProductsByCategory);
router.get('/:id', optionalAuth, validations.productId, validate, getProductById);

module.exports = router;
