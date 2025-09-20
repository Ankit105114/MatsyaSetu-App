import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { AppConstants } from '../constants/theme';

interface OfflineData {
  fishSpecies: any[];
  catchLogs: any[];
  emergencyContacts: any[];
  weatherData: any;
  pfzData: any[];
  lastSync: Date;
}

class OfflineService {
  private static instance: OfflineService;
  private isOnline: boolean = true;
  private syncQueue: any[] = [];

  private constructor() {
    this.initializeNetworkListener();
  }

  public static getInstance(): OfflineService {
    if (!OfflineService.instance) {
      OfflineService.instance = new OfflineService();
    }
    return OfflineService.instance;
  }

  // Initialize network status listener
  private initializeNetworkListener(): void {
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected || false;
      
      if (this.isOnline) {
        this.processSyncQueue();
      }
    });
  }

  // Check if device is online
  public isDeviceOnline(): boolean {
    return this.isOnline;
  }

  // Store data for offline use
  public async storeOfflineData(key: string, data: any): Promise<void> {
    try {
      const offlineData = {
        data,
        timestamp: new Date().toISOString(),
        version: '1.0'
      };
      
      await AsyncStorage.setItem(`offline_${key}`, JSON.stringify(offlineData));
    } catch (error) {
      console.error('Error storing offline data:', error);
    }
  }

  // Retrieve offline data
  public async getOfflineData(key: string): Promise<any | null> {
    try {
      const data = await AsyncStorage.getItem(`offline_${key}`);
      if (data) {
        const parsed = JSON.parse(data);
        return parsed.data;
      }
      return null;
    } catch (error) {
      console.error('Error retrieving offline data:', error);
      return null;
    }
  }

  // Store critical offline data
  public async storeCriticalData(): Promise<void> {
    try {
      // Store fish species database
      const fishSpecies = await this.getFishSpeciesData();
      await this.storeOfflineData('fish_species', fishSpecies);

      // Store emergency contacts
      const emergencyContacts = await this.getEmergencyContactsData();
      await this.storeOfflineData('emergency_contacts', emergencyContacts);

      // Store basic PFZ data
      const pfzData = await this.getPFZData();
      await this.storeOfflineData('pfz_data', pfzData);

      // Store app configuration
      const appConfig = {
        version: '1.0.0',
        lastSync: new Date().toISOString(),
        offlineMode: true
      };
      await this.storeOfflineData('app_config', appConfig);

      console.log('Critical offline data stored successfully');
    } catch (error) {
      console.error('Error storing critical offline data:', error);
    }
  }

  // Get fish species data for offline use
  private async getFishSpeciesData(): Promise<any[]> {
    // This would typically come from your API
    // For now, return essential species data
    return [
      {
        _id: '1',
        common_name: 'Pomfret',
        scientific_name: 'Pampus argenteus',
        local_names: {
          hindi: 'पोम्फ्रेट',
          tamil: 'வெள்ளை வாவல்',
          malayalam: 'വെള്ള വാവൽ'
        },
        regulations: {
          size_limit: 20,
          protected_status: false,
          seasonal_ban: { start_date: '05-01', end_date: '07-31' }
        },
        sustainability: {
          conservation_status: 'Least Concern',
          population_trend: 'stable'
        }
      },
      {
        _id: '2',
        common_name: 'Kingfish',
        scientific_name: 'Scomberomorus commerson',
        local_names: {
          hindi: 'सुरमई',
          tamil: 'வானமீன்',
          malayalam: 'നീലമീൻ'
        },
        regulations: {
          size_limit: 50,
          protected_status: false,
          seasonal_ban: { start_date: '06-01', end_date: '07-31' }
        },
        sustainability: {
          conservation_status: 'Near Threatened',
          population_trend: 'declining'
        }
      }
    ];
  }

  // Get emergency contacts data
  private async getEmergencyContactsData(): Promise<any[]> {
    return [
      {
        id: 'coast_guard',
        name: 'Coast Guard',
        number: '1554',
        type: 'coast_guard'
      },
      {
        id: 'emergency',
        name: 'Emergency Helpline',
        number: '108',
        type: 'emergency'
      },
      {
        id: 'police',
        name: 'Police',
        number: '100',
        type: 'police'
      }
    ];
  }

  // Get basic PFZ data
  private async getPFZData(): Promise<any[]> {
    return [
      {
        state: 'Kerala',
        zones: [
          {
            zone_id: 'KL001',
            coordinates: [[76.2, 9.9], [76.3, 9.9], [76.3, 10.0], [76.2, 10.0]],
            probability: 'high',
            fish_species: ['Pomfret', 'Kingfish']
          }
        ]
      }
    ];
  }

  // Store catch log for offline sync
  public async storeCatchLogOffline(catchLog: any): Promise<void> {
    try {
      const existingLogs = await this.getOfflineData('catch_logs') || [];
      existingLogs.push({
        ...catchLog,
        offline_id: `offline_${Date.now()}`,
        needs_sync: true,
        created_at: new Date().toISOString()
      });
      
      await this.storeOfflineData('catch_logs', existingLogs);
    } catch (error) {
      console.error('Error storing catch log offline:', error);
    }
  }

  // Store emergency alert for offline sync
  public async storeEmergencyAlertOffline(alert: any): Promise<void> {
    try {
      const existingAlerts = await this.getOfflineData('emergency_alerts') || [];
      existingAlerts.push({
        ...alert,
        offline_id: `offline_${Date.now()}`,
        needs_sync: true,
        created_at: new Date().toISOString()
      });
      
      await this.storeOfflineData('emergency_alerts', existingAlerts);
    } catch (error) {
      console.error('Error storing emergency alert offline:', error);
    }
  }

  // Process sync queue when online
  private async processSyncQueue(): Promise<void> {
    try {
      console.log('Processing sync queue...');
      
      // Sync catch logs
      await this.syncCatchLogs();
      
      // Sync emergency alerts
      await this.syncEmergencyAlerts();
      
      // Update last sync time
      await this.storeOfflineData('last_sync', new Date().toISOString());
      
      console.log('Sync queue processed successfully');
    } catch (error) {
      console.error('Error processing sync queue:', error);
    }
  }

  // Sync catch logs
  private async syncCatchLogs(): Promise<void> {
    try {
      const offlineLogs = await this.getOfflineData('catch_logs') || [];
      const pendingLogs = offlineLogs.filter((log: any) => log.needs_sync);
      
      for (const log of pendingLogs) {
        try {
          // Send to API
          const response = await fetch(`${AppConstants.API_BASE_URL}/api/catch-logs`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${await this.getStoredToken()}`
            },
            body: JSON.stringify(log)
          });
          
          if (response.ok) {
            // Mark as synced
            log.needs_sync = false;
            log.synced_at = new Date().toISOString();
          }
        } catch (error) {
          console.error('Error syncing catch log:', error);
        }
      }
      
      // Update stored logs
      await this.storeOfflineData('catch_logs', offlineLogs);
    } catch (error) {
      console.error('Error syncing catch logs:', error);
    }
  }

  // Sync emergency alerts
  private async syncEmergencyAlerts(): Promise<void> {
    try {
      const offlineAlerts = await this.getOfflineData('emergency_alerts') || [];
      const pendingAlerts = offlineAlerts.filter((alert: any) => alert.needs_sync);
      
      for (const alert of pendingAlerts) {
        try {
          // Send to API
          const response = await fetch(`${AppConstants.API_BASE_URL}/api/emergency/sos`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${await this.getStoredToken()}`
            },
            body: JSON.stringify(alert)
          });
          
          if (response.ok) {
            // Mark as synced
            alert.needs_sync = false;
            alert.synced_at = new Date().toISOString();
          }
        } catch (error) {
          console.error('Error syncing emergency alert:', error);
        }
      }
      
      // Update stored alerts
      await this.storeOfflineData('emergency_alerts', offlineAlerts);
    } catch (error) {
      console.error('Error syncing emergency alerts:', error);
    }
  }

  // Get stored authentication token
  private async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('auth_token');
    } catch (error) {
      console.error('Error getting stored token:', error);
      return null;
    }
  }

  // Check if data is available offline
  public async isDataAvailableOffline(key: string): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(`offline_${key}`);
      return data !== null;
    } catch (error) {
      console.error('Error checking offline data availability:', error);
      return false;
    }
  }
  
  // Set authentication status
  public async setAuthStatus(isAuthenticated: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem('is_authenticated', isAuthenticated ? 'true' : 'false');
      // Broadcast auth status change to app
      this.notifyAuthStatusChange(isAuthenticated);
    } catch (error) {
      console.error('Error setting auth status:', error);
    }
  }
  
  // Get authentication status
  public async getAuthStatus(): Promise<boolean> {
    try {
      const status = await AsyncStorage.getItem('is_authenticated');
      return status === 'true';
    } catch (error) {
      console.error('Error getting auth status:', error);
      return false;
    }
  }
  
  // Notify auth status change
  private notifyAuthStatusChange(isAuthenticated: boolean): void {
    // This would typically use an event emitter or similar mechanism
    // For now, we'll just log it
    console.log('Auth status changed:', isAuthenticated ? 'authenticated' : 'not authenticated');
  }

  // Get offline data size
  public async getOfflineDataSize(): Promise<number> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => key.startsWith('offline_'));
      let totalSize = 0;
      
      for (const key of offlineKeys) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          totalSize += data.length;
        }
      }
      
      return totalSize;
    } catch (error) {
      console.error('Error calculating offline data size:', error);
      return 0;
    }
  }

  // Clear offline data
  public async clearOfflineData(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => key.startsWith('offline_'));
      await AsyncStorage.multiRemove(offlineKeys);
      console.log('Offline data cleared successfully');
    } catch (error) {
      console.error('Error clearing offline data:', error);
    }
  }

  // Get sync status
  public async getSyncStatus(): Promise<{
    lastSync: Date | null;
    pendingSync: number;
    isOnline: boolean;
  }> {
    try {
      const lastSyncStr = await AsyncStorage.getItem('offline_last_sync');
      const lastSync = lastSyncStr ? new Date(lastSyncStr) : null;
      
      const catchLogs = await this.getOfflineData('catch_logs') || [];
      const emergencyAlerts = await this.getOfflineData('emergency_alerts') || [];
      
      const pendingSync = [
        ...catchLogs.filter((log: any) => log.needs_sync),
        ...emergencyAlerts.filter((alert: any) => alert.needs_sync)
      ].length;
      
      return {
        lastSync,
        pendingSync,
        isOnline: this.isOnline
      };
    } catch (error) {
      console.error('Error getting sync status:', error);
      return {
        lastSync: null,
        pendingSync: 0,
        isOnline: this.isOnline
      };
    }
  }
}

export default OfflineService;
