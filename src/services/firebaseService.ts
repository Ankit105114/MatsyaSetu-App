import { database } from '../config/firebase';
import { ref, set, get, push, onValue, off, DataSnapshot } from 'firebase/database';

export interface CommunityHotspot {
  id: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    state: string;
    district: string;
  };
  fish_species: string[];
  description: string;
  reported_by: string;
  reported_at: string;
  vote_score: number;
  community_rating: number;
  weather_data?: {
    temperature: number;
    wind_speed: number;
    wave_height: number;
    visibility: string;
  };
}

export interface WeatherData {
  location: {
    latitude: number;
    longitude: number;
  };
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    wind_speed: number;
    wind_direction: string;
    pressure: number;
    visibility: number;
    uv_index: number;
    feels_like: number;
  };
  last_updated: string;
}

class FirebaseService {
  private static instance: FirebaseService;

  private constructor() {}

  public static getInstance(): FirebaseService {
    if (!FirebaseService.instance) {
      FirebaseService.instance = new FirebaseService();
    }
    return FirebaseService.instance;
  }

  // Community Hotspots
  async addHotspot(hotspot: Omit<CommunityHotspot, 'id'>): Promise<string> {
    try {
      const hotspotsRef = ref(database, 'community/hotspots');
      const newHotspotRef = push(hotspotsRef);
      const hotspotId = newHotspotRef.key!;
      
      await set(newHotspotRef, {
        ...hotspot,
        id: hotspotId,
        reported_at: new Date().toISOString(),
      });
      
      return hotspotId;
    } catch (error) {
      console.error('Error adding hotspot:', error);
      throw error;
    }
  }

  async getHotspots(): Promise<CommunityHotspot[]> {
    try {
      const hotspotsRef = ref(database, 'community/hotspots');
      const snapshot = await get(hotspotsRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        return Object.values(data) as CommunityHotspot[];
      }
      
      return [];
    } catch (error) {
      console.error('Error getting hotspots:', error);
      throw error;
    }
  }

  async getHotspotsByState(state: string): Promise<CommunityHotspot[]> {
    try {
      const hotspotsRef = ref(database, 'community/hotspots');
      const snapshot = await get(hotspotsRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        const allHotspots = Object.values(data) as CommunityHotspot[];
        return allHotspots.filter(hotspot => 
          hotspot.location.state.toLowerCase() === state.toLowerCase()
        );
      }
      
      return [];
    } catch (error) {
      console.error('Error getting hotspots by state:', error);
      throw error;
    }
  }

  async voteOnHotspot(hotspotId: string, userId: string, voteType: 'up' | 'down'): Promise<void> {
    try {
      const voteRef = ref(database, `community/hotspots/${hotspotId}/votes/${userId}`);
      await set(voteRef, {
        vote_type: voteType,
        voted_at: new Date().toISOString(),
      });
      
      // Update vote score
      await this.updateVoteScore(hotspotId);
    } catch (error) {
      console.error('Error voting on hotspot:', error);
      throw error;
    }
  }

  private async updateVoteScore(hotspotId: string): Promise<void> {
    try {
      const votesRef = ref(database, `community/hotspots/${hotspotId}/votes`);
      const snapshot = await get(votesRef);
      
      if (snapshot.exists()) {
        const votes = snapshot.val();
        let score = 0;
        
        Object.values(votes).forEach((vote: any) => {
          if (vote.vote_type === 'up') score += 1;
          else if (vote.vote_type === 'down') score -= 1;
        });
        
        const scoreRef = ref(database, `community/hotspots/${hotspotId}/vote_score`);
        await set(scoreRef, score);
      }
    } catch (error) {
      console.error('Error updating vote score:', error);
      throw error;
    }
  }

  // Weather Data
  async saveWeatherData(location: { latitude: number; longitude: number }, weatherData: any): Promise<void> {
    try {
      const weatherRef = ref(database, `weather/${location.latitude}_${location.longitude}`);
      await set(weatherRef, {
        location,
        current: weatherData,
        last_updated: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error saving weather data:', error);
      throw error;
    }
  }

  async getWeatherData(location: { latitude: number; longitude: number }): Promise<WeatherData | null> {
    try {
      const weatherRef = ref(database, `weather/${location.latitude}_${location.longitude}`);
      const snapshot = await get(weatherRef);
      
      if (snapshot.exists()) {
        return snapshot.val() as WeatherData;
      }
      
      return null;
    } catch (error) {
      console.error('Error getting weather data:', error);
      throw error;
    }
  }

  // Real-time listeners
  onHotspotsChange(callback: (hotspots: CommunityHotspot[]) => void): () => void {
    const hotspotsRef = ref(database, 'community/hotspots');
    
    const listener = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const hotspots = Object.values(data) as CommunityHotspot[];
        callback(hotspots);
      } else {
        callback([]);
      }
    };
    
    onValue(hotspotsRef, listener);
    
    // Return unsubscribe function
    return () => off(hotspotsRef, 'value', listener);
  }

  onWeatherChange(location: { latitude: number; longitude: number }, callback: (weather: WeatherData | null) => void): () => void {
    const weatherRef = ref(database, `weather/${location.latitude}_${location.longitude}`);
    
    const listener = (snapshot: DataSnapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.val() as WeatherData);
      } else {
        callback(null);
      }
    };
    
    onValue(weatherRef, listener);
    
    // Return unsubscribe function
    return () => off(weatherRef, 'value', listener);
  }
}

export default FirebaseService;
