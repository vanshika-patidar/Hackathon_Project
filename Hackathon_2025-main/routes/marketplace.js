const express = require('express');
const router = express.Router();
const Marketplace = require('../models/Marketplace');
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

// @route   GET api/marketplace
// @desc    Get all marketplace listings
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
    
    // Filter by organic products
    if (req.query.organic) {
      query.organic = req.query.organic === 'true';
    }

    // Filter by availability
    if (req.query.available) {
      query.available = req.query.available === 'true';
    }

    const marketplace = await Marketplace.find(query)
      .populate('seller', 'name email profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: marketplace.length,
      data: marketplace
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET api/marketplace/:id
// @desc    Get marketplace item by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const item = await Marketplace.findById(req.params.id)
      .populate('seller', 'name email phone location profileImage');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Marketplace item not found' });
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Marketplace item not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/marketplace
// @desc    Create a marketplace listing
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { 
      title, 
      description, 
      category, 
      price, 
      priceUnit, 
      quantity,
      quantityUnit,
      location, 
      organic,
      certifications,
      harvestDate,
      expiryDate
    } = req.body;

    // Create new marketplace listing
    const newItem = new Marketplace({
      title,
      description,
      category,
      price,
      priceUnit,
      quantity,
      quantityUnit,
      location,
      organic,
      certifications,
      harvestDate,
      expiryDate,
      seller: req.user.id
    });

    // Save to database
    const item = await newItem.save();

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT api/marketplace/:id
// @desc    Update a marketplace listing
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let item = await Marketplace.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Marketplace item not found' });
    }

    // Check if user owns the listing
    if (item.seller.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this listing' });
    }

    // Update listing
    item = await Marketplace.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE api/marketplace/:id
// @desc    Delete a marketplace listing
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Marketplace.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Marketplace item not found' });
    }

    // Check if user owns the listing
    if (item.seller.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this listing' });
    }

    await item.remove();

    res.status(200).json({
      success: true,
      message: 'Marketplace item removed'
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/marketplace/:id/ratings
// @desc    Add rating to marketplace item
// @access  Private
router.post('/:id/ratings', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const item = await Marketplace.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Marketplace item not found' });
    }

    // Check if user has already rated
    const alreadyRated = item.ratings.find(
      r => r.user.toString() === req.user.id
    );

    if (alreadyRated) {
      return res.status(400).json({ success: false, message: 'Product already rated' });
    }

    // Add rating
    const newRating = {
      rating: Number(rating),
      comment,
      user: req.user.id
    };

    item.ratings.push(newRating);

    // Calculate average rating
    item.averageRating = item.ratings.reduce((acc, item) => item.rating + acc, 0) / item.ratings.length;

    await item.save();

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;