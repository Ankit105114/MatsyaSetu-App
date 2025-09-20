import AsyncStorage from '@react-native-async-storage/async-storage';
import LocationService, { LocationData } from './locationService';
import ApiService from './apiService';

export interface SOSAlert {
  id: string;
  user_id: string;
  user_name: string;
  location: LocationData;
  emergency_type: 'medical' | 'mechanical' | 'weather' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved' | 'cancelled';
  responders: Array<{
    user_id: string;
    user_name: string;
    distance: number;
    estimated_arrival: number;
    contact: string;
  }>;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

export interface CommunityHotspot {
  id: string;
  name: string;
  type: 'fishing' | 'emergency' | 'weather' | 'community';
  location: LocationData;
  description: string;
  participants: Array<{
    user_id: string;
    user_name: string;
    joined_at: Date;
    status: 'active' | 'away';
  }>;
  activity_level: 'low' | 'medium' | 'high';
  last_activity: Date;
  created_at: Date;
  tags: string[];
}

export interface LiveTracking {
  user_id: string;
  user_name: string;
  location: LocationData;
  status: 'fishing' | 'traveling' | 'docked' | 'emergency';
  vessel_info: {
    name: string;
    type: string;
    speed: number;
    heading: number;
  };
  last_update: Date;
  battery_level?: number;
  signal_strength?: number;
}

class RealtimeService {
  private static instance: RealtimeService;
  private locationService: LocationService;
  private apiService: ApiService;
  private listeners: Map<string, Array<(data: any) => void>> = new Map();
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectInterval: number = 5000;

  private constructor() {
    this.locationService = LocationService.getInstance();
    this.apiService = ApiService.getInstance();
  }

