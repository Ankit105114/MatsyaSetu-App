import express from 'express';
import CatchLog from '../models/CatchLog';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// Create new catch log
router.post('/', authMiddleware, async (req, res) => {
  try {
    const catchLogData = {
      ...req.body,
      user_id: req.userId
    };

    const catchLog = new CatchLog(catchLogData);
    await catchLog.save();

    res.status(201).json({
      success: true,
      message: 'Catch log created successfully',
      data: { catchLog }
    });
  } catch (error) {
    console.error('Catch log creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create catch log',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get user's catch logs
router.get('/', authMiddleware, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      start_date,
      end_date,
      state
    } = req.query;

    const query: any = { user_id: req.userId };

    // Date range filter
    if (start_date || end_date) {
      query.date = {};
      if (start_date) query.date.$gte = new Date(start_date as string);
      if (end_date) query.date.$lte = new Date(end_date as string);
    }

    // State filter
    if (state) {
      query['location.state'] = state;
    }

    const catchLogs = await CatchLog.find(query)
      .populate('catches.species_id', 'common_name scientific_name market_info')
      .sort({ date: -1 })
      .skip((parseInt(page as string) - 1) * parseInt(limit as string))
      .limit(parseInt(limit as string));

    const total = await CatchLog.countDocuments(query);

    res.json({
      success: true,
      data: {
        catchLogs,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    console.error('Catch logs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch catch logs',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get catch log by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const catchLog = await CatchLog.findOne({
      _id: req.params.id,
      user_id: req.userId
    }).populate('catches.species_id', 'common_name scientific_name market_info sustainability');

    if (!catchLog) {
      return res.status(404).json({
        success: false,
        message: 'Catch log not found'
      });
    }

    res.json({
      success: true,
      data: { catchLog }
    });
  } catch (error) {
    console.error('Catch log fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch catch log',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update catch log
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const catchLog = await CatchLog.findOneAndUpdate(
      { _id: req.params.id, user_id: req.userId },
      req.body,
      { new: true, runValidators: true }
    ).populate('catches.species_id', 'common_name scientific_name market_info');

    if (!catchLog) {
      return res.status(404).json({
        success: false,
        message: 'Catch log not found'
      });
    }

    res.json({
      success: true,
      message: 'Catch log updated successfully',
      data: { catchLog }
    });
  } catch (error) {
    console.error('Catch log update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update catch log',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Delete catch log
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const catchLog = await CatchLog.findOneAndDelete({
      _id: req.params.id,
      user_id: req.userId
    });

    if (!catchLog) {
      return res.status(404).json({
        success: false,
        message: 'Catch log not found'
      });
    }

    res.json({
      success: true,
      message: 'Catch log deleted successfully'
    });
  } catch (error) {
    console.error('Catch log deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete catch log',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get catch analytics
router.get('/analytics/summary', authMiddleware, async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period as string));

    const analytics = await CatchLog.aggregate([
      {
        $match: {
          user_id: req.userId,
          date: { $gte: daysAgo }
        }
      },
      {
        $group: {
          _id: null,
          totalTrips: { $sum: 1 },
          totalValue: { $sum: '$total_value' },
          totalWeight: { $sum: { $sum: '$catches.total_weight' } },
          totalFish: { $sum: { $sum: '$catches.quantity' } },
          averageTripValue: { $avg: '$total_value' },
          speciesCount: { $addToSet: '$catches.species_id' }
        }
      },
      {
        $project: {
          _id: 0,
          totalTrips: 1,
          totalValue: 1,
          totalWeight: 1,
          totalFish: 1,
          averageTripValue: { $round: ['$averageTripValue', 2] },
          uniqueSpecies: { $size: { $reduce: {
            input: '$speciesCount',
            initialValue: [],
            in: { $setUnion: ['$$value', '$$this'] }
          }}}
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        analytics: analytics[0] || {
          totalTrips: 0,
          totalValue: 0,
          totalWeight: 0,
          totalFish: 0,
          averageTripValue: 0,
          uniqueSpecies: 0
        },
        period: parseInt(period as string)
      }
    });
  } catch (error) {
    console.error('Catch analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch catch analytics',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
