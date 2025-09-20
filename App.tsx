import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import NavigationScreen from './src/screens/NavigationScreen';
import CatchLogScreen from './src/screens/CatchLogScreen';
import CommunityScreen from './src/screens/CommunityScreen';
import SustainabilityScreen from './src/screens/SustainabilityScreen';
import WeatherScreen from './src/screens/WeatherScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import SecurityScreen from './src/screens/SecurityScreen';
import ProfileScreen from './src/screens/ProfileScreen';

// Import components
import OfflineIndicator from './src/components/OfflineIndicator';

// Import services
import ApiService from './src/services/apiService';

// Mock UserProfile interface for now
interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
    state: string;
    district: string;
  };
  preferences?: {
    fishingExperience: 'beginner' | 'intermediate' | 'expert';
    preferredSpecies: string[];
    notificationSettings: {
      weatherAlerts: boolean;
      communityUpdates: boolean;
      catchReminders: boolean;
    };
  };
}

// Import theme
import { BeachTheme } from './src/constants/theme';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Main Tab Navigator
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Navigation') {
            iconName = focused ? 'navigate' : 'navigate-outline';
          } else if (route.name === 'CatchLog') {
            iconName = focused ? 'fish' : 'fish-outline';
          } else if (route.name === 'Community') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Sustainability') {
            iconName = focused ? 'leaf' : 'leaf-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: BeachTheme.colors.oceanBlue,
        tabBarInactiveTintColor: BeachTheme.colors.gray,
        tabBarStyle: {
          backgroundColor: BeachTheme.colors.white,
          borderTopColor: BeachTheme.colors.lightGray,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: BeachTheme.typography.fontSize.xs,
          fontWeight: '500',
        },
        headerShown: false, // Hide default headers since we're using custom Header component
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'MatsyaSetu' }}
      />
      <Tab.Screen 
        name="Navigation" 
        component={NavigationScreen}
        options={{ title: 'Navigation' }}
      />
      <Tab.Screen 
        name="CatchLog" 
        component={CatchLogScreen}
        options={{ title: 'Catch Log' }}
      />
      <Tab.Screen 
        name="Community" 
        component={CommunityScreen}
        options={{ title: 'Community' }}
      />
      <Tab.Screen 
        name="Sustainability" 
        component={SustainabilityScreen}
        options={{ title: 'Sustainability' }}
      />
    </Tab.Navigator>
  );
}

// Main Stack Navigator
function MainStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Hide default headers since we're using custom Header component
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Weather" component={WeatherScreen} />
      <Stack.Screen name="Alerts" component={AlertsScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize offline data when app starts
    const initializeApp = async () => {
      try {
        const apiService = ApiService.getInstance();
        await apiService.initializeOfflineData();
        console.log('App initialized with offline data');
      } catch (error) {
        console.error('Error initializing app:', error);
      }
    };

    // For now, skip Firebase auth and go directly to main app
    // TODO: Re-enable Firebase auth once the app is stable
    const initializeAuth = async () => {
      try {
        // Create a mock user for now
        const mockUser: UserProfile = {
          uid: 'mock-user-123',
          email: 'user@example.com',
          displayName: 'Demo User',
          phoneNumber: '+1234567890',
          location: {
            latitude: 19.0760,
            longitude: 72.8777,
            address: 'Mumbai, Maharashtra',
            state: 'Maharashtra',
            district: 'Mumbai'
          },
          preferences: {
            fishingExperience: 'intermediate',
            preferredSpecies: ['Pomfret', 'Kingfish'],
            notificationSettings: {
              weatherAlerts: true,
              communityUpdates: true,
              catchReminders: true
            }
          }
        };
        
        setUser(mockUser);
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing auth:', error);
        setIsLoading(false);
      }
    };

    initializeApp();
    initializeAuth();
  }, []);


  if (isLoading) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BeachTheme.colors.oceanBlue }}>
          <Ionicons name="fish" size={60} color={BeachTheme.colors.white} />
          <Text style={{ color: BeachTheme.colors.white, marginTop: 16, fontSize: 18 }}>Loading MatsyaSetu...</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  // For now, always show the main app (no authentication required)
  // TODO: Re-enable authentication later

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor={BeachTheme.colors.oceanBlue} />
        <MainStackNavigator />
        <OfflineIndicator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}