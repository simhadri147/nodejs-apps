const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/driving-licence-requests
// @desc    Submit a new driving licence related request (LLR, DL, Slot, etc)
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      user_name,
      mobile,
      service_type,
      vehicle_type,
      document_name,
      photo_provided,
      signature_provided,
      slot_date,
      description
    } = req.body;

    if (!user_name || !mobile || !service_type) {
      return res.status(400).json({ error: 'Please provide required fields: user_name, mobile, service_type.' });
    }

    const newRequest = await pool.query(
      `INSERT INTO driving_licence_requests (
        user_name,
        mobile,
        service_type,
        vehicle_type,
        document_name,
        photo_provided,
        signature_provided,
        slot_date,
        description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        user_name,
        mobile,
        service_type,
        vehicle_type || null,
        document_name || null,
        photo_provided || false,
        signature_provided || false,
        slot_date || null,
        description || null
      ]
    );

    res.status(201).json({
      message: 'Driving Licence request submitted successfully!',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error('SERVER ERROR in DL Request:', err.message);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

module.exports = router;
