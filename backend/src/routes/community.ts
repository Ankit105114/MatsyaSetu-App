import express from 'express';
import CommunityHotspot from '../models/CommunityHotspot';
import { authMiddleware, optionalAuth } from '../middleware/auth';

const router = express.Router();

// Get community hotspots
router.get('/hotspots', optionalAuth, async (req, res) => {
  try {
    const { state, limit = 20 } = req.query;

    const query: any = { status: 'active' };
    if (state) query['location.state'] = state;

    const hotspots = await CommunityHotspot.find(query)
      .populate('reported_by', 'profile.name')
      .sort({ community_rating: -1, total_reports: -1 })
      .limit(parseInt(limit as string));

    res.json({
      success: true,
      data: { hotspots }
    });
  } catch (error) {
    console.error('Hotspots fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hotspots',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Create new hotspot
router.post('/hotspots', authMiddleware, async (req, res) => {
  try {
    const hotspotData = {
      ...req.body,
      reported_by: req.userId
    };

    const hotspot = new CommunityHotspot(hotspotData);
    await hotspot.save();

    res.status(201).json({
      success: true,
      message: 'Hotspot created successfully',
      data: { hotspot }
    });
  } catch (error) {
    console.error('Hotspot creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create hotspot',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Vote on hotspot
router.post('/hotspots/:id/vote', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { vote_type } = req.body; // 'up' or 'down'
    const userId = req.userId;

    if (!['up', 'down'].includes(vote_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vote type. Must be "up" or "down"'
      });
    }

    const hotspot = await CommunityHotspot.findById(id);
    if (!hotspot) {
      return res.status(404).json({
        success: false,
        message: 'Hotspot not found'
      });
    }

    // Check if user already voted
    const existingVote = hotspot.votes.find(vote => vote.user_id === userId);
    
    if (existingVote) {
      // Update existing vote
      existingVote.vote_type = vote_type;
      existingVote.created_at = new Date();
    } else {
      // Add new vote
      hotspot.votes.push({
        user_id: userId,
        vote_type,
        created_at: new Date()
      });
    }

    await hotspot.save();

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      data: { 
        vote_score: hotspot.vote_score,
        total_votes: hotspot.votes.length
      }
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record vote',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get regional hotspots (top hotspots by region)
router.get('/hotspots/regional', optionalAuth, async (req, res) => {
  try {
    const { state, limit = 10 } = req.query;

    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State parameter is required'
      });
    }

    // Get top hotspots by vote score and community rating for the state
    const hotspots = await CommunityHotspot.aggregate([
      { $match: { 'location.state': state, status: 'active' } },
      {
        $addFields: {
          combined_score: {
            $add: [
              { $multiply: ['$vote_score', 0.4] },
              { $multiply: ['$community_rating', 0.6] }
            ]
          }
        }
      },
      { $sort: { combined_score: -1, total_reports: -1 } },
      { $limit: parseInt(limit as string) },
      {
        $lookup: {
          from: 'users',
          localField: 'reported_by',
          foreignField: '_id',
          as: 'reporter'
        }
      }
    ]);

    res.json({
      success: true,
      data: { hotspots }
    });
  } catch (error) {
    console.error('Regional hotspots fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch regional hotspots',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
