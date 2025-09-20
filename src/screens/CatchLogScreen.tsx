import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import { CatchLog, FishSpecies, Catch } from '../types';
import Header from '../components/Header';
import ApiService from '../services/apiService';
import LocationService from '../services/locationService';
import FishDataService from '../services/fishDataService';

const { width } = Dimensions.get('window');

interface CatchLogScreenProps {
  navigation?: any;
}

const CatchLogScreen: React.FC<CatchLogScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'log' | 'analytics' | 'market'>('log');
  const [showSpeciesModal, setShowSpeciesModal] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState<FishSpecies | null>(null);
  const [catchLogs, setCatchLogs] = useState<CatchLog[]>([]);
  const [fishSpecies, setFishSpecies] = useState<FishSpecies[]>([]);
  const [allFishSpecies, setAllFishSpecies] = useState<FishSpecies[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<any>(null);
  const [currentState, setCurrentState] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedWaterType, setSelectedWaterType] = useState<string>('all');
  const [newCatch, setNewCatch] = useState<Partial<Catch>>({
    quantity: 0,
    total_weight: 0,
    average_size: 0,
    condition: 'fresh',
    market_price: 0,
    estimated_value: 0,
  });

  const apiService = ApiService.getInstance();
  const locationService = LocationService.getInstance();

  useEffect(() => {
    initializeData();
  }, []);

  // Update fish species when filters change
  useEffect(() => {
    if (allFishSpecies.length > 0) {
      const filtered = getFilteredFishSpecies();
      setFishSpecies(filtered);
    }
  }, [searchQuery, selectedWaterType, allFishSpecies]);

  const initializeData = async () => {
    try {
      setIsLoading(true);
      
      // Load all fish data from the service
      loadAllFishData();
      
      // Get current location
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
        
        // Get state from location (simplified - you might want to use reverse geocoding)
        const state = getStateFromLocation(location);
        setCurrentState(state);
        
        // Load fish species for current state
        await loadFishSpecies(state);
      }
      
      // Load catch logs
      await loadCatchLogs();
      
    } catch (error) {
      console.error('Error initializing data:', error);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStateFromLocation = (location: any): string => {
    // This is a simplified mapping - in a real app, you'd use reverse geocoding
    const { latitude, longitude } = location;
    
    // Rough state boundaries (simplified)
    if (latitude > 20 && latitude < 25 && longitude > 68 && longitude < 75) return 'Gujarat';
    if (latitude > 15 && latitude < 20 && longitude > 72 && longitude < 77) return 'Maharashtra';
    if (latitude > 8 && latitude < 13 && longitude > 74 && longitude < 78) return 'Kerala';
    if (latitude > 8 && latitude < 14 && longitude > 76 && longitude < 81) return 'Tamil Nadu';
    if (latitude > 12 && latitude < 20 && longitude > 77 && longitude < 85) return 'Andhra Pradesh';
    if (latitude > 11 && latitude < 19 && longitude > 74 && longitude < 78) return 'Karnataka';
    if (latitude > 14 && latitude < 16 && longitude > 73 && longitude < 75) return 'Goa';
    if (latitude > 17 && latitude < 23 && longitude > 81 && longitude < 88) return 'Odisha';
    if (latitude > 21 && latitude < 27 && longitude > 85 && longitude < 90) return 'West Bengal';
    
    return 'Gujarat'; // Default fallback
  };

  const loadAllFishData = () => {
    try {
      // Load all fish data and convert to FishSpecies format
      const allFishData = FishDataService.getAllFish();
      console.log(`Raw fish data count: ${allFishData.length}`);
      
      const convertedFish = allFishData.map(fish => FishDataService.convertToFishSpecies(fish));
      console.log(`Converted fish data count: ${convertedFish.length}`);
      console.log(`First few fish IDs: ${convertedFish.slice(0, 5).map(f => `${f._id}:${f.common_name}`).join(', ')}`);
      
      setAllFishSpecies(convertedFish);
      
      // Set initial filtered species (all fish)
      setFishSpecies(convertedFish);
    } catch (error) {
      console.error('Error loading fish data:', error);
      // Set empty arrays as fallback
      setAllFishSpecies([]);
      setFishSpecies([]);
    }
  };

  const loadFishSpecies = async (state: string) => {
    try {
      // First try to get from API
      const response = await apiService.getFishSpeciesByState(state);
      if (response.success && response.data?.species) {
        setFishSpecies(response.data.species);
        return;
      }
      
      // Fallback to local data
      const stateFishData = FishDataService.getFishByState(state);
      const convertedFish = stateFishData.map(fish => FishDataService.convertToFishSpecies(fish));
      setFishSpecies(convertedFish);
    } catch (error) {
      console.error('Error loading fish species:', error);
      // Fallback to local data
      const stateFishData = FishDataService.getFishByState(state);
      const convertedFish = stateFishData.map(fish => FishDataService.convertToFishSpecies(fish));
      setFishSpecies(convertedFish);
    }
  };

  const loadCatchLogs = async () => {
    try {
      const response = await apiService.getCatchLogs();
      if (response.success && response.data?.catchLogs) {
        setCatchLogs(response.data.catchLogs);
      }
    } catch (error) {
      console.error('Error loading catch logs:', error);
    }
  };

  // Mock fish species data (fallback)
  const mockFishSpecies: FishSpecies[] = [
    {
      _id: '1',
      common_name: 'Pomfret',
      scientific_name: 'Pampus argenteus',
      local_names: {
        hindi: 'पोम्फ्रेट',
        tamil: 'வெள்ளை வாவல்',
        malayalam: 'വെള്ള വാവൽ',
      },
      regions: ['Maharashtra', 'Gujarat', 'Kerala', 'Tamil Nadu'],
      seasonal_availability: [
        { month: 1, availability: 'high' },
        { month: 2, availability: 'high' },
        { month: 3, availability: 'medium' },
        { month: 4, availability: 'low' },
        { month: 5, availability: 'banned' },
        { month: 6, availability: 'banned' },
        { month: 7, availability: 'banned' },
        { month: 8, availability: 'low' },
        { month: 9, availability: 'medium' },
        { month: 10, availability: 'high' },
        { month: 11, availability: 'high' },
        { month: 12, availability: 'high' },
      ],
      regulations: {
        size_limit: 20,
        seasonal_ban: { start_date: '05-01', end_date: '07-31' },
        protected_status: false,
        catch_limit: 50,
      },
      market_info: {
        category: 'premium',
        average_price: 450,
        price_trends: [],
      },
      sustainability: {
        conservation_status: 'Least Concern',
        reproduction_season: 'May-July',
        population_trend: 'stable',
      },
      images: [],
      description: 'Silver pomfret is a highly prized fish in Indian cuisine.',
      identification_tips: ['Silver body', 'Round shape', 'Small mouth'],
    },
    {
      _id: '2',
      common_name: 'Kingfish',
      scientific_name: 'Scomberomorus commerson',
      local_names: {
        hindi: 'सुरमई',
        tamil: 'வானமீன்',
        malayalam: 'നീലമീൻ',
      },
      regions: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Maharashtra'],
      seasonal_availability: [
        { month: 1, availability: 'high' },
        { month: 2, availability: 'high' },
        { month: 3, availability: 'high' },
        { month: 4, availability: 'medium' },
        { month: 5, availability: 'low' },
        { month: 6, availability: 'low' },
        { month: 7, availability: 'low' },
        { month: 8, availability: 'medium' },
        { month: 9, availability: 'high' },
        { month: 10, availability: 'high' },
        { month: 11, availability: 'high' },
        { month: 12, availability: 'high' },
      ],
      regulations: {
        size_limit: 50,
        seasonal_ban: { start_date: '06-01', end_date: '07-31' },
        protected_status: false,
        catch_limit: 30,
      },
      market_info: {
        category: 'premium',
        average_price: 380,
        price_trends: [],
      },
      sustainability: {
        conservation_status: 'Near Threatened',
        reproduction_season: 'June-August',
        population_trend: 'declining',
      },
      images: [],
      description: 'Kingfish is a popular game fish with firm, white flesh.',
      identification_tips: ['Blue-green back', 'Silver sides', 'Large size'],
    },
  ];

  useEffect(() => {
    // Load mock catch logs
    const mockLogs: CatchLog[] = [
      {
        _id: '1',
        user_id: 'user1',
        date: new Date(),
        location: {
          coordinates: [0, 0], // Will be updated with user location
          name: 'Current Location',
          state: 'Unknown',
          distance_from_shore: 0,
        },
        trip_details: {
          departure_time: new Date(Date.now() - 6 * 60 * 60 * 1000),
          return_time: new Date(),
          fuel_consumed: 25,
          crew_members: 3,
        },
        catches: [
          {
            species_id: '1', // Indian Mackerel
            quantity: 12,
            total_weight: 8.5,
            average_size: 22,
            condition: 'fresh',
            market_price: 450,
            estimated_value: 3825,
          },
          {
            species_id: '2', // Bombay Duck
            quantity: 5,
            total_weight: 15.2,
            average_size: 55,
            condition: 'fresh',
            market_price: 380,
            estimated_value: 5776,
          },
        ],
        weather_conditions: {
          wind_speed: 12,
          wave_height: 1.2,
          temperature: 28,
          visibility: 'Good',
        },
        total_value: 9601,
        notes: 'Good catch today, calm seas',
        photos: [],
        shared_to_community: false,
        created_at: new Date(),
      },
    ];
    setCatchLogs(mockLogs);
  }, []);

  const handleSpeciesSelect = (species: FishSpecies) => {
    console.log(`Selected species: ${species.common_name} with ID: ${species._id}`);
    setSelectedSpecies(species);
    setNewCatch(prev => ({
      ...prev,
      species_id: species._id,
      market_price: species.market_info.average_price,
    }));
    setShowSpeciesModal(false);
  };

  // Filter fish species based on search and water type
  const getFilteredFishSpecies = () => {
    let filtered = allFishSpecies || [];

    console.log(`Filtering ${filtered.length} fish species`);
    console.log(`Search query: "${searchQuery}", Water type: "${selectedWaterType}"`);

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(fish =>
        fish.common_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fish.scientific_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        Object.values(fish.local_names || {}).some(name => 
          name?.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Filter by water type
    if (selectedWaterType !== 'all') {
      filtered = filtered.filter(fish => fish.type_of_water === selectedWaterType);
    }

    console.log(`Filtered to ${filtered.length} fish species`);
    return filtered;
  };

  const handleLogCatch = () => {
    if (!selectedSpecies || !newCatch.quantity || !newCatch.total_weight) {
      Alert.alert('Incomplete Data', 'Please fill in all required fields.');
      return;
    }

    const catchValue = (newCatch.quantity || 0) * (newCatch.market_price || 0);
    const updatedCatch = {
      ...newCatch,
      estimated_value: catchValue,
    } as Catch;

    // Add to catch logs (in real app, this would be saved to database)
    const newLog: CatchLog = {
      _id: Date.now().toString(),
      user_id: 'user1',
      date: new Date(),
      location: {
        coordinates: [0, 0], // Will be updated with user location
        name: 'Current Location',
        state: 'Unknown',
        distance_from_shore: 0,
      },
      trip_details: {
        departure_time: new Date(),
        return_time: new Date(),
        fuel_consumed: 0,
        crew_members: 1,
      },
      catches: [updatedCatch],
      weather_conditions: {
        wind_speed: 0,
        wave_height: 0,
        temperature: 0,
        visibility: 'Unknown',
      },
      total_value: catchValue,
      notes: '',
      photos: [],
      shared_to_community: false,
      created_at: new Date(),
    };

    setCatchLogs(prev => [newLog, ...prev]);
    setNewCatch({
      quantity: 0,
      total_weight: 0,
      average_size: 0,
      condition: 'fresh',
      market_price: 0,
      estimated_value: 0,
    });
    setSelectedSpecies(null);
    Alert.alert('Success', 'Catch logged successfully!');
  };

  const renderLogTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Species Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Fish Species</Text>
        <TouchableOpacity
          style={styles.speciesSelector}
          onPress={() => setShowSpeciesModal(true)}
        >
          <Text style={styles.speciesSelectorText}>
            {selectedSpecies ? selectedSpecies.common_name : 'Tap to select species'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={BeachTheme.colors.gray} />
        </TouchableOpacity>
      </View>

      {/* Catch Details */}
      {selectedSpecies && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Catch Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Quantity (pieces)</Text>
            <TextInput
              style={styles.input}
              value={newCatch.quantity?.toString() || ''}
              onChangeText={(text) => setNewCatch(prev => ({ ...prev, quantity: parseInt(text) || 0 }))}
              keyboardType="numeric"
              placeholder="Enter quantity"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Total Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={newCatch.total_weight?.toString() || ''}
              onChangeText={(text) => setNewCatch(prev => ({ ...prev, total_weight: parseFloat(text) || 0 }))}
              keyboardType="numeric"
              placeholder="Enter weight"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Average Size (cm)</Text>
            <TextInput
              style={styles.input}
              value={newCatch.average_size?.toString() || ''}
              onChangeText={(text) => setNewCatch(prev => ({ ...prev, average_size: parseFloat(text) || 0 }))}
              keyboardType="numeric"
              placeholder="Enter average size"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Condition</Text>
            <View style={styles.conditionButtons}>
              {['fresh', 'damaged', 'premium'].map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[
                    styles.conditionButton,
                    newCatch.condition === condition && styles.selectedConditionButton,
                  ]}
                  onPress={() => setNewCatch(prev => ({ ...prev, condition: condition as any }))}
                >
                  <Text style={[
                    styles.conditionButtonText,
                    newCatch.condition === condition && styles.selectedConditionButtonText,
                  ]}>
                    {condition.charAt(0).toUpperCase() + condition.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Market Price (₹/kg)</Text>
            <TextInput
              style={styles.input}
              value={newCatch.market_price?.toString() || ''}
              onChangeText={(text) => setNewCatch(prev => ({ ...prev, market_price: parseFloat(text) || 0 }))}
              keyboardType="numeric"
              placeholder="Enter market price"
            />
          </View>

          <TouchableOpacity style={styles.logButton} onPress={handleLogCatch}>
            <LinearGradient
              colors={BeachTheme.gradients.ocean}
              style={styles.logButtonGradient}
            >
              <Ionicons name="add" size={20} color={BeachTheme.colors.white} />
              <Text style={styles.logButtonText}>Log Catch</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Catches */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Catches</Text>
        {catchLogs.map((log) => (
          <View key={log._id} style={styles.catchLogCard}>
            <View style={styles.catchLogHeader}>
              <Text style={styles.catchLogDate}>
                {log.date.toLocaleDateString()}
              </Text>
              <Text style={styles.catchLogValue}>₹{log.total_value.toLocaleString()}</Text>
            </View>
            <View style={styles.catchLogDetails}>
              {log.catches.map((catchItem, index) => {
                const species = allFishSpecies.find(s => s._id === catchItem.species_id);
                console.log(`Looking for species_id: ${catchItem.species_id}, found: ${species?.common_name || 'NOT FOUND'}`);
                return (
                  <View key={index} style={styles.catchItem}>
                    <Text style={styles.catchSpecies}>
                      {species?.common_name || 'Unknown Species'}
                    </Text>
                    <Text style={styles.catchQuantity}>
                      {catchItem.quantity} pieces ({catchItem.total_weight}kg)
                    </Text>
                    <Text style={styles.catchValue}>₹{catchItem.estimated_value}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderAnalyticsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Catch Analytics</Text>
        
        {/* Summary Cards */}
        <View style={styles.analyticsGrid}>
          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsValue}>₹{catchLogs.reduce((sum, log) => sum + log.total_value, 0).toLocaleString()}</Text>
            <Text style={styles.analyticsLabel}>Total Earnings</Text>
          </View>
          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsValue}>{catchLogs.length}</Text>
            <Text style={styles.analyticsLabel}>Fishing Trips</Text>
          </View>
          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsValue}>
              {catchLogs.reduce((sum, log) => sum + log.catches.reduce((s, c) => s + c.quantity, 0), 0)}
            </Text>
            <Text style={styles.analyticsLabel}>Total Fish</Text>
          </View>
          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsValue}>
              {catchLogs.reduce((sum, log) => sum + log.catches.reduce((s, c) => s + c.total_weight, 0), 0).toFixed(1)}kg
            </Text>
            <Text style={styles.analyticsLabel}>Total Weight</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderMarketTab = () => {
    const marketData = getFilteredFishSpecies();
    const totalValue = marketData.reduce((sum, fish) => sum + fish.market_info.average_price, 0);
    const averagePrice = marketData.length > 0 ? totalValue / marketData.length : 0;
    
    // Group by category
    const categoryGroups = marketData.reduce((groups, fish) => {
      const category = fish.market_info.category;
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(fish);
      return groups;
    }, {} as Record<string, FishSpecies[]>);

    return (
      <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
        {/* Market Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Market Overview</Text>
          <View style={styles.marketOverviewGrid}>
            <View style={styles.marketOverviewCard}>
              <Text style={styles.marketOverviewValue}>{marketData.length}</Text>
              <Text style={styles.marketOverviewLabel}>Species Available</Text>
            </View>
            <View style={styles.marketOverviewCard}>
              <Text style={styles.marketOverviewValue}>₹{Math.round(averagePrice)}</Text>
              <Text style={styles.marketOverviewLabel}>Avg Price/kg</Text>
            </View>
            <View style={styles.marketOverviewCard}>
              <Text style={styles.marketOverviewValue}>
                {Object.keys(categoryGroups).length}
              </Text>
              <Text style={styles.marketOverviewLabel}>Categories</Text>
            </View>
            <View style={styles.marketOverviewCard}>
              <Text style={styles.marketOverviewValue}>
                {[...new Set(marketData.map(f => f.type_of_water))].length}
              </Text>
              <Text style={styles.marketOverviewLabel}>Water Types</Text>
            </View>
          </View>
        </View>

        {/* Search and Filter for Market */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Market Prices</Text>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color={BeachTheme.colors.gray} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search market prices..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Market Data by Category */}
        {Object.entries(categoryGroups).map(([category, species]) => (
          <View key={category} style={styles.section}>
            <Text style={styles.categoryTitle}>{category.toUpperCase()} FISH</Text>
            {species.map((fish) => (
              <View key={fish._id} style={styles.marketCard}>
                <View style={styles.marketCardHeader}>
                  <View style={styles.marketCardTitleContainer}>
                    <Text style={styles.marketSpeciesName}>{fish.common_name}</Text>
                    <Text style={styles.marketScientificName}>{fish.scientific_name}</Text>
                    {fish.type_of_water && (
                      <Text style={styles.marketWaterType}>{fish.type_of_water}</Text>
                    )}
                  </View>
                  <Text style={styles.marketPrice}>₹{fish.market_info.average_price}/kg</Text>
                </View>
                
                <View style={styles.marketCardDetails}>
                  <Text style={styles.marketLocalNames}>
                    {Object.values(fish.local_names).join(', ')}
                  </Text>
                  
                  <View style={styles.marketInfoRow}>
                    <View style={styles.marketInfoItem}>
                      <Ionicons name="water" size={16} color={BeachTheme.colors.oceanBlue} />
                      <Text style={styles.marketInfoText}>{fish.region || 'Various regions'}</Text>
                    </View>
                    <View style={styles.marketInfoItem}>
                      <Ionicons name="shield-checkmark" size={16} color={BeachTheme.colors.success} />
                      <Text style={styles.marketInfoText}>{fish.sustainability.conservation_status}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.marketTrend}>
                    <Ionicons 
                      name={fish.sustainability.population_trend === 'declining' ? 'trending-down' : 'trending-up'} 
                      size={16} 
                      color={fish.sustainability.population_trend === 'declining' ? BeachTheme.colors.error : BeachTheme.colors.success} 
                    />
                    <Text style={[
                      styles.marketTrendText,
                      { color: fish.sustainability.population_trend === 'declining' ? BeachTheme.colors.error : BeachTheme.colors.success }
                    ]}>
                      {fish.sustainability.population_trend} population
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    );
  };

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Catch Log"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />
      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'log' && styles.activeTab]}
          onPress={() => setActiveTab('log')}
        >
          <Ionicons 
            name="add-circle" 
            size={20} 
            color={activeTab === 'log' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'log' && styles.activeTabText]}>
            Log Catch
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'analytics' && styles.activeTab]}
          onPress={() => setActiveTab('analytics')}
        >
          <Ionicons 
            name="bar-chart" 
            size={20} 
            color={activeTab === 'analytics' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'analytics' && styles.activeTabText]}>
            Analytics
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'market' && styles.activeTab]}
          onPress={() => setActiveTab('market')}
        >
          <Ionicons 
            name="trending-up" 
            size={20} 
            color={activeTab === 'market' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'market' && styles.activeTabText]}>
            Market
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'log' && renderLogTab()}
      {activeTab === 'analytics' && renderAnalyticsTab()}
      {activeTab === 'market' && renderMarketTab()}

      {/* Species Selection Modal */}
      <Modal
        visible={showSpeciesModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Fish Species</Text>
            <TouchableOpacity onPress={() => setShowSpeciesModal(false)}>
              <Ionicons name="close" size={24} color={BeachTheme.colors.gray} />
            </TouchableOpacity>
          </View>
          
          {/* Search and Filter */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color={BeachTheme.colors.gray} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search fish species..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            
            <View style={styles.filterContainer}>
              <Text style={styles.filterLabel}>Water Type:</Text>
              <View style={styles.filterButtons}>
                {['all', 'Marine', 'Freshwater', 'Marine/Estuarine'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.filterButton,
                      selectedWaterType === type && styles.activeFilterButton
                    ]}
                    onPress={() => setSelectedWaterType(type)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      selectedWaterType === type && styles.activeFilterButtonText
                    ]}>
                      {type === 'all' ? 'All' : type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
          
          <ScrollView style={styles.speciesList}>
            {getFilteredFishSpecies().map((species) => (
              <TouchableOpacity
                key={species._id}
                style={styles.speciesItem}
                onPress={() => handleSpeciesSelect(species)}
              >
                <View style={styles.speciesInfo}>
                  <Text style={styles.speciesName}>{species.common_name}</Text>
                  <Text style={styles.speciesScientific}>{species.scientific_name}</Text>
                  <Text style={styles.speciesLocal}>
                    {Object.values(species.local_names).join(', ')}
                  </Text>
                  <Text style={styles.speciesPrice}>₹{species.market_info.average_price}/kg</Text>
                  {species.type_of_water && (
                    <Text style={styles.speciesWaterType}>{species.type_of_water}</Text>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={20} color={BeachTheme.colors.gray} />
              </TouchableOpacity>
            ))}
            
            {getFilteredFishSpecies().length === 0 && (
              <View style={styles.noResultsContainer}>
                <Ionicons name="fish-outline" size={48} color={BeachTheme.colors.gray} />
                <Text style={styles.noResultsText}>No fish species found</Text>
                <Text style={styles.noResultsSubtext}>Try adjusting your search or filters</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    paddingHorizontal: BeachTheme.spacing.sm,
    paddingVertical: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.sm,
    paddingHorizontal: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.md,
  },
  activeTab: {
    backgroundColor: BeachTheme.colors.lightSand,
  },
  tabText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  activeTabText: {
    color: BeachTheme.colors.oceanBlue,
    fontWeight: '500',
  },
  tabContent: {
    flex: 1,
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
  speciesSelector: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  speciesSelectorText: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.darkGray,
  },
  inputGroup: {
    marginBottom: BeachTheme.spacing.md,
  },
  inputLabel: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  input: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.md,
    padding: BeachTheme.spacing.md,
    fontSize: BeachTheme.typography.fontSize.md,
    ...BeachTheme.shadows.sm,
  },
  conditionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  conditionButton: {
    flex: 1,
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.md,
    padding: BeachTheme.spacing.sm,
    marginHorizontal: BeachTheme.spacing.xs,
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  selectedConditionButton: {
    backgroundColor: BeachTheme.colors.oceanBlue,
  },
  conditionButtonText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
  },
  selectedConditionButtonText: {
    color: BeachTheme.colors.white,
    fontWeight: '500',
  },
  logButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.md,
  },
  logButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  logButtonText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.sm,
  },
  catchLogCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  catchLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  catchLogDate: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
  },
  catchLogValue: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
  catchLogDetails: {
    gap: BeachTheme.spacing.xs,
  },
  catchItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.xs,
  },
  catchSpecies: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    flex: 1,
  },
  catchQuantity: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    flex: 1,
  },
  catchValue: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.oceanBlue,
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  analyticsCard: {
    width: (width - BeachTheme.spacing.md * 2 - BeachTheme.spacing.sm) / 2,
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  analyticsValue: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
  analyticsLabel: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
    marginTop: BeachTheme.spacing.xs,
  },
  marketCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  marketCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  marketSpeciesName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  marketPrice: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
  marketCategory: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  marketTrend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  marketTrendText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.success,
    marginLeft: BeachTheme.spacing.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: BeachTheme.spacing.md,
    backgroundColor: BeachTheme.colors.white,
    ...BeachTheme.shadows.sm,
  },
  modalTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  speciesList: {
    flex: 1,
    padding: BeachTheme.spacing.md,
  },
  speciesItem: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  speciesInfo: {
    flex: 1,
  },
  speciesName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  speciesScientific: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
  speciesPrice: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.oceanBlue,
    marginTop: BeachTheme.spacing.xs,
  },
  // Search and Filter Styles
  searchContainer: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: BeachTheme.colors.lightGray,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BeachTheme.colors.lightSand,
    borderRadius: BeachTheme.borderRadius.lg,
    paddingHorizontal: BeachTheme.spacing.md,
    paddingVertical: BeachTheme.spacing.sm,
    marginBottom: BeachTheme.spacing.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: BeachTheme.spacing.sm,
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.darkGray,
  },
  filterContainer: {
    marginBottom: BeachTheme.spacing.sm,
  },
  filterLabel: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: BeachTheme.spacing.xs,
  },
  filterButton: {
    backgroundColor: BeachTheme.colors.lightSand,
    borderRadius: BeachTheme.borderRadius.md,
    paddingHorizontal: BeachTheme.spacing.md,
    paddingVertical: BeachTheme.spacing.xs,
  },
  activeFilterButton: {
    backgroundColor: BeachTheme.colors.oceanBlue,
  },
  filterButtonText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
  },
  activeFilterButtonText: {
    color: BeachTheme.colors.white,
    fontWeight: '500',
  },
  // Species Item Additional Styles
  speciesLocal: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
  speciesWaterType: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.oceanBlue,
    marginTop: BeachTheme.spacing.xs,
    fontWeight: '500',
  },
  // No Results Styles
  noResultsContainer: {
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.xl,
  },
  noResultsText: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginTop: BeachTheme.spacing.md,
  },
  noResultsSubtext: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
  // Market Analysis Styles
  marketOverviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  marketOverviewCard: {
    width: (width - BeachTheme.spacing.md * 2 - BeachTheme.spacing.sm) / 2,
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  marketOverviewValue: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
  marketOverviewLabel: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
    marginTop: BeachTheme.spacing.xs,
  },
  categoryTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
    marginBottom: BeachTheme.spacing.sm,
    textAlign: 'center',
  },
  marketCardTitleContainer: {
    flex: 1,
  },
  marketScientificName: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
  marketWaterType: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.oceanBlue,
    marginTop: BeachTheme.spacing.xs,
    fontWeight: '500',
  },
  marketCardDetails: {
    marginTop: BeachTheme.spacing.sm,
  },
  marketLocalNames: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.sm,
  },
  marketInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: BeachTheme.spacing.sm,
  },
  marketInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  marketInfoText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
});

export default CatchLogScreen;
