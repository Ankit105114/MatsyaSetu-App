# MatsyaSetu Backend API

A comprehensive backend API for MatsyaSetu - an AI-powered fishing companion app that provides real-time weather data, fish detection, route optimization, emergency services, and community features for fishermen.

## 🚀 Features

### Core Features
- **Real-time Location Tracking** - GPS-based location services with offline support
- **AI-Powered Fish Detection** - Image recognition for fish species identification
- **Weather Prediction** - Marine weather forecasting with fishing recommendations
- **Route Optimization** - AI-driven fishing route planning
- **Emergency SOS System** - Real-time emergency alerts and response
- **Community Features** - Hotspots, live tracking, and social interactions
- **Market Analysis** - Price prediction and market trends
- **PFZ Prediction** - Probable Fishing Zone identification

### Technical Features
- **MongoDB Database** - Scalable NoSQL database with geospatial indexing
- **Real-time Communication** - WebSocket-based live updates
- **Offline-First Architecture** - Robust offline support with data synchronization
- **AI Integration** - Multiple AI services for enhanced functionality
- **Security** - JWT authentication, rate limiting, and data encryption
- **Scalability** - Redis caching, load balancing, and microservices ready

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 5.0
- Redis >= 6.0 (optional, for caching)
- npm >= 8.0.0

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/matsyasetu/backend.git
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Set up MongoDB**
   ```bash
   # Start MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

5. **Set up Redis (optional)**
   ```bash
   # Start Redis service
   sudo systemctl start redis
   
   # Or using Docker
   docker run -d -p 6379:6379 --name redis redis:latest
   ```

6. **Build the project**
   ```bash
   npm run build
   ```

7. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔧 Configuration

### Environment Variables

Key environment variables you need to configure:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/matsyasetu

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key-here

# External APIs
OPENWEATHER_API_KEY=a935b4e27ac15118496eab69df350414
GOOGLE_MAPS_API_KEY=AIzaSyDnHQYQFxATtf2rOjnR6CMCxUU87ohrTO4
OPENAI_API_KEY=your-openai-api-key
TWILIO_ACCOUNT_SID=your-twilio-account-sid

# File Storage
AWS_S3_BUCKET=your-s3-bucket-name
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
```

### API Keys Setup

1. **Weather APIs**
   - [OpenWeatherMap](https://openweathermap.org/api)
   - [Weatherbit](https://www.weatherbit.io/api)
   - [AccuWeather](https://developer.accuweather.com/)

2. **AI Services**
   - [OpenAI](https://platform.openai.com/api-keys)
   - [Anthropic](https://console.anthropic.com/)
   - [Google Cloud](https://console.cloud.google.com/)

3. **Emergency Services**
   - [Twilio](https://www.twilio.com/console)

4. **File Storage**
   - [AWS S3](https://aws.amazon.com/s3/)
   - [Cloudinary](https://cloudinary.com/)

## 📚 API Documentation

### Base URL
```
Development: http://localhost:5000/api
Production: https://api.matsyasetu.com/api
```

### Authentication
All protected endpoints require a Bearer token:
```
Authorization: Bearer <your-jwt-token>
```

### Core Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh` - Refresh token
- `GET /auth/profile` - Get user profile

#### Location & Weather
- `GET /weather/current` - Current weather
- `GET /weather/forecast` - Weather forecast
- `POST /weather/prediction` - AI weather prediction

#### Fish Species
- `GET /fish-species` - Get fish species
- `GET /fish-species/:id` - Get specific species
- `POST /fish-species/search` - Search species

#### Catch Logs
- `POST /catch-logs` - Create catch log
- `GET /catch-logs` - Get user catch logs
- `PUT /catch-logs/:id` - Update catch log
- `DELETE /catch-logs/:id` - Delete catch log

#### AI Services
- `POST /ai/fish-detection` - Detect fish from image
- `POST /ai/route-optimization` - Optimize fishing route
- `POST /ai/pfz-prediction` - Predict fishing zones
- `POST /ai/market-analysis` - Analyze market trends

#### Emergency Services
- `POST /emergency/sos` - Send SOS alert
- `GET /emergency/nearby` - Get nearby alerts
- `POST /emergency/respond` - Respond to alert
- `GET /emergency/contacts` - Get emergency contacts

#### Community Features
- `POST /community/hotspots` - Create hotspot
- `GET /community/hotspots/nearby` - Get nearby hotspots
- `POST /community/hotspots/:id/join` - Join hotspot
- `GET /community/live-tracking` - Get live tracking data

## 🗄️ Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  phone: String,
  uid: String,
  name: String,
  email: String,
  location: {
    state: String,
    district: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  preferences: Object,
  subscription: Object,
  statistics: Object,
  emergencyContacts: Array,
  createdAt: Date,
  updatedAt: Date
}
```

### Catch Logs Collection
```javascript
{
  _id: ObjectId,
  user_id: String,
  date: Date,
  location: {
    coordinates: [Number, Number],
    state: String,
    distance_from_shore: Number
  },
  catches: Array,
  weather_conditions: Object,
  total_value: Number,
  photos: Array,
  createdAt: Date
}
```

### Fish Species Collection
```javascript
{
  _id: ObjectId,
  common_name: String,
  scientific_name: String,
  local_names: Map,
  regions: Array,
  seasonal_availability: Array,
  regulations: Object,
  market_info: Object,
  sustainability: Object,
  images: Array,
  description: String
}
```

## 🔒 Security

### Authentication
- JWT-based authentication
- Refresh token mechanism
- Password hashing with bcrypt
- Rate limiting on auth endpoints

### Authorization
- Role-based access control
- Resource-level permissions
- API key validation for external services

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration
- Helmet.js security headers

## 🚀 Deployment

### Docker Deployment
```bash
# Build Docker image
docker build -t matsyasetu-backend .

# Run with Docker Compose
docker-compose up -d
```

### Production Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Environment Setup
- Set `NODE_ENV=production`
- Configure production database
- Set up SSL certificates
- Configure load balancer
- Set up monitoring and logging

## 📊 Monitoring & Logging

### Logging
- Winston logger with multiple transports
- Structured logging with correlation IDs
- Log rotation and archival
- Error tracking with Sentry

### Monitoring
- Health check endpoints
- Performance metrics
- Database query monitoring
- API response time tracking

### Analytics
- User behavior tracking
- Feature usage analytics
- Performance metrics
- Error rate monitoring

## 🧪 Testing

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
- Unit tests for services
- Integration tests for APIs
- End-to-end tests for critical flows
- Mock external API calls

## 🔄 Data Migration

### Seed Database
```bash
npm run seed
```

### Run Migrations
```bash
npm run migrate
```

## 📈 Performance Optimization

### Caching
- Redis for session storage
- API response caching
- Database query caching
- Static asset caching

### Database Optimization
- Index optimization
- Query optimization
- Connection pooling
- Read replicas

### API Optimization
- Response compression
- Request batching
- Pagination
- Field selection

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Style
- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- Conventional commits

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact the development team
- Check the documentation wiki

## 🔮 Roadmap

### Upcoming Features
- Machine learning model training
- Advanced analytics dashboard
- Mobile app integration
- Third-party integrations
- Performance optimizations

### Version History
- v1.0.0 - Initial release with core features
- v1.1.0 - AI integration and real-time features
- v1.2.0 - Community features and market analysis
- v2.0.0 - Advanced AI and machine learning
