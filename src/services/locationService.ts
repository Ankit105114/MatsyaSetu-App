import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  speed?: number;
  heading?: number;
  timestamp: Date;
}

export interface LocationSettings {
  enableHighAccuracy: boolean;
  enableBackgroundLocation: boolean;
  updateInterval: number; // in milliseconds
  distanceFilter: number; // in meters
}

class LocationService {
  private static instance: LocationService;
  private currentLocation: LocationData | null = null;
  private locationSubscription: Location.LocationSubscription | null = null;
  private isTracking: boolean = false;
  private locationHistory: LocationData[] = [];
  private settings: LocationSettings = {
    enableHighAccuracy: true,
    enableBackgroundLocation: true,
    updateInterval: 5000, // 5 seconds
    distanceFilter: 10, // 10 meters
  };
  private listeners: Array<(location: LocationData) => void> = [];

  private constructor() {
    this.loadSettings();
    this.loadLocationHistory();
  }

  public static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  // Request location permissions
  public async requestPermissions(): Promise<boolean> {
    try {
      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      
      if (foregroundStatus !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'This app needs location access to provide fishing recommendations and emergency services.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Location.openSettingsAsync() }
          ]
        );
        return false;
      }

      // Request background location permission for emergency features
      if (foregroundStatus === 'granted') {
        Alert.alert(
          'Background Location Permission',
          'MatsyaSetu needs background location access for emergency features and safety alerts. Please grant permission for the best experience.',
          [
            { 
              text: 'Continue', 
              onPress: async () => {
                const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
                if (backgroundStatus !== 'granted') {
                  console.log('Background location permission not granted. Emergency features will be limited.');
                }
              }
            },
            { text: 'Skip', style: 'cancel' }
          ]
        );
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  // Check if location services are enabled
  public async isLocationEnabled(): Promise<boolean> {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      return enabled;
    } catch (error) {
      console.error('Error checking location services:', error);
      return false;
    }
  }

  // Get current location once
  public async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const isEnabled = await this.isLocationEnabled();
      if (!isEnabled) {
        Alert.alert(
          'Location Services Disabled',
          'Please enable location services in your device settings to use this feature.',
          [{ text: 'OK' }]
        );
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: this.settings.enableHighAccuracy ? Location.Accuracy.High : Location.Accuracy.Balanced,
        maximumAge: 10000, // 10 seconds
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || 0,
        altitude: location.coords.altitude || undefined,
        speed: location.coords.speed || undefined,
        heading: location.coords.heading || undefined,
        timestamp: new Date(location.timestamp),
      };

      this.currentLocation = locationData;
      this.addToHistory(locationData);
      await this.saveCurrentLocation();

      return locationData;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  // Start continuous location tracking
  public async startTracking(): Promise<boolean> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return false;

      const isEnabled = await this.isLocationEnabled();
      if (!isEnabled) return false;

