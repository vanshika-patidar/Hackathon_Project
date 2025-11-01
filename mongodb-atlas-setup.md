# MongoDB Atlas Setup Guide for KrishiLink

This guide will walk you through setting up a MongoDB Atlas database for the KrishiLink application. MongoDB Atlas is a cloud-based database service that provides a free tier suitable for development and small applications.

## Step 1: Create a MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up for a free account
2. Complete the registration process with your email and password

## Step 2: Create a New Cluster

1. After logging in, click on "Build a Database"
2. Choose the "FREE" tier option
3. Select your preferred cloud provider (AWS, Google Cloud, or Azure) and region (choose one closest to your users)
4. Click "Create Cluster" (this may take a few minutes to provision)

## Step 3: Set Up Database Access

1. In the left sidebar, click on "Database Access" under the Security section
2. Click "Add New Database User"
3. Choose "Password" as the authentication method
4. Enter a username (e.g., "KrishiLink") and a secure password
5. Set user privileges to "Read and Write to Any Database"
6. Click "Add User"

## Step 4: Configure Network Access

1. In the left sidebar, click on "Network Access" under the Security section
2. Click "Add IP Address"
3. For development purposes, you can click "Allow Access from Anywhere" (0.0.0.0/0)
   - Note: For production, you should restrict this to specific IP addresses
4. Click "Confirm"

## Step 5: Get Your Connection String

1. In the left sidebar, click on "Database" under the Deployment section
2. Click "Connect" on your cluster
3. Select "Connect your application"
4. Copy the connection string provided
5. Replace `<password>` with the password you created for your database user

## Step 6: Update Your .env File

1. Open the `.env` file in your KrishiLink project
2. Update the `MONGO_URI` variable with your connection string:

```
MONGO_URI=mongodb+srv://<username>:<password>@<clustername>.mongodb.net/KrishiLink?retryWrites=true&w=majority
```

Replace `<username>`, `<password>`, and `<clustername>` with your actual values.

## Step 7: Test the Connection

1. Start your application with `npm start`
2. Check the console logs to confirm that "MongoDB Connected..." appears
3. Try registering a new user to test that data is being stored in your database

## Viewing Your Data

1. In MongoDB Atlas, go to the "Collections" tab on your cluster
2. You should see the "KrishiLink" database and collections for users and other data
3. You can view, query, and manage your data directly from this interface

## Troubleshooting

If you encounter connection issues:

1. Verify that your IP address is allowed in the Network Access settings
2. Check that your username and password are correct in the connection string
3. Ensure that your cluster is fully provisioned and running
4. Check for any typos in your connection string

With this setup, your KrishiLink application will now use a real MongoDB database in the cloud, allowing you to store and retrieve user data reliably.