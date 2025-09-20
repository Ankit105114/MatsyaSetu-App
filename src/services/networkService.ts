import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OfflineService from './offlineService';

interface NetworkState {
  isConnected: boolean;
  type: string;
  isInternetReachable: boolean;
}

class NetworkService {
  private static instance: NetworkService;
  private isOnline: boolean = true;
  private offlineService: OfflineService;
  private listeners: Array<(isOnline: boolean) => void> = [];

  private constructor() {
    this.offlineService = OfflineService.getInstance();
    this.initializeNetworkListener();
  }

  public static getInstance(): NetworkService {
    if (!NetworkService.instance) {
      NetworkService.instance = new NetworkService();
    }
    return NetworkService.instance;
  }

  // Initialize network status listener
  private initializeNetworkListener(): void {
    NetInfo.addEventListener(state => {
      const wasOnline = this.isOnline;
      this.isOnline = state.isConnected || false;
      
      // Notify listeners
      this.listeners.forEach(listener => listener(this.isOnline));
      
      // If just came online, sync offline data
      if (!wasOnline && this.isOnline) {
        this.syncOfflineData();
      }
      
      console.log('Network status changed:', {
        isConnected: this.isOnline,
        type: state.type,
        isInternetReachable: state.isInternetReachable
      });
    });
  }

