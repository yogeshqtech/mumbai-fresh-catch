// SMS Service - Mock mode by default, can enable Twilio

let twilioClient = null;

// Initialize Twilio client if enabled
if (process.env.SMS_ENABLED === 'true') {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('Twilio SMS service initialized');
  } catch (error) {
    console.error('Failed to initialize Twilio:', error.message);
  }
}

/**
 * Send SMS message
 * @param {string} to - Phone number (with country code)
 * @param {string} message - SMS message
 * @returns {Promise<Object>} Result
 */
const sendSMS = async (to, message) => {
  // Mock mode - just log the message
  if (process.env.SMS_ENABLED !== 'true' || !twilioClient) {
    console.log('SMS (Mock Mode):');
    console.log(`  To: ${to}`);
    console.log(`  Message: ${message}`);
    return { success: true, mock: true };
  }

  try {
    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('SMS sent:', result.sid);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('SMS Error:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send OTP via SMS
 * @param {string} phone - Phone number
 * @param {string} otp - OTP code
 */
const sendOTP = async (phone, otp) => {
  const message = `Your Mumbai Fresh Catch verification code is: ${otp}. Valid for 10 minutes. Do not share this code.`;
  return sendSMS(phone, message);
};

/**
 * Send order confirmation SMS
 * @param {string} phone - Phone number
 * @param {Object} order - Order details
 */
const sendOrderConfirmationSMS = async (phone, order) => {
  const message = `Mumbai Fresh Catch: Order ${order.orderNumber} confirmed! Total: ₹${order.pricing.total}. Track: ${process.env.FRONTEND_URL}/orders/${order._id}`;
  return sendSMS(phone, message);
};

/**
 * Send order status update SMS
 * @param {string} phone - Phone number
 * @param {string} orderNumber - Order number
 * @param {string} status - New status
 */
const sendStatusUpdateSMS = async (phone, orderNumber, status) => {
  const statusMessages = {
    confirmed: 'confirmed and being prepared',
    preparing: 'being prepared',
    out_for_delivery: 'out for delivery',
    delivered: 'delivered'
  };

  const message = `Mumbai Fresh Catch: Your order ${orderNumber} is ${statusMessages[status] || status}.`;
  return sendSMS(phone, message);
};

/**
 * Send delivery notification SMS
 * @param {string} phone - Phone number
 * @param {Object} order - Order details
 */
const sendDeliveryNotificationSMS = async (phone, order) => {
  const message = `Mumbai Fresh Catch: Your order ${order.orderNumber} will be delivered shortly. Please keep cash/UPI ready if COD. Contact: ${process.env.BUSINESS_PHONE}`;
  return sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendOTP,
  sendOrderConfirmationSMS,
  sendStatusUpdateSMS,
  sendDeliveryNotificationSMS
};
