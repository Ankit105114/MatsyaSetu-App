import axios from 'axios';

interface WeatherData {
  temperature: number;
  humidity: number;
  wind_speed: number;
  wind_direction: number;
  wave_height: number;
  sea_state: string;
  visibility: string;
  condition: string;
  icon: string;
  pressure: number;
  uv_index: number;
  precipitation: number;
}

interface WeatherForecast {
  date: Date;
  hourly: Array<{
    time: Date;
    temperature: number;
    condition: string;
    wind_speed: number;
    wave_height: number;
    fishing_suitability: number;
  }>;
  daily: {
    date: Date;
    high: number;
    low: number;
    condition: string;
    precipitation_chance: number;
    wind_speed: number;
    wave_height: number;
  };
}

interface WeatherAlert {
  id: string;
  type: 'cyclone' | 'high_wave' | 'storm' | 'wind' | 'rain';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  start_time: Date;
  end_time: Date;
  affected_areas: string[];
}

interface NOAAWeatherData {
  properties: {
    temperature: {
      value: number;
      unitCode: string;
    };
    dewpoint: {
      value: number;
      unitCode: string;
    };
    windSpeed: {
      value: number;
      unitCode: string;
    };
    windDirection: {
      value: number;
      unitCode: string;
    };
    barometricPressure: {
      value: number;
      unitCode: string;
    };
    visibility: {
      value: number;
      unitCode: string;
    };
    relativeHumidity: {
      value: number;
      unitCode: string;
    };
    textDescription: string;
  };
}

class WeatherService {
  private noaaApiKey: string;
  private noaaBaseUrl: string;
  private openWeatherApiKey: string;
  private openWeatherBaseUrl: string;

