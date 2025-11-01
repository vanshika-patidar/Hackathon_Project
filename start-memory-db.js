/**
 * In-Memory MongoDB Server for FarmerEdu
 * 
 * This script starts an in-memory MongoDB server for development and testing.
 * It doesn't require a MongoDB installation or MongoDB Atlas account.
 */

const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Start in-memory MongoDB server
async function startMemoryServer() {
  console.log('Starting in-memory MongoDB server...');
  
  try {
    // Create MongoDB Memory Server instance
    const mongod = await MongoMemoryServer.create({
      instance: {
        dbName: 'krishilink',
        port: 27017 // Use the default MongoDB port
      }
    });
    
    // Get the connection string
    const uri = mongod.getUri();
    console.log(`\n✅ In-memory MongoDB server started!`);
    console.log(`URI: ${uri}`);
    
    // Update .env file with the connection string
    const envPath = path.join(__dirname, '.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    // Replace the MONGO_URI line
    envContent = envContent.replace(
      /MONGO_URI=.*/,
      `MONGO_URI=${uri}`
    );
    
    fs.writeFileSync(envPath, envContent);
    console.log('\n✅ .env file updated with in-memory MongoDB connection string');
    
    console.log('\n🚀 You can now start your application with:');
    console.log('node server.js');
    
    console.log('\n⚠️ Note: This in-memory database will be lost when the process exits.');
    console.log('For persistent storage, set up MongoDB Atlas as described in mongodb-atlas-setup.md');
    
    // Keep the process running to keep the database alive
    console.log('\n📌 Press Ctrl+C to stop the in-memory MongoDB server and exit');
    
    // Handle process termination
    process.on('SIGINT', async () => {
      await mongod.stop();
      console.log('\n🛑 In-memory MongoDB server stopped');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Error starting in-memory MongoDB server:', error.message);
    process.exit(1);
  }
}

// Run the server
startMemoryServer();