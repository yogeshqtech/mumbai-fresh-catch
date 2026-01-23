const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Ensure invoices directory exists
const invoicesDir = path.join(__dirname, '../uploads/invoices');
if (!fs.existsSync(invoicesDir)) {
  fs.mkdirSync(invoicesDir, { recursive: true });
}

/**
 * Generate invoice PDF for an order
 * @param {Object} order - Order document (populated)
 * @returns {Promise<string>} Path to generated PDF
 */
const generateInvoice = async (order) => {
  return new Promise((resolve, reject) => {
    try {
      const fileName = `invoice-${order.orderNumber}.pdf`;
      const filePath = path.join(invoicesDir, fileName);

      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // Colors
      const primaryColor = '#0284c7';
      const textColor = '#333333';
      const lightGray = '#f1f5f9';

      // Header
      doc.rect(0, 0, doc.page.width, 120).fill(primaryColor);

      doc.fillColor('white')
        .fontSize(28)
        .font('Helvetica-Bold')
        .text('Mumbai Fresh Catch', 50, 40);

      doc.fontSize(10)
        .font('Helvetica')
        .text('Fresh seafood from Mumbai\'s seas', 50, 75)
        .text(process.env.BUSINESS_ADDRESS || 'Versova Fishing Village, Mumbai', 50, 90);

      // Invoice title
      doc.fillColor(textColor)
        .fontSize(24)
        .font('Helvetica-Bold')
        .text('INVOICE', 50, 140);

      // Invoice details
      doc.fontSize(10)
        .font('Helvetica')
        .text(`Invoice Number: ${order.orderNumber}`, 50, 175)
        .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}`, 50, 190)
        .text(`Payment Status: ${order.payment.status.toUpperCase()}`, 50, 205);

      // Customer details (right side)
      doc.fontSize(12)
        .font('Helvetica-Bold')
        .text('Bill To:', 350, 140);

      doc.fontSize(10)
        .font('Helvetica')
        .text(order.deliveryAddress.fullName, 350, 160)
        .text(order.deliveryAddress.addressLine1, 350, 175)
        .text(order.deliveryAddress.addressLine2 || '', 350, 190)
        .text(`${order.deliveryAddress.area}, ${order.deliveryAddress.city}`, 350, 205)
        .text(`${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}`, 350, 220)
        .text(`Phone: ${order.deliveryAddress.phone}`, 350, 235);

      // Items table header
      const tableTop = 280;
      const tableLeft = 50;

      doc.rect(tableLeft, tableTop, 500, 25).fill(lightGray);

      doc.fillColor(textColor)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Item', tableLeft + 10, tableTop + 8)
        .text('Qty', tableLeft + 250, tableTop + 8)
        .text('Rate', tableLeft + 330, tableTop + 8)
        .text('Amount', tableLeft + 420, tableTop + 8);

      // Items
      let yPosition = tableTop + 35;
      doc.font('Helvetica');

      order.items.forEach((item, index) => {
        // Alternate row background
        if (index % 2 === 0) {
          doc.rect(tableLeft, yPosition - 5, 500, 25).fill('#f8fafc');
        }

        // Build item name with processing options
        let itemName = item.name;
        const processing = item.processing || {};
        const processingLabels = [];
        if (processing.cleaning) processingLabels.push('Cleaning');
        if (processing.peeling) processingLabels.push('Peeling');
        if (processing.cutting) processingLabels.push('Cutting');
        if (processing.deveining) processingLabels.push('Deveining');
        if (processingLabels.length > 0) {
          itemName += ` (+ ${processingLabels.join(', ')})`;
        }

        // Calculate item total including processing
        const itemTotal = item.subtotal + (item.processingCharge || 0);

        doc.fillColor(textColor)
          .text(itemName, tableLeft + 10, yPosition, { width: 220 })
          .text(`${item.quantity} ${item.unit}`, tableLeft + 250, yPosition)
          .text(`₹${item.price.toFixed(2)}`, tableLeft + 330, yPosition)
          .text(`₹${itemTotal.toFixed(2)}`, tableLeft + 420, yPosition);

        yPosition += 25;
      });

      // Totals section
      yPosition += 20;
      doc.moveTo(tableLeft + 300, yPosition).lineTo(tableLeft + 500, yPosition).stroke();

      yPosition += 15;
      doc.fontSize(10)
        .text('Subtotal:', tableLeft + 300, yPosition)
        .text(`₹${order.pricing.subtotal.toFixed(2)}`, tableLeft + 420, yPosition);

      if (order.pricing.processingCharge > 0) {
        yPosition += 18;
        doc.text('Processing (cleaning/peeling):', tableLeft + 300, yPosition)
          .text(`₹${order.pricing.processingCharge.toFixed(2)}`, tableLeft + 420, yPosition);
      }

      yPosition += 18;
      doc.text('Delivery Charge:', tableLeft + 300, yPosition)
        .text(order.pricing.deliveryCharge === 0 ? 'FREE' : `₹${order.pricing.deliveryCharge.toFixed(2)}`, tableLeft + 420, yPosition);

      yPosition += 18;
      doc.text('Packaging:', tableLeft + 300, yPosition)
        .text(`₹${order.pricing.packagingCharge.toFixed(2)}`, tableLeft + 420, yPosition);

      if (order.pricing.discount > 0) {
        yPosition += 18;
        doc.text('Discount:', tableLeft + 300, yPosition)
          .text(`-₹${order.pricing.discount.toFixed(2)}`, tableLeft + 420, yPosition);
      }

      yPosition += 25;
      doc.moveTo(tableLeft + 300, yPosition).lineTo(tableLeft + 500, yPosition).stroke();

      yPosition += 15;
      doc.fontSize(14)
        .font('Helvetica-Bold')
        .text('Total:', tableLeft + 300, yPosition)
        .text(`₹${order.pricing.total.toFixed(2)}`, tableLeft + 420, yPosition);

      // Payment info
      yPosition += 50;
      doc.fontSize(10)
        .font('Helvetica')
        .text(`Payment Method: ${order.payment.method.toUpperCase()}`, tableLeft, yPosition);

      if (order.payment.razorpayPaymentId) {
        yPosition += 15;
        doc.text(`Transaction ID: ${order.payment.razorpayPaymentId}`, tableLeft, yPosition);
      }

      // Footer
      const footerY = doc.page.height - 80;

      doc.fontSize(9)
        .fillColor('#64748b')
        .text('Thank you for your order!', 50, footerY, { align: 'center' })
        .text(`For queries, contact: ${process.env.BUSINESS_EMAIL || 'contact@mumbaifreshcatch.com'} | ${process.env.BUSINESS_PHONE || '+91-9876543210'}`, 50, footerY + 15, { align: 'center' })
        .text('This is a computer-generated invoice and does not require a signature.', 50, footerY + 30, { align: 'center' });

      doc.end();

      writeStream.on('finish', () => {
        resolve(filePath);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateInvoice
};
