require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
// Load Category first (required by Product's post-save hook)
require('../models/Category');
const Product = require('../models/Product');

// Mapping of folder names to product names in database
const folderToProductMap = {
  'Bangda': 'Bangda',
  'Blue_Swimming_Crab': 'Blue Swimming Crab',
  'Bombay_Ducks': 'Bombay Duck',
  'Clams': 'Clams',
  'Hilsa': 'Hilsa',
  'Lobster': 'Lobster',
  'Mud_Crabs': 'Mud Crabs',
  'Pomfret_Black': 'Pomfret Black',
  'Pomfret_White': 'Pomfret White',
  'Rawas': 'Rawas',
  'Rohu': 'Rohu',
  'Squid': 'Squid',
  'Surmai': 'Surmai',
  'Tiger_Prawns': 'Tiger Prawns',
  'White_Prawns': 'White Prawns'
};

const FISHES_DIR = path.join(__dirname, '../../Fishes');
const UPLOADS_DIR = path.join(__dirname, '../uploads/products');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Copy images and return the new file paths
const copyProductImages = (folderName, productSlug) => {
  const sourcePath = path.join(FISHES_DIR, folderName);
  const imagePaths = [];

  if (!fs.existsSync(sourcePath)) {
    console.log(`Folder not found: ${sourcePath}`);
    return imagePaths;
  }

  const files = fs.readdirSync(sourcePath);
  let imageIndex = 1;

  for (const file of files) {
    // Skip hidden files and non-image files
    if (file.startsWith('.')) continue;

    const ext = path.extname(file).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) continue;

    const sourceFile = path.join(sourcePath, file);
    const newFileName = `${productSlug}-${imageIndex}${ext}`;
    const destFile = path.join(UPLOADS_DIR, newFileName);

    try {
      fs.copyFileSync(sourceFile, destFile);
      imagePaths.push(`/uploads/products/${newFileName}`);
      console.log(`  Copied: ${file} -> ${newFileName}`);
      imageIndex++;
    } catch (err) {
      console.error(`  Error copying ${file}:`, err.message);
    }
  }

  return imagePaths;
};

const updateProductImages = async () => {
  try {
    await connectDB();

    // Ensure uploads directory exists
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    console.log('\n========================================');
    console.log('Updating Product Images');
    console.log('========================================\n');

    for (const [folderName, productName] of Object.entries(folderToProductMap)) {
      console.log(`\nProcessing: ${productName}`);

      // Find product in database
      const product = await Product.findOne({ name: productName });

      if (!product) {
        console.log(`  Product not found in database: ${productName}`);
        continue;
      }

      // Copy images for this product
      const imagePaths = copyProductImages(folderName, product.slug);

      if (imagePaths.length === 0) {
        console.log(`  No images found for: ${productName}`);
        continue;
      }

      // Update product with images
      product.image = imagePaths[0]; // Set first image as main image
      product.images = imagePaths;   // Set all images

      await product.save();
      console.log(`  Updated ${productName} with ${imagePaths.length} images`);
    }

    console.log('\n========================================');
    console.log('Product images updated successfully!');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error updating images:', error);
    process.exit(1);
  }
};

updateProductImages();
