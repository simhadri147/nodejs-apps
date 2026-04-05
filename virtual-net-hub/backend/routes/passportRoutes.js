const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/passport-requests — Submit a new passport request
router.post('/', async (req, res) => {
  const {
    user_name,
    mobile,
    request_type,
    passport_type,
    document_name,
    photo_provided,
    signature_provided,
    description,
  } = req.body;

  if (!user_name || !mobile || !request_type) {
    return res.status(400).json({ error: 'Name, mobile, and request type are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO passport_requests
        (user_name, mobile, request_type, passport_type, document_name, photo_provided, signature_provided, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        user_name,
        mobile,
        request_type,
        passport_type || 'Normal',
        document_name || null,
        photo_provided || false,
        signature_provided || false,
        description || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error saving passport request:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/passport-requests — List all requests (coordinator/admin view)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM passport_requests ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching passport requests:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/passport-requests/:id/status — Update request status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'In Progress', 'Completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const result = await pool.query(
      'UPDATE passport_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating passport request status:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
