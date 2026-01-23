const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const PriceHistory = require('../models/PriceHistory');
const path = require('path');
const fs = require('fs');

// ============== PRODUCT MANAGEMENT ==============

// @desc    Create new product
// @route   POST /api/admin/products
// @access  Admin
const createProduct = async (req, res) => {
  try {
    const productData = req.body;

    // Parse processingOptions if it's a JSON string
    if (productData.processingOptions && typeof productData.processingOptions === 'string') {
      try {
        productData.processingOptions = JSON.parse(productData.processingOptions);
      } catch (e) {
        console.error('Error parsing processingOptions:', e);
      }
    }

    // Handle multiple image uploads (1-5 images required)
    if (req.files && req.files.length > 0) {
      const imagePaths = req.files.map(file => `/uploads/products/${file.filename}`);
      productData.images = imagePaths;
      productData.image = imagePaths[0]; // Set first image as main image
    } else {
      return res.status(400).json({
        success: false,
        message: 'At least one image is required'
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 5 images allowed'
      });
    }

    const product = await Product.create(productData);

    // Update category product count
    await Category.updateProductCount(product.category);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Create Product Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating product'
    });
  }
};

// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Admin
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Parse processingOptions if it's a JSON string
    if (updates.processingOptions && typeof updates.processingOptions === 'string') {
      try {
        updates.processingOptions = JSON.parse(updates.processingOptions);
      } catch (e) {
        console.error('Error parsing processingOptions:', e);
      }
    }

    const oldProduct = await Product.findById(id);
    if (!oldProduct) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Handle multiple image uploads
    if (req.files && req.files.length > 0) {
      const newImagePaths = req.files.map(file => `/uploads/products/${file.filename}`);

      // Parse existing images to keep (sent as JSON string or array)
      let existingImages = [];
      if (updates.existingImages) {
        try {
          existingImages = typeof updates.existingImages === 'string'
            ? JSON.parse(updates.existingImages)
            : updates.existingImages;
        } catch (e) {
          existingImages = [];
        }
      }

      // Combine existing and new images (max 5)
      const allImages = [...existingImages, ...newImagePaths].slice(0, 5);

      if (allImages.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one image is required'
        });
      }

      updates.images = allImages;
      updates.image = allImages[0];

      // Delete old images that are no longer used
      const imagesToDelete = (oldProduct.images || []).filter(img => !allImages.includes(img));
      for (const img of imagesToDelete) {
        const imgPath = path.join(__dirname, '..', img);
        if (fs.existsSync(imgPath)) {
          try {
            fs.unlinkSync(imgPath);
          } catch (e) {
            console.log('Could not delete old image:', img);
          }
        }
      }

      delete updates.existingImages;
    } else if (updates.existingImages) {
      // No new files, but might have reordered/removed existing images
      let existingImages = [];
      try {
        existingImages = typeof updates.existingImages === 'string'
          ? JSON.parse(updates.existingImages)
          : updates.existingImages;
      } catch (e) {
        existingImages = oldProduct.images || [];
      }

      if (existingImages.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one image is required'
        });
      }

      updates.images = existingImages.slice(0, 5);
      updates.image = existingImages[0];

      // Delete removed images
      const imagesToDelete = (oldProduct.images || []).filter(img => !existingImages.includes(img));
      for (const img of imagesToDelete) {
        const imgPath = path.join(__dirname, '..', img);
        if (fs.existsSync(imgPath)) {
          try {
            fs.unlinkSync(imgPath);
          } catch (e) {
            console.log('Could not delete old image:', img);
          }
        }
      }

      delete updates.existingImages;
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    }).populate('category', 'name slug');

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      io.emitProductUpdate(product);
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Update Product Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating product'
    });
  }
};

// @desc    Update product inventory (stock and price)
// @route   PUT /api/admin/products/:id/inventory
// @access  Admin
const updateInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock, price, reason = 'daily_update', note = '' } = req.body;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Log price history if price changed
    if (price !== undefined && price !== product.price) {
      await PriceHistory.logPriceChange(
        product,
        price,
        stock !== undefined ? stock : product.stock,
        req.user._id,
        reason,
        note
      );
    }

    // Update product
    if (price !== undefined) product.price = price;
    if (stock !== undefined) {
      product.stock = stock;
      product.isAvailable = stock > 0;
    }

    await product.save();

    // Emit real-time updates
    const io = req.app.get('io');
    if (io) {
      if (price !== undefined) {
        io.emitPriceUpdate(product._id, price);
      }
      if (stock !== undefined) {
        io.emitInventoryUpdate(product._id, stock);

        // Alert if low stock
        if (stock > 0 && stock <= product.lowStockThreshold) {
          io.emitLowStock(product);
        }
      }
    }

    res.json({
      success: true,
      message: 'Inventory updated successfully',
      data: { product }
    });
  } catch (error) {
    console.error('Update Inventory Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating inventory'
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Admin
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Soft delete - just mark as inactive
    product.isActive = false;
    await product.save();

    // Update category count
    await Category.updateProductCount(product.category);

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete Product Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product'
    });
  }
};

