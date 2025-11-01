const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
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
    req.user = await User.findById(decoded.id);
    next();
  } catch (err) {
    console.error(err.message);
    res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

// @route   GET api/courses
// @desc    Get all courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Build query
    let query = {};
    
    // Only show published courses for public access
    query.published = true;
    
    // Filter by category if provided
    if (req.query.category) {
      query.category = req.query.category;
    }
    
    // Filter by level if provided
    if (req.query.level) {
      query.level = req.query.level;
    }
    
    // Filter by price range if provided
    if (req.query.minPrice && req.query.maxPrice) {
      query.price = { $gte: req.query.minPrice, $lte: req.query.maxPrice };
    } else if (req.query.minPrice) {
      query.price = { $gte: req.query.minPrice };
    } else if (req.query.maxPrice) {
      query.price = { $lte: req.query.maxPrice };
    }
    
    // Filter by instructor if provided
    if (req.query.instructor) {
      query.instructor = req.query.instructor;
    }

    const courses = await Course.find(query)
      .populate('instructor', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET api/courses/:id
// @desc    Get course by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name email profileImage bio expertise')
      .populate('ratings.user', 'name profileImage');

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/courses
// @desc    Create a course
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    // Check if user is a tutor
    if (req.user.userType !== 'tutor' && req.user.userType !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to create courses' });
    }

    const { 
      title, 
      description, 
      category, 
      price, 
      discountPrice,
      level,
      duration,
      language,
      topics,
      requirements
    } = req.body;

    // Create new course
    const newCourse = new Course({
      title,
      description,
      category,
      price,
      discountPrice,
      level,
      duration,
      language,
      topics,
      requirements,
      instructor: req.user.id
    });

    // Save to database
    const course = await newCourse.save();

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT api/courses/:id
// @desc    Update a course
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user owns the course
    if (course.instructor.toString() !== req.user.id && req.user.userType !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update this course' });
    }

    // Update course
    course = await Course.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/courses/:id/lessons
// @desc    Add lesson to course
// @access  Private
router.post('/:id/lessons', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user owns the course
    if (course.instructor.toString() !== req.user.id && req.user.userType !== 'admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to update this course' });
    }

    const { title, description, videoUrl, duration, resources, isPreview } = req.body;

    // Create new lesson
    const newLesson = {
      title,
      description,
      videoUrl,
      duration,
      resources,
      isPreview
    };

    // Add to lessons array
    course.lessons.push(newLesson);

    // Save to database
    await course.save();

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/courses/:id/ratings
// @desc    Add rating to course
// @access  Private
router.post('/:id/ratings', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user has already rated
    const alreadyRated = course.ratings.find(
      r => r.user.toString() === req.user.id
    );

    if (alreadyRated) {
      return res.status(400).json({ success: false, message: 'Course already rated' });
    }

    // Add rating
    const newRating = {
      rating: Number(rating),
      comment,
      user: req.user.id
    };

    course.ratings.push(newRating);

    // Calculate average rating
    course.averageRating = course.ratings.reduce((acc, item) => item.rating + acc, 0) / course.ratings.length;

    await course.save();

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST api/courses/:id/enroll
// @desc    Enroll in a course
// @access  Private
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // Check if user is already enrolled
    const user = await User.findById(req.user.id);
    
    if (!user.enrolledCourses) {
      user.enrolledCourses = [];
    }
    
    if (user.enrolledCourses.includes(course._id)) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    // Add course to user's enrolled courses
    user.enrolledCourses.push(course._id);
    await user.save();

    // Increment total students count
    course.totalStudents += 1;
    await course.save();

    res.status(200).json({
      success: true,
      message: 'Successfully enrolled in course'
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;