const express = require('express');
const router = express.Router();
const pool = require('../db');

// Basic Auto-Tagger Algorithm
const generateSmartTag = (description) => {
  const descLower = description.toLowerCase();
  if (descLower.includes('tech') || descLower.includes('computer') || descLower.includes('software') || descLower.includes('app')) return 'Technical Support';
  if (descLower.includes('job') || descLower.includes('career') || descLower.includes('work') || descLower.includes('salary')) return 'Career Services';
  if (descLower.includes('gov') || descLower.includes('certificate') || descLower.includes('card') || descLower.includes('id')) return 'Government Services';
  if (descLower.includes('document') || descLower.includes('print') || descLower.includes('scan') || descLower.includes('pdf')) return 'Documentation';
  return 'General Inquiry';
};

// @route   POST /api/custom-service-requests
// @desc    Submit a flexible custom service request
// @access  Public
router.post('/', async (req, res) => {
  try {
    const {
      user_name,
      mobile,
      service_title,
      description,
      document_name
    } = req.body;

    if (!user_name || !mobile || !description) {
      return res.status(400).json({ error: 'Please provide user_name, mobile, and description.' });
    }

    if (description.trim().length < 20) {
      return res.status(400).json({ error: 'Description must be at least 20 characters long.' });
    }

    const autoTag = generateSmartTag(description);

    const newRequest = await pool.query(
      `INSERT INTO custom_service_requests (
        user_name,
        mobile,
        service_title,
        description,
        document_name,
        auto_tag
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        user_name,
        mobile,
        service_title || 'Any Other Service',
        description.trim(),
        document_name || null,
        autoTag
      ]
    );

    res.status(201).json({
      message: 'Custom Service request submitted successfully!',
      request: newRequest.rows[0],
      auto_tag_detected: autoTag
    });
  } catch (err) {
    console.error('SERVER ERROR in Custom Service Request:', err.message);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

module.exports = router;
