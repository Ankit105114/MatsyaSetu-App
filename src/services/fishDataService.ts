import fishData from '../../data.json';

export interface FishDataItem {
  id: number;
  state: string;
  fish_name: string;
  indian_name: string;
  species: string;
  region: string;
  type_of_water: string;
  image: string;
}

export interface FishDataByState {
  [state: string]: FishDataItem[];
}

class FishDataService {
  private static instance: FishDataService;
  private fishData: FishDataByState;
  private allFish: FishDataItem[] = [];

  private constructor() {
    this.fishData = fishData as FishDataByState;
    this.initializeAllFish();
  }

  public static getInstance(): FishDataService {
    if (!FishDataService.instance) {
      FishDataService.instance = new FishDataService();
    }
    return FishDataService.instance;
  }

  private initializeAllFish() {
    // Flatten all fish data into a single array
    this.allFish = [];
    try {
      Object.values(this.fishData).forEach(stateFish => {
        if (Array.isArray(stateFish)) {
          this.allFish.push(...stateFish);
        }
      });
      console.log(`Loaded ${this.allFish.length} fish species from data.json`);
    } catch (error) {
      console.error('Error initializing fish data:', error);
      this.allFish = [];
    }
  }

  // Get all available states
  public getAvailableStates(): string[] {
    return Object.keys(this.fishData);
  }

  // Get fish data for a specific state
  public getFishByState(state: string): FishDataItem[] {
    return this.fishData[state] || [];
  }

  // Get all fish data
  public getAllFish(): FishDataItem[] {
    return this.allFish;
  }

  // Search fish by name (case insensitive)
  public searchFish(query: string): FishDataItem[] {
    const lowercaseQuery = query.toLowerCase();
    return this.allFish.filter(fish => 
      fish.fish_name.toLowerCase().includes(lowercaseQuery) ||
      fish.indian_name.toLowerCase().includes(lowercaseQuery) ||
      fish.species.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Filter fish by water type
  public filterFishByWaterType(waterType: string): FishDataItem[] {
    return this.allFish.filter(fish => fish.type_of_water === waterType);
  }

  // Filter fish by region
  public filterFishByRegion(region: string): FishDataItem[] {
    return this.allFish.filter(fish => fish.region === region);
  }

  // Get fish by ID
  public getFishById(id: number): FishDataItem | undefined {
    return this.allFish.find(fish => fish.id === id);
  }

  // Get popular fish (from "Popular" sections)
  public getPopularFish(): FishDataItem[] {
    const popularStates = Object.keys(this.fishData).filter(state => 
      state.includes('Popular')
    );
    
    let popularFish: FishDataItem[] = [];
    popularStates.forEach(state => {
      popularFish.push(...this.fishData[state]);
    });
    
    return popularFish;
  }

  // Get fish statistics
  public getFishStatistics() {
    const totalFish = this.allFish.length;
    const statesCount = this.getAvailableStates().length;
    const waterTypes = [...new Set(this.allFish.map(fish => fish.type_of_water))];
    const regions = [...new Set(this.allFish.map(fish => fish.region))];

    return {
      totalFish,
      statesCount,
      waterTypes,
      regions,
      averageFishPerState: Math.round(totalFish / statesCount)
    };
  }

  // Convert FishDataItem to FishSpecies format for compatibility
  public convertToFishSpecies(fishData: FishDataItem): any {
    return {
      _id: fishData.id ? fishData.id.toString() : Math.random().toString(),
      common_name: fishData.fish_name || 'Unknown Fish',
      scientific_name: fishData.species || 'Unknown Species',
      local_names: {
        hindi: fishData.indian_name || fishData.fish_name || 'Unknown',
        english: fishData.fish_name || 'Unknown Fish',
      },
      regions: fishData.state ? [fishData.state] : ['Unknown'],
      type_of_water: fishData.type_of_water || 'Unknown',
      region: fishData.region || 'Unknown',
      image: fishData.image || '',
      seasonal_availability: this.generateSeasonalAvailability(),
      regulations: this.generateRegulations(fishData),
      market_info: this.generateMarketInfo(fishData),
      sustainability: this.generateSustainabilityInfo(fishData),
      images: fishData.image ? [fishData.image] : [],
      description: `${fishData.fish_name || 'Unknown'} (${fishData.indian_name || 'Unknown'}) - ${fishData.species || 'Unknown'}`,
      identification_tips: this.generateIdentificationTips(fishData),
    };
  }

  private generateSeasonalAvailability() {
    // Generate mock seasonal availability data
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      availability: Math.random() > 0.3 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low'
    }));
  }

  private generateRegulations(fishData: FishDataItem) {
    return {
      size_limit: Math.floor(Math.random() * 30) + 10, // 10-40 cm
      seasonal_ban: {
        start_date: '05-01',
        end_date: '07-31'
      },
      protected_status: false,
      catch_limit: Math.floor(Math.random() * 50) + 10, // 10-60 pieces
    };
  }

  private generateMarketInfo(fishData: FishDataItem) {
    // Generate market price based on fish type and water type
    let basePrice = 200;
    
    if (fishData.type_of_water === 'Marine') {
      basePrice = 300;
    } else if (fishData.type_of_water === 'Freshwater') {
      basePrice = 150;
    }

    // Add some variation based on fish name
    const priceVariation = Math.random() * 200 - 100;
    const finalPrice = Math.max(50, basePrice + priceVariation);

    return {
      category: finalPrice > 400 ? 'premium' : finalPrice > 250 ? 'standard' : 'budget',
      average_price: Math.round(finalPrice),
      price_trends: [],
    };
  }

  private generateSustainabilityInfo(fishData: FishDataItem) {
    const statuses = ['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered'];
    const trends = ['stable', 'declining', 'increasing'];
    
    return {
      conservation_status: statuses[Math.floor(Math.random() * statuses.length)],
      reproduction_season: 'May-July',
      population_trend: trends[Math.floor(Math.random() * trends.length)],
    };
  }

  private generateIdentificationTips(fishData: FishDataItem) {
    const tips = [
      `Common name: ${fishData.fish_name}`,
      `Local name: ${fishData.indian_name}`,
      `Scientific name: ${fishData.species}`,
      `Found in: ${fishData.region}`,
      `Water type: ${fishData.type_of_water}`
    ];
    
    return tips;
  }
}

export default FishDataService.getInstance();
