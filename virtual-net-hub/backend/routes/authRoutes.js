const express = require('express');
const router = express.Router();
const pool = require('../db');
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin (Only if they actually provided the keys)
let firebaseApp = null;
const keyPath = path.join(__dirname, '../firebase-service-account.json');
try {
  if (fs.existsSync(keyPath)) {
    const serviceAccount = require(keyPath);
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('🔥 Firebase Admin successfully initialized!');
  } else {
    console.warn('⚠️  firebase-service-account.json not found! Firebase Auth will fail until you add it.');
  }
} catch (e) {
  console.error('Failed to initialize Firebase admin:', e);
}

// Mock OTP generation (Keeping as fallback)
const mockOtpStore = {};

router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number is required' });

  // In a real app, send OTP via SMS. Here we mock it.
  const otp = '123456';
  mockOtpStore[phone] = otp;

  res.json({ message: 'OTP sent successfully', otp: '123456 (mocked)' });
});

router.post('/verify-otp', async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });

  if (mockOtpStore[phone] === otp || otp === '123456') {
    try {
      // Check if user exists
      let result = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
      let user = result.rows[0];

      if (!user) {
        // Create user
        result = await pool.query(
          'INSERT INTO users (phone, role, created_at) VALUES ($1, $2, NOW()) RETURNING *',
          [phone, 'User']
        );
        user = result.rows[0];
      }

      // Normally return JWT here. Mocking auth token for now.
      res.json({ message: 'Login successful', user, token: `fake-jwt-token-for-${user.id}` });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.status(400).json({ error: 'Invalid OTP' });
  }
});

router.post('/firebase-login', async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) return res.status(400).json({ error: 'ID token required' });

  if (!firebaseApp) {
    return res.status(500).json({ error: 'Firebase is not mapped in backend yet. Please add firebase-service-account.json.' });
  }

  try {
    // Verify the token sent by React Native
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const phone = decodedToken.phone_number;

    if (!phone) {
      return res.status(400).json({ error: 'Token missing phone number' });
    }

    // Check if user exists in Database
    let result = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
    let user = result.rows[0];

    if (!user) {
      // Create user
      result = await pool.query(
        'INSERT INTO users (phone, role, created_at) VALUES ($1, $2, NOW()) RETURNING *',
        [phone, 'User']
      );
      user = result.rows[0];
    }

    // Create session / fake-jwt for Node.js backend
    res.json({ message: 'Firebase Login successful', user, token: `fake-jwt-token-for-${user.id}` });
  } catch (err) {
    console.error('Firebase token verification error:', err);
    res.status(401).json({ error: 'Invalid Firebase ID Token' });
  }
});

module.exports = router;
