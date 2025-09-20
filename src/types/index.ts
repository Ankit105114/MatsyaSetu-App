// User Types
export interface User {
  _id: string;
  uid: string;
  profile: UserProfile;
  preferences: UserPreferences;
  subscription: Subscription;
  created_at: Date;
  last_active: Date;
}

export interface UserProfile {
  name: string;
  phone: string;
  location: Location;
  fishing_license: string;
  experience_level: 'beginner' | 'intermediate' | 'expert';
  specialization: string[];
  boat_details: BoatDetails;
}

export interface Location {
  state: string;
  district: string;
  coordinates: [number, number]; // [longitude, latitude]
}

export interface BoatDetails {
  type: string;
  length: number;
  engine_power: number;
}

export interface UserPreferences {
  language: string;
  notifications: NotificationSettings;
  privacy_settings: PrivacySettings;
}

export interface NotificationSettings {
  weather_alerts: boolean;
  pfz_updates: boolean;
  community_updates: boolean;
  emergency_alerts: boolean;
  market_updates: boolean;
}

export interface PrivacySettings {
  location_sharing: boolean;
  catch_sharing: boolean;
  profile_visibility: 'public' | 'friends' | 'private';
}

export interface Subscription {
  type: 'free' | 'premium';
  expires_at: Date;
}

// Fish Species Types
export interface FishSpecies {
  _id: string;
  common_name: string;
  scientific_name: string;
  local_names: Record<string, string>;
  regions: string[];
  type_of_water?: string;
  region?: string;
  image?: string;
  seasonal_availability: SeasonalAvailability[];
  regulations: FishRegulations;
  market_info: MarketInfo;
  sustainability: SustainabilityInfo;
  images: string[];
  description: string;
  identification_tips: string[];
}

export interface SeasonalAvailability {
  month: number;
  availability: 'high' | 'medium' | 'low' | 'banned';
}

export interface FishRegulations {
  size_limit: number;
  seasonal_ban: {
    start_date: string;
    end_date: string;
  };
  protected_status: boolean;
  catch_limit?: number;
}

export interface MarketInfo {
  category: 'premium' | 'standard' | 'bulk';
  average_price: number;
  price_trends: PriceTrend[];
}

export interface PriceTrend {
  date: Date;
  price: number;
}

export interface SustainabilityInfo {
  conservation_status: string;
  reproduction_season: string;
  population_trend: 'increasing' | 'stable' | 'declining' | 'critical';
}

// Catch Log Types
export interface CatchLog {
  _id: string;
  user_id: string;
  date: Date;
  location: CatchLocation;
  trip_details: TripDetails;
  catches: Catch[];
  weather_conditions: WeatherConditions;
  total_value: number;
  notes?: string;
  photos: string[];
  shared_to_community: boolean;
  created_at: Date;
}

export interface CatchLocation {
  coordinates: [number, number];
  name?: string;
  state: string;
  distance_from_shore: number;
}

export interface TripDetails {
  departure_time: Date;
  return_time: Date;
  fuel_consumed: number;
  crew_members: number;
}

export interface Catch {
  species_id: string;
  quantity: number;
  total_weight: number;
  average_size: number;
  condition: 'fresh' | 'damaged' | 'premium';
  market_price: number;
  estimated_value: number;
}

export interface WeatherConditions {
  wind_speed: number;
  wave_height: number;
  temperature: number;
  visibility: string;
}

// PFZ Types
export interface PFZData {
  _id: string;
  date: Date;
  region: string;
  state: string;
  zones: PFZZone[];
  source: 'INCOIS' | 'NOAA' | 'MODIS';
  validity: {
    start_date: Date;
    end_date: Date;
  };
  created_at: Date;
}

export interface PFZZone {
  zone_id: string;
  coordinates: [number, number][];
  fish_species: string[];
  probability: 'high' | 'medium' | 'low';
  sea_surface_temperature: number;
  chlorophyll_concentration: number;
  depth_range: {
    min: number;
    max: number;
  };
}

// Community Types
export interface CommunityHotspot {
  _id: string;
  location: HotspotLocation;
  reported_by: string;
  reports: HotspotReport[];
  community_rating: number;
  total_reports: number;
  last_verified: Date;
  status: 'active' | 'disputed' | 'removed';
  ai_confidence_score: number;
  created_at: Date;
}

export interface HotspotLocation {
  coordinates: [number, number];
  radius: number;
  name: string;
  state: string;
  district: string;
}

export interface HotspotReport {
  user_id: string;
  date: Date;
  catch_quality: 'excellent' | 'good' | 'average' | 'poor';
  species_found: string[];
  notes: string;
  verification_score: number;
}

// Weather Types
export interface WeatherData {
  current: CurrentWeather;
  forecast: WeatherForecast[];
  alerts: WeatherAlert[];
}

export interface CurrentWeather {
  temperature: number;
  humidity: number;
  wind_speed: number;
  wind_direction: number;
  wave_height: number;
  sea_state: string;
  visibility: string;
  condition: string;
  icon: string;
}

export interface WeatherForecast {
  date: Date;
  hourly: HourlyWeather[];
  daily: DailyWeather;
}

export interface HourlyWeather {
  time: Date;
  temperature: number;
  condition: string;
  wind_speed: number;
  wave_height: number;
  fishing_suitability: number; // 0-100 score
}

export interface DailyWeather {
  date: Date;
  high: number;
  low: number;
  condition: string;
  precipitation_chance: number;
  wind_speed: number;
  wave_height: number;
}

export interface WeatherAlert {
  id: string;
  type: 'cyclone' | 'high_wave' | 'storm' | 'wind';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  start_time: Date;
  end_time: Date;
  affected_areas: string[];
}

// Navigation Types
export interface NavigationRoute {
  id: string;
  waypoints: [number, number][];
  distance: number;
  duration: number;
  fuel_estimate: number;
  fishing_spots: PFZZone[];
  weather_conditions: WeatherConditions;
  safety_score: number;
}

// AI Types
export interface AIRecommendation {
  type: 'route' | 'species' | 'sustainability' | 'market';
  confidence: number;
  reasoning: string;
  data: any;
}

export interface RouteOptimization {
  optimal_route: NavigationRoute;
  alternatives: NavigationRoute[];
  fuel_efficiency: number;
  fishing_potential: number;
  safety_rating: number;
}

// Chat Types
export interface ChatMessage {
  id: string;
  user_id: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'image' | 'location' | 'hotspot';
  metadata?: any;
}

export interface ChatRoom {
  id: string;
  name: string;
  type: 'all_india' | 'location_wise';
  location?: string;
  participants: string[];
  last_message?: ChatMessage;
  created_at: Date;
}

// Emergency Types
export interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  type: 'coast_guard' | 'police' | 'emergency' | 'personal';
  location?: string;
}

export interface EmergencyAlert {
  id: string;
  user_id: string;
  location: [number, number];
  timestamp: Date;
  type: 'sos' | 'weather' | 'boundary_violation';
  status: 'active' | 'resolved';
  contacts_notified: string[];
}
