import express from 'express';
import PFZData from '../models/PFZData';
import { optionalAuth } from '../middleware/auth';

const router = express.Router();

// Get PFZ data for a specific state
router.get('/state/:state', optionalAuth, async (req, res) => {
  try {
    const { state } = req.params;
    const { date } = req.query;

    const query: any = { state };
    
    if (date) {
      query.date = new Date(date as string);
    } else {
      // Get latest data
      query.date = { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }; // Last 7 days
    }

    const pfzData = await PFZData.find(query)
      .sort({ date: -1 })
      .limit(1);

    res.json({
      success: true,
      data: { pfzData: pfzData[0] || null }
    });
  } catch (error) {
    console.error('PFZ data fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch PFZ data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get PFZ data by coordinates
router.get('/nearby', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude, radius = 50000 } = req.query; // radius in meters

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const pfzData = await PFZData.find({
      'zones.coordinates': {
        $geoWithin: {
          $centerSphere: [
            [parseFloat(longitude as string), parseFloat(latitude as string)],
            parseInt(radius as string) / 6371000 // Convert meters to radians
          ]
        }
      },
      date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }).sort({ date: -1 });

    res.json({
      success: true,
      data: { pfzData }
    });
  } catch (error) {
    console.error('Nearby PFZ data fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nearby PFZ data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
