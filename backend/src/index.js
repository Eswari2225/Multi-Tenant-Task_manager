import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { prisma } from './config/prisma.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import activityLogRoutes from './routes/activityLogRoutes.js';
import { ErrorHandler } from './middlewares/errorHandler.js';
import { RequestLogger } from './middlewares/requestLogger.js';

const app = express();

// Middleware
app.use(cors({
  origin: config.frontend.url,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use(RequestLogger.log);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/activity-logs', activityLogRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path,
    method: req.method,
  });
});

// Global error handler (MUST be last)
app.use(ErrorHandler.handle);

// Start server
const PORT = config.port;

const startServer = async () => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    console.log('✓ Database connected successfully');

    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n✓ Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export default app;
