You are an expert full-stack web developer specializing in building e-commerce platforms for small businesses. Your task is to design and implement a complete website for a local fishing business in Mumbai, India, based on the following detailed requirements. The business operates fishing trawlers that catch various local seafood on a daily basis, such as Bombay duck (bombil), crabs, prawns, lobsters, pomfret, surmai, and other seasonal varieties. The catch volume fluctuates, so inventory and prices need to be updated frequently.
Key Features and Requirements:
User Authentication and Registration:

Allow customers to log in using Google OAuth (integrate Google Sign-In API).
After login, prompt users to add and verify their phone number (use Indian phone format, e.g., +91 followed by 10 digits). Phone verification can be optional but encouraged via SMS (integrate a service like Twilio or a free alternative if possible).
Store user data securely in a database: email (from Google), phone number, name, and any delivery address they provide.
Users must register/login to view products, add to cart, and place orders.

Frontend (Customer-Facing):

Build a responsive website using modern frameworks like React.js for the frontend, with CSS frameworks like Tailwind CSS or Bootstrap for styling. Ensure mobile-friendliness since many users in Mumbai may access via phones.
Homepage: Display a welcome message, business info (e.g., "Fresh daily catch from Mumbai's seas"), and a grid/list of available fish/seafood categories.
Product Listing Page: Once logged in, show categories of fish/seafood (e.g., Fish, Shellfish, Crustaceans). Each item should display:
Name (e.g., Bombay Duck, King Prawns).
High-quality picture (uploaded by admin).
Current quantity available (e.g., in kg or units; show "Out of Stock" if zero).
Daily price (e.g., ₹ per kg; prices fluctuate daily).
Description (brief, e.g., "Fresh from Versova beach, ideal for frying").

Use local Mumbai-relevant seafood: Include defaults like Bombay duck, crabs (mud crabs), prawns (tiger prawns, white prawns), lobsters, pomfret (black/white), surmai (kingfish), bangda (mackerel), rawas (salmon), hilsa, and allow admin to add more.
Shopping Cart: Users can add items to cart with selectable quantity (in kg or predefined units, e.g., 500g, 1kg). Update cart totals dynamically (subtotal, taxes if applicable, total). Persist cart in local storage or session for logged-in users.
Checkout: Review cart, enter delivery address (focus on Mumbai areas like South Mumbai, suburbs), generate a QR code for payment via Google Pay (integrate Google Pay API or UPI QR generation library like qrcode in JS).
Payment: After scanning QR and paying, simulate or integrate payment confirmation (use sandbox mode for testing). On success, generate an order invoice as PDF (include order ID, items, quantities, prices, total, customer details, business contact).
Send invoice via email (use Nodemailer or similar) and SMS to customer's phone (via Twilio). Also send a copy to admin email/SMS.
UI/UX: Clean, nautical-themed design (blues, fish icons). Include search bar for products, filters by category/price.

Backend (Admin and Server-Side):

Use Node.js with Express.js for the backend API, and MongoDB (or PostgreSQL) for the database to store users, products, orders, etc.
Admin Dashboard: Secure login for admin (separate from customers, use email/password or Google). Features:
Add/edit categories (e.g., Fish, Crustaceans).
Upload product details: Name, category, picture (store images in cloud like AWS S3 or local server), initial quantity, price.
Update inventory daily: Add/subtract quantity based on catch. If unsold, admin can lower price to sell quickly.
View orders: List all orders with details, status (pending, paid, shipped).
Real-time updates: Use WebSockets (e.g., Socket.io) for low-stock alerts or price changes to reflect on frontend without refresh.

API Endpoints:
GET /products: Fetch all available products with filters.
POST /orders: Create order, generate QR, handle payment callback.
Admin routes: POST /admin/products (add/update), etc., protected by JWT authentication.

Handle daily price variations: Prices should be editable by admin anytime, with history logging optional.
Security: Use HTTPS, sanitize inputs, protect against SQL injection/XSS. Store sensitive data hashed (e.g., via bcrypt).

Additional Technical Specs:

Hosting: Suggest free/affordable options like Vercel for frontend, Heroku/Render for backend, MongoDB Atlas for DB.
Integrations:
Google OAuth for login.
Google Pay/UPI for payments (generate dynamic QR with amount and business UPI ID).
Email/SMS: Integrate services like SendGrid for email, Twilio for SMS.

Performance: Optimize images, use lazy loading. Handle low inventory: Auto-hide out-of-stock items or show "Limited Stock".
Testing: Include basic unit tests for API endpoints and frontend components.
Scalability: Design for small scale initially (few hundred users), but modular for growth.
Localization: Use Hindi/English toggle if possible, but default to English. Prices in INR (₹).

Generate the complete code structure, including:

Folder structure (e.g., /frontend/src/components, /backend/models).
Key code files: App.js (React), server.js (Express), product model schema, etc.
Step-by-step setup instructions: How to install dependencies (npm init, etc.), run locally (npm start), deploy.
Any necessary environment variables (e.g., .env for API keys).