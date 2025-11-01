const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: [true, 'Please add some text'],
    trim: true,
    maxlength: [1000, 'Post cannot be more than 1000 characters']
  },
  images: [
    {
      type: String
    }
  ],
  category: {
    type: String,
    enum: ['question', 'tip', 'news', 'general', 'success_story'],
    default: 'general'
  },
  tags: [
    {
      type: String,
      trim: true
    }
  ],
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
  comments: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      text: {
        type: String,
        required: true,
        maxlength: [500, 'Comment cannot be more than 500 characters']
      },
      date: {
        type: Date,
        default: Date.now
      }
    }
  ],
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Post', PostSchema);