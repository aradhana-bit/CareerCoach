const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const pool = require('../config/db');
const router = express.Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many attempts. Please try again later.' } });
const secret = () => process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const createToken = user => jwt.sign({ sub: user.id, email: user.email, role: user.role }, secret(), { expiresIn: '2h' });
router.use(limiter);
router.post('/register', async (req, res) => {
  const { name, email, password, userType } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  if (!normalizedName || normalizedName.length > 120) return res.status(400).json({ error: 'Enter a name between 1 and 120 characters.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) return res.status(400).json({ error: 'Password must be between 8 and 72 characters.' });
  if (!['student', 'professional'].includes(userType)) return res.status(400).json({ error: 'Choose student or professional.' });
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  if (!secret()) return res.status(503).json({ error: 'Authentication is not configured.' });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const passwordHash = await bcrypt.hash(password, 12);
    const inserted = await client.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at', [normalizedName, normalizedEmail, passwordHash]);
    const user = inserted.rows[0];
    await client.query('INSERT INTO profiles (user_id, user_type) VALUES ($1, $2)', [user.id, userType]);
    await client.query('COMMIT');
    res.status(201).json({ message: 'Account created successfully.', token: createToken(user), user: { ...user, userType } });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: 'An account with this email already exists.' });
    console.error('Registration failed:', error.message);
    res.status(500).json({ error: 'Could not create your account.' });
  } finally {
    client.release();
  }
});
router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (!email || typeof password !== 'string') return res.status(400).json({ error: 'Email and password are required.' });
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  if (!secret()) return res.status(503).json({ error: 'Authentication is not configured.' });
  try {
    const result = await pool.query('SELECT u.id, u.name, u.email, u.password_hash, u.role, p.user_type FROM users u LEFT JOIN profiles p ON p.user_id = u.id WHERE u.email = $1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: 'Invalid email or password.' });
    res.json({ message: 'Welcome back.', token: createToken(user), user: { id: user.id, name: user.name, email: user.email, role: user.role, userType: user.user_type || 'student' } });
  } catch (error) {
    console.error('Login failed:', error.message);
    res.status(500).json({ error: 'Could not sign you in.' });
  }
});
module.exports = router;
