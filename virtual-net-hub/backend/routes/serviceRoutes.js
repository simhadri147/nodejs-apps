const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  const { q } = req.query;
  try {
    let queryText = 'SELECT * FROM services';
    let params = [];

    if (q) {
      queryText = 'SELECT * FROM services WHERE (name ILIKE $1 OR description ILIKE $1 OR provider ILIKE $1)';
      params.push(`%${q}%`);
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
  const { name, description, provider } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO services (name, description, provider) VALUES ($1, $2, $3) RETURNING *',
      [name, description, provider]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, provider } = req.body;
  try {
    const result = await pool.query(
      'UPDATE services SET name = $1, description = $2, provider = $3 WHERE id = $4 RETURNING *',
      [name, description, provider, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM services WHERE id = $1', [id]);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
