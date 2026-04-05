const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/aadhaar-requests — Submit a new Aadhaar update request
router.post('/', async (req, res) => {
  const { user_name, mobile, update_type, document_name, description } = req.body;

  if (!user_name || !mobile || !update_type) {
    return res.status(400).json({ error: 'Name, mobile, and update type are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO aadhaar_requests (user_name, mobile, update_type, document_name, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [user_name, mobile, update_type, document_name || null, description || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error saving Aadhaar request:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/aadhaar-requests — List all requests (coordinator/admin view)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM aadhaar_requests ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching Aadhaar requests:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH /api/aadhaar-requests/:id/status — Update request status
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['Pending', 'In Progress', 'Completed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const result = await pool.query(
      'UPDATE aadhaar_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating Aadhaar request status:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
