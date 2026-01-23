const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads/products');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Valid image signatures (magic bytes)
const imageSignatures = {
  'ffd8ff': 'image/jpeg',      // JPEG
  '89504e47': 'image/png',     // PNG
  '52494646': 'image/webp'     // WebP (RIFF header)
};

// Validate file signature matches declared MIME type
const validateFileSignature = (buffer, mimetype) => {
  const hex = buffer.toString('hex', 0, 4);

  for (const [signature, type] of Object.entries(imageSignatures)) {
    if (hex.startsWith(signature.toLowerCase())) {
      // For JPEG, any image/jpeg or image/jpg is valid
      if (type === 'image/jpeg' && (mimetype === 'image/jpeg' || mimetype === 'image/jpg')) {
        return true;
      }
      // For WebP, we need to check further
      if (type === 'image/webp') {
        // WebP has "WEBP" at bytes 8-11
        const webpCheck = buffer.toString('ascii', 8, 12);
        if (webpCheck === 'WEBP' && mimetype === 'image/webp') {
          return true;
        }
      }
      if (type === mimetype) {
        return true;
      }
    }
  }
  return false;
};

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate secure random filename
    const randomBytes = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    // Only allow specific extensions
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    const safeExt = allowedExtensions.includes(ext) ? ext : '.jpg';
    cb(null, `product-${Date.now()}-${randomBytes}${safeExt}`);
  }
});

// File filter - only allow images with strict validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

  // Check MIME type
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.'), false);
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    return cb(new Error('Invalid file extension. Only .jpg, .jpeg, .png, and .webp are allowed.'), false);
  }

  cb(null, true);
};

// Create multer instance with security settings
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per file
    files: 5 // Maximum 5 files per request
  }
});

// Middleware to validate file signatures after upload
const validateUploadedFiles = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  try {
    for (const file of req.files) {
      // Read first 12 bytes of file for signature check
      const buffer = Buffer.alloc(12);
      const fd = fs.openSync(file.path, 'r');
      fs.readSync(fd, buffer, 0, 12, 0);
      fs.closeSync(fd);

      if (!validateFileSignature(buffer, file.mimetype)) {
        // Delete the suspicious file
        fs.unlinkSync(file.path);
        return res.status(400).json({
          success: false,
          message: 'Invalid file content. File signature does not match declared type.'
        });
      }
    }
    next();
  } catch (error) {
    console.error('File validation error:', error);
    // Clean up any uploaded files on error
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Error validating uploaded files'
    });
  }
};

module.exports = {
  upload,
  validateUploadedFiles
};
