const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/govt-job-requests
// @desc    Submit a new govt job application request
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      user_name,
      mobile,
      job_name,
      qualification,
      document_name,
      description
    } = req.body;

    if (!user_name || !mobile || !job_name) {
      return res.status(400).json({ error: 'Please provide required fields: user_name, mobile, job_name.' });
    }

    const newRequest = await pool.query(
      `INSERT INTO govt_job_requests (
        user_name,
        mobile,
        job_name,
        qualification,
        document_name,
        description
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        user_name,
        mobile,
        job_name,
        qualification || null,
        document_name || null,
        description || null
      ]
    );

    res.status(201).json({
      message: 'Govt Job Application request submitted successfully!',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error('SERVER ERROR in Govt Job Request:', err.message);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

module.exports = router;
