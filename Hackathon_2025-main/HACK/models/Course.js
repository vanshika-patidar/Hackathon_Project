const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Crop Management',
      'Livestock',
      'Organic Farming',
      'Sustainable Practices',
      'Farm Business',
      'Technology',
      'Machinery',
      'Soil Health',
      'Pest Control',
      'Other'
    ]
  },
  thumbnail: {
    type: String,
    default: 'default-course.jpg'
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  discountPrice: {
    type: Number
  },
  level: {
    type: String,
    required: [true, 'Please specify the course level'],
    enum: ['beginner', 'intermediate', 'advanced', 'all-levels']
  },
  duration: {
    type: Number,  // in minutes
    required: [true, 'Please specify the course duration']
  },
  language: {
    type: String,
    default: 'English'
  },
  topics: [
    {
      type: String,
      trim: true
    }
  ],
  requirements: [
    {
      type: String,
      trim: true
    }
  ],
  lessons: [
    {
      title: {
        type: String,
        required: true,
        trim: true
      },
      description: {
        type: String,
        trim: true
      },
      videoUrl: {
        type: String
      },
      duration: {
        type: Number  // in minutes
      },
      resources: [
        {
          title: String,
          fileUrl: String,
          fileType: String
        }
      ],
      isPreview: {
        type: Boolean,
        default: false
      }
    }
  ],
  ratings: [
    {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      comment: String,
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  averageRating: {
    type: Number,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot be more than 5']
  },
  totalStudents: {
    type: Number,
    default: 0
  },
  published: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate average rating before saving
CourseSchema.pre('save', function(next) {
  if (this.ratings.length > 0) {
    this.averageRating = this.ratings.reduce((acc, item) => item.rating + acc, 0) / this.ratings.length;
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Course', CourseSchema);