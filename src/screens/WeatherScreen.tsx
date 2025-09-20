import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';
import LocationService from '../services/locationService';

const { width } = Dimensions.get('window');

interface WeatherData {
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    pressure: number;
    visibility: number;
    uvIndex: number;
    feelsLike: number;
  };
  hourly: Array<{
    time: string;
    temperature: number;
    condition: string;
    precipitation: number;
  }>;
  daily: Array<{
    day: string;
    high: number;
    low: number;
    condition: string;
    precipitation: number;
    windSpeed: number;
  }>;
}

interface WeatherScreenProps {
  navigation?: any;
}

const WeatherScreen: React.FC<WeatherScreenProps> = ({ navigation }) => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<any>(null);

  const locationService = LocationService.getInstance();

  useEffect(() => {
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    setLoading(true);
    try {
      // Get current location first
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
        
        // Fetch weather data from backend API
        const response = await fetch(`${process.env.API_BASE_URL || 'http://localhost:5001'}/api/weather/current?lat=${location.latitude}&lon=${location.longitude}`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            // Transform API data to our format
            const transformedData: WeatherData = {
              current: {
                temperature: Math.round(data.data.main.temp),
                condition: data.data.weather[0].description,
                humidity: data.data.main.humidity,
                windSpeed: Math.round(data.data.wind.speed * 3.6), // Convert m/s to km/h
                windDirection: getWindDirection(data.data.wind.deg),
                pressure: data.data.main.pressure,
                visibility: data.data.visibility ? Math.round(data.data.visibility / 1000) : 10, // Convert m to km
                uvIndex: 6, // Not available in free API
                feelsLike: Math.round(data.data.main.feels_like),
              },
              hourly: [], // Would need separate API call for hourly data
              daily: [], // Would need separate API call for daily data
            };
            setWeatherData(transformedData);
          } else {
            console.error('Failed to get weather data:', data.message);
            setWeatherData(null);
          }
        } else {
          console.error('Weather API request failed');
          setWeatherData(null);
        }
      } else {
        console.error('Failed to get location');
        setWeatherData(null);
      }
    } catch (error) {
      console.error('Error loading weather data:', error);
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const getWindDirection = (degrees: number): string => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWeatherData();
    setRefreshing(false);
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny': return 'sunny';
      case 'partly cloudy': return 'partly-sunny';
      case 'cloudy': return 'cloudy';
      case 'rain': return 'rainy';
      case 'heavy rain': return 'thunderstorm';
      case 'light rain': return 'rainy-outline';
      default: return 'partly-sunny';
    }
  };

  const getWeatherColor = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny': return '#FFD700';
      case 'partly cloudy': return '#87CEEB';
      case 'cloudy': return '#708090';
      case 'rain': return '#4682B4';
      case 'heavy rain': return '#2F4F4F';
      case 'light rain': return '#87CEEB';
      default: return '#87CEEB';
    }
  };

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header
          title="Weather"
          showBackButton={true}
          onBackPress={() => navigation?.goBack()}
          onWeatherPress={() => handleNavigation('Weather')}
          onAlertsPress={() => handleNavigation('Alerts')}
          onSecurityPress={() => handleNavigation('Security')}
          onProfilePress={() => handleNavigation('Profile')}
        />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading weather data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="Weather"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Current Weather */}
        <View style={styles.currentWeatherCard}>
          <LinearGradient
            colors={['#4A90E2', '#357ABD']}
            style={styles.currentWeatherGradient}
          >
            <View style={styles.currentWeatherContent}>
              <View style={styles.currentWeatherMain}>
                <Ionicons
                  name={getWeatherIcon(weatherData!.current.condition)}
                  size={80}
                  color="#FFFFFF"
                />
                <View style={styles.currentWeatherInfo}>
                  <Text style={styles.currentTemperature}>
                    {weatherData!.current.temperature}°
                  </Text>
                  <Text style={styles.currentCondition}>
                    {weatherData!.current.condition}
                  </Text>
                  <Text style={styles.feelsLike}>
                    Feels like {weatherData!.current.feelsLike}°
                  </Text>
                </View>
              </View>
              
              <View style={styles.currentWeatherDetails}>
                <View style={styles.weatherDetail}>
                  <Ionicons name="water" size={20} color="#FFFFFF" />
                  <Text style={styles.weatherDetailText}>
                    {weatherData!.current.humidity}%
                  </Text>
                </View>
                <View style={styles.weatherDetail}>
                  <Ionicons name="leaf" size={20} color="#FFFFFF" />
                  <Text style={styles.weatherDetailText}>
                    {weatherData!.current.windSpeed} km/h {weatherData!.current.windDirection}
                  </Text>
                </View>
                <View style={styles.weatherDetail}>
                  <Ionicons name="speedometer" size={20} color="#FFFFFF" />
                  <Text style={styles.weatherDetailText}>
                    {weatherData!.current.pressure} hPa
                  </Text>
                </View>
                <View style={styles.weatherDetail}>
                  <Ionicons name="eye" size={20} color="#FFFFFF" />
                  <Text style={styles.weatherDetailText}>
                    {weatherData!.current.visibility} km
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* 24 Hour Forecast */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>24 Hour Forecast</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.hourlyContainer}>
              {weatherData!.hourly.map((hour, index) => (
                <View key={index} style={styles.hourlyItem}>
                  <Text style={styles.hourlyTime}>{hour.time}</Text>
                  <Ionicons
                    name={getWeatherIcon(hour.condition)}
                    size={30}
                    color={getWeatherColor(hour.condition)}
                  />
                  <Text style={styles.hourlyTemp}>{hour.temperature}°</Text>
                  <View style={styles.precipitationBar}>
                    <View
                      style={[
                        styles.precipitationFill,
                        { height: hour.precipitation * 0.3 }
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* 7 Day Forecast */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7 Day Forecast</Text>
          {weatherData!.daily.map((day, index) => (
            <View key={index} style={styles.dailyItem}>
              <Text style={styles.dailyDay}>{day.day}</Text>
              <View style={styles.dailyCondition}>
                <Ionicons
                  name={getWeatherIcon(day.condition)}
                  size={24}
                  color={getWeatherColor(day.condition)}
                />
                <Text style={styles.dailyConditionText}>{day.condition}</Text>
              </View>
              <View style={styles.dailyPrecipitation}>
                <Ionicons name="rainy" size={16} color="#4682B4" />
                <Text style={styles.dailyPrecipitationText}>{day.precipitation}%</Text>
              </View>
              <View style={styles.dailyTemps}>
                <Text style={styles.dailyHigh}>{day.high}°</Text>
                <Text style={styles.dailyLow}>{day.low}°</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Weather Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weather Alerts</Text>
          <View style={styles.alertCard}>
            <Ionicons name="warning" size={24} color="#FF6B6B" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Heavy Rain Warning</Text>
              <Text style={styles.alertDescription}>
                Heavy rainfall expected in the next 3 hours. Avoid fishing in open waters.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.gray,
  },
  scrollView: {
    flex: 1,
  },
  currentWeatherCard: {
    margin: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.xl,
    overflow: 'hidden',
    ...BeachTheme.shadows.lg,
  },
  currentWeatherGradient: {
    padding: BeachTheme.spacing.lg,
  },
  currentWeatherContent: {
    alignItems: 'center',
  },
  currentWeatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.lg,
  },
  currentWeatherInfo: {
    marginLeft: BeachTheme.spacing.lg,
  },
  currentTemperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  currentCondition: {
    fontSize: BeachTheme.typography.fontSize.lg,
    color: '#FFFFFF',
    marginBottom: BeachTheme.spacing.xs,
  },
  feelsLike: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: '#E0E0E0',
  },
  currentWeatherDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
  },
  weatherDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
    width: '48%',
  },
  weatherDetailText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: '#FFFFFF',
    marginLeft: BeachTheme.spacing.xs,
  },
  section: {
    margin: BeachTheme.spacing.md,
  },
  sectionTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  hourlyContainer: {
    flexDirection: 'row',
    paddingHorizontal: BeachTheme.spacing.sm,
  },
  hourlyItem: {
    alignItems: 'center',
    marginRight: BeachTheme.spacing.md,
    padding: BeachTheme.spacing.sm,
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    minWidth: 60,
    ...BeachTheme.shadows.sm,
  },
  hourlyTime: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  hourlyTemp: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginTop: BeachTheme.spacing.xs,
  },
  precipitationBar: {
    width: 4,
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    marginTop: BeachTheme.spacing.xs,
    justifyContent: 'flex-end',
  },
  precipitationFill: {
    width: '100%',
    backgroundColor: '#4682B4',
    borderRadius: 2,
  },
  dailyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  dailyDay: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    width: 60,
  },
  dailyCondition: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: BeachTheme.spacing.md,
  },
  dailyConditionText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  dailyPrecipitation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: BeachTheme.spacing.md,
  },
  dailyPrecipitationText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  dailyTemps: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dailyHigh: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  dailyLow: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF5F5',
    padding: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  alertContent: {
    flex: 1,
    marginLeft: BeachTheme.spacing.md,
  },
  alertTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: BeachTheme.spacing.xs,
  },
  alertDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
  },
});

export default WeatherScreen;
