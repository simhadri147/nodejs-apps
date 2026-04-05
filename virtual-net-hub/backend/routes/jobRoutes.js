const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  const { q } = req.query;
  try {
    let queryText = 'SELECT * FROM jobs WHERE is_verified = true';
    let params = [];
    let paramIndex = 1;

    if (q) {
      const qDecoded = decodeURIComponent(q);
      // Wait, is q a category string or search string?
      // In the app, it's used generally for searching via q
      // So let's allow `category` query param separately:
      queryText += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR company ILIKE $${paramIndex} OR category ILIKE $${paramIndex})`;
      params.push(`%${qDecoded}%`);
      paramIndex++;
    }

    if (req.query.category && req.query.category !== 'All') {
      const decodedCategory = decodeURIComponent(req.query.category);
      queryText += ` AND category = $${paramIndex}`;
      params.push(decodedCategory);
      paramIndex++;
    }

    queryText += ' ORDER BY id DESC';
    const result = await pool.query(queryText, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  const { title, description, company, job_link, category } = req.body;
  try {
    const defaultCategory = category || 'Other';
    const result = await pool.query(
      'INSERT INTO jobs (title, description, company, job_link, category, is_verified) VALUES ($1, $2, $3, $4, $5, false) RETURNING *',
      [title, description, company, job_link, defaultCategory]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, company, job_link, category } = req.body;
  try {
    const result = await pool.query(
      'UPDATE jobs SET title = $1, description = $2, company = $3, job_link = $4, category = $5 WHERE id = $6 RETURNING *',
      [title, description, company, job_link, category, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET: All unverified jobs (for Admin / Expert App)
router.get('/admin/unverified', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM jobs WHERE is_verified = false ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH: Verify a job
router.patch('/admin/verify/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      'UPDATE jobs SET is_verified = true WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json({ message: 'Job verified successfully', job: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
    res.json({ message: 'Job deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
