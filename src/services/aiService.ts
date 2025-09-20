import ApiService from './apiService';
import LocationService, { LocationData } from './locationService';

export interface WeatherPrediction {
  timestamp: Date;
  temperature: number;
  wind_speed: number;
  wind_direction: string;
  wave_height: number;
  visibility: string;
  precipitation_probability: number;
  fishing_score: number; // 0-1, higher is better
  recommendations: string[];
}

export interface FishDetectionResult {
  species: string;
  confidence: number;
  estimated_size: number;
  estimated_weight: number;
  condition: 'fresh' | 'damaged' | 'premium';
  market_value: number;
  recommendations: string[];
}

export interface RouteOptimization {
  waypoints: Array<{
    latitude: number;
    longitude: number;
    name: string;
    fishing_score: number;
    estimated_catch: string[];
  }>;
  total_distance: number;
  estimated_fuel_consumption: number;
  estimated_duration: number;
  weather_conditions: WeatherPrediction[];
  safety_score: number;
  recommendations: string[];
}

export interface PFZPrediction {
  zone_id: string;
  coordinates: Array<[number, number]>;
  fish_species: string[];
  probability_score: number;
  confidence: number;
  factors: {
    sea_surface_temperature: number;
    chlorophyll_concentration: number;
    ocean_currents: string;
    depth_range: { min: number; max: number };
    historical_catch_data: number;
  };
  recommendations: string[];
}

export interface MarketAnalysis {
  species: string;
  current_price: number;
  price_trend: 'increasing' | 'decreasing' | 'stable';
  demand_level: 'high' | 'medium' | 'low';
  supply_level: 'high' | 'medium' | 'low';
  market_score: number;
  best_selling_time: string[];
  recommended_markets: string[];
  price_prediction: Array<{
    date: Date;
    predicted_price: number;
    confidence: number;
  }>;
}

class AIService {
  private static instance: AIService;
  private apiService: ApiService;
  private locationService: LocationService;

