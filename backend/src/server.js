require('dotenv').config();
const express = require('express');
const http = require('http');
const compressionMiddleware = require('./middleware/compression');
const morgan = require('morgan');
const path = require('path');

// Config
const connectDB = require('./config/db');
const logger = require('./config/logger');
const { initSocket } = require('./config/socket');

// Middleware
const corsMiddleware = require('./middleware/cors');
const { helmetMiddleware, mongoSanitizeMiddleware, hppMiddleware } = require('./middleware/security');
const { generalLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const weddingRoutes = require('./routes/weddings');
const vendorRoutes = require('./routes/vendors');
const taskRoutes = require('./routes/tasks');
const guestRoutes = require('./routes/guests');
const expenseRoutes = require('./routes/expenses');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const chatRoutes = require('./routes/chat');
const reviewRoutes = require('./routes/reviews');
const notificationRoutes = require('./routes/notifications');
const blogRoutes = require('./routes/blogs');
const dashboardRoutes = require('./routes/dashboard');
const adminRoutes = require('./routes/admin');
const wishlistRoutes = require('./routes/wishlist');
const supportRoutes = require('./routes/support');
const seatingRoutes = require('./routes/seating');
const reportsRoutes = require('./routes/reports');
const websiteRoutes = require('./routes/website');
const couponsRoutes = require('./routes/coupons');
const itineraryRoutes = require('./routes/itinerary');
const moodboardRoutes = require('./routes/moodboard');

// Socket handlers
const chatSocket = require('./sockets/chatSocket');
const notificationSocket = require('./sockets/notificationSocket');
const { initBookingSocket } = require('./sockets/bookingSocket');

// Initialize Express
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = initSocket(server);
chatSocket(io);
notificationSocket(io);
io.on('connection', (socket) => {
  initBookingSocket(socket);
});

// =====================
// GLOBAL MIDDLEWARE
// =====================
app.use(corsMiddleware);
app.use(helmetMiddleware);
app.use(mongoSanitizeMiddleware);
app.use(hppMiddleware);
app.use(compressionMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined', {
  stream: { write: (message) => logger.http(message.trim()) },
}));

// General rate limiting
app.use('/api/', generalLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version || '1.0.0',
  });
});

// =====================
// API ROUTES
// =====================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/weddings', weddingRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/seating', seatingRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/website', websiteRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/moodboard', moodboardRoutes);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const frontendBuild = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendBuild));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuild, 'index.html'));
  });
}

// =====================
// ERROR HANDLING
// =====================
app.use(notFound);
app.use(errorHandler);

// =====================
// SCHEDULED JOBS
// =====================
const cron = require('node-cron');
const setupCronJobs = () => {
  // Send task reminders every day at 8am
  cron.schedule('0 8 * * *', async () => {
    logger.info('Running daily task reminder job...');
    try {
      const Task = require('./models/Task');
      const User = require('./models/User');
      const Wedding = require('./models/Wedding');
      const emailService = require('./services/emailService');

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      const dueTasks = await Task.find({
        dueDate: { $gte: tomorrow, $lt: dayAfterTomorrow },
        status: { $ne: 'done' },
      }).populate({ path: 'weddingId', populate: { path: 'userId', model: 'User' } });

      for (const task of dueTasks) {
        if (task.weddingId?.userId) {
          await emailService.sendTaskReminderEmail(task.weddingId.userId, task, task.weddingId);
        }
      }

      logger.info(`Task reminders sent: ${dueTasks.length}`);
    } catch (e) {
      logger.error(`Task reminder job failed: ${e.message}`);
    }
  });

  // Wedding countdown notifications - every day at 9am
  cron.schedule('0 9 * * *', async () => {
    try {
      const Wedding = require('./models/Wedding');
      const Notification = require('./models/Notification');

      const in7Days = new Date();
      in7Days.setDate(in7Days.getDate() + 7);
      const in8Days = new Date(in7Days);
      in8Days.setDate(in8Days.getDate() + 1);

      const upcomingWeddings = await Wedding.find({
        weddingDate: { $gte: in7Days, $lt: in8Days },
        isDeleted: false,
      });

      for (const wedding of upcomingWeddings) {
        await Notification.create({
          userId: wedding.userId,
          title: '💍 Wedding in 7 Days!',
          message: `${wedding.title} is just 7 days away! Make sure everything is in order.`,
          type: 'wedding_countdown',
          actionUrl: `/client/weddings/${wedding._id}`,
        });
      }
    } catch (e) {
      logger.error(`Wedding countdown job failed: ${e.message}`);
    }
  });

  logger.info('Cron jobs scheduled');
};

// =====================
// START SERVER
// =====================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Setup cron jobs
    setupCronJobs();

    // Start listening
    server.listen(PORT, () => {
      logger.info(`🚀 WedPerfect API Server running on port ${PORT}`);
      logger.info(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

startServer();

module.exports = { app, server };
