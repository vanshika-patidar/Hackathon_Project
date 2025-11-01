const express = require('express');
const router = express.Router();
const Machinery = require('../models/Machinery');
const jwt = require('jsonwebtoken');

// Middleware to protect routes
const protect = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('x-auth-token');

    // Check if no token
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token, authorization denied' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add user from payload
    req.user = await require('../models/User').findById(decoded.id);
    next();
  } catch (err) {
    console.error(err.message);
    res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

// @route   GET api/machinery
// @desc    Get all machinery listings
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Build query
    let query = {};
    
    // Filter by category if provided
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // Filter by location if provided
    if (req.query.location) {
      query.location = { $regex: req.query.location, $options: 'i' };
    }
    
    // Filter by price range if provided
    if (req.query.minPrice && req.query.maxPrice) {
      query.price = { $gte: req.query.minPrice, $lte: req.query.maxPrice };
    } else if (req.query.minPrice) {
      query.price = { $gte: req.query.minPrice };
    } else if (req.query.maxPrice) {
      query.price = { $lte: req.query.maxPrice };
    }
    
    // Filter by availability
    if (req.query.availability) {
      query.availability = req.query.availability === 'true';
    }

    const machinery = await Machinery.find(query)
      .populate('owner', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: machinery.length,
      data: machinery
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET api/machinery/:id
// @desc    Get machinery by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const machinery = await Machinery.findById(req.params.id)
      .populate('owner', 'name email phone location profileImage');

    if (!machinery) {
      return res.status(404).json({ success: false, message: 'Machinery not found' });
    }

    res.status(200).json({
      success: true,
      data: machinery
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Machinery not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/machinery
// @desc    Create a machinery listing
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, category, price, priceUnit, location, specifications } = req.body;

    // Create new machinery listing
    const newMachinery = new Machinery({
      title,
      description,
      category,
      price,
      priceUnit,
      location,
      specifications,
      owner: req.user.id
    });

    // Save to database
    const machinery = await newMachinery.save();

    res.status(201).json({
      success: true,
      data: machinery
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT api/machinery/:id
// @desc    Update a machinery listing
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let machinery = await Machinery.findById(req.params.id);

    if (!machinery) {
      return res.status(404).json({ success: false, message: 'Machinery not found' });
    }

    // Check if user owns the machinery
    if (machinery.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this machinery' });
    }

    // Update machinery
    machinery = await Machinery.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: machinery
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE api/machinery/:id
// @desc    Delete a machinery listing
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const machinery = await Machinery.findById(req.params.id);

    if (!machinery) {
      return res.status(404).json({ success: false, message: 'Machinery not found' });
    }

    // Check if user owns the machinery
    if (machinery.owner.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this machinery' });
    }

    // Delete machinery
    await machinery.remove();

    res.status(200).json({
      success: true,
      message: 'Machinery removed'
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Machinery not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;