const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User.model');

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const googleCallbackUrl = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';

// Debug log (remove in production)
console.log('Google OAuth Config:', {
  hasClientId: !!googleClientId,
  hasClientSecret: !!googleClientSecret,
  callbackUrl: googleCallbackUrl
});

if (!googleClientId || !googleClientSecret) {
  console.warn('WARNING: Google OAuth credentials not configured. Google Sign-In will not work.');
  console.warn('Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file');
  module.exports = passport;
  return;
}

passport.use(
  new GoogleStrategy(
    {
      clientID: googleClientId,
      clientSecret: googleClientSecret,
      callbackURL: googleCallbackUrl,
      scope: ['profile', 'email']
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;

        // Check if user already exists with Google ID
        let user = await User.findOne({ googleId: profile.id });

        if (user) {
          // Check if email is verified
          if (!user.isEmailVerified) {
            return done(null, false, { message: 'Please verify your email before logging in.' });
          }
          return done(null, user);
        }

        // Check if user exists with same email (must be registered first)
        user = await User.findOne({ email });

        if (!user) {
          // User doesn't exist - they must register first
          return done(null, false, { 
            message: 'No account found. Please register first before using Google Sign-In.' 
          });
        }

        // Check if email is verified
        if (!user.isEmailVerified) {
          return done(null, false, { 
            message: 'Please verify your email before logging in with Google.' 
          });
        }

        // User exists and email is verified - link Google account
        user.googleId = profile.id;
        user.authProvider = 'google';
        user.avatar = profile.photos[0]?.value || '';
        await user.save();
        
        return done(null, user);
      } catch (error) {
        console.error('Google OAuth error:', error);
        done(error, null);
      }
    }
  )
);

module.exports = passport;
