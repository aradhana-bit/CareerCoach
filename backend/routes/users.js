const express = require('express');
const pool = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT u.id, u.name, u.email, u.role, p.user_type, p.headline, p.current_position, p.years_experience, p.career_goal, p.target_role FROM users u LEFT JOIN profiles p ON p.user_id = u.id WHERE u.id = $1', [req.user.sub]);
    if (!result.rowCount) return res.status(404).json({ error: 'Account not found.' });
    const user = result.rows[0];
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, userType: user.user_type, profile: { headline: user.headline, currentPosition: user.current_position, yearsExperience: Number(user.years_experience || 0), careerGoal: user.career_goal, targetRole: user.target_role } } });
  } catch (error) {
    console.error('Profile lookup failed:', error.message);
    res.status(500).json({ error: 'Could not load your account.' });
  }
});
module.exports = router;
