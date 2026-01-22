require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('../models/Category');
const Product = require('../models/Product');

const UPLOADS_DIR = path.join(__dirname, '../uploads/products');
const MIN_VALID_SIZE = 1000; // Minimum 1KB to be considered a valid image

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Check if image file exists and is valid (not corrupted)
const isValidImage = (imagePath) => {
  const fullPath = path.join(__dirname, '..', imagePath.replace(/^\//, ''));
  if (!fs.existsSync(fullPath)) {
    return false;
  }
  const stats = fs.statSync(fullPath);
  return stats.size >= MIN_VALID_SIZE;
};

const fixProductImages = async () => {
  try {
    await connectDB();

    console.log('\n========================================');
    console.log('Fixing Product Images');
    console.log('========================================\n');

    const products = await Product.find({});

    for (const product of products) {
      console.log(`\nChecking: ${product.name}`);

      if (!product.images || product.images.length === 0) {
        console.log('  No images found');
        continue;
      }

      // Filter out invalid/corrupted images
      const validImages = product.images.filter(img => {
        const valid = isValidImage(img);
        if (!valid) {
          console.log(`  Removing invalid image: ${img}`);
        }
        return valid;
      });

      if (validImages.length === 0) {
        console.log('  No valid images found!');
        product.image = '';
        product.images = [];
      } else if (validImages.length !== product.images.length || product.image !== validImages[0]) {
        console.log(`  Updated: ${validImages.length} valid images`);
        product.image = validImages[0];
        product.images = validImages;
      } else {
        console.log('  All images valid');
        continue;
      }

      await product.save();
      console.log(`  Saved ${product.name}`);
    }

    console.log('\n========================================');
    console.log('Product images fixed!');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error fixing images:', error);
    process.exit(1);
  }
};

fixProductImages();
