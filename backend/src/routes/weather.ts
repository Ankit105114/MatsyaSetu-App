import express from 'express';
import weatherService from '../services/weatherService';
import { optionalAuth } from '../middleware/auth';

const router = express.Router();

// Get current weather
router.get('/current', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const weather = await weatherService.getCurrentWeather(
      parseFloat(latitude as string),
      parseFloat(longitude as string)
    );

    const fishingSuitability = weatherService.calculateFishingSuitability(weather);

    res.json({
      success: true,
      data: { 
        weather: {
          ...weather,
          fishing_suitability: fishingSuitability
        }
      }
    });
  } catch (error) {
    console.error('Weather fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get weather forecast
router.get('/forecast', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude, days = 3 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const forecast = await weatherService.getWeatherForecast(
      parseFloat(latitude as string),
      parseFloat(longitude as string),
      parseInt(days as string)
    );

    res.json({
      success: true,
      data: { forecast }
    });
  } catch (error) {
    console.error('Weather forecast error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather forecast',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get weather alerts
router.get('/alerts', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const alerts = await weatherService.getWeatherAlerts(
      parseFloat(latitude as string),
      parseFloat(longitude as string)
    );

    res.json({
      success: true,
      data: { alerts }
    });
  } catch (error) {
    console.error('Weather alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather alerts',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get marine weather data
router.get('/marine', optionalAuth, async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'Latitude and longitude are required'
      });
    }

    const marineWeather = await weatherService.getMarineWeather(
      parseFloat(latitude as string),
      parseFloat(longitude as string)
    );

    res.json({
      success: true,
      data: { marine_weather: marineWeather }
    });
  } catch (error) {
    console.error('Marine weather error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch marine weather data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
