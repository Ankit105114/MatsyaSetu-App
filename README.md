# MatsyaSetu - Smart Fishing Assistant

A comprehensive mobile application designed specifically for Indian coastal fishermen, combining safety, sustainability, navigation, and community features with a beautiful beach-aesthetic design.

## 🌊 Overview

MatsyaSetu addresses critical challenges faced by India's 14+ million fishermen through integrated technology solutions. The app provides real-time weather data, Probable Fishing Zone (PFZ) information, digital catch logging, community features, and sustainability guidance.

## ✨ Key Features

### 🏠 Home Dashboard
- Real-time weather conditions and 3-day forecast
- AI fishing assistant chat integration
- Today's fishing recommendations based on PFZ data
- Emergency SOS button with one-click activation
- Recent catch summary and quick access features

### 🧭 Navigation & PFZ Integration
- Interactive map showing Probable Fishing Zones (PFZ)
- State-specific PFZ data from INCOIS satellite feeds
- GPS navigation with turn-by-turn directions
- AI-powered route planning and optimization
- Maritime boundary alerts with Indian EEZ compliance
- Offline map caching for remote areas

### 📊 Digital Catch Log
- Comprehensive fish species database with images
- Voice command support for hands-free logging
- Real-time market price analysis
- Expected earnings calculator
- Analytics dashboard with catch patterns and trends
- Species-wise profitability analysis

### 👥 Community Platform
- Dual chat system (All India & Location-wise)
- Catch sharing with photos and location data
- Community hotspot reporting system
- AI-powered hotspot analytics and verification
- Knowledge sharing and traditional fishing tips

### 🌱 Sustainability & Compliance
- Location-based fishing regulations
- Seasonal ban calendars with notifications
- Protected species identification guide (54+ banned species)
- AI-powered sustainability analytics
- Fish population trend analysis
- Conservation education and best practices

## 🎨 Design Philosophy

