const express = require('express');
const pool = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.get('/me', authenticate, async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  try {
    const result = await pool.query('SELECT u.id, u.name, u.email, u.role, p.user_type, p.headline, p.education, p.skills, p.experience, p.projects, p.current_position, p.years_experience, p.career_goal, p.target_role, p.soft_skills, p.skill_levels, p.target_companies, p.preferred_locations, p.career_interests, p.github_url, p.linkedin_url FROM users u LEFT JOIN profiles p ON p.user_id = u.id WHERE u.id = $1', [req.user.sub]);
    if (!result.rowCount) return res.status(404).json({ error: 'Account not found.' });
    const user = result.rows[0];
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, userType: user.user_type, profile: { headline: user.headline, education: user.education, skills: user.skills, experience: user.experience, projects: user.projects, currentPosition: user.current_position, yearsExperience: Number(user.years_experience || 0), careerGoal: user.career_goal, targetRole: user.target_role, softSkills: user.soft_skills, skillLevels: user.skill_levels, targetCompanies: user.target_companies, preferredLocations: user.preferred_locations, careerInterests: user.career_interests, githubUrl: user.github_url, linkedinUrl: user.linkedin_url } } });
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
  const softSkills = list(body.softSkills);
  const targetCompanies = list(body.targetCompanies);
  const preferredLocations = list(body.preferredLocations);
  const careerInterests = list(body.careerInterests);
  const skillLevels = body.skillLevels && typeof body.skillLevels === 'object' && !Array.isArray(body.skillLevels) ? Object.fromEntries(Object.entries(body.skillLevels).filter(([key,value]) => typeof key === 'string' && typeof value === 'string').slice(0, 60)) : {};
  const githubUrl = clean(body.githubUrl).slice(0, 500);
  const linkedinUrl = clean(body.linkedinUrl).slice(0, 500);
  const validProfileUrl = value => !value || /^https:\/\//i.test(value);
  if (!validProfileUrl(githubUrl) || !validProfileUrl(linkedinUrl)) return res.status(400).json({ error: 'Profile links must use HTTPS.' });
  try {
    const result = await pool.query(
      'UPDATE profiles SET headline = $1, education = $2::jsonb, skills = $3::jsonb, experience = $4::jsonb, projects = $5::jsonb, current_position = $6, years_experience = $7, career_goal = $8, target_role = $9, soft_skills = $10::jsonb, skill_levels = $11::jsonb, target_companies = $12::jsonb, preferred_locations = $13::jsonb, career_interests = $14::jsonb, github_url = $15, linkedin_url = $16, updated_at = NOW() WHERE user_id = $17 RETURNING user_type, headline, education, skills, experience, projects, current_position, years_experience, career_goal, target_role, soft_skills, skill_levels, target_companies, preferred_locations, career_interests, github_url, linkedin_url',
      [headline, JSON.stringify(education), JSON.stringify(skills), JSON.stringify(experience), JSON.stringify(projects), currentPosition, yearsExperience, careerGoal, targetRole, JSON.stringify(softSkills), JSON.stringify(skillLevels), JSON.stringify(targetCompanies), JSON.stringify(preferredLocations), JSON.stringify(careerInterests), githubUrl, linkedinUrl, req.user.sub]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Profile not found. Please create your account again.' });
    const profile = result.rows[0];
    res.json({ message: 'Your career profile has been saved.', profile: { userType: profile.user_type, headline: profile.headline, education: profile.education, skills: profile.skills, experience: profile.experience, projects: profile.projects, currentPosition: profile.current_position, yearsExperience: Number(profile.years_experience), careerGoal: profile.career_goal, targetRole: profile.target_role, softSkills: profile.soft_skills, skillLevels: profile.skill_levels, targetCompanies: profile.target_companies, preferredLocations: profile.preferred_locations, careerInterests: profile.career_interests, githubUrl: profile.github_url, linkedinUrl: profile.linkedin_url } });
  } catch (error) {
    console.error('Profile save failed:', error.message);
    res.status(500).json({ error: 'Could not save your career profile.' });
  }
});
module.exports = router;
