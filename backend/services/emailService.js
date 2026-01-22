const nodemailer = require('nodemailer');
const path = require('path');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Email templates
const getOrderConfirmationHTML = (order) => {
  const itemsHTML = order.items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e5e5e5;">
        ${item.name}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: center;">
        ${item.quantity} ${item.unit}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: right;">
        ₹${item.price.toFixed(2)}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: right;">
        ₹${item.subtotal.toFixed(2)}
      </td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #0284c7, #0ea5e9); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">🐟 Mumbai Fresh Catch</h1>
        <p style="color: #e0f2fe; margin: 10px 0 0 0;">Fresh seafood from Mumbai's seas</p>
      </div>

      <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #0284c7; margin-top: 0;">Order Confirmed! ✓</h2>

        <p>Dear ${order.deliveryAddress.fullName},</p>
        <p>Thank you for your order! We're preparing your fresh catch with care.</p>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0369a1; margin-top: 0;">Order Details</h3>
          <p><strong>Order Number:</strong> ${order.orderNumber}</p>
          <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>

          <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
              <tr style="background: #f1f5f9;">
                <th style="padding: 10px; text-align: left;">Item</th>
                <th style="padding: 10px; text-align: center;">Qty</th>
                <th style="padding: 10px; text-align: right;">Price</th>
                <th style="padding: 10px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div style="margin-top: 20px; padding-top: 15px; border-top: 2px solid #e5e5e5;">
            <p style="display: flex; justify-content: space-between; margin: 5px 0;">
              <span>Subtotal:</span>
              <span>₹${order.pricing.subtotal.toFixed(2)}</span>
            </p>
            <p style="display: flex; justify-content: space-between; margin: 5px 0;">
              <span>Delivery:</span>
              <span>${order.pricing.deliveryCharge === 0 ? 'FREE' : '₹' + order.pricing.deliveryCharge.toFixed(2)}</span>
            </p>
            <p style="display: flex; justify-content: space-between; margin: 5px 0;">
              <span>Packaging:</span>
              <span>₹${order.pricing.packagingCharge.toFixed(2)}</span>
            </p>
            <p style="display: flex; justify-content: space-between; margin: 10px 0 0 0; font-size: 18px; font-weight: bold; color: #0284c7;">
              <span>Total:</span>
              <span>₹${order.pricing.total.toFixed(2)}</span>
            </p>
          </div>
        </div>

        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0369a1; margin-top: 0;">Delivery Address</h3>
          <p style="margin: 0;">
            ${order.deliveryAddress.fullName}<br>
            ${order.deliveryAddress.addressLine1}<br>
            ${order.deliveryAddress.addressLine2 ? order.deliveryAddress.addressLine2 + '<br>' : ''}
            ${order.deliveryAddress.area}, ${order.deliveryAddress.city}<br>
            ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}<br>
            Phone: ${order.deliveryAddress.phone}
          </p>
        </div>

        <p style="color: #64748b; font-size: 14px;">
          We'll notify you when your order is out for delivery. For any queries, reply to this email or call us at ${process.env.BUSINESS_PHONE || '+91-9876543210'}.
        </p>
      </div>

      <div style="text-align: center; padding: 20px; color: #64748b; font-size: 12px;">
        <p>© ${new Date().getFullYear()} Mumbai Fresh Catch. All rights reserved.</p>
        <p>${process.env.BUSINESS_ADDRESS || 'Versova Fishing Village, Mumbai'}</p>
      </div>
    </body>
    </html>
  `;
};

const getAdminOrderNotificationHTML = (order) => {
  const itemsList = order.items.map(item =>
    `• ${item.name} - ${item.quantity} ${item.unit} @ ₹${item.price}`
  ).join('\n');

  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
      <h2 style="color: #0284c7;">🆕 New Order Received</h2>

      <div style="background: #f1f5f9; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <p><strong>Order Number:</strong> ${order.orderNumber}</p>
        <p><strong>Customer:</strong> ${order.deliveryAddress.fullName}</p>
        <p><strong>Phone:</strong> ${order.deliveryAddress.phone}</p>
        <p><strong>Area:</strong> ${order.deliveryAddress.area}, ${order.deliveryAddress.city}</p>
        <p><strong>Total Amount:</strong> ₹${order.pricing.total.toFixed(2)}</p>
      </div>

      <h3>Items Ordered:</h3>
      <pre style="background: #f8fafc; padding: 15px; border-radius: 8px;">${itemsList}</pre>

      <p><a href="${process.env.FRONTEND_URL}/admin/orders/${order._id}" style="display: inline-block; background: #0284c7; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Order Details</a></p>
    </body>
    </html>
  `;
};

/**
 * Send order confirmation email to customer
 * @param {Object} order - Order document
 */
const sendOrderConfirmation = async (order) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('Email not configured. Skipping order confirmation email.');
      return;
    }

    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.BUSINESS_NAME || 'Mumbai Fresh Catch'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: order.user?.email || order.deliveryAddress.email,
      subject: `Order Confirmed - ${order.orderNumber} | Mumbai Fresh Catch`,
      html: getOrderConfirmationHTML(order)
    };

    // Attach invoice if exists
    if (order.invoicePath) {
      mailOptions.attachments = [{
        filename: `invoice-${order.orderNumber}.pdf`,
        path: order.invoicePath
      }];
    }

    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent to:', mailOptions.to);
  } catch (error) {
    console.error('Send Order Confirmation Error:', error);
    throw error;
  }
};

/**
 * Send order notification to admin
 * @param {Object} order - Order document
 */
const sendOrderToAdmin = async (order) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('Email not configured. Skipping admin notification.');
      return;
    }

    const transporter = createTransporter();

    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER;

    const mailOptions = {
      from: `"Mumbai Fresh Catch Orders" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: adminEmail,
      subject: `🆕 New Order - ${order.orderNumber} | ₹${order.pricing.total.toFixed(2)}`,
      html: getAdminOrderNotificationHTML(order)
    };

    await transporter.sendMail(mailOptions);
    console.log('Admin notification email sent');
  } catch (error) {
    console.error('Send Admin Notification Error:', error);
    throw error;
  }
};

/**
 * Send order status update email
 * @param {Object} order - Order document
 * @param {string} newStatus - New status
 */
const sendStatusUpdate = async (order, newStatus) => {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return;
    }

    const statusMessages = {
      confirmed: 'Your order has been confirmed and is being prepared.',
      preparing: 'We are now preparing your fresh catch!',
      out_for_delivery: 'Your order is out for delivery. It will arrive soon!',
      delivered: 'Your order has been delivered. Enjoy your fresh seafood!',
      cancelled: 'Your order has been cancelled.'
    };

    const transporter = createTransporter();

    const mailOptions = {
      from: `"${process.env.BUSINESS_NAME || 'Mumbai Fresh Catch'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to: order.user?.email,
      subject: `Order ${newStatus.replace('_', ' ').toUpperCase()} - ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #0284c7;">Order Status Update</h2>
          <p>Order: <strong>${order.orderNumber}</strong></p>
          <p style="background: #f1f5f9; padding: 15px; border-radius: 8px;">
            ${statusMessages[newStatus] || `Your order status has been updated to: ${newStatus}`}
          </p>
          <p><a href="${process.env.FRONTEND_URL}/orders/${order._id}">Track your order</a></p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Send Status Update Error:', error);
  }
};

module.exports = {
  sendOrderConfirmation,
  sendOrderToAdmin,
  sendStatusUpdate
};
