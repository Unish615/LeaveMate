const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const leaveRoutes = require('./src/routes/leaveRoutes');
const managerRoutes = require('./src/routes/managerRoutes');
const hrRoutes = require('./src/routes/hrRoutes');
const profileRoutes = require('./src/routes/profileRoutes');
const requestLogger = require('./src/middleware/logger');
const notFoundHandler = require('./src/middleware/notFound');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 8765;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Health & Root check (verifies Express + PostgreSQL connection)
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'LeaveMate Sprint 1 API is running.',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      leaves: '/api/leaves',
      manager: '/api/manager',
      hr: '/api/hr',
    },
  });
});

app.get('/api/health', async (_req, res, next) => {
  try {
    const dbStatus = await testConnection();
    res.json({
      success: true,
      message: 'Express server and PostgreSQL database are healthy.',
      database: dbStatus.db_name,
      timestamp: dbStatus.current_time,
    });
  } catch (err) {
    next(err);
  }
});

// Mount LeaveMate API routes
app.use('/api/auth', authRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/profile', profileRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`LeaveMate server running on http://localhost:${PORT}`);
    try {
      const dbStatus = await testConnection();
      console.log(`Connected to PostgreSQL database: ${dbStatus.db_name}`);
    } catch (err) {
      console.warn(
        `PostgreSQL connection warning (${err.message}). Verify DB settings in backend/.env and ensure leavemate_db exists in pgAdmin 4.`
      );
    }
  });
}

module.exports = app;
