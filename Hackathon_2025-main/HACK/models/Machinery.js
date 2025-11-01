const mongoose = require('mongoose');

const MachinerySchema = new mongoose.Schema({
  owner: {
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
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: [
      'Tractors',
      'Harvesters',
      'Seeders',
      'Irrigation',
      'Sprayers',
      'Tillage',
      'Hay & Forage',
      'Other'
    ]
  },
  images: [
    {
      type: String,
      default: 'default-machinery.jpg'
    }
  ],
  price: {
    type: Number,
    required: [true, 'Please add a rental price']
  },
  priceUnit: {
    type: String,
    required: [true, 'Please specify the price unit'],
    enum: ['hour', 'day', 'week', 'month', 'season']
  },
  location: {
    type: String,
    required: [true, 'Please add a location']
  },
  specifications: {
    type: Object,
    default: {}
  },
  availability: {
    type: Boolean,
    default: true
  },
  bookedDates: [
    {
      startDate: Date,
      endDate: Date,
      bookedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate average rating before saving
MachinerySchema.pre('save', function(next) {
  if (this.ratings.length > 0) {
    this.averageRating = this.ratings.reduce((acc, item) => item.rating + acc, 0) / this.ratings.length;
  }
  next();
});

module.exports = mongoose.model('Machinery', MachinerySchema);