import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { auth as firebaseAuth } from '../config/firebase';
import User from '../models/User';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: any;
    }
  }
}

interface AuthRequest extends Request {
  userId?: string;
  user?: any;
}

export const authMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    let userId: string;
    let user: any;

    try {
      // Try Firebase token first
      const decodedToken = await firebaseAuth.verifyIdToken(token);
      userId = decodedToken.uid;
      
      // Get user from database using Firebase UID
      user = await User.findOne({ firebaseUid: userId });
      if (!user) {
        // Create user if doesn't exist
        user = new User({
          firebaseUid: userId,
          email: decodedToken.email,
          profile: {
            name: decodedToken.name || 'User',
            phone: decodedToken.phone_number || '',
          }
        });
        await user.save();
      }
    } catch (firebaseError) {
      // Fallback to JWT token
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
        userId = decoded.userId;
        user = await User.findById(userId);
        
        if (!user) {
          return res.status(401).json({
            success: false,
            message: 'User not found'
          });
        }
      } catch (jwtError) {
        return res.status(401).json({
          success: false,
          message: 'Invalid token'
        });
      }
    }

    req.userId = user._id.toString();
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
      const user = await User.findById(decoded.userId);
      
      if (user) {
        req.userId = decoded.userId;
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};

// No need for alias as we've already renamed the function