  private constructor() {
    this.apiService = ApiService.getInstance();
    this.locationService = LocationService.getInstance();
  }

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  // Weather-based fishing predictions
  async getFishingWeatherPrediction(
    latitude: number,
    longitude: number,
    hours: number = 24
  ): Promise<WeatherPrediction[]> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/weather-prediction',
        {
          method: 'POST',
          body: JSON.stringify({
            coordinates: { latitude, longitude },
            hours,
            include_fishing_score: true
          })
        }
      );

      if (response.success) {
        return response.data.predictions.map((pred: any) => ({
          timestamp: new Date(pred.timestamp),
          temperature: pred.temperature,
          wind_speed: pred.wind_speed,
          wind_direction: pred.wind_direction,
          wave_height: pred.wave_height,
          visibility: pred.visibility,
          precipitation_probability: pred.precipitation_probability,
          fishing_score: pred.fishing_score,
          recommendations: pred.recommendations
        }));
      }

      // Fallback to mock data
      return this.getMockWeatherPredictions(hours);
    } catch (error) {
      console.error('Error getting weather prediction:', error);
      return this.getMockWeatherPredictions(hours);
    }
  }

  // Fish species detection from image
  async detectFishFromImage(imageUri: string): Promise<FishDetectionResult[]> {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'fish_image.jpg'
      } as any);

      const response = await this.apiService.makeRequest(
        '/ai/fish-detection',
        {
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.success) {
        return response.data.detections.map((detection: any) => ({
          species: detection.species,
          confidence: detection.confidence,
          estimated_size: detection.estimated_size,
          estimated_weight: detection.estimated_weight,
          condition: detection.condition,
          market_value: detection.market_value,
          recommendations: detection.recommendations
        }));
      }

      // Fallback to mock detection
      return this.getMockFishDetection();
    } catch (error) {
      console.error('Error detecting fish from image:', error);
      return this.getMockFishDetection();
    }
  }

  // Route optimization for fishing trips
  async optimizeFishingRoute(
    startLocation: { latitude: number; longitude: number },
    targetSpecies: string[],
    maxDistance: number = 50,
    duration: number = 8
  ): Promise<RouteOptimization> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/route-optimization',
        {
          method: 'POST',
          body: JSON.stringify({
            start_location: startLocation,
            target_species: targetSpecies,
            max_distance: maxDistance,
            duration_hours: duration,
            include_weather: true,
            include_safety: true
          })
        }
      );

      if (response.success) {
        return {
          waypoints: response.data.waypoints,
          total_distance: response.data.total_distance,
          estimated_fuel_consumption: response.data.estimated_fuel_consumption,
          estimated_duration: response.data.estimated_duration,
          weather_conditions: response.data.weather_conditions,
          safety_score: response.data.safety_score,
          recommendations: response.data.recommendations
        };
      }

      // Fallback to mock optimization
      return this.getMockRouteOptimization(startLocation, targetSpecies);
    } catch (error) {
      console.error('Error optimizing fishing route:', error);
      return this.getMockRouteOptimization(startLocation, targetSpecies);
    }
  }

  // PFZ (Probable Fishing Zone) prediction
  async predictPFZ(
    latitude: number,
    longitude: number,
    radius: number = 100
  ): Promise<PFZPrediction[]> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/pfz-prediction',
        {
          method: 'POST',
          body: JSON.stringify({
            coordinates: { latitude, longitude },
            radius_km: radius,
            include_historical_data: true,
            include_ocean_data: true
          })
        }
      );

      if (response.success) {
        return response.data.predictions.map((pred: any) => ({
          zone_id: pred.zone_id,
          coordinates: pred.coordinates,
          fish_species: pred.fish_species,
          probability_score: pred.probability_score,
          confidence: pred.confidence,
          factors: pred.factors,
          recommendations: pred.recommendations
        }));
      }

      // Fallback to mock PFZ data
      return this.getMockPFZPredictions(latitude, longitude);
    } catch (error) {
      console.error('Error predicting PFZ:', error);
      return this.getMockPFZPredictions(latitude, longitude);
    }
  }

  // Market analysis and price prediction
  async analyzeMarket(
    species: string[],
    location: { latitude: number; longitude: number }
  ): Promise<MarketAnalysis[]> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/market-analysis',
        {
          method: 'POST',
          body: JSON.stringify({
            species,
            location,
            include_price_prediction: true,
            include_demand_analysis: true
          })
        }
      );

      if (response.success) {
        return response.data.analysis.map((analysis: any) => ({
          species: analysis.species,
          current_price: analysis.current_price,
          price_trend: analysis.price_trend,
          demand_level: analysis.demand_level,
          supply_level: analysis.supply_level,
          market_score: analysis.market_score,
          best_selling_time: analysis.best_selling_time,
          recommended_markets: analysis.recommended_markets,
          price_prediction: analysis.price_prediction.map((pred: any) => ({
            date: new Date(pred.date),
            predicted_price: pred.predicted_price,
            confidence: pred.confidence
          }))
        }));
      }

      // Fallback to mock market analysis
      return this.getMockMarketAnalysis(species);
    } catch (error) {
      console.error('Error analyzing market:', error);
      return this.getMockMarketAnalysis(species);
    }
  }

  // AI-powered catch recommendations
  async getCatchRecommendations(
    location: LocationData,
    userPreferences: {
      targetSpecies?: string[];
      maxDistance?: number;
      duration?: number;
      experience?: number;
    }
  ): Promise<{
    recommendations: string[];
    bestTime: string;
    bestLocation: { latitude: number; longitude: number };
    expectedCatch: Array<{
      species: string;
      probability: number;
      estimatedValue: number;
    }>;
    weatherAdvice: string[];
  }> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/catch-recommendations',
        {
          method: 'POST',
          body: JSON.stringify({
            location,
            preferences: userPreferences,
            include_weather: true,
            include_market_data: true
          })
        }
      );

      if (response.success) {
        return response.data;
      }

      // Fallback to mock recommendations
      return this.getMockCatchRecommendations(location, userPreferences);
    } catch (error) {
      console.error('Error getting catch recommendations:', error);
      return this.getMockCatchRecommendations(location, userPreferences);
    }
  }

  // Emergency situation analysis
  async analyzeEmergencySituation(
    location: LocationData,
    situation: string,
    weatherData: any
  ): Promise<{
    severity: 'low' | 'medium' | 'high' | 'critical';
    recommendations: string[];
    nearestHelp: Array<{
      name: string;
      distance: number;
      contact: string;
      estimatedResponseTime: number;
    }>;
    safetyInstructions: string[];
  }> {
    try {
      const response = await this.apiService.makeRequest(
        '/ai/emergency-analysis',
        {
          method: 'POST',
          body: JSON.stringify({
            location,
            situation,
            weather_data: weatherData,
            include_nearby_help: true
          })
        }
      );

      if (response.success) {
        return response.data;
      }

      // Fallback to mock emergency analysis
      return this.getMockEmergencyAnalysis(location, situation);
    } catch (error) {
      console.error('Error analyzing emergency situation:', error);
      return this.getMockEmergencyAnalysis(location, situation);
    }
  }

  // Mock data methods for offline functionality
  private getMockWeatherPredictions(hours: number): WeatherPrediction[] {
    const predictions: WeatherPrediction[] = [];
    const now = new Date();

    for (let i = 0; i < hours; i++) {
      const timestamp = new Date(now.getTime() + i * 60 * 60 * 1000);
      predictions.push({
        timestamp,
        temperature: 28 + Math.random() * 4,
        wind_speed: 10 + Math.random() * 15,
        wind_direction: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
        wave_height: 0.5 + Math.random() * 2,
        visibility: ['Excellent', 'Good', 'Fair', 'Poor'][Math.floor(Math.random() * 4)],
        precipitation_probability: Math.random() * 0.3,
        fishing_score: 0.6 + Math.random() * 0.4,
        recommendations: [
          'Good conditions for fishing',
          'Consider early morning departure',
          'Monitor wind changes'
        ]
      });
    }

    return predictions;
  }

  private getMockFishDetection(): FishDetectionResult[] {
    return [
      {
        species: 'Pomfret',
        confidence: 0.85,
        estimated_size: 25,
        estimated_weight: 0.8,
        condition: 'fresh',
        market_value: 400,
        recommendations: [
          'Good size for market',
          'Handle carefully to maintain freshness',
          'Best sold within 24 hours'
        ]
      }
    ];
  }

  private getMockRouteOptimization(
    startLocation: { latitude: number; longitude: number },
    targetSpecies: string[]
  ): RouteOptimization {
    return {
      waypoints: [
        {
          latitude: startLocation.latitude + 0.01,
          longitude: startLocation.longitude + 0.01,
          name: 'Fishing Zone 1',
          fishing_score: 0.8,
          estimated_catch: targetSpecies
        },
        {
          latitude: startLocation.latitude + 0.02,
          longitude: startLocation.longitude - 0.01,
          name: 'Fishing Zone 2',
          fishing_score: 0.7,
          estimated_catch: targetSpecies
        }
      ],
      total_distance: 25.5,
      estimated_fuel_consumption: 12.5,
      estimated_duration: 6,
      weather_conditions: this.getMockWeatherPredictions(6),
      safety_score: 0.85,
      recommendations: [
        'Start early morning for best results',
        'Monitor weather conditions',
        'Keep emergency contacts ready'
      ]
    };
  }

  private getMockPFZPredictions(latitude: number, longitude: number): PFZPrediction[] {
    return [
      {
        zone_id: 'PFZ001',
        coordinates: [
          [longitude + 0.01, latitude + 0.01],
          [longitude + 0.02, latitude + 0.01],
          [longitude + 0.02, latitude + 0.02],
          [longitude + 0.01, latitude + 0.02]
        ],
        fish_species: ['Pomfret', 'Kingfish', 'Tuna'],
        probability_score: 0.85,
        confidence: 0.8,
        factors: {
          sea_surface_temperature: 28.5,
          chlorophyll_concentration: 0.8,
          ocean_currents: 'moderate',
          depth_range: { min: 20, max: 50 },
          historical_catch_data: 0.75
        },
        recommendations: [
          'High probability zone',
          'Best fishing time: 6-10 AM',
          'Use live bait for better results'
        ]
      }
    ];
  }

  private getMockMarketAnalysis(species: string[]): MarketAnalysis[] {
    return species.map(specie => ({
      species: specie,
      current_price: 300 + Math.random() * 200,
      price_trend: ['increasing', 'decreasing', 'stable'][Math.floor(Math.random() * 3)] as any,
      demand_level: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any,
      supply_level: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any,
      market_score: 0.6 + Math.random() * 0.4,
      best_selling_time: ['Early Morning', 'Evening'],
      recommended_markets: ['Local Market', 'Wholesale Market'],
      price_prediction: [
        {
          date: new Date(Date.now() + 24 * 60 * 60 * 1000),
          predicted_price: 350 + Math.random() * 100,
          confidence: 0.8
        }
      ]
    }));
  }

  private getMockCatchRecommendations(
    location: LocationData,
    preferences: any
  ): any {
    return {
      recommendations: [
        'Excellent fishing conditions today',
        'Target Pomfret and Kingfish in northern waters',
        'Start fishing at 6 AM for best results'
      ],
      bestTime: '6:00 AM - 10:00 AM',
      bestLocation: {
        latitude: location.latitude + 0.01,
        longitude: location.longitude + 0.01
      },
      expectedCatch: [
        {
          species: 'Pomfret',
          probability: 0.8,
          estimatedValue: 2000
        },
        {
          species: 'Kingfish',
          probability: 0.6,
          estimatedValue: 1500
        }
      ],
      weatherAdvice: [
        'Light winds expected',
        'Good visibility conditions',
        'Monitor for afternoon changes'
      ]
    };
  }

  private getMockEmergencyAnalysis(location: LocationData, situation: string): any {
    return {
      severity: 'medium' as const,
      recommendations: [
        'Stay calm and assess the situation',
        'Contact emergency services immediately',
        'Share your location with nearby vessels'
      ],
      nearestHelp: [
        {
          name: 'Coastal Guard',
          distance: 15.5,
          contact: '+91-1554',
          estimatedResponseTime: 30
        }
      ],
      safetyInstructions: [
        'Stay with your vessel if safe',
        'Use emergency flares if available',
        'Keep emergency contacts updated'
      ]
    };
  }
}

export default AIService;
