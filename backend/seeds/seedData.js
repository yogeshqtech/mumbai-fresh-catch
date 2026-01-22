require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Helper function to generate slug from name
const generateSlug = (name) => {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
};

// Categories Data
const categoriesData = [
  {
    name: 'Fish',
    slug: 'fish',
    description: 'Fresh fish caught daily from Mumbai waters',
    icon: 'fish',
    displayOrder: 1
  },
  {
    name: 'Shellfish',
    slug: 'shellfish',
    description: 'Premium shellfish including prawns, squid, and more',
    icon: 'shrimp',
    displayOrder: 2
  },
  {
    name: 'Crustaceans',
    slug: 'crustaceans',
    description: 'Fresh crabs, lobsters, and other crustaceans',
    icon: 'crab',
    displayOrder: 3
  }
];

// Products Data
const productsData = [
  // Fish
  {
    name: 'Bombay Duck',
    localName: 'Bombil',
    description: 'A Mumbai favorite! Fresh Bombay Duck perfect for frying. Soft, succulent, and melts in your mouth.',
    categorySlug: 'fish',
    price: 250,
    stock: 15,
    unit: 'kg',
    isFeatured: true,
    tags: ['popular', 'fried', 'local'],
    origin: 'Versova Coast',
    cookingTips: 'Best fried crispy with semolina coating'
  },
  {
    name: 'Pomfret White',
    localName: 'Safed Pomfret',
    description: 'Premium white pomfret with firm flesh. Ideal for grilling, tandoor, or frying.',
    categorySlug: 'fish',
    price: 800,
    originalPrice: 900,
    stock: 8,
    unit: 'kg',
    isFeatured: true,
    tags: ['premium', 'grilled', 'party'],
    origin: 'Arabian Sea'
  },
  {
    name: 'Pomfret Black',
    localName: 'Kala Pomfret',
    description: 'Black pomfret with rich flavor. Great value alternative to white pomfret.',
    categorySlug: 'fish',
    price: 600,
    stock: 12,
    unit: 'kg',
    tags: ['value', 'curry'],
    origin: 'Mumbai Coast'
  },
  {
    name: 'Surmai',
    localName: 'Kingfish',
    description: 'King Mackerel with firm meaty texture. Perfect for steaks and grilling.',
    categorySlug: 'fish',
    price: 700,
    originalPrice: 750,
    stock: 10,
    unit: 'kg',
    isFeatured: true,
    tags: ['premium', 'steaks', 'grilled'],
    origin: 'Deep Sea'
  },
  {
    name: 'Rawas',
    localName: 'Indian Salmon',
    description: 'Indian Salmon with delicate flavor. Versatile for any preparation.',
    categorySlug: 'fish',
    price: 650,
    stock: 7,
    unit: 'kg',
    isFeatured: true,
    tags: ['versatile', 'curry', 'fried'],
    origin: 'Arabian Sea'
  },
  {
    name: 'Bangda',
    localName: 'Mackerel',
    description: 'Fresh mackerel rich in omega-3. Budget-friendly and nutritious.',
    categorySlug: 'fish',
    price: 200,
    stock: 25,
    unit: 'kg',
    tags: ['budget', 'healthy', 'curry'],
    origin: 'Mumbai Waters'
  },
  {
    name: 'Hilsa',
    localName: 'Ilish',
    description: 'The king of fish! Seasonal delicacy with unique taste and aroma.',
    categorySlug: 'fish',
    price: 1200,
    stock: 3,
    unit: 'kg',
    isSeasonalBest: true,
    tags: ['seasonal', 'premium', 'special'],
    origin: 'Hooghly River'
  },
  {
    name: 'Rohu',
    localName: 'Rohu',
    description: 'Classic freshwater fish perfect for curries and celebrations.',
    categorySlug: 'fish',
    price: 280,
    stock: 20,
    unit: 'kg',
    tags: ['curry', 'traditional', 'celebrations'],
    origin: 'Freshwater'
  },

  // Shellfish
  {
    name: 'Tiger Prawns',
    localName: 'Tiger Jhinga',
    description: 'Large tiger prawns with sweet, succulent flesh. Perfect for tandoor or grilling.',
    categorySlug: 'shellfish',
    price: 900,
    originalPrice: 1000,
    stock: 8,
    unit: 'kg',
    isFeatured: true,
    tags: ['premium', 'tandoor', 'party'],
    origin: 'Arabian Sea'
  },
  {
    name: 'White Prawns',
    localName: 'Safed Jhinga',
    description: 'Medium-sized white prawns. Great for curries and stir-fries.',
    categorySlug: 'shellfish',
    price: 500,
    stock: 15,
    unit: 'kg',
    tags: ['curry', 'stir-fry', 'value'],
    origin: 'Mumbai Coast'
  },
  {
    name: 'Squid',
    localName: 'Samundar Jhinga',
    description: 'Fresh squid rings and tentacles. Crispy when fried, tender in curries.',
    categorySlug: 'shellfish',
    price: 400,
    stock: 12,
    unit: 'kg',
    tags: ['fried', 'curry', 'indo-chinese'],
    origin: 'Deep Sea'
  },
  {
    name: 'Clams',
    localName: 'Tisrya',
    description: 'Fresh local clams perfect for coastal recipes and stews.',
    categorySlug: 'shellfish',
    price: 350,
    stock: 10,
    unit: 'kg',
    tags: ['coastal', 'stew', 'local'],
    origin: 'Konkan Coast'
  },

  // Crustaceans
  {
    name: 'Mud Crabs',
    localName: 'Kekda',
    description: 'Large mud crabs with sweet, flavorful meat. Great for butter garlic crab.',
    categorySlug: 'crustaceans',
    price: 1000,
    originalPrice: 1100,
    stock: 6,
    unit: 'kg',
    isFeatured: true,
    tags: ['premium', 'party', 'butter-garlic'],
    origin: 'Mangrove Waters'
  },
  {
    name: 'Blue Swimming Crab',
    localName: 'Neela Kekda',
    description: 'Delicate blue crab with sweet meat. Perfect for crab soup or curry.',
    categorySlug: 'crustaceans',
    price: 800,
    stock: 5,
    unit: 'kg',
    tags: ['soup', 'curry', 'delicate'],
    origin: 'Coastal Waters'
  },
  {
    name: 'Lobster',
    localName: 'Lobster',
    description: 'Premium spiny lobster for special occasions. Rich, buttery meat.',
    categorySlug: 'crustaceans',
    price: 2500,
    stock: 4,
    unit: 'kg',
    isFeatured: true,
    tags: ['premium', 'luxury', 'special-occasion'],
    origin: 'Deep Sea'
  }
];