  public static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService();
    }
    return RealtimeService.instance;
  }

  // Initialize real-time connection
  async initialize(): Promise<boolean> {
    try {
      // In a real implementation, this would establish WebSocket connection
      // For now, we'll simulate with polling
      this.isConnected = true;
      this.startPolling();
      return true;
    } catch (error) {
      console.error('Error initializing real-time service:', error);
      return false;
    }
  }

  // Send SOS alert
  async sendSOSAlert(
    emergencyType: string,
    message: string,
    severity: 'low' | 'medium' | 'high' | 'critical' = 'high'
  ): Promise<SOSAlert | null> {
    try {
      const location = await this.locationService.getCurrentLocation();
      if (!location) {
        throw new Error('Location not available');
      }

      const alertData = {
        emergency_type: emergencyType,
        severity,
        message,
        location,
        coordinates: {
          latitude: location.latitude,
          longitude: location.longitude
        }
      };

      const response = await this.apiService.makeRequest('/emergency/sos', {
        method: 'POST',
        body: JSON.stringify(alertData)
      });

      if (response.success) {
        const alert: SOSAlert = {
          id: response.data.id,
          user_id: response.data.user_id,
          user_name: response.data.user_name,
          location,
          emergency_type: emergencyType as any,
          severity,
          message,
          timestamp: new Date(),
          status: 'active',
          responders: [],
          coordinates: {
            latitude: location.latitude,
            longitude: location.longitude
          }
        };

        // Notify listeners
        this.notifyListeners('sos_alert', alert);
        
        // Store locally for offline access
        await this.storeSOSAlert(alert);
        
        return alert;
      }

      throw new Error('Failed to send SOS alert');
    } catch (error) {
      console.error('Error sending SOS alert:', error);
      
      // Store for offline sync
      const offlineAlert = {
        id: `offline_${Date.now()}`,
        emergency_type: emergencyType,
        severity,
        message,
        timestamp: new Date(),
        status: 'pending_sync'
      };
      
      await this.storeOfflineSOSAlert(offlineAlert);
      return null;
    }
  }

  // Get nearby SOS alerts
  async getNearbySOSAlerts(
    latitude: number,
    longitude: number,
    radiusKm: number = 50
  ): Promise<SOSAlert[]> {
    try {
      const response = await this.apiService.makeRequest(
        `/emergency/nearby?latitude=${latitude}&longitude=${longitude}&radius=${radiusKm}`,
        { method: 'GET' }
      );

      if (response.success) {
        return response.data.alerts.map((alert: any) => ({
          id: alert.id,
          user_id: alert.user_id,
          user_name: alert.user_name,
          location: alert.location,
          emergency_type: alert.emergency_type,
          severity: alert.severity,
          message: alert.message,
          timestamp: new Date(alert.timestamp),
          status: alert.status,
          responders: alert.responders || [],
          coordinates: alert.coordinates
        }));
      }

      // Fallback to cached alerts
      return await this.getCachedSOSAlerts();
    } catch (error) {
      console.error('Error getting nearby SOS alerts:', error);
      return await this.getCachedSOSAlerts();
    }
  }

  // Respond to SOS alert
  async respondToSOSAlert(
    alertId: string,
    responseType: 'acknowledge' | 'assist' | 'decline'
  ): Promise<boolean> {
    try {
      const response = await this.apiService.makeRequest(
        `/emergency/respond/${alertId}`,
        {
          method: 'POST',
          body: JSON.stringify({ response_type: responseType })
        }
      );

      if (response.success) {
        // Notify listeners about response
        this.notifyListeners('sos_response', {
          alertId,
          responseType,
          timestamp: new Date()
        });
        
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error responding to SOS alert:', error);
      return false;
    }
  }

  // Create community hotspot
  async createCommunityHotspot(
    name: string,
    type: 'fishing' | 'emergency' | 'weather' | 'community',
    description: string,
    tags: string[] = []
  ): Promise<CommunityHotspot | null> {
    try {
      const location = await this.locationService.getCurrentLocation();
      if (!location) {
        throw new Error('Location not available');
      }

      const hotspotData = {
        name,
        type,
        description,
        location,
        tags
      };

      const response = await this.apiService.makeRequest('/community/hotspots', {
        method: 'POST',
        body: JSON.stringify(hotspotData)
      });

      if (response.success) {
        const hotspot: CommunityHotspot = {
          id: response.data.id,
          name,
          type,
          location,
          description,
          participants: [{
            user_id: response.data.user_id,
            user_name: response.data.user_name,
            joined_at: new Date(),
            status: 'active'
          }],
          activity_level: 'medium',
          last_activity: new Date(),
          created_at: new Date(),
          tags
        };

        // Notify listeners
        this.notifyListeners('hotspot_created', hotspot);
        
        // Store locally
        await this.storeCommunityHotspot(hotspot);
        
        return hotspot;
      }

      return null;
    } catch (error) {
      console.error('Error creating community hotspot:', error);
      return null;
    }
  }

  // Join community hotspot
  async joinCommunityHotspot(hotspotId: string): Promise<boolean> {
    try {
      const response = await this.apiService.makeRequest(
        `/community/hotspots/${hotspotId}/join`,
        { method: 'POST' }
      );

      if (response.success) {
        // Notify listeners
        this.notifyListeners('hotspot_joined', {
          hotspotId,
          participant: response.data.participant,
          timestamp: new Date()
        });
        
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error joining community hotspot:', error);
      return false;
    }
  }

  // Get nearby community hotspots
  async getNearbyHotspots(
    latitude: number,
    longitude: number,
    radiusKm: number = 25
  ): Promise<CommunityHotspot[]> {
    try {
      const response = await this.apiService.makeRequest(
        `/community/hotspots/nearby?latitude=${latitude}&longitude=${longitude}&radius=${radiusKm}`,
        { method: 'GET' }
      );

      if (response.success) {
        return response.data.hotspots.map((hotspot: any) => ({
          id: hotspot.id,
          name: hotspot.name,
          type: hotspot.type,
          location: hotspot.location,
          description: hotspot.description,
          participants: hotspot.participants,
          activity_level: hotspot.activity_level,
          last_activity: new Date(hotspot.last_activity),
          created_at: new Date(hotspot.created_at),
          tags: hotspot.tags
        }));
      }

      // Fallback to cached hotspots
      return await this.getCachedHotspots();
    } catch (error) {
      console.error('Error getting nearby hotspots:', error);
      return await this.getCachedHotspots();
    }
  }

  // Start live tracking
  async startLiveTracking(): Promise<boolean> {
    try {
      const location = await this.locationService.getCurrentLocation();
      if (!location) {
        throw new Error('Location not available');
      }

      const response = await this.apiService.makeRequest('/tracking/start', {
        method: 'POST',
        body: JSON.stringify({ location })
      });

      if (response.success) {
        // Start location tracking
        await this.locationService.startTracking();
        
        // Add location listener for updates
        this.locationService.addLocationListener(async (newLocation) => {
          await this.updateLiveLocation(newLocation);
        });
        
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error starting live tracking:', error);
      return false;
    }
  }

  // Stop live tracking
  async stopLiveTracking(): Promise<boolean> {
    try {
      const response = await this.apiService.makeRequest('/tracking/stop', {
        method: 'POST'
      });

      if (response.success) {
        // Stop location tracking
        this.locationService.stopTracking();
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error stopping live tracking:', error);
      return false;
    }
  }

  // Update live location
  private async updateLiveLocation(location: LocationData): Promise<void> {
    try {
      await this.apiService.makeRequest('/tracking/update', {
        method: 'POST',
        body: JSON.stringify({ location })
      });
    } catch (error) {
      console.error('Error updating live location:', error);
    }
  }

  // Get live tracking data
  async getLiveTrackingData(userIds?: string[]): Promise<LiveTracking[]> {
    try {
      const endpoint = userIds 
        ? `/tracking/live?users=${userIds.join(',')}`
        : '/tracking/live';
        
      const response = await this.apiService.makeRequest(endpoint, {
        method: 'GET'
      });

      if (response.success) {
        return response.data.tracking.map((track: any) => ({
          user_id: track.user_id,
          user_name: track.user_name,
          location: track.location,
          status: track.status,
          vessel_info: track.vessel_info,
          last_update: new Date(track.last_update),
          battery_level: track.battery_level,
          signal_strength: track.signal_strength
        }));
      }

      return [];
    } catch (error) {
      console.error('Error getting live tracking data:', error);
      return [];
    }
  }

  // Add event listener
  addEventListener(event: string, listener: (data: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    
    this.listeners.get(event)!.push(listener);
    
    // Return unsubscribe function
    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        const index = eventListeners.indexOf(listener);
        if (index > -1) {
          eventListeners.splice(index, 1);
        }
      }
    };
  }

  // Notify listeners
  private notifyListeners(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error('Error notifying listener:', error);
        }
      });
    }
  }

  // Start polling for updates (simulates real-time)
  private startPolling(): void {
    setInterval(async () => {
      if (this.isConnected) {
        await this.pollForUpdates();
      }
    }, 10000); // Poll every 10 seconds
  }

  // Poll for updates
  private async pollForUpdates(): Promise<void> {
    try {
      const location = this.locationService.getCurrentLocationSync();
      if (!location) return;

      // Poll for SOS alerts
      const alerts = await this.getNearbySOSAlerts(location.latitude, location.longitude, 25);
      if (alerts.length > 0) {
        this.notifyListeners('nearby_alerts', alerts);
      }

      // Poll for hotspots
      const hotspots = await this.getNearbyHotspots(location.latitude, location.longitude, 25);
      if (hotspots.length > 0) {
        this.notifyListeners('nearby_hotspots', hotspots);
      }

      // Poll for live tracking updates
      const trackingData = await this.getLiveTrackingData();
      if (trackingData.length > 0) {
        this.notifyListeners('live_tracking', trackingData);
      }
    } catch (error) {
      console.error('Error polling for updates:', error);
    }
  }

  // Storage methods for offline functionality
  private async storeSOSAlert(alert: SOSAlert): Promise<void> {
    try {
      const alerts = await this.getCachedSOSAlerts();
      alerts.push(alert);
      
      // Keep only last 50 alerts
      if (alerts.length > 50) {
        alerts.splice(0, alerts.length - 50);
      }
      
      await AsyncStorage.setItem('cached_sos_alerts', JSON.stringify(alerts));
    } catch (error) {
      console.error('Error storing SOS alert:', error);
    }
  }

  private async getCachedSOSAlerts(): Promise<SOSAlert[]> {
    try {
      const cached = await AsyncStorage.getItem('cached_sos_alerts');
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Error getting cached SOS alerts:', error);
      return [];
    }
  }

  private async storeOfflineSOSAlert(alert: any): Promise<void> {
    try {
      const offlineAlerts = await this.getOfflineSOSAlerts();
      offlineAlerts.push(alert);
      await AsyncStorage.setItem('offline_sos_alerts', JSON.stringify(offlineAlerts));
    } catch (error) {
      console.error('Error storing offline SOS alert:', error);
    }
  }

  private async getOfflineSOSAlerts(): Promise<any[]> {
    try {
      const cached = await AsyncStorage.getItem('offline_sos_alerts');
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Error getting offline SOS alerts:', error);
      return [];
    }
  }

  private async storeCommunityHotspot(hotspot: CommunityHotspot): Promise<void> {
    try {
      const hotspots = await this.getCachedHotspots();
      hotspots.push(hotspot);
      
      // Keep only last 100 hotspots
      if (hotspots.length > 100) {
        hotspots.splice(0, hotspots.length - 100);
      }
      
      await AsyncStorage.setItem('cached_hotspots', JSON.stringify(hotspots));
    } catch (error) {
      console.error('Error storing community hotspot:', error);
    }
  }

  private async getCachedHotspots(): Promise<CommunityHotspot[]> {
    try {
      const cached = await AsyncStorage.getItem('cached_hotspots');
      return cached ? JSON.parse(cached) : [];
    } catch (error) {
      console.error('Error getting cached hotspots:', error);
      return [];
    }
  }

  // Cleanup
  cleanup(): void {
    this.isConnected = false;
    this.listeners.clear();
  }
}

export default RealtimeService;
