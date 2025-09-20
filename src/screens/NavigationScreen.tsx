import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import { PFZZone, NavigationRoute } from '../types';
import SimpleMap from '../components/SimpleMap';
import Header from '../components/Header';
import ApiService from '../services/apiService';
import LocationService from '../services/locationService';
import FirebaseService from '../services/firebaseService';

const { width, height } = Dimensions.get('window');

interface NavigationScreenProps {
  navigation?: any;
}

const NavigationScreen: React.FC<NavigationScreenProps> = ({ navigation }) => {
  const [selectedZone, setSelectedZone] = useState<PFZZone | null>(null);
  const [currentRoute, setCurrentRoute] = useState<NavigationRoute | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [pfzZones, setPfzZones] = useState<PFZZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [region, setRegion] = useState({
    latitude: 0,
    longitude: 0,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  const apiService = ApiService.getInstance();
  const locationService = LocationService.getInstance();

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      setIsLoading(true);
      
      // Get current location
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
        setRegion({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        });
        
        // Get state from location
        const state = getStateFromLocation(location);
        
        // Load PFZ data for current state
        await loadPFZData(state);
      }
      
    } catch (error) {
      console.error('Error initializing data:', error);
      Alert.alert('Error', 'Failed to load navigation data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStateFromLocation = (location: any): string => {
    const { latitude, longitude } = location;
    
    if (latitude > 20 && latitude < 25 && longitude > 68 && longitude < 75) return 'Gujarat';
    if (latitude > 15 && latitude < 20 && longitude > 72 && longitude < 77) return 'Maharashtra';
    if (latitude > 8 && latitude < 13 && longitude > 74 && longitude < 78) return 'Kerala';
    if (latitude > 8 && latitude < 14 && longitude > 76 && longitude < 81) return 'Tamil Nadu';
    if (latitude > 12 && latitude < 20 && longitude > 77 && longitude < 85) return 'Andhra Pradesh';
    if (latitude > 11 && latitude < 19 && longitude > 74 && longitude < 78) return 'Karnataka';
    if (latitude > 14 && latitude < 16 && longitude > 73 && longitude < 75) return 'Goa';
    if (latitude > 17 && latitude < 23 && longitude > 81 && longitude < 88) return 'Odisha';
    if (latitude > 21 && latitude < 27 && longitude > 85 && longitude < 90) return 'West Bengal';
    
    return 'Gujarat';
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const loadPFZData = async (state: string) => {
    try {
      // Load live community hotspots as PFZ zones from Firebase
      const firebaseService = FirebaseService.getInstance();
      const hotspots = await firebaseService.getHotspotsByState(state);
      
      if (hotspots.length > 0) {
        // Convert community hotspots to PFZ zones format
        const zones = hotspots.map((hotspot: any, index: number) => ({
          zone_id: `HOTSPOT_${hotspot.id}`,
          coordinates: [[hotspot.location.longitude, hotspot.location.latitude]], // Convert to [lng, lat] format
          fish_species: hotspot.fish_species || ['Various'],
          probability: hotspot.vote_score > 5 ? 'high' : hotspot.vote_score > 2 ? 'medium' : 'low',
          sea_surface_temperature: hotspot.weather_data?.temperature || 28.0,
          chlorophyll_concentration: hotspot.weather_data?.chlorophyll || 0.5,
          depth_range: { min: 15, max: 50 },
          community_rating: hotspot.community_rating || 0,
          vote_score: hotspot.vote_score || 0,
          reported_by: hotspot.reported_by,
          description: hotspot.description,
        }));
        
        setPfzZones(zones);
      } else {
        setPfzZones([]);
      }
    } catch (error) {
      console.error('Error loading community hotspots:', error);
      setPfzZones([]);
    }
  };


  const handleZoneSelect = (zone: PFZZone) => {
    setSelectedZone(zone);
    // Calculate center of zone
    const centerLat = zone.coordinates.reduce((sum, coord) => sum + coord[1], 0) / zone.coordinates.length;
    const centerLng = zone.coordinates.reduce((sum, coord) => sum + coord[0], 0) / zone.coordinates.length;
    
    setRegion({
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  const handleStartNavigation = () => {
    if (!selectedZone) {
      Alert.alert('No Zone Selected', 'Please select a fishing zone to start navigation.');
      return;
    }

    // Create route based on real data
    const route: NavigationRoute = {
      id: `route_${selectedZone.zone_id}`,
      waypoints: [
        [region.longitude, region.latitude],
        [selectedZone.coordinates[0][0], selectedZone.coordinates[0][1]],
      ],
      distance: calculateDistance(region.latitude, region.longitude, selectedZone.coordinates[0][1], selectedZone.coordinates[0][0]),
      duration: Math.round(calculateDistance(region.latitude, region.longitude, selectedZone.coordinates[0][1], selectedZone.coordinates[0][0]) * 3), // 3 minutes per km
      fuel_estimate: Math.round(calculateDistance(region.latitude, region.longitude, selectedZone.coordinates[0][1], selectedZone.coordinates[0][0]) * 0.5), // 0.5L per km
      fishing_spots: [selectedZone],
      weather_conditions: {
        wind_speed: 12,
        wave_height: 1.2,
        temperature: selectedZone.sea_surface_temperature || 28,
        visibility: 'Good',
      },
      safety_score: selectedZone.probability === 'high' ? 90 : selectedZone.probability === 'medium' ? 75 : 60,
    };

    setCurrentRoute(route);
    setIsNavigating(true);
  };

  const handleStopNavigation = () => {
    setIsNavigating(false);
    setCurrentRoute(null);
  };

  const getZoneColor = (probability: string) => {
    switch (probability) {
      case 'high': return BeachTheme.colors.success;
      case 'medium': return BeachTheme.colors.warning;
      case 'low': return BeachTheme.colors.error;
      default: return BeachTheme.colors.gray;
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
        title="Navigation"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />
      {/* Map View */}
      <View style={styles.mapContainer}>
        <SimpleMap
          latitude={region.latitude}
          longitude={region.longitude}
          latitudeDelta={region.latitudeDelta}
          longitudeDelta={region.longitudeDelta}
          zones={pfzZones}
          selectedZone={selectedZone?.zone_id}
          onZoneSelect={(zoneId) => {
            const zone = pfzZones.find(z => z.zone_id === zoneId);
            if (zone) {
              handleZoneSelect(zone);
            }
          }}
        />

        {/* Map Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity style={styles.mapControlButton}>
            <Ionicons name="locate" size={20} color={BeachTheme.colors.oceanBlue} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.mapControlButton}>
            <Ionicons name="layers" size={20} color={BeachTheme.colors.oceanBlue} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Panel */}
      <View style={styles.bottomPanel}>
        {!isNavigating ? (
          <ScrollView style={styles.panelContent} showsVerticalScrollIndicator={false}>
            {/* PFZ Zones List */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Probable Fishing Zones</Text>
              {pfzZones.map((zone) => (
                <TouchableOpacity
                  key={zone.zone_id}
                  style={[
                    styles.zoneCard,
                    selectedZone?.zone_id === zone.zone_id && styles.selectedZoneCard,
                  ]}
                  onPress={() => handleZoneSelect(zone)}
                >
                  <View style={styles.zoneHeader}>
                    <View style={[
                      styles.probabilityIndicator,
                      { backgroundColor: getZoneColor(zone.probability) }
                    ]} />
                    <Text style={styles.zoneId}>{zone.zone_id}</Text>
                    <Text style={styles.probabilityText}>
                      {zone.probability.toUpperCase()} PROBABILITY
                    </Text>
                  </View>
                  <Text style={styles.fishSpecies}>
                    {zone.fish_species.join(', ')}
                  </Text>
                  <View style={styles.zoneDetails}>
                    <View style={styles.zoneDetail}>
                      <Ionicons name="thermometer" size={14} color={BeachTheme.colors.gray} />
                      <Text style={styles.zoneDetailText}>
                        {zone.sea_surface_temperature}°C
                      </Text>
                    </View>
                    <View style={styles.zoneDetail}>
                      <Ionicons name="water" size={14} color={BeachTheme.colors.gray} />
                      <Text style={styles.zoneDetailText}>
                        {zone.depth_range.min}-{zone.depth_range.max}m
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* AI Route Planning */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>AI Route Planning</Text>
              <TouchableOpacity style={styles.aiButton}>
                <LinearGradient
                  colors={BeachTheme.gradients.seafoam}
                  style={styles.aiButtonGradient}
                >
                  <Ionicons name="bulb" size={20} color={BeachTheme.colors.white} />
                  <Text style={styles.aiButtonText}>Get AI Route Recommendation</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Navigation Button */}
            {selectedZone && (
              <TouchableOpacity style={styles.navigationButton} onPress={handleStartNavigation}>
                <LinearGradient
                  colors={BeachTheme.gradients.ocean}
                  style={styles.navigationButtonGradient}
                >
                  <Ionicons name="navigate" size={24} color={BeachTheme.colors.white} />
                  <Text style={styles.navigationButtonText}>Start Navigation</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </ScrollView>
        ) : (
          /* Navigation Mode */
          <View style={styles.navigationPanel}>
            <View style={styles.navigationHeader}>
              <Text style={styles.navigationTitle}>Navigating to {selectedZone?.zone_id}</Text>
              <TouchableOpacity onPress={handleStopNavigation}>
                <Ionicons name="stop" size={24} color={BeachTheme.colors.error} />
              </TouchableOpacity>
            </View>
            
            {currentRoute && (
              <View style={styles.routeInfo}>
                <View style={styles.routeDetail}>
                  <Ionicons name="time" size={20} color={BeachTheme.colors.oceanBlue} />
                  <Text style={styles.routeDetailText}>
                    {currentRoute.duration} min
                  </Text>
                </View>
                <View style={styles.routeDetail}>
                  <Ionicons name="speedometer" size={20} color={BeachTheme.colors.oceanBlue} />
                  <Text style={styles.routeDetailText}>
                    {currentRoute.distance} km
                  </Text>
                </View>
                <View style={styles.routeDetail}>
                  <Ionicons name="car" size={20} color={BeachTheme.colors.oceanBlue} />
                  <Text style={styles.routeDetailText}>
                    {currentRoute.fuel_estimate}L fuel
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapControls: {
    position: 'absolute',
    right: BeachTheme.spacing.md,
    top: BeachTheme.spacing.md,
  },
  mapControlButton: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.round,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  bottomPanel: {
    backgroundColor: BeachTheme.colors.white,
    borderTopLeftRadius: BeachTheme.borderRadius.xl,
    borderTopRightRadius: BeachTheme.borderRadius.xl,
    maxHeight: height * 0.4,
    ...BeachTheme.shadows.lg,
  },
  panelContent: {
    padding: BeachTheme.spacing.md,
  },
  section: {
    marginBottom: BeachTheme.spacing.lg,
  },
  sectionTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  zoneCard: {
    backgroundColor: BeachTheme.colors.lightSand,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    borderWidth: 1,
    borderColor: BeachTheme.colors.lightGray,
  },
  selectedZoneCard: {
    borderColor: BeachTheme.colors.oceanBlue,
    borderWidth: 2,
  },
  zoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  probabilityIndicator: {
    width: 12,
    height: 12,
    borderRadius: BeachTheme.borderRadius.round,
    marginRight: BeachTheme.spacing.sm,
  },
  zoneId: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    flex: 1,
  },
  probabilityText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    fontWeight: '500',
    color: BeachTheme.colors.gray,
  },
  fishSpecies: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.oceanBlue,
    marginBottom: BeachTheme.spacing.sm,
  },
  zoneDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  zoneDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  zoneDetailText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  aiButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.sm,
  },
  aiButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  aiButtonText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.sm,
  },
  navigationButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.md,
  },
  navigationButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.lg,
    paddingHorizontal: BeachTheme.spacing.xl,
  },
  navigationButtonText: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.sm,
  },
  navigationPanel: {
    padding: BeachTheme.spacing.md,
  },
  navigationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.md,
  },
  navigationTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  routeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  routeDetail: {
    alignItems: 'center',
  },
  routeDetailText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginTop: BeachTheme.spacing.xs,
  },
});

export default NavigationScreen;
