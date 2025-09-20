export const BeachTheme = {
  colors: {
    // Primary Ocean Blues
    oceanBlue: '#0077BE',
    deepOcean: '#003F5C',
    lightOcean: '#00A8CC',
    
    // Sandy Beiges
    sandyBeige: '#F5DEB3',
    lightSand: '#FDF5E6',
    darkSand: '#D2B48C',
    
    // Seafoam Greens
    seafoamGreen: '#40E0D0',
    lightSeafoam: '#00CED1',
    darkSeafoam: '#20B2AA',
    
    // Sunset Oranges
    sunsetOrange: '#FFB347',
    lightOrange: '#FF8C69',
    darkOrange: '#FF7F50',
    
    // Additional Colors
    white: '#FFFFFF',
    black: '#000000',
    gray: '#808080',
    lightGray: '#F5F5F5',
    darkGray: '#333333',
    
    // Status Colors
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    info: '#2196F3',
  },
  
  typography: {
    fontFamily: {
      regular: 'Roboto',
      medium: 'Roboto-Medium',
      bold: 'Roboto-Bold',
      light: 'Roboto-Light',
    },
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
  },
  
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    round: 50,
  },
  
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  
  gradients: {
    ocean: ['#0077BE', '#00A8CC'],
    sunset: ['#FFB347', '#FF8C69'],
    seafoam: ['#40E0D0', '#00CED1'],
    beach: ['#F5DEB3', '#D2B48C'],
    sky: ['#87CEEB', '#0077BE'],
  },
};

export const AppConstants = {
  // API Endpoints
  API_BASE_URL: 'http://localhost:5001',
  SOCKET_URL: 'http://localhost:5001',
  INCOIS_API: 'https://incois.gov.in/api',
  IMD_API: 'https://api.imd.gov.in',
  
  // Map Configuration
  MAP_ZOOM_LEVEL: 10,
  GOOGLE_MAPS_API_KEY: 'AIzaSyDnHQYQFxATtf2rOjnR6CMCxUU87ohrTO4',
  
  // Firebase Configuration
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyC7-YIPjDX4uZK9mLf-_mKmEAbRoLeCFzE",
    authDomain: "matsyasetu-app.firebaseapp.com",
    databaseURL: "https://matsyasetu-app-default-rtdb.firebaseio.com",
    projectId: "matsyasetu-app",
    storageBucket: "matsyasetu-app.firebasestorage.app",
    messagingSenderId: "818627033635",
    appId: "1:818627033635:web:e488c686454e4c93ed4f96",
    measurementId: "G-XC3LGN4SZ7"
  },
  
  // Emergency Contacts
  EMERGENCY_CONTACTS: {
    COAST_GUARD: '1554',
    EMERGENCY: '108',
    POLICE: '100',
  },
  
  // App Configuration
  OFFLINE_CACHE_SIZE: 50, // MB
  MAX_PHOTO_SIZE: 5, // MB
  HOTSPOT_RADIUS: 200, // meters
  OFFLINE_SYNC_INTERVAL: 60000, // 1 minute
  LOCATION_UPDATE_INTERVAL: 300000, // 5 minutes
  WEATHER_UPDATE_INTERVAL: 3600000, // 1 hour
  DEFAULT_LANGUAGE: 'en',
  
  // Subscription Tiers
  SUBSCRIPTION_TIERS: {
    FREE: 'free',
    PREMIUM: 'premium',
  },
  
  // Languages
  SUPPORTED_LANGUAGES: [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'mr', name: 'मराठी' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
  ],
  
  DEFAULT_LOCATION: {
    latitude: 19.0760,
    longitude: 72.8777,
    state: 'Maharashtra'
  }
};
