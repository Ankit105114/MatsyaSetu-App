import express from 'express';
import User from '../models/User';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// Get user by ID (for community features)
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('profile preferences.subscription');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check privacy settings
    if (user.preferences.privacy_settings.profile_visibility === 'private') {
      return res.status(403).json({
        success: false,
        message: 'Profile is private'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get nearby users (for community features)
router.get('/nearby', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, radius = 10000 } = req.query; // radius in meters

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const nearbyUsers = await User.find({
      'profile.location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude as string), parseFloat(latitude as string)]
          },
          $maxDistance: parseInt(radius as string)
        }
      },
      'preferences.privacy_settings.location_sharing': true,
      _id: { $ne: req.userId }
    })
    .select('profile.name profile.location preferences.privacy_settings')
    .limit(20);

    res.json({
      success: true,
      data: { users: nearbyUsers }
    });
  } catch (error) {
    console.error('Nearby users fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby users',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update user location
router.put('/location', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, state, district } = req.body;

    if (!latitude || !longitude || !state || !district) {
      return res.status(400).json({
        success: false,
        message: 'All location fields are required'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: {
          'profile.location.coordinates': [longitude, latitude],
          'profile.location.state': state,
          'profile.location.district': district
        }
      },
      { new: true }
    ).select('profile.location');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Location updated successfully',
      data: { location: user.profile.location }
    });
  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
