import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDb } from './src/config/initDb.js';
import authRoutes from './src/routes/authRoutes.js';
import songRoutes from './src/routes/songRoutes.js';
import albumRoutes from './src/routes/albumRoutes.js';
import playlistRoutes from './src/routes/playlistRoutes.js';
import { notFoundHandler, errorHandler } from './src/middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database Tables & Seed Data
initDb();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/songs', songRoutes);
app.use('/api/albums', albumRoutes);
app.use('/api/playlists', playlistRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'online',
    timestamp: new Date().toISOString()
  });
});

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 MVC Express Server running on http://localhost:${PORT}`);
});
