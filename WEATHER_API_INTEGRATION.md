# Weather API Integration Guide

## Overview

The MatsyaSetu weather service now integrates with multiple weather APIs to provide reliable weather data for fishing communities. The service uses a fallback strategy to ensure weather data is always available.

## API Integration Strategy

### 1. Primary: National Weather Service (NOAA) API
- **Free API** - No API key required
- **Coverage**: US territories only (Continental US, Alaska, Hawaii, Puerto Rico)
- **Rate Limit**: 1000 requests per hour
- **Data Quality**: High accuracy, official government data

### 2. Secondary: OpenWeather API
- **Paid API** - Requires API key
- **Coverage**: Global
- **Rate Limit**: Depends on subscription plan
- **Data Quality**: Good accuracy, comprehensive data

### 3. Fallback: Mock Data
- **Coverage**: Always available
- **Data Quality**: Simulated data for development/testing
- **Use Case**: When all APIs fail or for testing

## Error Handling

The service handles various error scenarios:

### NOAA API Errors
- **500 Internal Server Error**: "NOAA API is experiencing technical difficulties. Please try again later."
- **404 Not Found**: "Weather data not available for this location."
- **403 Forbidden**: "Access denied to NOAA API. Please check your request."
- **429 Rate Limited**: "Too many requests to NOAA API. Please try again later."

### Coverage Area Detection
The service automatically detects if coordinates are within NOAA coverage:
- Continental US: 24.5°N to 49°N, 66°W to 125°W
- Alaska: 51°N to 72°N, 130°W to 173°E
- Hawaii: 18°N to 22°N, 154°W to 162°W
- Puerto Rico: 17.5°N to 18.5°N, 65.5°W to 67.5°W

## Environment Variables

Add these to your `.env` file:

```bash
# NOAA API (Free - no key required)
NOAA_API_KEY=not-required
NOAA_BASE_URL=https://api.weather.gov

# OpenWeather API (Paid - requires key)
OPENWEATHER_API_KEY=a935b4e27ac15118496eab69df350414
```

## Usage Examples

### Basic Weather Data
```typescript
const weather = await weatherService.getCurrentWeather(40.7128, -74.0060);
console.log(`Temperature: ${weather.temperature}°C`);
console.log(`Wind Speed: ${weather.wind_speed} m/s`);
console.log(`Sea State: ${weather.sea_state}`);
```

### Fishing Suitability
```typescript
const weather = await weatherService.getCurrentWeather(40.7128, -74.0060);
const suitability = weatherService.calculateFishingSuitability(weather);
console.log(`Fishing Suitability: ${suitability}/100`);
```

## Data Conversion

The service automatically converts units from different APIs:

### Temperature
- NOAA: Celsius, Fahrenheit, Kelvin → Celsius
- OpenWeather: Celsius (metric units)

### Wind Speed
- NOAA: m/s, km/h, mph, knots → m/s
- OpenWeather: m/s (metric units)

### Pressure
- NOAA: Pa, hPa, inHg, mmHg → hPa
- OpenWeather: hPa

### Visibility
- NOAA: meters, kilometers, miles → descriptive text
- OpenWeather: meters → descriptive text

## Testing

Run the test script to verify the weather service:

```bash
cd backend
node test-weather.js
```

## API Response Format

```typescript
interface WeatherData {
  temperature: number;        // Celsius
  humidity: number;          // Percentage
  wind_speed: number;        // m/s
  wind_direction: number;    // Degrees
  wave_height: number;       // Meters (estimated)
  sea_state: string;         // Descriptive text
  visibility: string;        // Descriptive text
  condition: string;         // Weather condition
  icon: string;              // Icon identifier
  pressure: number;          // hPa
  uv_index: number;          // UV index (0-11)
  precipitation: number;     // mm
}
```

## Troubleshooting

### Common Issues

1. **500 Error from NOAA API**
   - This is a known issue with NOAA API
   - The service will automatically fallback to OpenWeather or mock data
   - Check NOAA API status: https://www.weather.gov/

2. **No Data for International Locations**
   - NOAA only covers US territories
   - Ensure OpenWeather API key is configured for global coverage

3. **Rate Limiting**
   - NOAA: 1000 requests/hour
   - OpenWeather: Depends on plan
   - Service includes automatic retry logic

### Debug Mode

Enable debug logging by setting:
```bash
DEBUG=matsyasetu:weather
```

## Future Enhancements

1. **Additional APIs**: WeatherBit, AccuWeather
2. **Marine Data**: Wave height from buoy data
3. **UV Index**: Additional API calls for UV data
4. **Precipitation**: Real-time precipitation data
5. **Caching**: Redis caching for improved performance

## Support

For issues related to weather data:
1. Check API status pages
2. Verify API keys are correct
3. Check network connectivity
4. Review error logs for specific error messages
