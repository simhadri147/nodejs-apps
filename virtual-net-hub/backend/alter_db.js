require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function alterDb() {
  try {
    console.log('Adding category column to jobs table...');
    await pool.query('ALTER TABLE jobs ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT \'Other\';');
    console.log('Successfully altered jobs table.');
  } catch (err) {
    console.error('Error altering DB:', err);
  } finally {
    pool.end();
  }
}

alterDb();
