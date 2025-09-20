import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import FishSpecies from '../models/FishSpecies';
import User from '../models/User';
import CatchLog from '../models/CatchLog';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface FishData {
  id: number;
  state: string;
  fish_name: string;
  indian_name: string;
  species: string;
  region: string;
  type_of_water: string;
  image: string;
}

interface StateData {
  [state: string]: FishData[];
}

class DatabaseSeeder {
  private fishData: StateData = {};

  constructor() {
    this.loadFishData();
  }

  private loadFishData(): void {
    try {
      const dataPath = path.join(__dirname, '../../../data.json');
      const rawData = fs.readFileSync(dataPath, 'utf8');
      this.fishData = JSON.parse(rawData);
      console.log('✅ Fish data loaded successfully');
    } catch (error) {
      console.error('❌ Error loading fish data:', error);
      throw error;
    }
  }

  private generateMarketInfo(fishName: string, state: string) {
    // Generate realistic market data based on fish type and state
    const basePrices: { [key: string]: number } = {
      'Pomfret': 400,
      'Kingfish': 350,
      'Mackerel': 150,
      'Tuna': 300,
      'Sardine': 100,
      'Hilsa': 500,
      'Bombay Duck': 200,
      'Ribbonfish': 180,
      'Croaker': 120,
      'Threadfin': 250,
      'Snapper': 280,
      'Grouper': 320,
      'Seabass': 400,
      'Red Snapper': 350,
      'Yellowfin Tuna': 450,
      'Skipjack Tuna': 200,
      'Mahi Mahi': 380,
      'Barracuda': 300,
      'Wahoo': 400,
      'Cobia': 350
    };

    const basePrice = basePrices[fishName] || 200;
    const stateMultiplier = this.getStateMultiplier(state);
    const averagePrice = Math.round(basePrice * stateMultiplier);

    return {
      category: averagePrice > 300 ? 'premium' : averagePrice > 150 ? 'standard' : 'bulk',
      average_price: averagePrice,
      price_trends: this.generatePriceTrends(averagePrice)
    };
  }

  private getStateMultiplier(state: string): number {
    const multipliers: { [key: string]: number } = {
      'Gujarat': 1.0,
      'Maharashtra': 1.2,
      'Goa': 1.1,
      'Karnataka': 1.0,
      'Kerala': 1.1,
      'Tamil Nadu': 1.0,
      'Andhra Pradesh': 0.9,
      'Odisha': 0.8,
      'West Bengal': 1.1,
      'Assam': 0.9,
      'Tripura': 0.8,
      'Mizoram': 0.8,
      'Manipur': 0.8,
      'Nagaland': 0.8,
      'Arunachal Pradesh': 0.8,
      'Sikkim': 0.9,
      'Meghalaya': 0.8,
      'Bihar': 0.7,
      'Jharkhand': 0.7,
      'Chhattisgarh': 0.7,
      'Madhya Pradesh': 0.8,
      'Rajasthan': 0.9,
      'Uttar Pradesh': 0.8,
      'Uttarakhand': 0.9,
      'Haryana': 0.9,
      'Punjab': 0.9,
      'Himachal Pradesh': 0.9,
      'Jammu and Kashmir': 0.9,
      'Ladakh': 0.9,
      'Delhi': 1.3,
      'Chandigarh': 1.2,
      'Puducherry': 1.0,
      'Lakshadweep': 1.1,
      'Andaman and Nicobar Islands': 1.0
    };

    return multipliers[state] || 1.0;
  }

  private generatePriceTrends(basePrice: number) {
    const trends = [];
    const now = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const variation = (Math.random() - 0.5) * 0.2; // ±10% variation
      const price = Math.round(basePrice * (1 + variation));
      
      trends.push({
        date,
        price: Math.max(price, basePrice * 0.5) // Minimum 50% of base price
      });
    }
    
