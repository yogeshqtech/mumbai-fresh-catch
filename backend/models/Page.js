const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  metaDescription: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Static method to get page by slug
pageSchema.statics.getBySlug = async function(slug) {
  return this.findOne({ slug, isActive: true });
};

// Static method to initialize default pages
pageSchema.statics.initializeDefaultPages = async function() {
  const defaultPages = [
    {
      slug: 'delivery-areas',
      title: 'Delivery Areas',
      content: `# Delivery Areas

## We Deliver Across Mumbai

Mumbai Fresh Catch delivers to all major areas in Mumbai. Our delivery network covers:

### Western Suburbs
- Andheri (East & West)
- Bandra (East & West)
- Juhu
- Versova
- Santacruz
- Khar
- Vile Parle
- Goregaon
- Malad
- Kandivali
- Borivali

### South Mumbai
- Churchgate
- Marine Lines
- Colaba
- Fort
- Nariman Point
- Worli
- Lower Parel
- Dadar

### Central Mumbai
- Kurla
- Chembur
- Ghatkopar
- Mulund
- Thane

## Delivery Timings
- **Morning Slot:** 7:00 AM - 11:00 AM
- **Afternoon Slot:** 12:00 PM - 4:00 PM
- **Evening Slot:** 5:00 PM - 9:00 PM

## Delivery Charges
- Orders above the free delivery threshold: **FREE Delivery**
- Standard delivery charge applies for smaller orders
- Check the cart page for current delivery charges and free delivery threshold

*Note: Delivery areas, timings, and charges may vary. Check the checkout page for the most up-to-date information.*`,
      metaDescription: 'Mumbai Fresh Catch delivery areas - We deliver fresh seafood across Mumbai including Andheri, Bandra, Juhu, and more.'
    },
    {
      slug: 'return-policy',
      title: 'Return Policy',
      content: `# Return & Refund Policy

At Mumbai Fresh Catch, we are committed to delivering the freshest seafood to your doorstep. We understand that sometimes things may not go as planned, so here's our return and refund policy:

## Quality Guarantee
All our seafood is sourced fresh daily from Mumbai's fishing boats. We guarantee the quality and freshness of our products.

## Returns & Refunds

### Eligible for Refund
- **Quality Issues:** If the seafood received is not fresh or has quality issues
- **Wrong Items:** If you receive items different from what you ordered
- **Missing Items:** If any items from your order are missing
- **Damaged Products:** If products are damaged during delivery

### How to Request a Refund
1. **Report Within 2 Hours:** Contact us within 2 hours of delivery
2. **Provide Photos:** Send clear photos of the product showing the issue
3. **Keep the Product:** Do not discard the product until we confirm

### Refund Process
- Refunds are processed within 3-5 business days
- Amount will be credited to your original payment method
- For UPI payments, refund will be credited to the same UPI ID

## Non-Refundable Cases
- Issues reported after 2 hours of delivery
- Products that have been cooked or processed
- Change of mind after delivery
- Incorrect address provided by customer

## Contact Us
For returns and refunds, contact us:
- **Phone:** +91 9876543210
- **Email:** support@mumbaifreshcatch.com
- **WhatsApp:** +91 9876543210

*We strive to resolve all issues within 24 hours.*`,
      metaDescription: 'Mumbai Fresh Catch return and refund policy - Quality guarantee on all fresh seafood products.'
    },
    {
      slug: 'faqs',
      title: 'Frequently Asked Questions',
      content: `# Frequently Asked Questions

## Ordering

### How do I place an order?
Simply browse our products, add items to your cart, and proceed to checkout. You'll need to create an account or log in with Google to complete your order.

### What payment methods do you accept?
We accept:
- UPI (Google Pay, PhonePe, Paytm)
- Credit/Debit Cards
- Net Banking

### Can I modify my order after placing it?
Orders can only be modified within 30 minutes of placing. Please contact us immediately if you need to make changes.

### What is the minimum order value?
There is no minimum order value. However, orders below ₹500 will have a ₹40 delivery charge.

## Delivery

### What are your delivery timings?
We deliver from 7:00 AM to 9:00 PM in three slots:
- Morning: 7:00 AM - 11:00 AM
- Afternoon: 12:00 PM - 4:00 PM
- Evening: 5:00 PM - 9:00 PM

### Do you deliver to my area?
We currently deliver across Mumbai including Western Suburbs, South Mumbai, and Central Mumbai. Check our Delivery Areas page for the complete list.

### How is the seafood packaged?
All seafood is packed in food-grade insulated packaging with ice packs to maintain freshness during transit.

## Products

### How fresh is your seafood?
Our seafood is caught fresh daily from Mumbai's fishing boats. We source directly from Versova and Sassoon Docks.

### Do you sell frozen seafood?
No, we only sell fresh seafood. All products are delivered on the same day they are caught.

### Can I request specific cuts or cleaning?
Yes! You can add special instructions during checkout. We offer cleaning, cutting, and de-scaling services at no extra charge.

### Are your products sustainably sourced?
We work with local fishermen who follow sustainable fishing practices. We do not sell endangered species.

## Account

### How do I track my order?
After placing an order, you can track its status from the "My Orders" section in your account.

### How do I update my delivery address?
Go to Profile > Addresses to add, edit, or delete delivery addresses.

### I forgot my password. What do I do?
Click on "Forgot Password" on the login page. We'll send a reset link to your registered email.

## Still have questions?
Contact our support team:
- **Phone:** +91 9876543210
- **Email:** support@mumbaifreshcatch.com
- **Hours:** 7:00 AM - 10:00 PM`,
      metaDescription: 'Frequently asked questions about Mumbai Fresh Catch - ordering, delivery, products, and more.'
    },
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      content: `# Privacy Policy

**Last Updated: January 2025**

Mumbai Fresh Catch ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information.

## Information We Collect

### Personal Information
When you use our services, we may collect:
- **Account Information:** Name, email address, phone number
- **Delivery Information:** Address, location, delivery instructions
- **Payment Information:** UPI ID, transaction details (we do not store card numbers)
- **Order History:** Products ordered, order amounts, delivery preferences

### Automatically Collected Information
- Device information (browser type, operating system)
- IP address and location data
- Usage data (pages visited, time spent)

## How We Use Your Information

We use your information to:
- Process and deliver your orders
- Send order updates and notifications
- Improve our products and services
- Provide customer support
- Send promotional offers (with your consent)
- Prevent fraud and ensure security

## Information Sharing

We do not sell your personal information. We may share information with:
- **Delivery Partners:** To fulfill your orders
- **Payment Processors:** To process payments securely
- **Service Providers:** For analytics and customer support
- **Legal Authorities:** When required by law

## Data Security

We implement industry-standard security measures:
- SSL encryption for all data transmission
- Secure payment processing through Razorpay
- Regular security audits
- Limited access to personal data

## Your Rights

You have the right to:
- Access your personal information
- Update or correct your data
- Delete your account
- Opt out of marketing communications
- Request data portability

## Cookies

We use cookies to:
- Remember your login status
- Store cart items
- Analyze website traffic
- Personalize your experience

You can disable cookies in your browser settings.

## Children's Privacy

Our services are not intended for children under 18. We do not knowingly collect information from minors.

## Changes to This Policy

We may update this Privacy Policy periodically. We will notify you of significant changes via email or website notice.

## Contact Us

For privacy-related questions:
- **Email:** privacy@mumbaifreshcatch.com
- **Phone:** +91 9876543210
- **Address:** Versova Fishing Village, Mumbai, Maharashtra`,
      metaDescription: 'Privacy Policy for Mumbai Fresh Catch - How we collect, use, and protect your personal information.'
    },
    {
      slug: 'terms-of-service',
      title: 'Terms of Service',
      content: `# Terms of Service

**Last Updated: January 2025**

Welcome to Mumbai Fresh Catch. By using our website and services, you agree to these Terms of Service.

## 1. Acceptance of Terms

By accessing or using Mumbai Fresh Catch, you agree to be bound by these terms. If you disagree, please do not use our services.

## 2. Account Registration

- You must provide accurate and complete information
- You are responsible for maintaining account security
- You must be 18 years or older to create an account
- One account per person/household

## 3. Orders and Payments

### Placing Orders
- All orders are subject to availability
- Prices are in Indian Rupees (INR) and include applicable taxes
- We reserve the right to refuse or cancel orders

### Payment
- Payment must be made at the time of order
- We accept UPI, cards, and net banking
- All payments are processed securely through Razorpay

### Cancellation
- Orders can be cancelled within 30 minutes of placing
- Refunds for cancelled orders are processed within 3-5 business days

## 4. Delivery

- We deliver to select areas in Mumbai
- Delivery times are estimates and may vary
- You must be available to receive the order
- Failed deliveries due to customer unavailability may incur redelivery charges

## 5. Product Quality

- We guarantee fresh, quality seafood
- Products must be inspected upon delivery
- Issues must be reported within 2 hours of delivery
- See our Return Policy for details

## 6. User Conduct

You agree not to:
- Provide false information
- Use the service for illegal purposes
- Attempt to hack or disrupt our systems
- Resell products commercially without authorization
- Abuse our refund policy

## 7. Intellectual Property

- All content on our website is our property
- You may not copy, reproduce, or distribute our content
- Our trademarks and logos are protected

## 8. Limitation of Liability

- We are not liable for indirect or consequential damages
- Our liability is limited to the order value
- We are not responsible for delays due to unforeseen circumstances

## 9. Indemnification

You agree to indemnify Mumbai Fresh Catch against any claims arising from your use of our services or violation of these terms.

## 10. Modifications

We may modify these terms at any time. Continued use after changes constitutes acceptance.

## 11. Governing Law

These terms are governed by the laws of India. Disputes will be resolved in Mumbai courts.

## 12. Contact

For questions about these terms:
- **Email:** legal@mumbaifreshcatch.com
- **Phone:** +91 9876543210

---

By using Mumbai Fresh Catch, you acknowledge that you have read, understood, and agree to these Terms of Service.`,
      metaDescription: 'Terms of Service for Mumbai Fresh Catch - Rules and guidelines for using our fresh seafood delivery service.'
    }
  ];

  for (const page of defaultPages) {
    const exists = await this.findOne({ slug: page.slug });
    if (!exists) {
      await this.create(page);
    }
  }
};

module.exports = mongoose.model('Page', pageSchema);
