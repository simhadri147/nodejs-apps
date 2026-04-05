const express = require('express');
const router = express.Router();
const pool = require('../db');

// Mock Auth Middleware using query param or headers for simplicity in this MVP
const authMiddleware = (req, res, next) => {
  const userId = req.headers['user-id'] || req.query.userId;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  req.userId = parseInt(userId, 10);
  next();
};

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, phone, name, email, profile_photo, role, created_at FROM users WHERE id = $1', [req.userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  const { name, email, profile_photo } = req.body;
  try {
    // Note: COALESCE logic is used here simply or we just overwrite
    const result = await pool.query(
      'UPDATE users SET name = $1, email = $2, profile_photo = $3 WHERE id = $4 RETURNING id, phone, name, email, profile_photo, role',
      [name, email, profile_photo, req.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/my-requests', authMiddleware, async (req, res) => {
  try {
    // First, find user's phone
    const userResult = await pool.query('SELECT phone FROM users WHERE id = $1', [req.userId]);
    if (userResult.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    const phone = userResult.rows[0].phone;

    // Fetch from all service request tables concurrently
    const queries = [
      pool.query(`SELECT id, 'Aadhaar Service' as service_name, status, created_at FROM aadhaar_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'PAN Card Service' as service_name, status, created_at FROM pan_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Passport Service' as service_name, status, created_at FROM passport_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Driving Licence Service' as service_name, status, created_at FROM driving_licence_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Govt Job Application' as service_name, status, created_at FROM govt_job_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Resume Creation' as service_name, status, created_at FROM resume_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Voter ID Service' as service_name, status, created_at FROM voter_id_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, service_title as service_name, status, created_at FROM custom_service_requests WHERE mobile = $1`, [phone]),
      pool.query(`SELECT id, 'Collaboration Request' as service_name, status, created_at FROM collaboration_requests WHERE mobile = $1`, [phone])
    ];

    const results = await Promise.all(queries);
    
    // Flatten and map
    let allRequests = [];
    results.forEach(res => {
      allRequests = allRequests.concat(res.rows);
    });

    // Sort by created_at DESC
    allRequests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(allRequests);
  } catch (err) {
    console.error('My Requests Error:', err);
    res.status(500).json({ error: 'Server error while fetching requests' });
  }
});

module.exports = router;
