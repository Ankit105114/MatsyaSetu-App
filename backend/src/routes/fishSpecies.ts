import express from 'express';
import FishSpecies from '../models/FishSpecies';
import FishSpeciesService from '../services/fishSpeciesService';
import { optionalAuth } from '../middleware/auth';

const router = express.Router();
const fishSpeciesService = FishSpeciesService.getInstance();

// Get all fish species with pagination and filters
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      region,
      category,
      conservation_status,
      availability
    } = req.query;

    const query: any = {};

    // Search filter
    if (search) {
      query.$or = [
        { common_name: { $regex: search, $options: 'i' } },
        { scientific_name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Region filter
    if (region) {
      query.regions = { $in: [region] };
    }

    // Category filter
    if (category) {
      query['market_info.category'] = category;
    }

    // Conservation status filter
    if (conservation_status) {
      query['sustainability.conservation_status'] = conservation_status;
    }

    // Availability filter (current month)
    if (availability) {
      const currentMonth = new Date().getMonth() + 1;
      query['seasonal_availability'] = {
        $elemMatch: {
          month: currentMonth,
          availability: availability
        }
      };
    }

    const options = {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      sort: { common_name: 1 } as any
    };

    const species = await FishSpecies.find(query)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .sort(options.sort);

    const total = await FishSpecies.countDocuments(query);

    res.json({
      success: true,
      data: {
        species,
        pagination: {
          page: options.page,
          limit: options.limit,
          total,
          pages: Math.ceil(total / options.limit)
        }
      }
    });
  } catch (error) {
    console.error('Fish species fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const species = await FishSpecies.findById(req.params.id);

    if (!species) {
      return res.status(404).json({
        success: false,
        message: 'Fish species not found'
      });
    }

    res.json({
      success: true,
      data: { species }
    });
  } catch (error) {
    console.error('Fish species fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Search fish species by name
router.get('/search/:query', optionalAuth, async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 10 } = req.query;

    const species = await FishSpecies.find({
      $or: [
        { common_name: { $regex: query, $options: 'i' } },
        { scientific_name: { $regex: query, $options: 'i' } },
        { 'local_names.$**': { $regex: query, $options: 'i' } }
      ]
    })
    .limit(parseInt(limit as string))
    .select('common_name scientific_name local_names market_info sustainability');

    res.json({
      success: true,
      data: { species }
    });
  } catch (error) {
    console.error('Fish species search error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search fish species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species by region
router.get('/region/:region', optionalAuth, async (req, res) => {
  try {
    const { region } = req.params;
    const { availability } = req.query;

    const query: any = { regions: { $in: [region] } };

    // Filter by current month availability
    if (availability) {
      const currentMonth = new Date().getMonth() + 1;
      query['seasonal_availability'] = {
        $elemMatch: {
          month: currentMonth,
          availability: availability
        }
      };
    }

    const species = await FishSpecies.find(query)
      .select('common_name scientific_name local_names market_info sustainability seasonal_availability')
      .sort({ common_name: 1 });

    res.json({
      success: true,
      data: { species }
    });
  } catch (error) {
    console.error('Fish species by region error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species by region',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get banned species
router.get('/banned/list', optionalAuth, async (req, res) => {
  try {
    const species = await FishSpecies.find({
      'regulations.protected_status': true
    })
    .select('common_name scientific_name local_names sustainability description identification_tips')
    .sort({ common_name: 1 });

    res.json({
      success: true,
      data: { species }
    });
  } catch (error) {
    console.error('Banned species fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch banned species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get seasonal restrictions for current month
router.get('/restrictions/current', optionalAuth, async (req, res) => {
  try {
    const currentMonth = new Date().getMonth() + 1;
    const currentDate = new Date();
    const currentMonthDay = `${String(currentMonth).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

    const species = await FishSpecies.find({
      $or: [
        { 'regulations.protected_status': true },
        {
          'regulations.seasonal_ban.start_date': { $lte: currentMonthDay },
          'regulations.seasonal_ban.end_date': { $gte: currentMonthDay }
        }
      ]
    })
    .select('common_name scientific_name local_names regulations sustainability')
    .sort({ common_name: 1 });

    res.json({
      success: true,
      data: { 
        species,
        current_month: currentMonth,
        restrictions_count: species.length
      }
    });
  } catch (error) {
    console.error('Seasonal restrictions fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seasonal restrictions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get market prices for species
router.get('/:id/prices', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    const species = await FishSpecies.findById(id).select('market_info');

    if (!species) {
      return res.status(404).json({
        success: false,
        message: 'Fish species not found'
      });
    }

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days as string));

    const recentPrices = species.market_info.price_trends.filter(
      trend => trend.date >= daysAgo
    );

    res.json({
      success: true,
      data: {
        species_name: species.common_name,
        current_price: species.market_info.average_price,
        price_trends: recentPrices,
        category: species.market_info.category
      }
    });
  } catch (error) {
    console.error('Fish species prices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species prices',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species by state
router.get('/state/:state', optionalAuth, async (req, res) => {
  try {
    const { state } = req.params;
    const { abundance, season } = req.query;

    let species;
    if (abundance) {
      species = await fishSpeciesService.getFishSpeciesByAbundance(state, abundance as any);
    } else if (season) {
      species = await fishSpeciesService.getFishSpeciesBySeason(state, season as string);
    } else {
      species = await fishSpeciesService.getFishSpeciesByState(state);
    }

    res.json({
      success: true,
      data: { 
        species,
        state,
        count: species.length
      }
    });
  } catch (error) {
    console.error('Fish species by state error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species by state',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get recommended fish species for location
router.get('/recommendations/location', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude, state } = req.query;

    if (!latitude || !longitude || !state) {
      return res.status(400).json({
        success: false,
        message: 'Latitude, longitude, and state are required'
      });
    }

    const species = await fishSpeciesService.getRecommendedFishSpecies(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      state as string
    );

    res.json({
      success: true,
      data: { 
        species,
        location: {
          latitude: parseFloat(latitude as string),
          longitude: parseFloat(longitude as string),
          state
        },
        count: species.length
      }
    });
  } catch (error) {
    console.error('Recommended fish species error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommended fish species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species statistics
router.get('/stats/overview', optionalAuth, async (req, res) => {
  try {
    const stats = await fishSpeciesService.getFishSpeciesStats();

    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Fish species statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species statistics',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update market data for a species
router.post('/:id/market-data', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { price, market } = req.body;

    if (!price || !market) {
      return res.status(400).json({
        success: false,
        message: 'Price and market are required'
      });
    }

    const updated = await fishSpeciesService.updateMarketData(id, price, market);

    if (updated) {
      res.json({
        success: true,
        message: 'Market data updated successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Fish species not found'
      });
    }
  } catch (error) {
    console.error('Update market data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update market data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species by water type
router.get('/water-type/:type', optionalAuth, async (req, res) => {
  try {
    const { type } = req.params;
    const { state, limit = 20 } = req.query;

    const filters: any = {
      type_of_water: type as any,
      limit: parseInt(limit as string)
    };

    if (state) {
      filters.state = state as string;
    }

    const result = await fishSpeciesService.getFishSpecies(filters);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Fish species by water type error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species by water type',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get fish species by price range
router.get('/price-range', optionalAuth, async (req, res) => {
  try {
    const { min_price, max_price, state } = req.query;

    if (!min_price || !max_price) {
      return res.status(400).json({
        success: false,
        message: 'Min price and max price are required'
      });
    }

    const filters: any = {
      price_range: {
        min: parseFloat(min_price as string),
        max: parseFloat(max_price as string)
      }
    };

    if (state) {
      filters.state = state as string;
    }

    const result = await fishSpeciesService.getFishSpecies(filters);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Fish species by price range error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch fish species by price range',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get seasonal fish species for current month
router.get('/seasonal/current', optionalAuth, async (req, res) => {
  try {
    const { state } = req.query;
    const currentMonth = new Date().toLocaleString('default', { month: 'long' });

    let species;
    if (state) {
      species = await fishSpeciesService.getFishSpeciesBySeason(state as string, currentMonth);
    } else {
      // Get all species available in current month
      const result = await fishSpeciesService.getFishSpecies({
        search: currentMonth,
        limit: 50
      });
      species = result.species;
    }

    res.json({
      success: true,
      data: { 
        species,
        current_month: currentMonth,
        count: species.length
      }
    });
  } catch (error) {
    console.error('Seasonal fish species error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seasonal fish species',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
