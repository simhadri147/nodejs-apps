const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET pending jobs
router.get('/jobs/pending', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM jobs WHERE is_verified = false ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PATCH verify job
router.patch('/jobs/verify/:id', async (req, res) => {
  try {
    const result = await pool.query('UPDATE jobs SET is_verified = true WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Job not found' });
    res.json({ message: 'Job verified', job: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET pending services combined from all service tables
router.get('/services/pending', async (req, res) => {
  try {
    const queries = [
      pool.query(`SELECT id, user_name, mobile, update_type as detail, 'Aadhaar' as service_type, created_at, status FROM aadhaar_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, request_type as detail, 'PAN' as service_type, created_at, status FROM pan_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, request_type as detail, 'Passport' as service_type, created_at, status FROM passport_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, service_type as detail, 'Driving Licence' as service_type, created_at, status FROM driving_licence_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, job_name as detail, 'Govt Job' as service_type, created_at, status FROM govt_job_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, 'Resume Creation' as detail, 'Resume' as service_type, created_at, status FROM resume_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, request_type as detail, 'Voter ID' as service_type, created_at, status FROM voter_id_requests WHERE status = 'Pending'`),
      pool.query(`SELECT id, user_name, mobile, service_title as detail, 'Custom Service' as service_type, created_at, status FROM custom_service_requests WHERE status = 'Pending'`),
    ];
    
    const results = await Promise.all(queries);
    const allPending = results.flatMap(r => r.rows).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(allPending);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving pending services' });
  }
});

// PATCH accept service
router.patch('/services/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  const tableMap = {
    'Aadhaar': 'aadhaar_requests',
    'PAN': 'pan_requests',
    'Passport': 'passport_requests',
    'Driving Licence': 'driving_licence_requests',
    'Govt Job': 'govt_job_requests',
    'Resume': 'resume_requests',
    'Voter ID': 'voter_id_requests',
    'Custom Service': 'custom_service_requests'
  };
  
  const tableName = tableMap[type];
  if (!tableName) return res.status(400).json({ error: 'Invalid service type' });

  try {
    const result = await pool.query(`UPDATE ${tableName} SET status = 'Accepted' WHERE id = $1 RETURNING *`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Service request not found' });
    res.json({ message: 'Service accepted', service: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
