# Mumbai Fresh Catch - E-Commerce Platform

A full-stack e-commerce platform for a local fishing business in Mumbai, India. Features daily-updated seafood inventory, Google OAuth authentication, Razorpay payments, and an admin dashboard.

## Features

- **User Authentication**: Google OAuth 2.0 login
- **Phone Verification**: OTP-based phone verification (mock mode available)
- **Product Catalog**: Browse fish, shellfish, and crustaceans
- **Shopping Cart**: Add items, adjust quantities, persisted cart
- **Checkout**: Multiple delivery addresses, Razorpay payment integration
- **Order Tracking**: Real-time order status updates
- **Admin Dashboard**: Manage products, inventory, orders
- **Real-time Updates**: Socket.io for live inventory and price changes
- **Invoice Generation**: PDF invoices sent via email

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB |
| Auth | Google OAuth 2.0 + JWT |
| Real-time | Socket.io |
| Payments | Razorpay |
| Email | Nodemailer |

## Project Structure

```
local_business/
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
├── backend/           # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── socket/
│   ├── uploads/
│   └── package.json
├── .env.example
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Cloud Console project (for OAuth)
- Razorpay account (for payments)

### 1. Clone and Install

```bash
cd local_business

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Setup

```bash
# Copy environment template
cp .env.example backend/.env

# Edit backend/.env with your credentials
```

Required environment variables:
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT tokens
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `RAZORPAY_KEY_ID` - Razorpay key ID
- `RAZORPAY_KEY_SECRET` - Razorpay key secret

### 3. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- 3 categories (Fish, Shellfish, Crustaceans)
- 16 sample products
- Admin user (admin@mumbaifreshcatch.com / admin123456)

### 4. Start Development Servers

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Configure OAuth consent screen
5. Create OAuth 2.0 credentials
6. Add authorized origins:
   - `http://localhost:5173`
   - `http://localhost:5000`
7. Add redirect URI:
   - `http://localhost:5000/api/auth/google/callback`

## Razorpay Setup

1. Create account at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Get Test API keys from Settings > API Keys
3. Configure webhook URL: `https://your-domain.com/api/webhook/razorpay`
4. Set webhook secret in environment

## API Endpoints

### Authentication
- `POST /api/auth/google` - Google OAuth login
- `POST /api/auth/admin/login` - Admin login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/verify-phone` - Send OTP
- `POST /api/auth/confirm-phone` - Verify OTP

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `GET /api/products/featured` - Get featured products
- `GET /api/categories` - List categories

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:itemId` - Update quantity
- `DELETE /api/cart/:itemId` - Remove item

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders/:id/verify-payment` - Verify payment

### Admin
- `GET /api/admin/dashboard/stats` - Dashboard stats
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/:id` - Update product
- `PUT /api/admin/products/:id/inventory` - Update stock/price
- `GET /api/admin/orders` - List all orders
- `PUT /api/admin/orders/:id/status` - Update order status

## Default Products

| Product | Category | Price (₹/kg) |
|---------|----------|--------------|
| Bombay Duck (Bombil) | Fish | 250 |
| Pomfret (White) | Fish | 800 |
| Surmai (Kingfish) | Fish | 700 |
| Rawas (Indian Salmon) | Fish | 650 |
| Tiger Prawns | Shellfish | 900 |
| White Prawns | Shellfish | 500 |
| Mud Crabs | Crustaceans | 1000 |
| Lobster | Crustaceans | 2500 |

## Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy dist folder to Vercel
```

### Backend (Render/Railway)
```bash
cd backend
# Deploy with environment variables configured
```

### Database (MongoDB Atlas)
- Create free M0 cluster
- Whitelist IPs
- Update MONGODB_URI

## License

MIT License - Feel free to use for your own projects!

## Support

For questions or issues, please open a GitHub issue.

---

Built with care for Mumbai's fishing community.
# mumbai-fresh-catch