// @desc    Get low stock products
// @route   GET /api/admin/products/low-stock
// @access  Admin
const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    })
      .populate('category', 'name')
      .sort({ stock: 1 });

    res.json({
      success: true,
      data: { products }
    });
  } catch (error) {
    console.error('Get Low Stock Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching low stock products'
    });
  }
};

// ============== CATEGORY MANAGEMENT ==============

// @desc    Create category
// @route   POST /api/admin/categories
// @access  Admin
const createCategory = async (req, res) => {
  try {
    const category = await Category.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category }
    });
  } catch (error) {
    console.error('Create Category Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating category'
    });
  }
};

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Admin
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { category }
    });
  } catch (error) {
    console.error('Update Category Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating category'
    });
  }
};

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
// @access  Admin
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has products
    const productCount = await Product.countDocuments({ category: id, isActive: true });

    if (productCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${productCount} active products`
      });
    }

    const category = await Category.findByIdAndUpdate(id, { isActive: false });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete Category Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting category'
    });
  }
};

// ============== ORDER MANAGEMENT ==============

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
// @access  Admin
const getAllOrders = async (req, res) => {
  try {
    const { status, paymentStatus, startDate, endDate, page = 1, limit = 20 } = req.query;

    const orders = await Order.getAllOrders(
      { status, paymentStatus, startDate, endDate },
      page,
      limit
    );

    const total = await Order.countDocuments();

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get All Orders Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note = '' } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await order.updateStatus(status, note, req.user._id);

    // Emit real-time update to customer
    const io = req.app.get('io');
    if (io) {
      io.emitOrderStatusUpdate(order.user.toString(), order);
    }

    res.json({
      success: true,
      message: 'Order status updated',
      data: { order }
    });
  } catch (error) {
    console.error('Update Order Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status'
    });
  }
};

// ============== DASHBOARD STATS ==============

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard/stats
// @access  Admin
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Parallel queries for stats
    const [
      totalProducts,
      activeProducts,
      lowStockCount,
      totalOrders,
      todayOrders,
      monthOrders,
      totalUsers,
      pendingOrders,
      revenueStats
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true, isAvailable: true }),
      Product.countDocuments({
        isActive: true,
        $expr: { $lte: ['$stock', '$lowStockThreshold'] }
      }),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ createdAt: { $gte: thisMonth } }),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments({ status: 'placed', 'payment.status': 'completed' }),
      Order.aggregate([
        { $match: { 'payment.status': 'completed' } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$pricing.total' },
            monthRevenue: {
              $sum: {
                $cond: [
                  { $gte: ['$createdAt', thisMonth] },
                  '$pricing.total',
                  0
                ]
              }
            },
            todayRevenue: {
              $sum: {
                $cond: [
                  { $gte: ['$createdAt', today] },
                  '$pricing.total',
                  0
                ]
              }
            }
          }
        }
      ])
    ]);

    const revenue = revenueStats[0] || { totalRevenue: 0, monthRevenue: 0, todayRevenue: 0 };

    // Recent orders
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        products: {
          total: totalProducts,
          active: activeProducts,
          lowStock: lowStockCount
        },
        orders: {
          total: totalOrders,
          today: todayOrders,
          thisMonth: monthOrders,
          pending: pendingOrders
        },
        revenue: {
          total: revenue.totalRevenue,
          thisMonth: revenue.monthRevenue,
          today: revenue.todayRevenue
        },
        users: {
          total: totalUsers
        },
        recentOrders
      }
    });
  } catch (error) {
    console.error('Get Dashboard Stats Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats'
    });
  }
};

// @desc    Upload product images (1-5)
// @route   POST /api/admin/upload
// @access  Admin
const uploadImage = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    const imageUrls = req.files.map(file => `/uploads/products/${file.filename}`);

    res.json({
      success: true,
      data: { imageUrls }
    });
  } catch (error) {
    console.error('Upload Image Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading images'
    });
  }
};

// ============== CUSTOMER MANAGEMENT ==============

// @desc    Get all customers
// @route   GET /api/admin/customers
// @access  Admin
const getAllCustomers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status = 'all',
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { role: 'customer' };

    // Search by name, email, or phone
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (Number(page) - 1) * Number(limit);

    const [customers, total] = await Promise.all([
      User.find(query)
        .select('-password -phoneOTP -cart -wishlist')
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query)
    ]);

    // Get order counts for each customer
    const customersWithStats = await Promise.all(
      customers.map(async (customer) => {
        const orderCount = await Order.countDocuments({ user: customer._id });
        const totalSpent = await Order.aggregate([
          { $match: { user: customer._id, 'payment.status': 'completed' } },
          { $group: { _id: null, total: { $sum: '$pricing.total' } } }
        ]);

        return {
          ...customer.toObject(),
          orderCount,
          totalSpent: totalSpent[0]?.total || 0
        };
      })
    );

    res.json({
      success: true,
      data: {
        customers: customersWithStats,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
          limit: Number(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get All Customers Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customers'
    });
  }
};

// @desc    Get customer by ID
// @route   GET /api/admin/customers/:id
// @access  Admin
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await User.findById(id)
      .select('-password -phoneOTP')
      .populate('orderHistory');

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Get customer's orders with details
    const orders = await Order.find({ user: id })
      .sort({ createdAt: -1 })
      .limit(10);

    // Calculate stats
    const stats = await Order.aggregate([
      { $match: { user: customer._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
          },
          totalSpent: {
            $sum: { $cond: [{ $eq: ['$payment.status', 'completed'] }, '$pricing.total', 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        customer,
        recentOrders: orders,
        stats: stats[0] || { totalOrders: 0, completedOrders: 0, totalSpent: 0 }
      }
    });
  } catch (error) {
    console.error('Get Customer By ID Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customer'
    });
  }
};

// @desc    Update customer status (activate/deactivate)
// @route   PUT /api/admin/customers/:id/status
// @access  Admin
const updateCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const customer = await User.findById(id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    if (customer.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify admin status'
      });
    }

    customer.isActive = isActive;
    await customer.save();

    res.json({
      success: true,
      message: `Customer ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { customer }
    });
  } catch (error) {
    console.error('Update Customer Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating customer status'
    });
  }
};

