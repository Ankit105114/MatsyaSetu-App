import express from 'express';
import EmergencyService from '../services/emergencyService';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// Send emergency SOS
router.post('/sos', authMiddleware, async (req, res) => {
  try {
    const { location, emergency_type = 'sos', message } = req.body;

    if (!location || !location.coordinates) {
      return res.status(400).json({
        success: false,
        message: 'Location coordinates are required'
      });
    }

    const io = req.app.get('io');
    const emergencyService = new EmergencyService(io);

    const emergencyAlert = await emergencyService.sendSOSAlert(
      req.userId,
      location,
      emergency_type,
      message
    );

    res.json({
      success: true,
      message: 'Emergency SOS sent successfully',
      data: {
        alert_id: emergencyAlert.id,
        status: emergencyAlert.status,
        timestamp: emergencyAlert.timestamp,
        location: emergencyAlert.location,
        emergency_type: emergencyAlert.emergency_type,
        message: emergencyAlert.message,
        contacts_notified: emergencyAlert.contacts_notified
      }
    });
  } catch (error) {
    console.error('Emergency SOS error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send emergency SOS',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get emergency contacts
router.get('/contacts', authMiddleware, async (req, res) => {
  try {
    const { state } = req.query;
    const io = req.app.get('io');
    const emergencyService = new EmergencyService(io);

    let contacts;
    if (state) {
      contacts = emergencyService.getEmergencyContactsByState(state as string);
    } else {
      contacts = emergencyService.getEmergencyContacts();
    }

    res.json({
      success: true,
      data: { contacts }
    });
  } catch (error) {
    console.error('Emergency contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch emergency contacts',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update emergency alert status
router.put('/alert/:alertId/status', authMiddleware, async (req, res) => {
  try {
    const { alertId } = req.params;
    const { status } = req.body;

    if (!['acknowledged', 'resolved'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "acknowledged" or "resolved"'
      });
    }

    const io = req.app.get('io');
    const emergencyService = new EmergencyService(io);

    await emergencyService.updateEmergencyStatus(alertId, status);

    res.json({
      success: true,
      message: 'Emergency alert status updated successfully'
    });
  } catch (error) {
    console.error('Emergency status update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update emergency status',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get active emergency alerts
router.get('/alerts/active', authMiddleware, async (req, res) => {
  try {
    const io = req.app.get('io');
    const emergencyService = new EmergencyService(io);

    const activeAlerts = await emergencyService.getActiveEmergencyAlerts();

    res.json({
      success: true,
      data: { alerts: activeAlerts }
    });
  } catch (error) {
    console.error('Get active emergency alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active emergency alerts',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test emergency system
router.post('/test', authMiddleware, async (req, res) => {
  try {
    const { location } = req.body;

    if (!location || !location.coordinates) {
      return res.status(400).json({
        success: false,
        message: 'Location coordinates are required'
      });
    }

    const io = req.app.get('io');
    const emergencyService = new EmergencyService(io);

    // Send test alert
    const testAlert = await emergencyService.sendSOSAlert(
      req.userId,
      location,
      'sos',
      'This is a test emergency alert'
    );

    res.json({
      success: true,
      message: 'Test emergency alert sent successfully',
      data: {
        alert_id: testAlert.id,
        status: testAlert.status,
        timestamp: testAlert.timestamp
      }
    });
  } catch (error) {
    console.error('Test emergency error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test emergency alert',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
