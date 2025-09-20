import FishSpecies from '../models/FishSpecies';
import { IFishSpecies } from '../models/FishSpecies';

export interface FishSpeciesFilters {
  state?: string;
  region?: string;
  type_of_water?: 'Marine' | 'Freshwater' | 'Brackish';
  conservation_status?: string;
  price_range?: {
    min: number;
    max: number;
  };
  search?: string;
  limit?: number;
  offset?: number;
}

export interface FishSpeciesStats {
  total_species: number;
  by_state: { [state: string]: number };
  by_water_type: { [type: string]: number };
  by_conservation_status: { [status: string]: number };
  average_price: number;
  price_range: {
    min: number;
    max: number;
  };
}

class FishSpeciesService {
  private static instance: FishSpeciesService;

  private constructor() {}

  public static getInstance(): FishSpeciesService {
    if (!FishSpeciesService.instance) {
      FishSpeciesService.instance = new FishSpeciesService();
    }
    return FishSpeciesService.instance;
  }

  // Get fish species with filters
  async getFishSpecies(filters: FishSpeciesFilters = {}): Promise<{
    species: IFishSpecies[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const {
        state,
        region,
        type_of_water,
        conservation_status,
        price_range,
        search,
        limit = 20,
        offset = 0
      } = filters;

      // Build query
      const query: any = {};

      // State filter
      if (state) {
        query['state_distribution.state'] = new RegExp(state, 'i');
      }

      // Region filter
      if (region) {
        query.regions = new RegExp(region, 'i');
      }

      // Water type filter
      if (type_of_water) {
        // This would need to be added to the model or derived from other fields
        // For now, we'll use a text search approach
        if (type_of_water === 'Marine') {
          query.$or = [
            { regions: /marine/i },
            { regions: /coast/i },
            { regions: /sea/i },
            { regions: /ocean/i }
          ];
        } else if (type_of_water === 'Freshwater') {
          query.$or = [
            { regions: /freshwater/i },
            { regions: /river/i },
            { regions: /lake/i },
            { regions: /pond/i }
          ];
        } else if (type_of_water === 'Brackish') {
          query.$or = [
            { regions: /brackish/i },
            { regions: /estuary/i },
            { regions: /mangrove/i }
          ];
        }
      }

      // Conservation status filter
      if (conservation_status) {
        query['sustainability.conservation_status'] = conservation_status;
      }

      // Price range filter
      if (price_range) {
        query['market_info.average_price'] = {
          $gte: price_range.min,
          $lte: price_range.max
        };
      }

      // Text search
      if (search) {
        query.$text = { $search: search };
      }

      // Execute query with pagination
      const [species, total] = await Promise.all([
        FishSpecies.find(query)
          .sort({ 'market_info.average_price': -1 })
          .limit(limit)
          .skip(offset)
          .lean(),
        FishSpecies.countDocuments(query)
      ]);

      return {
        species: species as IFishSpecies[],
        total,
        page: Math.floor(offset / limit) + 1,
        limit
      };
    } catch (error) {
      console.error('Error getting fish species:', error);
      throw new Error('Failed to fetch fish species');
    }
  }

  // Get fish species by ID
  async getFishSpeciesById(id: string): Promise<IFishSpecies | null> {
    try {
      const species = await FishSpecies.findById(id).lean();
      return species as IFishSpecies | null;
    } catch (error) {
      console.error('Error getting fish species by ID:', error);
      throw new Error('Failed to fetch fish species');
    }
  }