// @desc    Get customer statistics
// @route   GET /api/admin/customers/stats
// @access  Admin
const getCustomerStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

    const [
      totalCustomers,
      activeCustomers,
      newCustomersToday,
      newCustomersThisMonth,
      newCustomersLastMonth
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'customer', isActive: true }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: today } }),
      User.countDocuments({ role: 'customer', createdAt: { $gte: thisMonth } }),
      User.countDocuments({
        role: 'customer',
        createdAt: { $gte: lastMonth, $lt: thisMonth }
      })
    ]);

    // Top customers by order value
    const topCustomers = await Order.aggregate([
      { $match: { 'payment.status': 'completed' } },
      {
        $group: {
          _id: '$user',
          totalSpent: { $sum: '$pricing.total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'customer'
        }
      },
      { $unwind: '$customer' },
      {
        $project: {
          _id: '$customer._id',
          name: '$customer.name',
          email: '$customer.email',
          totalSpent: 1,
          orderCount: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        total: totalCustomers,
        active: activeCustomers,
        inactive: totalCustomers - activeCustomers,
        newToday: newCustomersToday,
        newThisMonth: newCustomersThisMonth,
        newLastMonth: newCustomersLastMonth,
        growthRate: newCustomersLastMonth > 0
          ? Math.round(((newCustomersThisMonth - newCustomersLastMonth) / newCustomersLastMonth) * 100)
          : 100,
        topCustomers
      }
    });
  } catch (error) {
    console.error('Get Customer Stats Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customer statistics'
    });
  }
};

module.exports = {
  // Products
  createProduct,
  updateProduct,
  updateInventory,
  deleteProduct,
  getLowStockProducts,
  uploadImage,

  // Categories
  createCategory,
  updateCategory,
  deleteCategory,

  // Orders
  getAllOrders,
  updateOrderStatus,

  // Dashboard
  getDashboardStats,

  // Customers
  getAllCustomers,
  getCustomerById,
  updateCustomerStatus,
  getCustomerStats
};
