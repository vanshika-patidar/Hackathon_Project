/**
 * MongoDB Connection Test Script for FarmerEdu
 * 
 * This script tests the connection to MongoDB Atlas and creates a test user
 * to verify that the database is working correctly.
 */

const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

// Test user data
const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '1234567890',
  password: 'password123',
  userType: 'farmer'
};

// Function to test MongoDB connection
async function testMongoDBConnection() {
  console.log('Testing MongoDB connection...');
  
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4
    });
    
    console.log('✅ MongoDB Connected Successfully!');
    
    // Check if test user already exists
    const existingUser = await User.findOne({ email: testUser.email });
    
    if (existingUser) {
      console.log('✅ Test user already exists in the database.');
      console.log('User details:', {
        name: existingUser.name,
        email: existingUser.email,
        userType: existingUser.userType,
        createdAt: existingUser.createdAt
      });
    } else {
      // Create a test user
      console.log('Creating test user...');
      const user = new User(testUser);
      await user.save();
      console.log('✅ Test user created successfully!');
    }
    
    // Count total users in the database
    const userCount = await User.countDocuments();
    console.log(`Total users in database: ${userCount}`);
    
    console.log('\n✅ All tests passed! Your MongoDB Atlas connection is working correctly.');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.error('\nPlease check your connection string in the .env file and make sure:');
    console.error('1. You have created a MongoDB Atlas account and cluster');
    console.error('2. You have configured the correct username and password');
    console.error('3. You have allowed access from your IP address');
    console.error('\nSee mongodb-atlas-setup.md for detailed instructions.');
  } finally {
    // Close the connection
    if (mongoose.connection.readyState) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed.');
    }
    process.exit(0);
  }
}

// Run the test
testMongoDBConnection();