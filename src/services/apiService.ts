import NetworkService from './networkService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppConstants } from '../constants/theme';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiService {
  private static instance: ApiService;
  private baseUrl: string;
  private networkService: NetworkService;

  private constructor() {
    this.baseUrl = process.env.API_BASE_URL || `${AppConstants.API_BASE_URL}/api`;
    this.networkService = NetworkService.getInstance();
  }

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  // Get authentication token (mock for now)
  private async getAuthToken(): Promise<string | null> {
    // For now, return null (no authentication)
    // TODO: Implement proper authentication later
    return null;
  }

  // Get request headers
  private async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  // Make API request with offline handling
  private async makeRequest<T = any>(
    endpoint: string,
    options: RequestInit = {},
    offlineFallback?: () => Promise<T>
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseUrl}${endpoint}`;
      const headers = await this.getHeaders();

      // Check if we should try to use cached data first
      const shouldUseCachedFirst = endpoint.startsWith('/fish-species') || 
                                  endpoint.startsWith('/weather') ||
                                  endpoint.startsWith('/emergency/contacts');
      
      if (shouldUseCachedFirst && offlineFallback) {
        try {
          // Try to get cached data first for better user experience
          const fallbackData = await offlineFallback();
          
          // Make network request in background to update cache
          this.networkService.makeRequest(url, {
            ...options,
            headers: { ...headers, ...options.headers }
          }).then(freshData => {
            // Update cache with fresh data
            const cacheKey = endpoint.split('/')[1]; // Extract main resource type
            this.cacheData(cacheKey, freshData.data || freshData);
          }).catch(err => {
            console.log('Background refresh failed:', err);
          });
          
          return {
            success: true,
            data: fallbackData,
            message: 'Data retrieved from offline cache (refreshing in background)'
          };
        } catch (fallbackError) {
          console.log('No cached data available, fetching from network');
          // Continue with network request if no cached data
        }
      }

      const response = await this.networkService.makeRequest(
        url,
        {
          ...options,
          headers: { ...headers, ...options.headers }
        },
        offlineFallback
      );

      return response;
    } catch (error) {
      console.error('API request failed:', error);
      
      // If offline fallback is provided, use it
      if (offlineFallback) {
        try {
          const fallbackData = await offlineFallback();
          return {
            success: true,
            data: fallbackData,
            message: 'Data retrieved from offline cache'
          };
        } catch (fallbackError) {
          console.error('Offline fallback failed:', fallbackError);
        }
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Authentication API
  async login(phone: string, uid: string): Promise<ApiResponse> {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, uid })
    });
  }

  async register(userData: any): Promise<ApiResponse> {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async getProfile(): Promise<ApiResponse> {
    return this.makeRequest(
      '/auth/profile',
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached profile
        const cachedProfile = await this.networkService.getOfflineData('user_profile');
        if (cachedProfile) {
          return { user: cachedProfile };
        }
        throw new Error('No offline profile data available');
      }
    );
  }

  // Fish Species API
  async getFishSpecies(params: any = {}): Promise<ApiResponse> {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/fish-species${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached species data
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          return { species: cachedSpecies };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  // Get fish species by state
  async getFishSpeciesByState(state: string, params: any = {}): Promise<ApiResponse> {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/fish-species/state/${state}${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          const stateSpecies = cachedSpecies.filter((s: any) => 
            s.state_distribution?.some((dist: any) => 
              dist.state?.toLowerCase().includes(state.toLowerCase())
            )
          );
          return { species: stateSpecies };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  // Get recommended fish species for location
  async getRecommendedFishSpecies(latitude: number, longitude: number, state: string): Promise<ApiResponse> {
    return this.makeRequest(
      `/fish-species/recommendations/location?latitude=${latitude}&longitude=${longitude}&state=${state}`,
      { method: 'GET' },
      async () => {
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          const stateSpecies = cachedSpecies.filter((s: any) => 
            s.state_distribution?.some((dist: any) => 
              dist.state?.toLowerCase().includes(state.toLowerCase())
            )
          ).slice(0, 10);
          return { species: stateSpecies };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  // Search fish species
  async searchFishSpecies(query: string, limit: number = 10): Promise<ApiResponse> {
    return this.makeRequest(
      `/fish-species/search/${encodeURIComponent(query)}?limit=${limit}`,
      { method: 'GET' },
      async () => {
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          const filtered = cachedSpecies.filter((s: any) => 
            s.common_name?.toLowerCase().includes(query.toLowerCase()) ||
            s.scientific_name?.toLowerCase().includes(query.toLowerCase()) ||
            s.local_names?.hindi?.toLowerCase().includes(query.toLowerCase())
          ).slice(0, limit);
          return { species: filtered };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  // Get fish species by water type
  async getFishSpeciesByWaterType(type: string, state?: string): Promise<ApiResponse> {
    const params = state ? { state } : {};
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/fish-species/water-type/${type}${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          let filtered = cachedSpecies.filter((s: any) => 
            s.type_of_water?.toLowerCase().includes(type.toLowerCase())
          );
          if (state) {
            filtered = filtered.filter((s: any) => 
              s.state_distribution?.some((dist: any) => 
                dist.state?.toLowerCase().includes(state.toLowerCase())
              )
            );
          }
          return { species: filtered };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  // Get seasonal fish species
  async getSeasonalFishSpecies(state?: string): Promise<ApiResponse> {
    const endpoint = state ? `/fish-species/seasonal/current?state=${state}` : '/fish-species/seasonal/current';

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          const currentMonth = new Date().getMonth() + 1;
          let filtered = cachedSpecies.filter((s: any) => 
            s.seasonal_availability?.some((avail: any) => 
              avail.month === currentMonth && avail.availability === 'high'
            )
          );
          if (state) {
            filtered = filtered.filter((s: any) => 
              s.state_distribution?.some((dist: any) => 
                dist.state?.toLowerCase().includes(state.toLowerCase())
              )
            );
          }
          return { species: filtered };
        }
        throw new Error('No offline species data available');
      }
    );
  }

  async getFishSpeciesById(id: string): Promise<ApiResponse> {
    return this.makeRequest(
      `/fish-species/${id}`,
      { method: 'GET' },
      async () => {
        // Offline fallback: find species in cached data
        const cachedSpecies = await this.networkService.getOfflineData('fish_species');
        if (cachedSpecies) {
          const species = cachedSpecies.find((s: any) => s._id === id);
          if (species) {
            return { species };
          }
        }
        throw new Error('Species not found in offline data');
      }
    );
  }

  // Catch Logs API
  async createCatchLog(catchLogData: any): Promise<ApiResponse> {
    if (!this.networkService.isDeviceOnline()) {
      // Store for offline sync
      await this.networkService.storeCatchLogOffline(catchLogData);
      return {
        success: true,
        message: 'Catch log stored for offline sync',
        data: { ...catchLogData, offline_id: `offline_${Date.now()}` }
      };
    }

    return this.makeRequest('/catch-logs', {
      method: 'POST',
      body: JSON.stringify(catchLogData)
    });
  }

  async getCatchLogs(params: any = {}): Promise<ApiResponse> {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/catch-logs${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached catch logs
        const cachedLogs = await this.networkService.getOfflineData('catch_logs');
        if (cachedLogs) {
          return { catchLogs: cachedLogs };
        }
        throw new Error('No offline catch logs available');
      }
    );
  }

  // Weather API
  async getCurrentWeather(latitude: number, longitude: number): Promise<ApiResponse> {
    return this.makeRequest(
      `/weather/current?latitude=${latitude}&longitude=${longitude}`,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached weather data
        const cachedWeather = await this.networkService.getOfflineData('weather_current');
        if (cachedWeather) {
          return { weather: cachedWeather };
        }
        throw new Error('No offline weather data available');
      }
    );
  }

  async getWeatherForecast(latitude: number, longitude: number, days: number = 3): Promise<ApiResponse> {
    return this.makeRequest(
      `/weather/forecast?latitude=${latitude}&longitude=${longitude}&days=${days}`,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached forecast
        const cachedForecast = await this.networkService.getOfflineData('weather_forecast');
        if (cachedForecast) {
          return { forecast: cachedForecast };
        }
        throw new Error('No offline forecast data available');
      }
    );
  }

  // Emergency API
  async sendSOS(location: any, emergencyType: string = 'sos', message?: string): Promise<ApiResponse> {
    if (!this.networkService.isDeviceOnline()) {
      // Store for offline sync
      const alertData = {
        location,
        emergency_type: emergencyType,
        message,
        timestamp: new Date().toISOString()
      };
      await this.networkService.storeEmergencyAlertOffline(alertData);
      return {
        success: true,
        message: 'Emergency alert stored for offline sync',
        data: { ...alertData, offline_id: `offline_${Date.now()}` }
      };
    }

    return this.makeRequest('/emergency/sos', {
      method: 'POST',
      body: JSON.stringify({ location, emergency_type: emergencyType, message })
    });
  }

  async getEmergencyContacts(state?: string): Promise<ApiResponse> {
    const endpoint = state ? `/emergency/contacts?state=${state}` : '/emergency/contacts';
    
    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached emergency contacts
        const cachedContacts = await this.networkService.getOfflineData('emergency_contacts');
        if (cachedContacts) {
          return { contacts: cachedContacts };
        }
        throw new Error('No offline emergency contacts available');
      }
    );
  }

  // PFZ API
  async getPFZData(state: string): Promise<ApiResponse> {
    return this.makeRequest(
      `/pfz/state/${state}`,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached PFZ data
        const cachedPFZ = await this.networkService.getOfflineData('pfz_data');
        if (cachedPFZ) {
          const stateData = cachedPFZ.find((data: any) => data.state === state);
          if (stateData) {
            return { pfzData: stateData };
          }
        }
        throw new Error('No offline PFZ data available for this state');
      }
    );
  }

  // Community API
  async getCommunityHotspots(params: any = {}): Promise<ApiResponse> {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `/community/hotspots${queryString ? `?${queryString}` : ''}`;

    return this.makeRequest(
      endpoint,
      { method: 'GET' },
      async () => {
        // Offline fallback: get cached hotspots
        const cachedHotspots = await this.networkService.getOfflineData('community_hotspots');
        if (cachedHotspots) {
          return { hotspots: cachedHotspots };
        }
        throw new Error('No offline hotspots data available');
      }
    );
  }

  // AI API
  async getAIRecommendations(data: any): Promise<ApiResponse> {
    return this.makeRequest('/ai/recommendations', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async getRouteOptimization(data: any): Promise<ApiResponse> {
    return this.makeRequest('/ai/route-optimization', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // Utility methods
  async initializeOfflineData(): Promise<void> {
    await this.networkService.initializeOfflineData();
  }

  async getSyncStatus(): Promise<{
    lastSync: Date | null;
    pendingSync: number;
    isOnline: boolean;
  }> {
    return await this.networkService.getSyncStatus();
  }

  async areCriticalFeaturesAvailableOffline(): Promise<{
    emergency: boolean;
    catchLog: boolean;
    speciesDatabase: boolean;
    basicNavigation: boolean;
  }> {
    return await this.networkService.areCriticalFeaturesAvailableOffline();
  }

  // Cache data for offline use
  async cacheData(key: string, data: any): Promise<void> {
    await this.networkService.storeForOffline(key, data);
  }

  // Get cached data
  async getCachedData(key: string): Promise<any | null> {
    return await this.networkService.getOfflineData(key);
  }
}

export default ApiService;
