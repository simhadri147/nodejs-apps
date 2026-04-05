const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/collaboration-requests
// @desc    Submit a collaboration request
router.post('/', async (req, res) => {
  try {
    const {
      name,
      type,
      description,
      contact,
      location,
      created_at
    } = req.body;

    if (!name || !type || !description || !contact) {
      return res.status(400).json({ error: 'Please provide name, type, description, and contact.' });
    }

    const newRequest = await pool.query(
      `INSERT INTO collaboration_requests (
        name, type, description, contact, location, created_at, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        name.trim(),
        type,
        description.trim(),
        contact.trim(),
        location?.trim() || null,
        created_at || new Date().toISOString(),
        'pending'
      ]
    );

    res.status(201).json({
      message: 'Collaboration request submitted successfully!',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error('Collaboration Request error:', err);
    res.status(500).json({ error: 'Server error while submitting request' });
  }
});

// @route   GET /api/collaboration-requests
// @desc    Get all collaboration requests (for admin)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM collaboration_requests ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get collaboration requests error:', err);
    res.status(500).json({ error: 'Server error while fetching requests' });
  }
});

// @route   PUT /api/collaboration-requests/:id
// @desc    Update collaboration request status (for admin)
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be pending, approved, or rejected.' });
    }

    const result = await pool.query(
      'UPDATE collaboration_requests SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Collaboration request not found' });
    }

    res.json({
      message: 'Collaboration request status updated successfully!',
      request: result.rows[0]
    });
  } catch (err) {
    console.error('Update collaboration request error:', err);
    res.status(500).json({ error: 'Server error while updating request' });
  }
});

module.exports = router;
