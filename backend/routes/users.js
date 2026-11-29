const express = require('express');
const pool = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.get('/me', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  try {
    const result = await pool.query('SELECT u.id, u.name, u.email, u.role, p.user_type, p.headline, p.education, p.skills, p.experience, p.projects, p.current_position, p.years_experience, p.career_goal, p.target_role FROM users u LEFT JOIN profiles p ON p.user_id = u.id WHERE u.id = $1', [req.user.sub]);
    if (!result.rowCount) return res.status(404).json({ error: 'Account not found.' });
    const user = result.rows[0];
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, userType: user.user_type, profile: { headline: user.headline, education: user.education, skills: user.skills, experience: user.experience, projects: user.projects, currentPosition: user.current_position, yearsExperience: Number(user.years_experience || 0), careerGoal: user.career_goal, targetRole: user.target_role } } });
  } catch (error) {
    console.error('Profile lookup failed:', error.message);
    res.status(500).json({ error: 'Could not load your account.' });
  }
});
router.put('/profile', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  const body = req.body || {};
  const clean = value => typeof value === 'string' ? value.trim() : '';
  const list = value => Array.isArray(value) ? value.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean).slice(0, 30) : [];
  const headline = clean(body.headline).slice(0, 180);
  const currentPosition = clean(body.currentPosition).slice(0, 160);
  const careerGoal = clean(body.careerGoal).slice(0, 1000);
  const targetRole = clean(body.targetRole).slice(0, 160);
  const yearsExperience = Number(body.yearsExperience || 0);
  if (!Number.isFinite(yearsExperience) || yearsExperience < 0 || yearsExperience > 60) return res.status(400).json({ error: 'Enter years of experience between 0 and 60.' });
  const education = Array.isArray(body.education) ? body.education.slice(0, 10) : [];
  const skills = list(body.skills);
  const experience = Array.isArray(body.experience) ? body.experience.slice(0, 20) : [];
  const projects = list(body.projects);
  try {
    const result = await pool.query(
      'UPDATE profiles SET headline = $1, education = $2::jsonb, skills = $3::jsonb, experience = $4::jsonb, projects = $5::jsonb, current_position = $6, years_experience = $7, career_goal = $8, target_role = $9, updated_at = NOW() WHERE user_id = $10 RETURNING user_type, headline, education, skills, experience, projects, current_position, years_experience, career_goal, target_role',
      [headline, JSON.stringify(education), JSON.stringify(skills), JSON.stringify(experience), JSON.stringify(projects), currentPosition, yearsExperience, careerGoal, targetRole, req.user.sub]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Profile not found. Please create your account again.' });
    const profile = result.rows[0];
    res.json({ message: 'Your career profile has been saved.', profile: { userType: profile.user_type, headline: profile.headline, education: profile.education, skills: profile.skills, experience: profile.experience, projects: profile.projects, currentPosition: profile.current_position, yearsExperience: Number(profile.years_experience), careerGoal: profile.career_goal, targetRole: profile.target_role } });
  } catch (error) {
    console.error('Profile save failed:', error.message);
    res.status(500).json({ error: 'Could not save your career profile.' });
  }
});
module.exports = router;
