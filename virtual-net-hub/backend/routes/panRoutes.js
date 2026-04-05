const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/pan-requests — Submit a new PAN card request
router.post('/', async (req, res) => {
  const {
    user_name,
    mobile,
    request_type,
    correction_type,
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
      `INSERT INTO pan_requests
        (user_name, mobile, request_type, correction_type, document_name, photo_provided, signature_provided, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        user_name,
        mobile,
        request_type,
        correction_type || null,
        document_name || null,
        photo_provided || false,
        signature_provided || false,
        description || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error saving PAN request:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/pan-requests — List all requests (coordinator/admin view)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM pan_requests ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching PAN requests:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/pan-requests/:id/status — Update request status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'In Progress', 'Completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const result = await pool.query(
      'UPDATE pan_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating PAN request status:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