### Beach Aesthetic Theme
- **Primary Colors**: Ocean blues (#0077BE, #00A8CC), sandy beiges (#F5DEB3, #D2B48C)
- **Accent Colors**: Seafoam greens (#40E0D0, #00CED1), sunset oranges (#FFB347, #FF8C69)
- **Typography**: Clean, readable fonts (Roboto) with excellent contrast
- **UI Elements**: Rounded corners, wave-like patterns, gradient overlays
- **Icons**: Ocean-themed (waves, anchors, fish, compass, weather symbols)

## 🛠 Technical Architecture

### Frontend (React Native + Expo)
- **Framework**: React Native with Expo for cross-platform development
- **Navigation**: React Navigation with bottom tabs and stack navigation
- **State Management**: React Context API and hooks
- **Maps**: React Native Maps with Google Maps integration
- **UI Components**: Custom beach-themed components with LinearGradient
- **Offline Support**: AsyncStorage for critical data caching

### Backend (Node.js + Express + MongoDB)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with RESTful API design
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.io for live chat and notifications
- **Authentication**: JWT-based authentication
- **File Storage**: Cloudinary for image uploads
- **External APIs**: INCOIS, IMD, Weather services

### Database Schema
- **Users**: Profile, preferences, location, boat details
- **Fish Species**: Comprehensive database with regulations and sustainability data
- **Catch Logs**: Digital logbook with analytics and market integration
- **PFZ Data**: Satellite-based fishing zone information
- **Community Hotspots**: User-reported fishing locations with verification
- **Weather Data**: Real-time and forecast weather information

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- Expo CLI
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/matsyasetu.git
   cd matsyasetu
   ```

2. **Install frontend dependencies**
   ```bash
   cd MatsyaSetu
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   cp backend/env.example backend/.env
   # Edit .env with your configuration
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```

6. **Start the frontend**
   ```bash
   cd MatsyaSetu
   npm start
   ```

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/matsyasetu

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Server
PORT=5000
NODE_ENV=development

# External APIs
INCOIS_API_KEY=your_incois_api_key
IMD_API_KEY=your_imd_api_key
WEATHER_API_KEY=your_weather_api_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 📱 Mobile App Features

### Core Navigation
- **Home**: Weather dashboard, AI chat, quick actions
- **Navigation**: PFZ maps, GPS navigation, route planning
- **Catch Log**: Digital logbook, species database, market analysis
- **Community**: Chat system, hotspot sharing, knowledge exchange
- **Sustainability**: Compliance monitoring, conservation education

### Emergency Features
- **SOS Button**: One-click emergency alert system
- **Location Broadcasting**: Automatic GPS coordinate transmission
- **Emergency Contacts**: Coast Guard, Police, Emergency helplines
- **Real-time Alerts**: Weather warnings and boundary violations

### Offline Capabilities
- **Critical Features**: Emergency SOS, basic navigation, species database
- **Data Sync**: Automatic synchronization when online
- **Cached Maps**: Offline map support for remote areas
- **Local Storage**: Catch logs and essential data

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Fish Species
- `GET /api/fish-species` - Get all species with filters
- `GET /api/fish-species/:id` - Get species by ID
- `GET /api/fish-species/search/:query` - Search species
- `GET /api/fish-species/banned/list` - Get banned species

### Catch Logs
- `POST /api/catch-logs` - Create catch log
- `GET /api/catch-logs` - Get user's catch logs
- `GET /api/catch-logs/analytics/summary` - Get catch analytics

### PFZ Data
- `GET /api/pfz/state/:state` - Get PFZ data by state
- `GET /api/pfz/nearby` - Get nearby PFZ data

### Community
- `GET /api/community/hotspots` - Get community hotspots
- `POST /api/community/hotspots` - Create new hotspot

### Weather
- `GET /api/weather/current` - Get current weather
- `GET /api/weather/forecast` - Get weather forecast

### Emergency
- `POST /api/emergency/sos` - Send emergency SOS
- `GET /api/emergency/contacts` - Get emergency contacts

### AI Services
- `POST /api/ai/recommendations` - Get AI fishing recommendations
- `POST /api/ai/route-optimization` - Optimize fishing routes
- `POST /api/ai/sustainability-analysis` - Analyze sustainability impact

## 🌍 External Integrations

### Government APIs
- **INCOIS**: Probable Fishing Zone data and ocean information
- **IMD**: Weather forecasts and cyclone warnings
- **State Fisheries**: Fishing regulations and market prices

### Emergency Services
- **Coast Guard**: Maritime emergency response
- **Emergency Helplines**: National emergency numbers (108, 112)
- **Local Authorities**: State-specific emergency contacts

## 🔒 Security & Privacy

### Data Protection
- End-to-end encryption for sensitive data
- Location data anonymization for community features
- GDPR and Indian data protection compliance
- Secure API key management

### Authentication
- Multi-tier authentication (Phone, Google, Anonymous)
- JWT-based session management
- Biometric authentication for premium features
- Secure password policies

## 📊 Analytics & Monitoring

### User Analytics
- Fishing patterns and success rates
- Sustainability compliance tracking
- Community engagement metrics
- App usage and performance monitoring

### AI Analytics
- Route optimization effectiveness
- Catch prediction accuracy
- Sustainability impact assessment
- Market price prediction performance

## 🚀 Deployment

### Frontend (Expo)
```bash
# Build for production
expo build:android
expo build:ios

# Deploy to app stores
expo upload:android
expo upload:ios
```

### Backend (Node.js)
```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

### Database (MongoDB)
- Use MongoDB Atlas for production
- Configure replica sets for high availability
- Set up automated backups
- Monitor performance and scaling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Indian National Centre for Ocean Information Services (INCOIS)
- India Meteorological Department (IMD)
- Indian Coast Guard
- State Fisheries Departments
- Fishing communities across India

## 📞 Support

For support, email support@matsyasetu.com or join our community at [community.matsyasetu.com](https://community.matsyasetu.com).

## 🔮 Future Roadmap

- [ ] Machine Learning model for catch prediction
- [ ] Blockchain integration for supply chain transparency
- [ ] IoT integration with fishing equipment
- [ ] Multi-language support for regional languages
- [ ] Advanced weather prediction models
- [ ] Integration with e-commerce platforms
- [ ] Mobile payment integration
- [ ] Advanced analytics dashboard

---

**MatsyaSetu** - Empowering India's fishing community through technology and sustainability. 🌊🐟