  // Add network status listener
  public addNetworkListener(listener: (isOnline: boolean) => void): () => void {
    this.listeners.push(listener);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Check if device is online
  public isDeviceOnline(): boolean {
    return this.isOnline;
  }

  // Get current network state
  public async getNetworkState(): Promise<NetworkState> {
    const state = await NetInfo.fetch();
    return {
      isConnected: state.isConnected || false,
      type: state.type || 'unknown',
      isInternetReachable: state.isInternetReachable || false
    };
  }

  // Make API request with offline fallback
  public async makeRequest(
    url: string,
    options: RequestInit = {},
    offlineFallback?: () => Promise<any>
  ): Promise<any> {
    try {
      if (!this.isOnline) {
        console.log('Device is offline, using fallback data');
        if (offlineFallback) {
          return await offlineFallback();
        }
        throw new Error('No internet connection and no offline data available');
      }

      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      if (!response.ok) {
        // Handle authentication errors (401)
        if (response.status === 401) {
          console.log('Authentication error, attempting to refresh token');
          // Try to refresh the token or redirect to login
          await this.handleAuthError();
          throw new Error('Authentication failed. Please log in again.');
        } 
        // Handle not found errors (404)
        else if (response.status === 404) {
          console.log('Resource not found:', url);
          if (offlineFallback) {
            console.log('Resource not found, using offline fallback');
            return await offlineFallback();
          }
          throw new Error(`Resource not found: ${url.split('/').pop()}`);
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      
      // If offline fallback is provided, use it
      if (offlineFallback) {
        console.log('Using offline fallback due to error');
        return await offlineFallback();
      }
      
      throw error;
    }
  }
  
  // Handle authentication errors
  private async handleAuthError(): Promise<void> {
    try {
      // Clear the current token
      await AsyncStorage.removeItem('auth_token');
      
      // Get refresh token if available
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      
      if (refreshToken) {
        // Try to refresh the token
        const response = await fetch(`${AppConstants.API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ refresh_token: refreshToken })
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.token) {
            // Store the new token
            await AsyncStorage.setItem('auth_token', data.token);
            console.log('Authentication token refreshed successfully');
            return;
          }
        }
      }
      
      // If we reach here, token refresh failed
      console.log('Token refresh failed, user needs to login again');
      
      // Notify app to show login screen
      this.offlineService.setAuthStatus(false);
    } catch (error) {
      console.error('Error handling authentication failure:', error);
    }
  }

  // Sync offline data when coming online
  private async syncOfflineData(): Promise<void> {
    try {
      console.log('Syncing offline data...');
      await this.offlineService.processSyncQueue();
    } catch (error) {
      console.error('Error syncing offline data:', error);
    }
  }

  // Store data for offline use
  public async storeForOffline(key: string, data: any): Promise<void> {
    await this.offlineService.storeOfflineData(key, data);
  }

  // Get offline data
  public async getOfflineData(key: string): Promise<any | null> {
    return await this.offlineService.getOfflineData(key);
  }

  // Check if data is available offline
  public async isDataAvailableOffline(key: string): Promise<boolean> {
    return await this.offlineService.isDataAvailableOffline(key);
  }

  // Get sync status
  public async getSyncStatus(): Promise<{
    lastSync: Date | null;
    pendingSync: number;
    isOnline: boolean;
  }> {
    return await this.offlineService.getSyncStatus();
  }

  // Store catch log for offline sync
  public async storeCatchLogOffline(catchLog: any): Promise<void> {
    await this.offlineService.storeCatchLogOffline(catchLog);
  }

  // Store emergency alert for offline sync
  public async storeEmergencyAlertOffline(alert: any): Promise<void> {
    await this.offlineService.storeEmergencyAlertOffline(alert);
  }

  // Initialize offline data
  public async initializeOfflineData(): Promise<void> {
    try {
      console.log('Initializing offline data...');
      await this.offlineService.storeCriticalData();
    } catch (error) {
      console.error('Error initializing offline data:', error);
    }
  }

  // Clear offline data
  public async clearOfflineData(): Promise<void> {
    await this.offlineService.clearOfflineData();
  }

  // Get offline data size
  public async getOfflineDataSize(): Promise<number> {
    return await this.offlineService.getOfflineDataSize();
  }

  // Check if critical features are available offline
  public async areCriticalFeaturesAvailableOffline(): Promise<{
    emergency: boolean;
    catchLog: boolean;
    speciesDatabase: boolean;
    basicNavigation: boolean;
  }> {
    const emergency = await this.isDataAvailableOffline('emergency_contacts');
    const catchLog = await this.isDataAvailableOffline('catch_logs');
    const speciesDatabase = await this.isDataAvailableOffline('fish_species');
    const basicNavigation = await this.isDataAvailableOffline('pfz_data');

    return {
      emergency,
      catchLog,
      speciesDatabase,
      basicNavigation
    };
  }

  // Get network quality indicator
  public async getNetworkQuality(): Promise<'excellent' | 'good' | 'fair' | 'poor' | 'offline'> {
    if (!this.isOnline) {
      return 'offline';
    }

    try {
      const startTime = Date.now();
      const response = await fetch('https://www.google.com', {
        method: 'HEAD',
        cache: 'no-cache'
      });
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      
      if (responseTime < 500) return 'excellent';
      if (responseTime < 1000) return 'good';
      if (responseTime < 2000) return 'fair';
      return 'poor';
    } catch (error) {
      return 'offline';
    }
  }

  // Retry failed requests when online
  public async retryFailedRequests(): Promise<void> {
    if (!this.isOnline) {
      return;
    }

    try {
      // Get failed requests from storage
      const failedRequests = await AsyncStorage.getItem('failed_requests');
      if (failedRequests) {
        const requests = JSON.parse(failedRequests);
        
        for (const request of requests) {
          try {
            await this.makeRequest(request.url, request.options);
            // Remove from failed requests if successful
            const updatedRequests = requests.filter((r: any) => r.id !== request.id);
            await AsyncStorage.setItem('failed_requests', JSON.stringify(updatedRequests));
          } catch (error) {
            console.error('Failed to retry request:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error retrying failed requests:', error);
    }
  }

  // Store failed request for retry
  public async storeFailedRequest(url: string, options: RequestInit): Promise<void> {
    try {
      const failedRequests = await AsyncStorage.getItem('failed_requests') || '[]';
      const requests = JSON.parse(failedRequests);
      
      requests.push({
        id: `req_${Date.now()}`,
        url,
        options,
        timestamp: new Date().toISOString()
      });
      
      await AsyncStorage.setItem('failed_requests', JSON.stringify(requests));
    } catch (error) {
      console.error('Error storing failed request:', error);
    }
  }
}

export default NetworkService;
