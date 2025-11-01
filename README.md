# KrishiLink - A Community for Farmers

KrishiLink is a comprehensive web platform designed to connect farmers, buyers, tutors, and agricultural enthusiasts. The platform provides a range of services including machinery rental, marketplace for agricultural products, community engagement, tutoring services, and educational courses.

## 🌾 Features

- **Machinery Rental**: Browse and rent agricultural machinery and equipment
- **Marketplace**: Buy and sell agricultural products and produce
- **Community Feed**: Connect with other farmers, share posts, and engage with the community
- **Tutors**: Find agricultural tutors and experts for personalized guidance
- **Courses**: Access educational courses on various farming techniques and topics
- **User Profiles**: Create and manage profiles with different user types (farmer, buyer, tutor, admin)
- **Authentication**: Secure user registration and login with JWT authentication
- **Weather Information**: Real-time weather updates for farmers

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database (with Mongoose ODM)
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **HTML5** - Structure
- **CSS3** - Styling (with responsive design)
- **JavaScript** - Client-side functionality
- **Font Awesome** - Icons

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** (Node Package Manager)
- **MongoDB Atlas account** (or local MongoDB instance)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HACK
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory and add the following:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=30d
   PORT=5000
   NODE_ENV=development
   ```
   
   For detailed MongoDB Atlas setup instructions, see [mongodb-atlas-setup.md](./mongodb-atlas-setup.md)

4. **Test MongoDB connection** (optional)
   ```bash
   node test-mongodb-connection.js
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   
   The server will run on `http://localhost:5000` (or the PORT specified in .env)

## 📁 Project Structure

```
HACK/
├── css/                    # Stylesheets
│   ├── auth.css           # Authentication page styles
│   ├── profile-modal.css  # Profile modal styles
│   ├── responsive.css     # Responsive design styles
│   └── styles.css         # Main stylesheet
├── images/                 # Image assets
├── images1/                # Additional image assets
├── js/                     # Client-side JavaScript
│   ├── auth.js            # Authentication logic
│   ├── feed.js            # Community feed functionality
│   ├── profile.js         # Profile management
│   ├── weather.js         # Weather integration
│   └── ...
├── models/                 # Mongoose models
│   ├── User.js            # User model
│   ├── Post.js            # Post model
│   ├── Course.js          # Course model
│   ├── Machinery.js       # Machinery model
│   └── Marketplace.js     # Marketplace model
├── routes/                 # API routes
│   ├── auth.js            # Authentication routes
│   ├── posts.js           # Community posts routes
│   ├── courses.js         # Courses routes
│   ├── machinery.js       # Machinery routes
│   └── marketplace.js     # Marketplace routes
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a new post
- `PUT /api/posts/:id` - Update a post
- `DELETE /api/posts/:id` - Delete a post

### Machinery
- `GET /api/machinery` - Get all machinery listings
- `POST /api/machinery` - Create a machinery listing
- `GET /api/machinery/:id` - Get specific machinery details

### Marketplace
- `GET /api/marketplace` - Get all marketplace listings
- `POST /api/marketplace` - Create a marketplace listing
- `GET /api/marketplace/:id` - Get specific marketplace item

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create a course
- `GET /api/courses/:id` - Get specific course details

## 👥 User Types

The platform supports multiple user types:
- **Farmer** - Default user type for farmers
- **Buyer** - For users purchasing products
- **Tutor** - For agricultural experts providing guidance
- **Admin** - Platform administrators

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Secure API endpoints with authentication middleware
- CORS configuration for cross-origin requests

## 🧪 Testing

A testing checklist is available in [testing_checklist.md](./testing_checklist.md). You can also use the test dashboard at `test-dashboard.html`.

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |
| `JWT_EXPIRE` | JWT token expiration time | No (default: 30d) |
| `PORT` | Server port | No (default: 5000) |
| `NODE_ENV` | Environment mode | No (development/production) |

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify your MongoDB Atlas cluster is running
- Check that your IP address is whitelisted in Network Access
- Ensure the connection string in `.env` is correct
- See [README-MONGODB.md](./README-MONGODB.md) for more details

### Server Issues
- Ensure all dependencies are installed: `npm install`
- Check that the PORT is not already in use
- Verify all environment variables are set correctly

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

For more detailed MongoDB setup instructions, please refer to [mongodb-atlas-setup.md](./mongodb-atlas-setup.md) and [README-MONGODB.md](./README-MONGODB.md).

