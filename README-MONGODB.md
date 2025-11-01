# FarmerEdu MongoDB Atlas Integration

This README provides instructions for setting up and testing the MongoDB Atlas integration for the FarmerEdu application.

## What Has Been Done

1. Updated the server.js file with improved MongoDB connection handling
2. Created a detailed MongoDB Atlas setup guide (mongodb-atlas-setup.md)
3. Updated the .env file with a template MongoDB Atlas connection string
4. Created a test script to verify MongoDB connection and user registration

## How to Set Up MongoDB Atlas

Follow the detailed instructions in the `mongodb-atlas-setup.md` file to:

1. Create a MongoDB Atlas account
2. Set up a free cluster
3. Configure database access (username and password)
4. Set up network access
5. Get your connection string
6. Update the .env file with your connection string

## Testing the MongoDB Connection

After setting up MongoDB Atlas and updating your .env file, you can test the connection using the provided test script:

```bash
node test-mongodb-connection.js
```

This script will:
- Test the connection to your MongoDB Atlas database
- Create a test user (if one doesn't already exist)
- Display information about the database connection

If the test is successful, you should see "MongoDB Connected Successfully!" and other success messages.

## Starting the Application

Once your MongoDB Atlas connection is working, you can start the application:

```bash
node server.js
```

The application will now use your MongoDB Atlas database for storing user data and other information.

## Troubleshooting

If you encounter connection issues:

1. Check that your MongoDB Atlas cluster is running
2. Verify that your IP address is allowed in the Network Access settings
3. Ensure your username and password are correct in the connection string
4. Check the console logs for specific error messages

## Next Steps

With MongoDB Atlas properly configured, you can now:

1. Register new users through the application
2. Log in with existing user credentials
3. Store and retrieve data from the database
4. Perform real-world testing of the application's functionality