// Admin User Data
const adminUser = {
  email: process.env.ADMIN_EMAIL || 'admin@mumbaifreshcatch.com',
  password: process.env.ADMIN_PASSWORD || 'admin123456',
  name: 'Admin',
  role: 'admin'
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Category.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({ role: 'admin' });

    console.log('Creating categories...');
    const createdCategories = await Category.insertMany(categoriesData);
    console.log(`Created ${createdCategories.length} categories`);

    // Create category slug map
    const categoryMap = {};
    createdCategories.forEach(cat => {
      categoryMap[cat.slug] = cat._id;
    });

    console.log('Creating products...');
    const productsWithCategory = productsData.map(product => ({
      ...product,
      slug: generateSlug(product.name),
      category: categoryMap[product.categorySlug],
      isAvailable: product.stock > 0,
      lowStockThreshold: 5,
      minQuantity: 0.5,
      quantityStep: 0.5,
      maxQuantity: 10
    }));

    const createdProducts = await Product.insertMany(productsWithCategory);
    console.log(`Created ${createdProducts.length} products`);

    // Update category product counts
    console.log('Updating category counts...');
    for (const category of createdCategories) {
      await Category.updateProductCount(category._id);
    }

    console.log('Creating admin user...');
    const hashedPassword = await bcrypt.hash(adminUser.password, 10);
    await User.create({
      ...adminUser,
      password: hashedPassword
    });
    console.log('Admin user created');

    console.log('\n========================================');
    console.log('Database seeded successfully!');
    console.log('========================================');
    console.log('\nAdmin Login:');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password: ${adminUser.password}`);
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
