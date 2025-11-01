const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Initialize express app
const app = express();

// Middleware
app.use(express.json({ extended: false }));
app.use(cors());

// Serve static files from the 'images' directory
app.use('/images', express.static(path.join(__dirname, 'images')));

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// Serve static files from the css directory
app.use('/css', express.static(path.join(__dirname, 'css')));

// Serve static files from the js directory
app.use('/js', express.static(path.join(__dirname, 'js')));

// Define routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/machinery', require('./routes/machinery'));
app.use('/api/marketplace', require('./routes/marketplace'));
app.use('/api/courses', require('./routes/courses'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  // Set static folder
  app.use(express.static('client/build'));

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
}

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      family: 4 // Use IPv4, skip trying IPv6
    });
    console.log('MongoDB Connected...');
    return true;
  } catch (err) {
    console.error('MongoDB Connection Error:', err.message);
    console.log('Server will continue running without database functionality.');
    // Not exiting the process, allowing the server to run without database
    return false;
  }
};

// Connect to database
if (process.env.MONGO_URI) {
  connectDB();
} else {
  console.log('MongoDB connection string not provided. Running without database.');
}

// Define PORT
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));