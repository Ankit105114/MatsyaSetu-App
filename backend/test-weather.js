// Simple test script to verify weather service
const weatherService = require('./dist/services/weatherService.js').default;

async function testWeatherService() {
  console.log('Testing Weather Service...\n');
  
  try {
    // Test with coordinates for Mumbai, India
    const latitude = 19.0760;
    const longitude = 72.8777;
    
    console.log(`Testing weather for coordinates: ${latitude}, ${longitude}`);
    console.log('Note: This will use mock data if NOAA API is not available\n');
    
    const weather = await weatherService.getCurrentWeather(latitude, longitude);
    
    console.log('Weather Data:');
    console.log(`Temperature: ${weather.temperature}°C`);
    console.log(`Humidity: ${weather.humidity}%`);
    console.log(`Wind Speed: ${weather.wind_speed} m/s`);
    console.log(`Wind Direction: ${weather.wind_direction}°`);
    console.log(`Wave Height: ${weather.wave_height} m`);
    console.log(`Sea State: ${weather.sea_state}`);
    console.log(`Visibility: ${weather.visibility}`);
    console.log(`Condition: ${weather.condition}`);
    console.log(`Pressure: ${weather.pressure} hPa`);
    console.log(`UV Index: ${weather.uv_index}`);
    console.log(`Precipitation: ${weather.precipitation} mm`);
    
    const fishingSuitability = weatherService.calculateFishingSuitability(weather);
    console.log(`\nFishing Suitability: ${fishingSuitability}/100`);
    
    console.log('\n✅ Weather service test completed successfully!');
    
  } catch (error) {
    console.error('❌ Weather service test failed:', error.message);
  }
}

testWeatherService();
