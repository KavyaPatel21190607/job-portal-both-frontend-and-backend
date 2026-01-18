# Email Verification Setup Guide

## 📧 Email Configuration for Gmail

To enable email verification, you need to set up Gmail App Password:

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/
2. Navigate to **Security**
3. Under "Signing in to Google", select **2-Step Verification**
4. Follow the steps to turn on 2-Step Verification

### Step 2: Generate App Password

1. Go to App Passwords: https://myaccount.google.com/apppasswords
2. Select app: **Mail**
3. Select device: **Other (Custom name)**
4. Enter name: **Job Portal**
5. Click **Generate**
6. Copy the 16-character password (without spaces)

### Step 3: Update .env File

Open `backend/.env` and update these values:

```env
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_character_app_password
```

## 🔧 Alternative Email Services

### Using Outlook/Hotmail

```env
EMAIL_SERVICE=hotmail
EMAIL_USER=your_email@outlook.com
EMAIL_PASSWORD=your_password
```

### Using Custom SMTP

```env
EMAIL_SERVICE=smtp
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_USER=your_email@example.com
EMAIL_PASSWORD=your_password
```

## ✅ New Authentication Flow

### Registration Process

1. **User registers** with name, email, and password
2. **Verification email sent** to user's inbox
3. **User clicks verification link** in email
4. **Email verified** → User can now login
5. **Welcome email sent** confirming verification

### Login Process

1. **User attempts login**
2. **System checks** if email is verified
3. If **NOT verified**: Login blocked with message
4. If **verified**: Login successful

### Google OAuth Process

1. **User clicks "Continue with Google"**
2. **System checks** if user exists in database
3. If **user doesn't exist**: Redirect to register first
4. If **email not verified**: Login blocked
5. If **user exists and verified**: Login successful

## 🚫 Security Features

### No Auto-Registration
- Google OAuth will NOT create new accounts automatically
- Users MUST register through the normal flow first
- This prevents unauthorized access via Google

### Bot Prevention
- Email verification required before login
- Verification links expire after 24 hours
- Only verified emails can access the platform

## 🔗 API Endpoints

### POST /api/auth/register
Register new user and send verification email

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful! Please check your email to verify your account.",
  "email": "john@example.com"
}
```

### GET /api/auth/verify-email/:token
Verify email with token from email link

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully! You can now log in.",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "isEmailVerified": true
  }
}
```

### POST /api/auth/resend-verification
Resend verification email

**Request:**
```json
{
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Verification email sent! Please check your inbox."
}
```

### POST /api/auth/login
Login with email and password (requires verified email)

**Request:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (Unverified):**
```json
{
  "success": false,
  "message": "Please verify your email before logging in. Check your inbox for the verification link.",
  "needsVerification": true
}
```

**Response (Verified):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "isEmailVerified": true
  }
}
```

## 📱 Frontend Routes

- `/register` - Registration page
- `/login` - Login page
- `/verify-email?token=xxx` - Email verification page
- `/dashboard` - Protected dashboard (requires verified email)

## 🧪 Testing

### Install Dependencies

```bash
cd backend
npm install
```

### Start Server

```bash
npm start
```

### Test Registration Flow

1. Register a new account
2. Check your email inbox
3. Click verification link
4. You'll be redirected and auto-logged in
5. Access dashboard

### Test Login Flow

1. Try logging in before verification → Blocked
2. Verify email first
3. Try logging in again → Success

### Test Google OAuth

1. Register normally and verify email
2. Click "Continue with Google" → Success
3. Try Google login without registering first → Blocked

## ⚠️ Important Notes

- **Verification links expire after 24 hours**
- **Delete `.env` from git before pushing** (already in .gitignore)
- **Never commit real email credentials** to version control
- **Use environment variables** in production
- **Set up proper SMTP** service for production (not Gmail)

## 🐛 Troubleshooting

### Email Not Sending

1. Check Gmail App Password is correct
2. Verify 2-Step Verification is enabled
3. Check backend console for error messages
4. Try generating a new App Password

### Verification Link Not Working

1. Check if link has expired (24 hours)
2. Request new verification email
3. Check token in URL is complete

### Google OAuth Fails

1. Verify Google Client ID and Secret in .env
2. Check callback URL matches Google Console
3. Ensure user is registered first
4. Verify email is verified

## 📚 Database Schema Updates

### User Model Fields

```javascript
{
  isEmailVerified: Boolean,          // false by default
  emailVerificationToken: String,    // random token
  emailVerificationExpires: Date,    // 24 hours from creation
}
```

## 🎯 Production Recommendations

1. **Use professional email service** (SendGrid, AWS SES, Mailgun)
2. **Set up email templates** with your branding
3. **Add rate limiting** to prevent spam
4. **Monitor email delivery** rates
5. **Set up email logs** for debugging
6. **Add CAPTCHA** to registration form
7. **Implement password reset** flow
