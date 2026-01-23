const express = require('express');
const router = express.Router();
const Page = require('../models/Page');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

// Initialize default pages on server start
Page.initializeDefaultPages().catch(err => {
  console.error('Error initializing default pages:', err);
});

// @desc    Get all pages (public - only active)
// @route   GET /api/pages
// @access  Public
router.get('/', async (req, res) => {
  try {
    const pages = await Page.find({ isActive: true })
      .select('slug title metaDescription updatedAt')
      .sort('title');

    res.json({
      success: true,
      data: { pages }
    });
  } catch (error) {
    console.error('Get Pages Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching pages'
    });
  }
});

// @desc    Get page by slug (public)
// @route   GET /api/pages/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const page = await Page.getBySlug(req.params.slug);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    res.json({
      success: true,
      data: { page }
    });
  } catch (error) {
    console.error('Get Page Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching page'
    });
  }
});

// @desc    Get all pages (admin - include inactive)
// @route   GET /api/pages/admin/all
// @access  Private/Admin
router.get('/admin/all', protect, adminOnly, async (req, res) => {
  try {
    const pages = await Page.find()
      .populate('lastUpdatedBy', 'name email')
      .sort('title');

    res.json({
      success: true,
      data: { pages }
    });
  } catch (error) {
    console.error('Get Admin Pages Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching pages'
    });
  }
});

// @desc    Get single page for editing (admin)
// @route   GET /api/pages/admin/:slug
// @access  Private/Admin
router.get('/admin/:slug', protect, adminOnly, async (req, res) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug })
      .populate('lastUpdatedBy', 'name email');

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    res.json({
      success: true,
      data: { page }
    });
  } catch (error) {
    console.error('Get Admin Page Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching page'
    });
  }
});

// @desc    Update page
// @route   PUT /api/pages/:slug
// @access  Private/Admin
router.put('/:slug', protect, adminOnly, async (req, res) => {
  try {
    const { title, content, metaDescription, isActive } = req.body;

    const page = await Page.findOne({ slug: req.params.slug });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    // Update fields
    if (title) page.title = title;
    if (content !== undefined) page.content = content;
    if (metaDescription !== undefined) page.metaDescription = metaDescription;
    if (isActive !== undefined) page.isActive = isActive;
    page.lastUpdatedBy = req.user._id;

    await page.save();

    res.json({
      success: true,
      message: 'Page updated successfully',
      data: { page }
    });
  } catch (error) {
    console.error('Update Page Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating page'
    });
  }
});

// @desc    Create new page (admin)
// @route   POST /api/pages
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { slug, title, content, metaDescription } = req.body;

    // Check if slug already exists
    const existing = await Page.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A page with this slug already exists'
      });
    }

    const page = await Page.create({
      slug,
      title,
      content,
      metaDescription,
      lastUpdatedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Page created successfully',
      data: { page }
    });
  } catch (error) {
    console.error('Create Page Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating page'
    });
  }
});

// @desc    Delete page (admin)
// @route   DELETE /api/pages/:slug
// @access  Private/Admin
router.delete('/:slug', protect, adminOnly, async (req, res) => {
  try {
    const page = await Page.findOneAndDelete({ slug: req.params.slug });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found'
      });
    }

    res.json({
      success: true,
      message: 'Page deleted successfully'
    });
  } catch (error) {
    console.error('Delete Page Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting page'
    });
  }
});

module.exports = router;
