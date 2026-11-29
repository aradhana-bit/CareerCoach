const express = require('express');
const pool = require('../config/db');
const router = express.Router();
router.get('/', (req, res) => res.json({ status: 'ok', service: 'careercoach-api', timestamp: new Date().toISOString() }));
router.get('/db', async (req, res) => {
  if (!pool) return res.status(503).json({ status: 'error', message: 'Database is not configured' });
  try {
    const result = await pool.query('SELECT current_database() AS database, NOW() AS connected_at');
    res.json({ status: 'ok', database: result.rows[0].database, connectedAt: result.rows[0].connected_at });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({ status: 'error', message: 'Database connection unavailable' });
  }
});
module.exports = router;
