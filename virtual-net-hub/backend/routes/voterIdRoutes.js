const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/voter-id-requests
// @desc    Submit a new voter ID related request
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      user_name,
      mobile,
      request_type,
      document_name,
      photo_provided,
      signature_provided,
      description
    } = req.body;

    if (!user_name || !mobile || !request_type) {
      return res.status(400).json({ error: 'Please provide required fields: user_name, mobile, request_type.' });
    }

    const newRequest = await pool.query(
      `INSERT INTO voter_id_requests (
        user_name,
        mobile,
        request_type,
        document_name,
        photo_provided,
        signature_provided,
        description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        user_name,
        mobile,
        request_type,
        document_name || null,
        photo_provided || false,
        signature_provided || false,
        description || null
      ]
    );

    res.status(201).json({
      message: 'Voter ID request submitted successfully!',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error('SERVER ERROR in Voter ID Request:', err.message);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

module.exports = router;
