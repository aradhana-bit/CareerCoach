require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const app = express();
const port = process.env.PORT || 5000;
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'careercoach-api', timestamp: new Date().toISOString() });
});
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.listen(port, () => console.log(`CareerCoach API listening on port ${port}`));
