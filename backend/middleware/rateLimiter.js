const rateLimit = require('express-rate-limit');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Strict limiter for login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login attempts per windowMs
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true // Don't count successful logins
});

// OTP request limiter
const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // Limit each IP to 3 OTP requests per minute
  message: {
    success: false,
    message: 'Too many OTP requests. Please wait a minute before trying again.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Registration limiter
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 registrations per hour
  message: {
    success: false,
    message: 'Too many accounts created. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Admin API rate limiter (stricter for admin operations)
const adminLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // Limit each IP to 30 admin requests per minute
  message: {
    success: false,
    message: 'Too many admin requests. Please slow down.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Heavy operation limiter (for aggregation queries like dashboard stats)
const heavyOperationLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 heavy operations per minute
  message: {
    success: false,
    message: 'Too many requests for this operation. Please wait.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Order creation limiter (prevent abuse)
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 order creations per hour
  message: {
    success: false,
    message: 'Too many orders created. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  apiLimiter,
  loginLimiter,
  otpLimiter,
  registerLimiter,
  adminLimiter,
  heavyOperationLimiter,
  orderLimiter
};
