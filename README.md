# Job Portal - Full Stack Application

A complete full-stack job portal application with authentication using JWT tokens and Google OAuth v2.

## 🏗️ Project Structure

```
Project-1/
├── backend/                 # Backend API
│   ├── config/             # Configuration files
│   │   ├── db.js          # MongoDB connection
│   │   ├── jwt.js         # JWT utilities
│   │   └── passport.js    # Google OAuth config
│   ├── controllers/        # Request handlers
│   │   └── auth.controller.js
│   ├── middleware/         # Custom middleware
│   │   └── auth.middleware.js
│   ├── models/            # Database models
│   │   └── User.model.js
│   ├── routes/            # API routes
│   │   └── auth.routes.js
│   ├── .env.example       # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── server.js          # Entry point
│
└── frontend/              # React frontend
    ├── src/
    │   ├── components/
    │   │   ├── Auth/
    │   │   │   ├── Login.jsx
    │   │   │   ├── Register.jsx
    │   │   │   ├── AuthSuccess.jsx
    │   │   │   └── Auth.css
    │   │   ├── Dashboard.jsx
    │   │   ├── Dashboard.css
    │   │   └── LandingPage.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 🚀 Features

- ✅ User Registration & Login with Email/Password
- ✅ JWT Token Authentication
- ✅ Google OAuth v2 Integration
- ✅ Protected Routes
- ✅ MongoDB Database
- ✅ Password Hashing with bcrypt
- ✅ Responsive UI Design
- ✅ Under Construction Dashboard Page

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
cd "c:\Users\Patel Kavya\Desktop\Amadox-Projects\Project-1"
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env
```

### 3. Configure Environment Variables

Edit the `backend/.env` file with your configurations:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/auth-db
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

SESSION_SECRET=your_session_secret_here_change_this

FRONTEND_URL=http://localhost:5173
```

### 4. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure OAuth consent screen
6. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
7. Copy Client ID and Client Secret to your `.env` file

### 5. MongoDB Setup

**Option A: Local MongoDB**
```bash
# Install MongoDB locally and start the service
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env` file

### 6. Frontend Setup

```bash
# Open a new terminal
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

## ▶️ Running the Application

### Start Backend Server

```bash
# In backend directory
npm run dev
# or
npm start
```

Backend will run on: `http://localhost:5000`

### Start Frontend Development Server

```bash
# In frontend directory
npm run dev
```

Frontend will run on: `http://localhost:5173`

## 📝 API Endpoints

### Authentication Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/logout` | Logout user | Yes |
| GET | `/api/auth/google` | Initiate Google OAuth | No |
| GET | `/api/auth/google/callback` | Google OAuth callback | No |

### Example API Requests

**Register User:**
```json
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Login User:**
```json
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Get Current User:**
```
GET http://localhost:5000/api/auth/me
Authorization: Bearer <your_jwt_token>
```

## 🔐 Authentication Flow

### Local Authentication (Email/Password)

1. User registers with email and password
2. Password is hashed with bcrypt
3. User data stored in MongoDB
4. JWT token generated and returned
5. Frontend stores token in localStorage
6. Token sent with each request in Authorization header

### Google OAuth Flow

1. User clicks "Continue with Google"
2. Redirected to Google OAuth consent screen
3. After approval, Google redirects to callback URL
4. Backend creates/updates user in database
5. JWT token generated and sent to frontend
6. Frontend stores token and redirects to dashboard

## 🗂️ Database Schema

### User Model

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required for local auth),
  googleId: String (for Google OAuth),
  avatar: String,
  authProvider: String (enum: ['local', 'google']),
  createdAt: Date
}
```

## 🛡️ Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ Protected API routes
- ✅ CORS configuration
- ✅ Input validation
- ✅ Secure session management

## 🎨 Frontend Routes

| Route | Component | Protected |
|-------|-----------|-----------|
| `/` | Landing Page | No |
| `/login` | Login Page | No |
| `/register` | Register Page | No |
| `/auth/success` | OAuth Success Handler | No |
| `/dashboard` | Dashboard (Under Construction) | Yes |

## 📦 Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- Passport.js (Google OAuth)
- bcryptjs
- express-session
- cors

### Frontend
- React 19
- React Router DOM
- Axios
- React Icons
- Vite

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Make sure MongoDB is running
mongod --version

# Check if MongoDB service is active
```

### Port Already in Use
```bash
# Kill process on port 5000 (Backend)
npx kill-port 5000

# Kill process on port 5173 (Frontend)
npx kill-port 5173
```

### Google OAuth Not Working
- Verify redirect URIs in Google Cloud Console
- Check Client ID and Secret in .env file
- Make sure FRONTEND_URL is correct

## 📝 Notes

- Users must register before they can login
- After successful login, users see an "Under Construction" page
- Google OAuth users are automatically registered on first login
- JWT tokens expire after 7 days (configurable in .env)

## 🔜 Future Enhancements

- Email verification
- Password reset functionality
- User profile management
- Role-based access control
- Job listing functionality
- Application management
- Admin dashboard

## 📄 License

This project is for educational purposes.

## 👨‍💻 Development

Created with ❤️ using React, Node.js, and MongoDB
