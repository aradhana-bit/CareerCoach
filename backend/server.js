require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const healthRoutes = require('./routes/health');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const roadmapRoutes = require('./routes/roadmaps');
const studentDataRoutes = require('./routes/studentData');
const assistantRoutes = require('./routes/assistant');
const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.get('/', (req, res) => res.json({ service: 'CareerCoach API', status: 'ok', health: '/api/health' }));
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/student-data', studentDataRoutes);
app.use('/api/assistant', assistantRoutes);
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((error, req, res, next) => {
  console.error('Request failed:', error.message);
  if (res.headersSent) return next(error);
  res.status(error.message === 'Origin not allowed by CORS' ? 403 : 500).json({ error: error.message === 'Origin not allowed by CORS' ? 'This website is not allowed to access the API.' : 'An unexpected server error occurred.' });
});
app.listen(port, '0.0.0.0', () => console.log(`CareerCoach API listening on port ${port}`));
