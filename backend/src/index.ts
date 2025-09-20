import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { createServer } from 'http';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import catchLogRoutes from './routes/catchLogs';
import fishSpeciesRoutes from './routes/fishSpecies';
import weatherRoutes from './routes/weather';
import emergencyRoutes from './routes/emergency';
import communityRoutes from './routes/community';
import pfzRoutes from './routes/pfz';
import aiRoutes from './routes/ai';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { authMiddleware } from './middleware/auth';

// Import services
import WeatherService from './services/weatherService';
import EmergencyService from './services/emergencyService';

// Initialize emergency service
let emergencyService: EmergencyService;

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/matsyasetu';

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(limiter);
app.use(requestLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/catch-logs', authMiddleware, catchLogRoutes);
app.use('/api/fish-species', fishSpeciesRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/emergency', authMiddleware, emergencyRoutes);
app.use('/api/community', authMiddleware, communityRoutes);
app.use('/api/pfz', pfzRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);

// Socket.IO for real-time features
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join user to their personal room
  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  // Join location-based room
  socket.on('join-location-room', (location) => {
    const roomId = `location-${Math.floor(location.latitude * 100)}-${Math.floor(location.longitude * 100)}`;
    socket.join(roomId);
    console.log(`User joined location room: ${roomId}`);
  });

  // Handle SOS alerts
  socket.on('sos-alert', async (alertData) => {
    try {
      // Broadcast to nearby users
      const roomId = `location-${Math.floor(alertData.location.latitude * 100)}-${Math.floor(alertData.location.longitude * 100)}`;
      socket.to(roomId).emit('sos-alert-received', alertData);
      
      // Also broadcast to emergency services
      socket.to('emergency-services').emit('sos-alert-emergency', alertData);
      
      console.log('SOS alert broadcasted:', alertData.id);
    } catch (error) {
      console.error('Error handling SOS alert:', error);
    }
  });

  // Handle community hotspot updates
  socket.on('hotspot-update', (hotspotData) => {
    const roomId = `location-${Math.floor(hotspotData.location.latitude * 100)}-${Math.floor(hotspotData.location.longitude * 100)}`;
    socket.to(roomId).emit('hotspot-updated', hotspotData);
  });

  // Handle live tracking updates
  socket.on('location-update', (locationData) => {
    const roomId = `location-${Math.floor(locationData.latitude * 100)}-${Math.floor(locationData.longitude * 100)}`;
    socket.to(roomId).emit('user-location-updated', locationData);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    
    // Initialize services
    console.log('WeatherService initialized');
    emergencyService = new EmergencyService(io);
    console.log('EmergencyService initialized');
    
    // Start server
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    mongoose.connection.close();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    mongoose.connection.close();
    process.exit(0);
  });
});

export { app, server, io };