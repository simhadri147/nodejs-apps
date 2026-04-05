const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/resume-requests
// @desc    Submit a new resume creation request
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      user_name,
      mobile,
      email,
      qualification,
      skills,
      experience,
      document_name,
      description
    } = req.body;

    if (!user_name || !mobile || !email) {
      return res.status(400).json({ error: 'Please provide required fields: user_name, mobile, email.' });
    }

    const newRequest = await pool.query(
      `INSERT INTO resume_requests (
        user_name,
        mobile,
        email,
        qualification,
        skills,
        experience,
        document_name,
        description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        user_name,
        mobile,
        email,
        qualification || null,
        skills || null,
        experience || null,
        document_name || null,
        description || null
      ]
    );

    res.status(201).json({
      message: 'Resume Creation request submitted successfully!',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error('SERVER ERROR in Resume Request:', err.message);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

module.exports = router;