    return trends.reverse(); // Oldest first
  }

  private generateSeasonalAvailability(): Array<{ month: number; availability: string }> {
    const months = [];
    for (let i = 1; i <= 12; i++) {
      const availability = Math.random() > 0.3 ? 
        (Math.random() > 0.5 ? 'high' : 'medium') : 'low';
      months.push({ month: i, availability });
    }
    return months;
  }

  private generateRegulations() {
    return {
      size_limit: Math.floor(Math.random() * 30) + 10, // 10-40 cm
      seasonal_ban: {
        start_date: '06-01', // June 1st
        end_date: '07-31'    // July 31st
      },
      protected_status: Math.random() > 0.9, // 10% chance of being protected
      catch_limit: Math.floor(Math.random() * 20) + 5 // 5-25 fish per day
    };
  }

  private generateSustainability() {
    const statuses = ['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered'];
    const trends = ['increasing', 'stable', 'declining'];
    
    return {
      conservation_status: statuses[Math.floor(Math.random() * statuses.length)],
      reproduction_season: ['Monsoon', 'Pre-monsoon', 'Post-monsoon', 'Winter'][Math.floor(Math.random() * 4)],
      population_trend: trends[Math.floor(Math.random() * trends.length)]
    };
  }

  private generateIdentificationTips(fishName: string, indianName: string) {
    const tips = [
      `Commonly known as ${indianName} in local markets`,
      `Look for distinctive body shape and coloration`,
      `Check for specific fin characteristics`,
      `Note the size range for this species`,
      `Observe the habitat and water type preferences`
    ];

    // Add specific tips based on fish type
    if (fishName.toLowerCase().includes('pomfret')) {
      tips.push('Flat, disc-shaped body with silver coloration');
    } else if (fishName.toLowerCase().includes('mackerel')) {
      tips.push('Elongated body with distinctive wavy lines');
    } else if (fishName.toLowerCase().includes('kingfish')) {
      tips.push('Large, torpedo-shaped body with dark stripes');
    }

    return tips;
  }
  
  private generateFishingRecommendations() {
    const timesOfDay = ['Early Morning', 'Morning', 'Afternoon', 'Evening', 'Night'];
    const gear = ['Gill Net', 'Trawl Net', 'Hook and Line', 'Long Line', 'Purse Seine'];
    
    return {
      best_time_of_day: timesOfDay.sort(() => Math.random() - 0.5).slice(0, 3),
      optimal_weather_conditions: {
        wind_speed_range: [5, 20],
        wave_height_range: [0.5, 2.0],
        temperature_range: [25, 35]
      },
      gear_recommendations: gear.sort(() => Math.random() - 0.5).slice(0, 3),
      recommended_gear: gear.sort(() => Math.random() - 0.5).slice(0, 2),
      safety_tips: [
        'Check weather forecast before departure',
        'Ensure all safety equipment is on board',
        'Inform someone about your fishing location'
      ]
    };
  }

  private generateBestSeasons(): string[] {
    const seasons = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    const numSeasons = Math.floor(Math.random() * 4) + 2; // 2-5 seasons
    return seasons.sort(() => Math.random() - 0.5).slice(0, numSeasons);
  }
  
  private generateStateDistribution(fishData: FishData) {
    return {
      state: fishData.state,
      abundance: ['high', 'medium', 'low', 'rare'][Math.floor(Math.random() * 4)],
      best_seasons: this.generateBestSeasons(),
      preferred_depth: {
        min: Math.floor(Math.random() * 20) + 5, // 5-25 meters
        max: Math.floor(Math.random() * 50) + 25 // 25-75 meters
      },
      local_price_range: {
        min: Math.floor(fishData.fish_name.length * 10),
        max: Math.floor(fishData.fish_name.length * 20)
      }
    };
  }



  async seedFishSpecies(): Promise<void> {
    console.log('🌊 Starting fish species seeding...');
    
    const allFish: any[] = [];
    let totalCount = 0;

    // Process each state's fish data
    for (const [state, fishList] of Object.entries(this.fishData)) {
      console.log(`📊 Processing ${state}: ${fishList.length} species`);
      
      for (const fish of fishList) {
        const fishSpecies = {
          common_name: fish.fish_name || 'Unknown Fish',
          scientific_name: fish.species || 'Unknown species',
          local_names: new Map([
            ['hindi', fish.indian_name || 'Unknown'],
            ['english', fish.fish_name || 'Unknown'],
            ['local', fish.indian_name || 'Unknown']
          ]),
          regions: [fish.region || 'Unknown Region'],
          type_of_water: fish.type_of_water || 'Marine',
          seasonal_availability: this.generateSeasonalAvailability(),
          regulations: this.generateRegulations(),
          market_info: this.generateMarketInfo(fish.fish_name, state),
          sustainability: this.generateSustainability(),
          images: [fish.image],
          description: `${fish.fish_name} (${fish.indian_name}) is a ${fish.type_of_water?.toLowerCase() || 'marine'} fish found in ${fish.region}. Known scientifically as ${fish.species}, this species is commonly caught in ${state} waters.`,
          identification_tips: this.generateIdentificationTips(fish.fish_name, fish.indian_name),
          state_distribution: [this.generateStateDistribution(fish)],
          ai_features: {
            detection_confidence: 0.7 + Math.random() * 0.3,
            size_estimation_accuracy: 0.6 + Math.random() * 0.3,
            habitat_prediction_model: 'matsyasetu_v1'
          },
          market_trends: {
            price_history: this.generatePriceTrends(this.generateMarketInfo(fish.fish_name, state).average_price),
            demand_seasonality: this.generateSeasonalAvailability().map(month => ({
              month: ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December'][month.month - 1],
              demand_score: month.availability === 'high' ? 0.8 + Math.random() * 0.2 :
                           month.availability === 'medium' ? 0.5 + Math.random() * 0.3 : 0.2 + Math.random() * 0.3
            }))
          },
          fishing_recommendations: this.generateFishingRecommendations()
        };

        allFish.push(fishSpecies);
        totalCount++;
      }
    }

    console.log(`📈 Total fish species to insert: ${totalCount}`);

    // Clear existing data
    await FishSpecies.deleteMany({});
    console.log('🗑️ Cleared existing fish species data');

    // Insert in batches
    const batchSize = 100;
    for (let i = 0; i < allFish.length; i += batchSize) {
      const batch = allFish.slice(i, i + batchSize);
      await FishSpecies.insertMany(batch);
      console.log(`✅ Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(allFish.length / batchSize)}`);
    }

    console.log('🎉 Fish species seeding completed successfully!');
  }

  async seedUsers(): Promise<void> {
    console.log('👥 Seeding users...');
    
    const sampleUsers = [
      {
        phone: '9876543210',
        uid: 'user1',
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        fishing_license: 'FL12345',
        vessel_name: 'Sea Explorer',
        experience_years: 8,
        location: {
          state: 'Gujarat',
          district: 'Porbandar',
          coordinates: {
            latitude: 21.6417,
            longitude: 69.6093
          }
        },
        preferences: {
          language: 'hi',
          notifications: true,
          locationTracking: true,
          emergencyContacts: []
        },
        subscription: {
          type: 'premium',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          features: ['ai_recommendations', 'advanced_weather', 'priority_support']
        },
        statistics: {
          totalCatches: 45,
          totalEarnings: 125000,
          fishingDays: 23,
          averageCatchPerDay: 1.96,
          favoriteSpecies: ['Silver Pomfret', 'Kingfish', 'Indian Mackerel']
        },
        emergencyContacts: [
          {
            name: 'Coastal Guard',
            phone: '+91-1554',
            relationship: 'emergency',
            isPrimary: true
          }
        ],
        isActive: true,
        lastLogin: new Date()
      },
      {
        phone: '9876543211',
        uid: 'user_002',
        name: 'Priya Sharma',
        email: 'priya@example.com',
        location: {
          state: 'Kerala',
          district: 'Kochi',
          coordinates: {
            latitude: 9.9312,
            longitude: 76.2673
          }
        },
        preferences: {
          language: 'en',
          notifications: true,
          locationTracking: true,
          emergencyContacts: []
        },
        subscription: {
          type: 'free',
          features: ['basic_weather', 'catch_logging']
        },
        statistics: {
          totalCatches: 12,
          totalEarnings: 35000,
          fishingDays: 8,
          averageCatchPerDay: 1.5,
          favoriteSpecies: ['Hilsa', 'Red Snapper']
        },
        emergencyContacts: [
          {
            name: 'Marine Police',
            phone: '+91-100',
            relationship: 'emergency',
            isPrimary: true
          }
        ],
        isActive: true,
        lastLogin: new Date()
      }
    ];

    await User.deleteMany({});
    await User.insertMany(sampleUsers);
    console.log('✅ Sample users seeded successfully!');
  }

  async seedSampleCatchLogs(): Promise<void> {
    console.log('📝 Seeding sample catch logs...');
    
    const users = await User.find({});
    if (users.length === 0) {
      console.log('⚠️ No users found, skipping catch logs seeding');
      return;
    }

    const sampleCatchLogs = [
      {
        user_id: users[0]._id.toString(),
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        location: {
          coordinates: [69.6093, 21.6417], // [longitude, latitude]
          name: 'Porbandar Fishing Zone',
          state: 'Gujarat',
          distance_from_shore: 15.5
        },
        trip_details: {
          departure_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000), // 6 AM
          return_time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 14 * 60 * 60 * 1000), // 2 PM
          fuel_consumed: 25.5,
          crew_members: 3
        },
        catches: [
          {
            species_id: 'pomfret_001',
            quantity: 8,
            total_weight: 12.5,
            average_size: 25.5,
            condition: 'fresh',
            market_price: 450,
            estimated_value: 5625
          },
          {
            species_id: 'kingfish_001',
            quantity: 3,
            total_weight: 8.2,
            average_size: 35.0,
            condition: 'premium',
            market_price: 380,
            estimated_value: 3116
          }
        ],
        weather_conditions: {
          wind_speed: 12.5,
          wave_height: 1.8,
          temperature: 28.5,
          visibility: 'Good'
        },
        total_value: 8741,
        notes: 'Great fishing day with excellent weather conditions. Caught good quality fish.',
        photos: [
          'https://example.com/catch1.jpg',
          'https://example.com/catch2.jpg'
        ],
        shared_to_community: true
      }
    ];

    await CatchLog.deleteMany({});
    await CatchLog.insertMany(sampleCatchLogs);
    console.log('✅ Sample catch logs seeded successfully!');
  }

  async seedAll(): Promise<void> {
    try {
      console.log('🚀 Starting database seeding...');
      
      // Connect to MongoDB
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/matsyasetu';
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB');

      // Seed data
      await this.seedFishSpecies();
      await this.seedUsers();
      await this.seedSampleCatchLogs();

      console.log('🎉 Database seeding completed successfully!');
      console.log(`📊 Seeded ${Object.keys(this.fishData).length} states with fish species data`);
      
    } catch (error) {
      console.error('❌ Error during seeding:', error);
      throw error;
    } finally {
      await mongoose.disconnect();
      console.log('🔌 Disconnected from MongoDB');
    }
  }
}

// Run seeding if called directly
if (require.main === module) {
  const seeder = new DatabaseSeeder();
  seeder.seedAll()
    .then(() => {
      console.log('✅ Seeding completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

export default DatabaseSeeder;