  constructor() {
    this.noaaApiKey = process.env.NOAA_API_KEY || '';
    this.noaaBaseUrl = 'https://api.weather.gov';
    this.openWeatherApiKey = process.env.OPENWEATHER_API_KEY || '';
    this.openWeatherBaseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  // Get current weather data
  async getCurrentWeather(latitude: number, longitude: number): Promise<WeatherData> {
    try {
      // Try NOAA API first
      if (this.noaaApiKey) {
        try {
          const noaaWeather = await this.getNOAAWeather(latitude, longitude);
          if (noaaWeather) {
            return noaaWeather;
          }
        } catch (noaaError) {
          console.warn('NOAA API failed, trying OpenWeather:', noaaError);
        }
      }

      // Fallback to OpenWeather API
      if (this.openWeatherApiKey) {
        try {
          const openWeatherData = await this.getOpenWeatherData(latitude, longitude);
          if (openWeatherData) {
            return openWeatherData;
          }
        } catch (openWeatherError) {
          console.warn('OpenWeather API failed, using mock data:', openWeatherError);
        }
      }

      // No fallback data - require live data
      throw new Error('Weather data unavailable. Please check your internet connection and try again.');
    } catch (error) {
      console.error('All weather APIs failed:', error);
      throw new Error('Weather data unavailable. Please check your internet connection and try again.');
    }
  }

  // Get weather data from NOAA API
  private async getNOAAWeather(latitude: number, longitude: number): Promise<WeatherData | null> {
    try {
      // Check if coordinates are within NOAA coverage (US territories)
      if (!this.isWithinNOAACoverage(latitude, longitude)) {
        throw new Error('Coordinates outside NOAA coverage area');
      }

      // First, get the grid point for the coordinates
      const gridResponse = await axios.get(
        `${this.noaaBaseUrl}/points/${latitude.toFixed(4)},${longitude.toFixed(4)}`,
        {
          headers: {
            'User-Agent': 'MatsyaSetu/1.0 (contact@matsyasetu.com)',
            'Accept': 'application/geo+json'
          },
          timeout: 10000
        }
      );

      const gridData = gridResponse.data;
      const forecastUrl = gridData.properties.forecast;
      const currentWeatherUrl = gridData.properties.observationStations;

      // Get current weather observations
      const stationsResponse = await axios.get(currentWeatherUrl, {
        headers: {
          'User-Agent': 'MatsyaSetu/1.0 (contact@matsyasetu.com)',
          'Accept': 'application/geo+json'
        },
        timeout: 10000
      });

      const stations = stationsResponse.data.features;
      if (stations.length === 0) {
        throw new Error('No weather stations found');
      }

      // Get the closest station's current observations
      const stationId = stations[0].properties.stationIdentifier;
      const observationsUrl = `${this.noaaBaseUrl}/stations/${stationId}/observations/latest`;

      const observationsResponse = await axios.get(observationsUrl, {
        headers: {
          'User-Agent': 'MatsyaSetu/1.0 (contact@matsyasetu.com)',
          'Accept': 'application/geo+json'
        },
        timeout: 10000
      });

      const observation = observationsResponse.data.properties;
      
      // Convert NOAA data to our format
      return {
        temperature: this.convertTemperature(observation.temperature?.value, observation.temperature?.unitCode),
        humidity: observation.relativeHumidity?.value || 0,
        wind_speed: this.convertWindSpeed(observation.windSpeed?.value, observation.windSpeed?.unitCode),
        wind_direction: observation.windDirection?.value || 0,
        wave_height: this.estimateWaveHeight(observation.windSpeed?.value, observation.windSpeed?.unitCode),
        sea_state: this.getSeaState(this.estimateWaveHeight(observation.windSpeed?.value, observation.windSpeed?.unitCode)),
        visibility: this.convertVisibility(observation.visibility?.value, observation.visibility?.unitCode),
        condition: observation.textDescription || 'Unknown',
        icon: this.getWeatherIconFromDescription(observation.textDescription),
        pressure: this.convertPressure(observation.barometricPressure?.value, observation.barometricPressure?.unitCode),
        uv_index: 0, // NOAA doesn't provide UV index in basic observations
        precipitation: 0 // Would need additional API call for precipitation
      };
    } catch (error) {
      this.handleNOAAError(error);
    }
  }

  // Get weather data from OpenWeather API
  private async getOpenWeatherData(latitude: number, longitude: number): Promise<WeatherData | null> {
    try {
      const response = await axios.get(
        `${this.openWeatherBaseUrl}/weather?lat=${latitude}&lon=${longitude}&appid=${this.openWeatherApiKey}&units=metric`,
        { timeout: 10000 }
      );

      const data = response.data;
      
      return {
        temperature: data.main.temp,
        humidity: data.main.humidity,
        wind_speed: data.wind?.speed || 0,
        wind_direction: data.wind?.deg || 0,
        wave_height: this.estimateWaveHeight(data.wind?.speed || 0, 'm/s'),
        sea_state: this.getSeaState(this.estimateWaveHeight(data.wind?.speed || 0, 'm/s')),
        visibility: this.convertVisibility(data.visibility, 'm'),
        condition: data.weather[0]?.description || 'Unknown',
        icon: this.getWeatherIconFromOpenWeather(data.weather[0]?.icon),
        pressure: data.main.pressure,
        uv_index: 0, // Would need additional API call for UV index
        precipitation: data.rain?.['1h'] || data.snow?.['1h'] || 0
      };
    } catch (error) {
      console.error('OpenWeather API error:', error);
      throw error;
    }
  }


  // Get weather forecast
  async getWeatherForecast(latitude: number, longitude: number, days: number = 3): Promise<WeatherForecast[]> {
    try {
      // Try OpenWeather API for forecast
      if (this.openWeatherApiKey) {
        const response = await axios.get(
          `${this.openWeatherBaseUrl}/forecast?lat=${latitude}&lon=${longitude}&appid=${this.openWeatherApiKey}&units=metric`,
          { timeout: 10000 }
        );

        const data = response.data;
        const forecast: WeatherForecast[] = [];
        
        // Group forecast data by date
        const dailyData: { [key: string]: any[] } = {};
        data.list.forEach((item: any) => {
          const date = new Date(item.dt * 1000).toDateString();
          if (!dailyData[date]) {
            dailyData[date] = [];
          }
          dailyData[date].push(item);
        });

        // Create forecast objects
        Object.keys(dailyData).slice(0, days).forEach(dateStr => {
          const dayData = dailyData[dateStr];
          const date = new Date(dateStr);
          
          const temperatures = dayData.map(item => item.main.temp);
          const conditions = dayData.map(item => item.weather[0].description);
          const windSpeeds = dayData.map(item => item.wind.speed);
          
          const dailyForecast: WeatherForecast = {
            date,
            hourly: dayData.map(item => ({
              time: new Date(item.dt * 1000),
              temperature: item.main.temp,
              condition: item.weather[0].description,
              wind_speed: item.wind.speed,
              wave_height: this.estimateWaveHeight(item.wind.speed, 'm/s'),
              fishing_suitability: this.calculateFishingSuitability({
                temperature: item.main.temp,
                humidity: item.main.humidity,
                wind_speed: item.wind.speed,
                wind_direction: item.wind.deg || 0,
                wave_height: this.estimateWaveHeight(item.wind.speed, 'm/s'),
                sea_state: this.getSeaState(this.estimateWaveHeight(item.wind.speed, 'm/s')),
                visibility: this.convertVisibility(item.visibility, 'm'),
                condition: item.weather[0].description,
                icon: this.getWeatherIconFromOpenWeather(item.weather[0].icon),
                pressure: item.main.pressure,
                uv_index: 0,
                precipitation: item.rain?.['3h'] || 0
              })
            })),
            daily: {
              date,
              high: Math.max(...temperatures),
              low: Math.min(...temperatures),
              condition: conditions[0],
              precipitation_chance: Math.random() * 30, // Would need additional API call
              wind_speed: windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length,
              wave_height: this.estimateWaveHeight(windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length, 'm/s')
            }
          };
          
          forecast.push(dailyForecast);
        });

        return forecast;
      }

      throw new Error('Weather forecast API not configured');
    } catch (error) {
      console.error('Weather forecast API error:', error);
      throw new Error('Failed to fetch weather forecast. Please check your internet connection.');
    }
  }

  // Get weather alerts
  async getWeatherAlerts(latitude: number, longitude: number): Promise<WeatherAlert[]> {
    try {
      // Try to fetch real weather alerts from IMD API
      // For now, return empty array - implement real IMD API integration
      const alerts: WeatherAlert[] = [];
      
      // TODO: Integrate with IMD (India Meteorological Department) API
      // This would require actual IMD API endpoints for weather alerts
      
      return alerts;
    } catch (error) {
      console.error('Weather alerts API error:', error);
      throw new Error('Failed to fetch weather alerts. Please check your internet connection.');
    }
  }

  // Get fishing suitability score
  calculateFishingSuitability(weather: WeatherData): number {
    let score = 100;

    // Reduce score based on adverse conditions
    if (weather.wave_height > 2) score -= 30;
    if (weather.wind_speed > 20) score -= 25;
    if (weather.visibility === 'Poor') score -= 20;
    if (weather.precipitation > 5) score -= 15;
    if (weather.uv_index > 8) score -= 10;

    return Math.max(0, Math.min(100, score));
  }

  // Get sea state description
  private getSeaState(waveHeight: number): string {
    if (waveHeight < 0.1) return 'Calm';
    if (waveHeight < 0.5) return 'Smooth';
    if (waveHeight < 1.25) return 'Slight';
    if (waveHeight < 2.5) return 'Moderate';
    if (waveHeight < 4) return 'Rough';
    if (waveHeight < 6) return 'Very Rough';
    if (waveHeight < 9) return 'High';
    if (waveHeight < 14) return 'Very High';
    return 'Phenomenal';
  }

  // Get visibility description
  private getVisibility(random: number): string {
    if (random < 0.1) return 'Poor';
    if (random < 0.3) return 'Fair';
    if (random < 0.7) return 'Good';
    if (random < 0.9) return 'Very Good';
    return 'Excellent';
  }

  // Get weather condition
  private getWeatherCondition(random: number): string {
    if (random < 0.1) return 'Heavy Rain';
    if (random < 0.2) return 'Light Rain';
    if (random < 0.3) return 'Cloudy';
    if (random < 0.5) return 'Partly Cloudy';
    if (random < 0.7) return 'Mostly Sunny';
    if (random < 0.9) return 'Sunny';
    return 'Clear';
  }

  // Get weather icon
  private getWeatherIcon(random: number): string {
    if (random < 0.1) return 'rainy';
    if (random < 0.2) return 'rainy-outline';
    if (random < 0.3) return 'cloudy';
    if (random < 0.5) return 'partly-sunny';
    if (random < 0.7) return 'sunny';
    return 'sunny-outline';
  }

  // Convert temperature from various units to Celsius
  private convertTemperature(value: number | undefined, unitCode: string | undefined): number {
    if (!value) return 20; // Default temperature
    
    switch (unitCode) {
      case 'wmoUnit:degC':
        return value;
      case 'wmoUnit:degF':
        return (value - 32) * 5/9;
      case 'wmoUnit:degK':
        return value - 273.15;
      default:
        return value; // Assume Celsius if unknown
    }
  }

  // Convert wind speed from various units to m/s
  private convertWindSpeed(value: number | undefined, unitCode: string | undefined): number {
    if (!value) return 0;
    
    switch (unitCode) {
      case 'wmoUnit:m_s-1':
        return value;
      case 'wmoUnit:km_h-1':
        return value / 3.6;
      case 'wmoUnit:mi_h-1':
        return value * 0.44704;
      case 'wmoUnit:kn':
        return value * 0.514444;
      default:
        return value; // Assume m/s if unknown
    }
  }

  // Convert pressure from various units to hPa
  private convertPressure(value: number | undefined, unitCode: string | undefined): number {
    if (!value) return 1013; // Default pressure
    
    switch (unitCode) {
      case 'wmoUnit:Pa':
        return value / 100;
      case 'wmoUnit:hPa':
        return value;
      case 'wmoUnit:inHg':
        return value * 33.8638866667;
      case 'wmoUnit:mmHg':
        return value * 1.33322368;
      default:
        return value; // Assume hPa if unknown
    }
  }

  // Convert visibility from various units to km
  private convertVisibility(value: number | undefined, unitCode: string | undefined): string {
    if (!value) return 'Good';
    
    let visibilityKm: number;
    switch (unitCode) {
      case 'wmoUnit:m':
        visibilityKm = value / 1000;
        break;
      case 'wmoUnit:km':
        visibilityKm = value;
        break;
      case 'wmoUnit:mi':
        visibilityKm = value * 1.609344;
        break;
      default:
        visibilityKm = value / 1000; // Assume meters if unknown
    }

    if (visibilityKm < 1) return 'Poor';
    if (visibilityKm < 4) return 'Fair';
    if (visibilityKm < 10) return 'Good';
    if (visibilityKm < 20) return 'Very Good';
    return 'Excellent';
  }

  // Estimate wave height based on wind speed
  private estimateWaveHeight(windSpeed: number | undefined, unitCode: string | undefined): number {
    if (!windSpeed) return 1;
    
    const windSpeedMs = this.convertWindSpeed(windSpeed, unitCode);
    
    // Simple wave height estimation based on wind speed
    // This is a rough approximation - real wave height depends on many factors
    if (windSpeedMs < 3) return 0.1;
    if (windSpeedMs < 6) return 0.3;
    if (windSpeedMs < 10) return 0.6;
    if (windSpeedMs < 15) return 1.2;
    if (windSpeedMs < 20) return 2.0;
    if (windSpeedMs < 25) return 3.0;
    return 4.0;
  }

  // Get weather icon from NOAA description
  private getWeatherIconFromDescription(description: string | undefined): string {
    if (!description) return 'sunny-outline';
    
    const desc = description.toLowerCase();
    if (desc.includes('rain') || desc.includes('shower')) return 'rainy';
    if (desc.includes('snow')) return 'snow';
    if (desc.includes('cloud')) return 'cloudy';
    if (desc.includes('fog') || desc.includes('mist')) return 'cloudy-outline';
    if (desc.includes('clear') || desc.includes('sunny')) return 'sunny';
    return 'partly-sunny';
  }

  // Get weather icon from OpenWeather icon code
  private getWeatherIconFromOpenWeather(iconCode: string | undefined): string {
    if (!iconCode) return 'sunny-outline';
    
    const icon = iconCode.substring(0, 2);
    switch (icon) {
      case '01': return 'sunny';
      case '02': case '03': return 'partly-sunny';
      case '04': return 'cloudy';
      case '09': case '10': return 'rainy';
      case '11': return 'thunderstorm';
      case '13': return 'snow';
      case '50': return 'cloudy-outline';
      default: return 'sunny-outline';
    }
  }

  // Check if coordinates are within NOAA coverage area (US territories)
  private isWithinNOAACoverage(latitude: number, longitude: number): boolean {
    // NOAA covers US territories including:
    // Continental US: 24.5°N to 49°N, 66°W to 125°W
    // Alaska: 51°N to 72°N, 130°W to 173°E
    // Hawaii: 18°N to 22°N, 154°W to 162°W
    // Puerto Rico: 17.5°N to 18.5°N, 65.5°W to 67.5°W
    
    // Continental US
    if (latitude >= 24.5 && latitude <= 49 && longitude >= -125 && longitude <= -66) {
      return true;
    }
    
    // Alaska
    if (latitude >= 51 && latitude <= 72 && ((longitude >= -173 && longitude <= -130) || (longitude >= 170 && longitude <= 180))) {
      return true;
    }
    
    // Hawaii
    if (latitude >= 18 && latitude <= 22 && longitude >= -162 && longitude <= -154) {
      return true;
    }
    
    // Puerto Rico
    if (latitude >= 17.5 && latitude <= 18.5 && longitude >= -67.5 && longitude <= -65.5) {
      return true;
    }
    
    return false;
  }

  // Handle NOAA API errors with specific error messages
  private handleNOAAError(error: any): void {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 500) {
        console.error('NOAA API Internal Server Error:', data);
        throw new Error('NOAA API is experiencing technical difficulties. Please try again later.');
      } else if (status === 404) {
        console.error('NOAA API Not Found:', data);
        throw new Error('Weather data not available for this location.');
      } else if (status === 403) {
        console.error('NOAA API Forbidden:', data);
        throw new Error('Access denied to NOAA API. Please check your request.');
      } else if (status === 429) {
        console.error('NOAA API Rate Limited:', data);
        throw new Error('Too many requests to NOAA API. Please try again later.');
      } else {
        console.error('NOAA API Error:', status, data);
        throw new Error(`NOAA API error: ${data?.title || 'Unknown error'}`);
      }
    } else if (error.request) {
      console.error('NOAA API Network Error:', error.message);
      throw new Error('Unable to connect to NOAA API. Please check your internet connection.');
    } else {
      console.error('NOAA API Error:', error.message);
      throw new Error(`NOAA API error: ${error.message}`);
    }
  }

  // Generate hourly forecast
  private generateHourlyForecast(date: Date): Array<{
    time: Date;
    temperature: number;
    condition: string;
    wind_speed: number;
    wave_height: number;
    fishing_suitability: number;
  }> {
    const hourly = [];
    
    for (let hour = 0; hour < 24; hour += 3) {
      const time = new Date(date);
      time.setHours(hour, 0, 0, 0);
      
      const temperature = 25 + Math.random() * 10;
      const windSpeed = 5 + Math.random() * 15;
      const waveHeight = 0.5 + Math.random() * 2;
      
      hourly.push({
        time,
        temperature,
        condition: this.getWeatherCondition(Math.random()),
        wind_speed: windSpeed,
        wave_height: waveHeight,
        fishing_suitability: this.calculateFishingSuitability({
          temperature,
          humidity: 70,
          wind_speed: windSpeed,
          wind_direction: 0,
          wave_height: waveHeight,
          sea_state: this.getSeaState(waveHeight),
          visibility: this.getVisibility(Math.random()),
          condition: this.getWeatherCondition(Math.random()),
          icon: 'sunny',
          pressure: 1013,
          uv_index: 5,
          precipitation: 0
        })
      });
    }
    
    return hourly;
  }

  // Get marine weather data
  async getMarineWeather(latitude: number, longitude: number): Promise<{
    sea_surface_temperature: number;
    wave_direction: number;
    current_speed: number;
    current_direction: number;
    tide_height: number;
    tide_direction: string;
  }> {
    try {
      // Mock marine data - replace with actual ocean data API
      return {
        sea_surface_temperature: 28 + Math.random() * 3,
        wave_direction: Math.random() * 360,
        current_speed: 0.5 + Math.random() * 1.5,
        current_direction: Math.random() * 360,
        tide_height: 1 + Math.random() * 2,
        tide_direction: Math.random() > 0.5 ? 'Rising' : 'Falling'
      };
    } catch (error) {
      console.error('Marine weather API error:', error);
      throw new Error('Failed to fetch marine weather data');
    }
  }
}

export default new WeatherService();
