const { body, param, query, validationResult } = require('express-validator');

// Middleware to check validation results
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Escape regex special characters to prevent ReDoS
const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Common validation rules
const validations = {
  // Auth validations
  adminLogin: [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  // Product search validation
  productSearch: [
    query('search')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Search query too long')
      .customSanitizer(value => value ? escapeRegex(value) : value),
    query('category')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Category slug too long'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ],

  // Product ID or slug validation
  productId: [
    param('id')
      .trim()
      .notEmpty()
      .withMessage('Product ID or slug is required')
      .isLength({ max: 100 })
      .withMessage('Product ID or slug too long')
  ],

  // Order validation
  createOrder: [
    body('addressId')
      .notEmpty()
      .isMongoId()
      .withMessage('Please select a valid delivery address'),
    body('paymentMethod')
      .optional()
      .isIn(['razorpay', 'cod', 'upi'])
      .withMessage('Invalid payment method'),
    body('specialInstructions')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Special instructions cannot exceed 500 characters')
      .escape() // Escape HTML entities
  ],

  // Cart validation
  addToCart: [
    body('productId')
      .notEmpty()
      .isMongoId()
      .withMessage('Invalid product ID'),
    body('quantity')
      .isFloat({ min: 0.25, max: 100 })
      .withMessage('Quantity must be between 0.25 and 100'),
    body('unit')
      .optional()
      .isIn(['kg', 'piece'])
      .withMessage('Unit must be kg or piece')
  ],

  updateCart: [
    param('itemId')
      .isMongoId()
      .withMessage('Invalid cart item ID'),
    body('quantity')
      .isFloat({ min: 0, max: 100 })
      .withMessage('Quantity must be between 0 and 100')
  ],

  // Address validation
  address: [
    body('fullName')
      .trim()
      .notEmpty()
      .withMessage('Full name is required')
      .isLength({ max: 100 })
      .withMessage('Name too long')
      .escape(),
    body('phone')
      .matches(/^\+91[0-9]{10}$/)
      .withMessage('Please enter a valid Indian phone number (+91XXXXXXXXXX)'),
    body('addressLine1')
      .trim()
      .notEmpty()
      .withMessage('Address line 1 is required')
      .isLength({ max: 200 })
      .withMessage('Address too long')
      .escape(),
    body('addressLine2')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .escape(),
    body('landmark')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .escape(),
    body('area')
      .trim()
      .notEmpty()
      .withMessage('Area is required')
      .isLength({ max: 100 })
      .escape(),
    body('pincode')
      .matches(/^[0-9]{6}$/)
      .withMessage('Please enter a valid 6-digit pincode')
  ],

  // Admin product validation
  createProduct: [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Product name is required')
      .isLength({ max: 100 })
      .withMessage('Product name too long'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Description too long'),
    body('price')
      .isFloat({ min: 0 })
      .withMessage('Price must be a positive number'),
    body('stock')
      .isFloat({ min: 0 })
      .withMessage('Stock must be a positive number'),
    body('category')
      .isMongoId()
      .withMessage('Invalid category ID')
  ],

  // Phone OTP validation
  phoneOTP: [
    body('phone')
      .matches(/^\+91[0-9]{10}$/)
      .withMessage('Please enter a valid Indian phone number')
  ],

  verifyOTP: [
    body('otp')
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('OTP must be a 6-digit number')
  ],

  // Mongo ID param validation
  mongoId: [
    param('id')
      .isMongoId()
      .withMessage('Invalid ID format')
  ],

  // Customer search (admin)
  customerSearch: [
    query('search')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Search query too long')
      .customSanitizer(value => value ? escapeRegex(value) : value),
    query('status')
      .optional()
      .isIn(['all', 'active', 'inactive'])
      .withMessage('Invalid status filter')
  ]
};

module.exports = {
  validate,
  validations,
  escapeRegex
};
