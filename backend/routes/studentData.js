const express = require('express');
const pool = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.use(authenticate);
let schemaReady;
const ensureSchema = () => {
  if (!pool) return Promise.reject(new Error('Database is not configured.'));
  if (!schemaReady) schemaReady = pool.query(`
    CREATE TABLE IF NOT EXISTS student_workspace_data (
      user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  return schemaReady;
};
router.get('/', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  try {
    await ensureSchema();
    const result = await pool.query('SELECT data, updated_at FROM student_workspace_data WHERE user_id = $1', [req.user.sub]);
    res.json({ data: result.rows[0]?.data || {}, updatedAt: result.rows[0]?.updated_at || null });
  } catch (error) {
    schemaReady = null;
    console.error('Student data lookup failed:', error.message);
    res.status(500).json({ error: 'Could not load your student workspace data.' });
  }
});
router.put('/', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  const data = req.body?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Send a valid student workspace data object.' });
  const serialized = JSON.stringify(data);
  if (Buffer.byteLength(serialized, 'utf8') > 250000) return res.status(413).json({ error: 'Workspace data is too large. Remove large attachments and try again.' });
  try {
    await ensureSchema();
    const result = await pool.query(
      'INSERT INTO student_workspace_data (user_id, data, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (user_id) DO UPDATE SET data = student_workspace_data.data || EXCLUDED.data, updated_at = NOW() RETURNING updated_at',
      [req.user.sub, serialized]
    );
    res.json({ message: 'Student workspace synced.', updatedAt: result.rows[0].updated_at });
  } catch (error) {
    schemaReady = null;
    console.error('Student data save failed:', error.message);
    res.status(500).json({ error: 'Could not save your student workspace data.' });
  }
});
module.exports = router;
