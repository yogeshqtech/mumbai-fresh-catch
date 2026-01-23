const crypto = require('crypto');

// Check if we're in mock mode
// Mock mode is enabled if:
// 1. MOCK_PAYMENT_MODE env variable is set to 'true', OR
// 2. No Razorpay keys are configured, OR
// 3. Keys are placeholder values
const isPlaceholderKey = (key) => {
  if (!key) return true;
  return key.includes('xxxxx') || key.includes('your-') || key === 'test';
};

const MOCK_MODE = process.env.MOCK_PAYMENT_MODE === 'true' ||
  !process.env.RAZORPAY_KEY_ID ||
  !process.env.RAZORPAY_KEY_SECRET ||
  isPlaceholderKey(process.env.RAZORPAY_KEY_ID) ||
  isPlaceholderKey(process.env.RAZORPAY_KEY_SECRET);

// Initialize Razorpay instance only if keys are available and not in mock mode
let razorpay = null;
if (!MOCK_MODE) {
  try {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    console.log('✅ Razorpay initialized with real keys');
  } catch (error) {
    console.error('⚠️ Failed to initialize Razorpay:', error.message);
  }
} else {
  console.log('📦 Running in MOCK payment mode (demo/prototype)');
}

// Mock secret for demo purposes
const MOCK_SECRET = 'mock_secret_key_for_demo';

/**
 * Generate a mock order ID
 */
const generateMockOrderId = () => {
  return 'mock_order_' + crypto.randomBytes(12).toString('hex');
};

/**
 * Generate a mock payment ID
 */
const generateMockPaymentId = () => {
  return 'mock_pay_' + crypto.randomBytes(12).toString('hex');
};

/**
 * Generate mock signature
 */
const generateMockSignature = (orderId, paymentId) => {
  return crypto
    .createHmac('sha256', MOCK_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
};

/**
 * Create a Razorpay order (or mock order in demo mode)
 * @param {string} orderId - Internal order ID
 * @param {number} amount - Amount in INR
 * @returns {Promise<Object>} Razorpay/Mock order object
 */
const createRazorpayOrder = async (orderId, amount) => {
  // Mock mode - return simulated order
  if (MOCK_MODE) {
    console.log('📦 Creating MOCK payment order (no Razorpay keys configured)');
    const mockOrderId = generateMockOrderId();
    return {
      id: mockOrderId,
      amount: Math.round(amount * 100), // Amount in paise
      currency: 'INR',
      receipt: orderId.toString(),
      status: 'created',
      mock: true
    };
  }

  // Real Razorpay mode
  try {
    const options = {
      amount: Math.round(amount * 100), // Razorpay expects amount in paise
      currency: 'INR',
      receipt: orderId.toString(),
      notes: {
        orderId: orderId.toString(),
        businessName: process.env.BUSINESS_NAME || 'Mumbai Fresh Catch'
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    return {
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt
    };
  } catch (error) {
    console.error('Razorpay Order Creation Error:', error);
    throw new Error('Failed to create payment order');
  }
};

/**
 * Verify Razorpay payment signature (or mock verification)
 * @param {string} razorpayOrderId - Razorpay order ID
 * @param {string} razorpayPaymentId - Razorpay payment ID
 * @param {string} razorpaySignature - Razorpay signature
 * @returns {boolean} Whether signature is valid
 */
const verifyRazorpayPayment = (razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  // Mock mode verification
  if (MOCK_MODE || razorpayOrderId.startsWith('mock_')) {
    console.log('✅ Verifying MOCK payment');
    const expectedSignature = generateMockSignature(razorpayOrderId, razorpayPaymentId);
    return expectedSignature === razorpaySignature;
  }

  // Real Razorpay verification
  try {
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    return generatedSignature === razorpaySignature;
  } catch (error) {
    console.error('Payment Verification Error:', error);
    return false;
  }
};

/**
 * Simulate mock payment (for demo)
 * @param {string} mockOrderId - Mock order ID
 * @returns {Object} Mock payment response
 */
const simulateMockPayment = (mockOrderId) => {
  const paymentId = generateMockPaymentId();
  const signature = generateMockSignature(mockOrderId, paymentId);

  return {
    razorpay_order_id: mockOrderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature
  };
};

/**
 * Verify webhook signature
 * @param {string} body - Raw request body
 * @param {string} signature - X-Razorpay-Signature header
 * @returns {boolean} Whether webhook is valid
 */
const verifyWebhookSignature = (body, signature) => {
  // In mock mode, reject external webhooks entirely
  // Mock payment flow uses verifyPayment endpoint directly, not webhooks
  if (MOCK_MODE) {
    console.log('⚠️ Webhook rejected: Running in mock mode');
    return false;
  }

  // Verify webhook secret is configured
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || isPlaceholderKey(process.env.RAZORPAY_WEBHOOK_SECRET)) {
    console.error('⚠️ RAZORPAY_WEBHOOK_SECRET not configured');
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest('hex');

    return expectedSignature === signature;
  } catch (error) {
    console.error('Webhook Verification Error:', error);
    return false;
  }
};

/**
 * Fetch payment details from Razorpay
 * @param {string} paymentId - Razorpay payment ID
 * @returns {Promise<Object>} Payment details
 */
const getPaymentDetails = async (paymentId) => {
  if (MOCK_MODE || paymentId.startsWith('mock_')) {
    return {
      id: paymentId,
      status: 'captured',
      amount: 0,
      currency: 'INR',
      method: 'mock',
      mock: true
    };
  }

  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error('Fetch Payment Error:', error);
    throw new Error('Failed to fetch payment details');
  }
};

/**
 * Initiate refund
 * @param {string} paymentId - Razorpay payment ID
 * @param {number} amount - Amount to refund in INR (optional, full refund if not specified)
 * @returns {Promise<Object>} Refund details
 */
const initiateRefund = async (paymentId, amount = null) => {
  if (MOCK_MODE || paymentId.startsWith('mock_')) {
    return {
      id: 'mock_refund_' + crypto.randomBytes(8).toString('hex'),
      payment_id: paymentId,
      amount: amount ? Math.round(amount * 100) : 0,
      status: 'processed',
      mock: true
    };
  }

  try {
    const options = {};
    if (amount) {
      options.amount = Math.round(amount * 100); // Convert to paise
    }

    const refund = await razorpay.payments.refund(paymentId, options);
    return refund;
  } catch (error) {
    console.error('Refund Error:', error);
    throw new Error('Failed to initiate refund');
  }
};

/**
 * Check if running in mock mode
 */
const isMockMode = () => MOCK_MODE;

module.exports = {
  razorpay,
  createRazorpayOrder,
  verifyRazorpayPayment,
  verifyWebhookSignature,
  getPaymentDetails,
  initiateRefund,
  simulateMockPayment,
  isMockMode,
  MOCK_SECRET
};