  // Search fish species
  async searchFishSpecies(searchTerm: string, limit: number = 10): Promise<IFishSpecies[]> {
    try {
      const species = await FishSpecies.find({
        $text: { $search: searchTerm }
      })
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit)
      .lean();

      return species as IFishSpecies[];
    } catch (error) {
      console.error('Error searching fish species:', error);
      throw new Error('Failed to search fish species');
    }
  }

  // Get fish species by state
  async getFishSpeciesByState(state: string): Promise<IFishSpecies[]> {
    try {
      const species = await FishSpecies.find({
        'state_distribution.state': new RegExp(state, 'i')
      }).lean();

      return species as IFishSpecies[];
    } catch (error) {
      console.error('Error getting fish species by state:', error);
      throw new Error('Failed to fetch fish species by state');
    }
  }

  // Get fish species statistics
  async getFishSpeciesStats(): Promise<FishSpeciesStats> {
    try {
      const [
        totalSpecies,
        stateStats,
        waterTypeStats,
        conservationStats,
        priceStats
      ] = await Promise.all([
        FishSpecies.countDocuments(),
        this.getStateDistributionStats(),
        this.getWaterTypeStats(),
        this.getConservationStatusStats(),
        this.getPriceStats()
      ]);

      return {
        total_species: totalSpecies,
        by_state: stateStats,
        by_water_type: waterTypeStats,
        by_conservation_status: conservationStats,
        average_price: priceStats.average,
        price_range: {
          min: priceStats.min,
          max: priceStats.max
        }
      };
    } catch (error) {
      console.error('Error getting fish species statistics:', error);
      throw new Error('Failed to fetch fish species statistics');
    }
  }

  // Get fish species by abundance
  async getFishSpeciesByAbundance(
    state: string,
    abundance: 'high' | 'medium' | 'low' | 'rare'
  ): Promise<IFishSpecies[]> {
    try {
      const species = await FishSpecies.find({
        'state_distribution.state': new RegExp(state, 'i'),
        'state_distribution.abundance': abundance
      }).lean();

      return species as IFishSpecies[];
    } catch (error) {
      console.error('Error getting fish species by abundance:', error);
      throw new Error('Failed to fetch fish species by abundance');
    }
  }

  // Get fish species by season
  async getFishSpeciesBySeason(
    state: string,
    month: string
  ): Promise<IFishSpecies[]> {
    try {
      const species = await FishSpecies.find({
        'state_distribution.state': new RegExp(state, 'i'),
        $or: [
          { seasonal_availability: { $elemMatch: { month: this.getMonthNumber(month) } } },
          { 'state_distribution.best_seasons': month }
        ]
      }).lean();

      return species as IFishSpecies[];
    } catch (error) {
      console.error('Error getting fish species by season:', error);
      throw new Error('Failed to fetch fish species by season');
    }
  }

  // Get recommended fish species for location
  async getRecommendedFishSpecies(
    latitude: number,
    longitude: number,
    state: string
  ): Promise<IFishSpecies[]> {
    try {
      // Get fish species for the state, sorted by abundance and price
      const species = await FishSpecies.find({
        'state_distribution.state': new RegExp(state, 'i')
      })
      .sort({
        'state_distribution.abundance': -1,
        'market_info.average_price': -1
      })
      .limit(10)
      .lean();

      return species as IFishSpecies[];
    } catch (error) {
      console.error('Error getting recommended fish species:', error);
      throw new Error('Failed to fetch recommended fish species');
    }
  }

  // Update fish species market data
  async updateMarketData(
    speciesId: string,
    newPrice: number,
    market: string
  ): Promise<boolean> {
    try {
      const species = await FishSpecies.findById(speciesId);
      if (!species) {
        throw new Error('Fish species not found');
      }

      // Add new price to history
      species.market_trends.price_history.push({
        date: new Date(),
        price: newPrice
      });

      // Keep only last 100 price entries
      if (species.market_trends.price_history.length > 100) {
        species.market_trends.price_history = species.market_trends.price_history.slice(-100);
      }

      // Update average price
      const recentPrices = species.market_trends.price_history.slice(-30); // Last 30 prices
      const averagePrice = recentPrices.reduce((sum, entry) => sum + entry.price, 0) / recentPrices.length;
      species.market_info.average_price = Math.round(averagePrice);

      await species.save();
      return true;
    } catch (error) {
      console.error('Error updating market data:', error);
      throw new Error('Failed to update market data');
    }
  }

  // Private helper methods
  private async getStateDistributionStats(): Promise<{ [state: string]: number }> {
    const pipeline = [
      { $unwind: '$state_distribution' },
      {
        $group: {
          _id: '$state_distribution.state',
          count: { $sum: 1 }
        }
      }
    ];

    const result = await FishSpecies.aggregate(pipeline);
    const stats: { [state: string]: number } = {};
    
    result.forEach(item => {
      stats[item._id] = item.count;
    });

    return stats;
  }

  private async getWaterTypeStats(): Promise<{ [type: string]: number }> {
    const pipeline = [
      { $unwind: '$regions' },
      {
        $group: {
          _id: {
            $cond: {
              if: { $regexMatch: { input: '$regions', regex: /marine|coast|sea|ocean/i } },
              then: 'Marine',
              else: {
                $cond: {
                  if: { $regexMatch: { input: '$regions', regex: /freshwater|river|lake|pond/i } },
                  then: 'Freshwater',
                  else: 'Brackish'
                }
              }
            }
          },
          count: { $sum: 1 }
        }
      }
    ];

    const result = await FishSpecies.aggregate(pipeline);
    const stats: { [type: string]: number } = {};
    
    result.forEach(item => {
      stats[item._id] = item.count;
    });

    return stats;
  }

  private async getConservationStatusStats(): Promise<{ [status: string]: number }> {
    const pipeline = [
      {
        $group: {
          _id: '$sustainability.conservation_status',
          count: { $sum: 1 }
        }
      }
    ];

    const result = await FishSpecies.aggregate(pipeline);
    const stats: { [status: string]: number } = {};
    
    result.forEach(item => {
      stats[item._id] = item.count;
    });

    return stats;
  }

  private async getPriceStats(): Promise<{ average: number; min: number; max: number }> {
    const pipeline = [
      {
        $group: {
          _id: null,
          average: { $avg: '$market_info.average_price' },
          min: { $min: '$market_info.average_price' },
          max: { $max: '$market_info.average_price' }
        }
      }
    ];

    const result = await FishSpecies.aggregate(pipeline);
    return result[0] || { average: 0, min: 0, max: 0 };
  }

  private getMonthNumber(month: string): number {
    const months: { [key: string]: number } = {
      'January': 1, 'February': 2, 'March': 3, 'April': 4,
      'May': 5, 'June': 6, 'July': 7, 'August': 8,
      'September': 9, 'October': 10, 'November': 11, 'December': 12
    };
    return months[month] || 1;
  }
}

export default FishSpeciesService;
