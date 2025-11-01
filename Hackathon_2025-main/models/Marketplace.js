const mongoose = require('mongoose');

const MarketplaceSchema = new mongoose.Schema({
  seller: {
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
      'Crops',
      'Fruits',
      'Vegetables',
      'Dairy',
      'Livestock',
      'Seeds',
      'Fertilizers',
      'Organic Products',
      'Other'
    ]
  },
  images: [
    {
      type: String,
      default: 'default-product.jpg'
    }
  ],
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  priceUnit: {
    type: String,
    required: [true, 'Please specify the price unit'],
    enum: ['per_kg', 'per_lb', 'per_ton', 'per_item', 'per_dozen', 'per_box', 'per_batch']
  },
  quantity: {
    type: Number,
    required: [true, 'Please add quantity available']
  },
  quantityUnit: {
    type: String,
    required: [true, 'Please specify the quantity unit'],
    enum: ['kg', 'lb', 'ton', 'item', 'dozen', 'box', 'batch']
  },
  location: {
    type: String,
    required: [true, 'Please add a location']
  },
  organic: {
    type: Boolean,
    default: false
  },
  certifications: [
    {
      type: String,
      trim: true
    }
  ],
  harvestDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  available: {
    type: Boolean,
    default: true
  },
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
MarketplaceSchema.pre('save', function(next) {
  if (this.ratings.length > 0) {
    this.averageRating = this.ratings.reduce((acc, item) => item.rating + acc, 0) / this.ratings.length;
  }
  next();
});

module.exports = mongoose.model('Marketplace', MarketplaceSchema);