      if (this.isTracking) {
        console.log('Location tracking already started');
        return true;
      }

      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: this.settings.enableHighAccuracy ? Location.Accuracy.High : Location.Accuracy.Balanced,
          timeInterval: this.settings.updateInterval,
          distanceInterval: this.settings.distanceFilter,
        },
        (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy || 0,
            altitude: location.coords.altitude || undefined,
            speed: location.coords.speed || undefined,
            heading: location.coords.heading || undefined,
            timestamp: new Date(location.timestamp),
          };

          this.currentLocation = locationData;
          this.addToHistory(locationData);
          this.notifyListeners(locationData);
          this.saveCurrentLocation();
        }
      );

      this.isTracking = true;
      console.log('Location tracking started');
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  // Stop location tracking
  public stopTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
    this.isTracking = false;
    console.log('Location tracking stopped');
  }

  // Add location listener
  public addLocationListener(listener: (location: LocationData) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify all listeners
  private notifyListeners(location: LocationData): void {
    this.listeners.forEach(listener => {
      try {
        listener(location);
      } catch (error) {
        console.error('Error notifying location listener:', error);
      }
    });
  }

  // Get current location (cached)
  public getCurrentLocationSync(): LocationData | null {
    return this.currentLocation;
  }

  // Check if currently tracking
  public isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  // Get location history
  public getLocationHistory(): LocationData[] {
    return [...this.locationHistory];
  }

  // Add location to history
  private addToHistory(location: LocationData): void {
    this.locationHistory.push(location);
    
    // Keep only last 100 locations to prevent memory issues
    if (this.locationHistory.length > 100) {
      this.locationHistory = this.locationHistory.slice(-100);
    }
    
    this.saveLocationHistory();
  }

  // Calculate distance between two points
  public calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  // Convert degrees to radians
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Get nearest fishing zones
  public async getNearestFishingZones(
    currentLat: number,
    currentLon: number,
    radiusKm: number = 50
  ): Promise<any[]> {
    try {
      // This would typically call your backend API
      // For now, return mock data
      const mockZones = [
        {
          id: 'PFZ001',
          name: 'Northern Fishing Zone',
          latitude: currentLat + 0.01,
          longitude: currentLon + 0.01,
          distance: this.calculateDistance(currentLat, currentLon, currentLat + 0.01, currentLon + 0.01),
          fish_species: ['Pomfret', 'Kingfish', 'Tuna'],
          probability: 'high',
        },
        {
          id: 'PFZ002',
          name: 'Southern Fishing Zone',
          latitude: currentLat - 0.02,
          longitude: currentLon - 0.01,
          distance: this.calculateDistance(currentLat, currentLon, currentLat - 0.02, currentLon - 0.01),
          fish_species: ['Sardine', 'Mackerel'],
          probability: 'medium',
        },
      ];

      return mockZones.filter(zone => zone.distance <= radiusKm);
    } catch (error) {
      console.error('Error getting nearest fishing zones:', error);
      return [];
    }
  }

  // Update location settings
  public updateSettings(newSettings: Partial<LocationSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
  }

  // Get current settings
  public getSettings(): LocationSettings {
    return { ...this.settings };
  }

  // Save current location to storage
  private async saveCurrentLocation(): Promise<void> {
    try {
      if (this.currentLocation) {
        await AsyncStorage.setItem(
          'current_location',
          JSON.stringify(this.currentLocation)
        );
      }
    } catch (error) {
      console.error('Error saving current location:', error);
    }
  }

  // Load current location from storage
  private async loadCurrentLocation(): Promise<void> {
    try {
      const savedLocation = await AsyncStorage.getItem('current_location');
      if (savedLocation) {
        this.currentLocation = JSON.parse(savedLocation);
      }
    } catch (error) {
      console.error('Error loading current location:', error);
    }
  }

  // Save location history to storage
  private async saveLocationHistory(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        'location_history',
        JSON.stringify(this.locationHistory)
      );
    } catch (error) {
      console.error('Error saving location history:', error);
    }
  }

  // Load location history from storage
  private async loadLocationHistory(): Promise<void> {
    try {
      const savedHistory = await AsyncStorage.getItem('location_history');
      if (savedHistory) {
        this.locationHistory = JSON.parse(savedHistory);
      }
    } catch (error) {
      console.error('Error loading location history:', error);
    }
  }

  // Save settings to storage
  private async saveSettings(): Promise<void> {
    try {
      await AsyncStorage.setItem('location_settings', JSON.stringify(this.settings));
    } catch (error) {
      console.error('Error saving location settings:', error);
    }
  }

  // Load settings from storage
  private async loadSettings(): Promise<void> {
    try {
      const savedSettings = await AsyncStorage.getItem('location_settings');
      if (savedSettings) {
        this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
      }
    } catch (error) {
      console.error('Error loading location settings:', error);
    }
  }

  // Get location accuracy status
  public getLocationAccuracyStatus(): 'excellent' | 'good' | 'fair' | 'poor' {
    if (!this.currentLocation) return 'poor';
    
    const accuracy = this.currentLocation.accuracy;
    
    if (accuracy <= 5) return 'excellent';
    if (accuracy <= 10) return 'good';
    if (accuracy <= 20) return 'fair';
    return 'poor';
  }

  // Check if location is near coast
  public async isNearCoast(latitude: number, longitude: number): Promise<boolean> {
    // This would typically call a coastal boundary API
    // For now, return mock data based on coordinates
    return Math.abs(latitude) < 30 && Math.abs(longitude) < 100;
  }

  // Get location-based emergency contacts
  public async getLocationBasedEmergencyContacts(
    latitude: number,
    longitude: number
  ): Promise<any[]> {
    try {
      // This would typically call your backend API with location
      // For now, return mock data
      return [
        {
          name: 'Coastal Guard',
          number: '+91-1554',
          type: 'coast_guard',
          distance: this.calculateDistance(latitude, longitude, 12.9716, 77.5946),
        },
        {
          name: 'Marine Police',
          number: '+91-100',
          type: 'marine_police',
          distance: this.calculateDistance(latitude, longitude, 12.9716, 77.5946),
        },
      ];
    } catch (error) {
      console.error('Error getting location-based emergency contacts:', error);
      return [];
    }
  }

  // Initialize location service
  public async initialize(): Promise<void> {
    await this.loadCurrentLocation();
    await this.loadLocationHistory();
    await this.loadSettings();
    
    // Auto-start tracking if background location is enabled
    if (this.settings.enableBackgroundLocation) {
      await this.startTracking();
    }
  }

  // Cleanup
  public cleanup(): void {
    this.stopTracking();
    this.listeners = [];
  }
}

export default LocationService;
