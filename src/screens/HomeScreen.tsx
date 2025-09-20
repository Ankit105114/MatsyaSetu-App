import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import { WeatherData, CurrentWeather } from '../types';
import Header from '../components/Header';
import LocationService from '../services/locationService';
import AIService from '../services/aiService';
import RealtimeService from '../services/realtimeService';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
  navigation?: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [location, setLocation] = useState<any>(null);
  const [aiRecommendations, setAiRecommendations] = useState<any>(null);
  const [nearbyAlerts, setNearbyAlerts] = useState<any[]>([]);
  const [nearbyHotspots, setNearbyHotspots] = useState<any[]>([]);

  const locationService = LocationService.getInstance();
  const aiService = AIService.getInstance();
  const realtimeService = RealtimeService.getInstance();

  useEffect(() => {
    initializeServices();
    return () => {
      // Cleanup
      realtimeService.cleanup();
    };
  }, []);

  const initializeServices = async () => {
    try {
      setIsLoading(true);
      
      // Initialize location service
      await locationService.initialize();
      const currentLocation = await locationService.getCurrentLocation();
      
      if (currentLocation) {
        setLocation(currentLocation);
        
        // Get AI recommendations based on location
        const recommendations = await aiService.getCatchRecommendations(
          currentLocation,
          {
            targetSpecies: ['Pomfret', 'Kingfish', 'Tuna'],
            maxDistance: 50,
            duration: 8,
            experience: 5
          }
        );
        setAiRecommendations(recommendations);
        
        // Get nearby alerts and hotspots
        const alerts = await realtimeService.getNearbySOSAlerts(
          currentLocation.latitude,
          currentLocation.longitude,
          25
        );
        setNearbyAlerts(alerts);
        
        const hotspots = await realtimeService.getNearbyHotspots(
          currentLocation.latitude,
          currentLocation.longitude,
          25
        );
        setNearbyHotspots(hotspots);
        
        // Set up real-time listeners
        realtimeService.addEventListener('nearby_alerts', (alerts) => {
          setNearbyAlerts(alerts);
        });
        
        realtimeService.addEventListener('nearby_hotspots', (hotspots) => {
          setNearbyHotspots(hotspots);
        });
      }
      
      // Initialize real-time service
      await realtimeService.initialize();
      
      // Set mock weather data for now
      setWeather({
        temperature: 28,
        humidity: 75,
        wind_speed: 12,
        wind_direction: 180,
        wave_height: 1.2,
        sea_state: 'Slight',
        visibility: 'Good',
        condition: 'Partly Cloudy',
        icon: 'partly-sunny',
      });
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing services:', error);
      setIsLoading(false);
    }
  };

  const handleSOS = async () => {
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to send an emergency alert?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send SOS', 
          style: 'destructive',
          onPress: async () => {
            try {
              const alert = await realtimeService.sendSOSAlert(
                'general',
                'Emergency assistance required',
                'high'
              );
              
              if (alert) {
                Alert.alert(
                  'SOS Alert Sent',
                  'Emergency alert has been sent to nearby vessels and emergency services.',
                  [{ text: 'OK' }]
                );
              } else {
                Alert.alert(
                  'Alert Stored',
                  'SOS alert has been stored and will be sent when connection is available.',
                  [{ text: 'OK' }]
                );
              }
            } catch (error) {
              console.error('Error sending SOS:', error);
              Alert.alert(
                'Error',
                'Failed to send SOS alert. Please try again.',
                [{ text: 'OK' }]
              );
            }
          }
        },
      ]
    );
  };

  const handleAIChat = () => {
    // Navigate to AI chat
    console.log('Open AI Chat');
  };

  const handleQuickActions = (action: string) => {
    switch (action) {
      case 'Log Catch':
        handleNavigation('CatchLog');
        break;
      case 'Find PFZ':
        handleNavigation('Navigation');
        break;
      case 'Market Prices':
        handleNavigation('CatchLog'); // Navigate to market tab in catch log
        break;
      case 'Community':
        handleNavigation('Community');
        break;
      default:
        console.log(`Quick action: ${action}`);
    }
  };

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="MatsyaSetu"
        showBackButton={false}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with Weather */}
        <LinearGradient
          colors={BeachTheme.gradients.ocean}
          style={styles.weatherHeader}
        >
        <View style={styles.weatherContainer}>
          <View style={styles.weatherInfo}>
            <Ionicons 
              name={weather?.icon as any || 'sunny'} 
              size={40} 
              color={BeachTheme.colors.white} 
            />
            <View style={styles.weatherText}>
              <Text style={styles.temperature}>
                {weather?.temperature || '--'}°C
              </Text>
              <Text style={styles.condition}>
                {weather?.condition || 'Loading...'}
              </Text>
            </View>
          </View>
          <View style={styles.weatherDetails}>
            <View style={styles.weatherDetail}>
              <Ionicons name="water" size={16} color={BeachTheme.colors.white} />
              <Text style={styles.weatherDetailText}>
                {weather?.wave_height || '--'}m
              </Text>
            </View>
            <View style={styles.weatherDetail}>
              <Ionicons name="leaf" size={16} color={BeachTheme.colors.white} />
              <Text style={styles.weatherDetailText}>
                {weather?.wind_speed || '--'} km/h
              </Text>
            </View>
            <View style={styles.weatherDetail}>
              <Ionicons name="eye" size={16} color={BeachTheme.colors.white} />
              <Text style={styles.weatherDetailText}>
                {weather?.visibility || '--'}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Emergency SOS Button */}
      <View style={styles.sosContainer}>
        <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
          <LinearGradient
            colors={BeachTheme.gradients.sunset}
            style={styles.sosGradient}
          >
            <Ionicons name="warning" size={24} color={BeachTheme.colors.white} />
            <Text style={styles.sosText}>Emergency SOS</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* AI Chat Access */}
      <View style={styles.aiChatContainer}>
        <TouchableOpacity style={styles.aiChatButton} onPress={handleAIChat}>
          <LinearGradient
            colors={BeachTheme.gradients.seafoam}
            style={styles.aiChatGradient}
          >
            <Ionicons name="chatbubble" size={20} color={BeachTheme.colors.white} />
            <Text style={styles.aiChatText}>Ask AI Fishing Assistant</Text>
            <Ionicons name="arrow-forward" size={16} color={BeachTheme.colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Quick Actions Grid */}
      <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity 
            style={styles.quickActionItem}
            onPress={() => handleQuickActions('Log Catch')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: BeachTheme.colors.seafoamGreen }]}>
              <Ionicons name="fish" size={24} color={BeachTheme.colors.white} />
            </View>
            <Text style={styles.quickActionText}>Log Catch</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionItem}
            onPress={() => handleQuickActions('Find PFZ')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: BeachTheme.colors.oceanBlue }]}>
              <Ionicons name="location" size={24} color={BeachTheme.colors.white} />
            </View>
            <Text style={styles.quickActionText}>Find PFZ</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionItem}
            onPress={() => handleQuickActions('Market Prices')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: BeachTheme.colors.sunsetOrange }]}>
              <Ionicons name="trending-up" size={24} color={BeachTheme.colors.white} />
            </View>
            <Text style={styles.quickActionText}>Market Prices</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionItem}
            onPress={() => handleQuickActions('Community')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: BeachTheme.colors.sandyBeige }]}>
              <Ionicons name="people" size={24} color={BeachTheme.colors.darkGray} />
            </View>
            <Text style={styles.quickActionText}>Community</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Recommendations */}
      <View style={styles.recommendationsContainer}>
        <Text style={styles.sectionTitle}>Today's Recommendations</Text>
        <View style={styles.recommendationCard}>
          <View style={styles.recommendationHeader}>
            <Ionicons name="bulb" size={20} color={BeachTheme.colors.sunsetOrange} />
            <Text style={styles.recommendationTitle}>Fishing Tips</Text>
          </View>
          <Text style={styles.recommendationText}>
            Good conditions for fishing today. Try targeting Pomfret and Kingfish in the northern waters.
          </Text>
        </View>
      </View>

      {/* Recent Catch Summary */}
      <View style={styles.recentCatchContainer}>
        <Text style={styles.sectionTitle}>Recent Catch</Text>
        <View style={styles.catchSummaryCard}>
          <View style={styles.catchSummaryItem}>
            <Text style={styles.catchSummaryLabel}>Today's Value</Text>
            <Text style={styles.catchSummaryValue}>₹2,450</Text>
          </View>
          <View style={styles.catchSummaryItem}>
            <Text style={styles.catchSummaryLabel}>Total Weight</Text>
            <Text style={styles.catchSummaryValue}>45 kg</Text>
          </View>
          <View style={styles.catchSummaryItem}>
            <Text style={styles.catchSummaryLabel}>Species</Text>
            <Text style={styles.catchSummaryValue}>3</Text>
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
  scrollView: {
    flex: 1,
  },
  weatherHeader: {
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: BeachTheme.spacing.md,
  },
  weatherContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weatherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weatherText: {
    marginLeft: BeachTheme.spacing.sm,
  },
  temperature: {
    fontSize: BeachTheme.typography.fontSize.xxxl,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
  },
  condition: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.white,
    opacity: 0.9,
  },
  weatherDetails: {
    alignItems: 'flex-end',
  },
  weatherDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  weatherDetailText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.xs,
  },
  sosContainer: {
    padding: BeachTheme.spacing.md,
  },
  sosButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.md,
  },
  sosGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  sosText: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.sm,
  },
  aiChatContainer: {
    paddingHorizontal: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.lg,
  },
  aiChatButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.sm,
  },
  aiChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  aiChatText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.white,
    flex: 1,
    marginLeft: BeachTheme.spacing.sm,
  },
  quickActionsContainer: {
    paddingHorizontal: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.lg,
  },
  sectionTitle: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    width: (width - BeachTheme.spacing.md * 2 - BeachTheme.spacing.sm) / 2,
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.md,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    borderRadius: BeachTheme.borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  quickActionText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    textAlign: 'center',
  },
  recommendationsContainer: {
    paddingHorizontal: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.lg,
  },
  recommendationCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  recommendationTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.sm,
  },
  recommendationText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    lineHeight: 20,
  },
  recentCatchContainer: {
    paddingHorizontal: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.xl,
  },
  catchSummaryCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-around',
    ...BeachTheme.shadows.sm,
  },
  catchSummaryItem: {
    alignItems: 'center',
  },
  catchSummaryLabel: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  catchSummaryValue: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
});

export default HomeScreen;
