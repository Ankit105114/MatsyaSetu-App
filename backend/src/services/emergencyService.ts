import axios from 'axios';
import { Server } from 'socket.io';

interface EmergencyAlert {
  id: string;
  user_id: string;
  location: {
    coordinates: [number, number];
    name?: string;
    state: string;
    district: string;
  };
  emergency_type: 'sos' | 'weather' | 'boundary_violation' | 'medical' | 'mechanical';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message?: string;
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved';
  contacts_notified: string[];
  response_time?: number; // in minutes
}

interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  type: 'coast_guard' | 'police' | 'emergency' | 'personal' | 'fisheries_department';
  location?: string;
  priority: number; // 1 = highest priority
}

class EmergencyService {
  private io: Server;
  private emergencyContacts: EmergencyContact[] = [];

  constructor(io: Server) {
    this.io = io;
    this.initializeEmergencyContacts();
  }

  // Static initialize method
  static initialize(): void {
    console.log('EmergencyService initialized');
  }

  // Initialize emergency contacts
  private initializeEmergencyContacts(): void {
    this.emergencyContacts = [
      {
        id: 'coast_guard_national',
        name: 'Coast Guard National',
        number: '1554',
        type: 'coast_guard',
        priority: 1
      },
      {
        id: 'emergency_108',
        name: 'Emergency Helpline',
        number: '108',
        type: 'emergency',
        priority: 1
      },
      {
        id: 'police_100',
        name: 'Police Emergency',
        number: '100',
        type: 'police',
        priority: 2
      },
      {
        id: 'fisheries_department',
        name: 'Fisheries Department',
        number: '1800-180-1551',
        type: 'fisheries_department',
        priority: 3
      }
    ];
  }

  // Send emergency SOS alert
  async sendSOSAlert(
    userId: string,
    location: {
      coordinates: [number, number];
      name?: string;
      state: string;
      district: string;
    },
    emergencyType: string = 'sos',
    message?: string
  ): Promise<EmergencyAlert> {
    try {
      const alert: EmergencyAlert = {
        id: `SOS_${Date.now()}_${userId}`,
        user_id: userId,
        location,
        emergency_type: emergencyType as any,
        severity: 'critical',
        message: message || 'Emergency SOS alert sent',
        timestamp: new Date(),
        status: 'active',
        contacts_notified: []
      };

      // Notify emergency contacts
      await this.notifyEmergencyContacts(alert);

      // Broadcast to nearby users
      this.broadcastEmergencyAlert(alert);

      // Store in database (you would implement this)
      await this.storeEmergencyAlert(alert);

      return alert;
    } catch (error) {
      console.error('SOS alert error:', error);
      throw new Error('Failed to send SOS alert');
    }
  }

  // Notify emergency contacts
  private async notifyEmergencyContacts(alert: EmergencyAlert): Promise<void> {
    try {
      // Get relevant contacts based on location and emergency type
      const relevantContacts = this.getRelevantContacts(alert.location.state, alert.emergency_type);

      for (const contact of relevantContacts) {
        try {
          // Send SMS notification (implement with actual SMS service)
          await this.sendSMSNotification(contact, alert);
          
          // Send email notification (implement with actual email service)
          await this.sendEmailNotification(contact, alert);
          
          alert.contacts_notified.push(contact.id);
        } catch (error) {
          console.error(`Failed to notify ${contact.name}:`, error);
        }
      }
    } catch (error) {
      console.error('Emergency contact notification error:', error);
    }
  }

  // Broadcast emergency alert to nearby users
  private broadcastEmergencyAlert(alert: EmergencyAlert): void {
    try {
      // Broadcast to all users in the same state
      this.io.to(`location-${alert.location.state}`).emit('emergency-alert', {
        ...alert,
        broadcast_type: 'state'
      });

      // Broadcast to all users within 50km radius
      this.io.emit('emergency-alert', {
        ...alert,
        broadcast_type: 'global',
        radius: 50000
      });

      // Broadcast to all connected users
      this.io.emit('emergency-notification', {
        type: 'sos',
        message: `Emergency SOS alert from ${alert.location.district}, ${alert.location.state}`,
        location: alert.location,
        timestamp: alert.timestamp
      });
    } catch (error) {
      console.error('Emergency broadcast error:', error);
    }
  }

  // Get relevant emergency contacts
  private getRelevantContacts(state: string, emergencyType: string): EmergencyContact[] {
    let contacts = [...this.emergencyContacts];

    // Add state-specific contacts
    const stateContacts = this.getStateSpecificContacts(state);
    contacts = [...contacts, ...stateContacts];

    // Filter by emergency type priority
    if (emergencyType === 'sos' || emergencyType === 'medical') {
      contacts = contacts.filter(c => c.type === 'coast_guard' || c.type === 'emergency');
    }

    // Sort by priority
    return contacts.sort((a, b) => a.priority - b.priority).slice(0, 5);
  }

  // Get state-specific emergency contacts
  private getStateSpecificContacts(state: string): EmergencyContact[] {
    const stateContacts: { [key: string]: EmergencyContact[] } = {
      'Kerala': [
        {
          id: 'kerala_coast_guard',
          name: 'Kerala Coast Guard',
          number: '+91-471-232-1234',
          type: 'coast_guard',
          location: 'Kochi',
          priority: 1
        }
      ],
      'Karnataka': [
        {
          id: 'karnataka_coast_guard',
          name: 'Karnataka Coast Guard',
          number: '+91-824-245-1234',
          type: 'coast_guard',
          location: 'Mangalore',
          priority: 1
        }
      ],
      'Tamil Nadu': [
        {
          id: 'tamilnadu_coast_guard',
          name: 'Tamil Nadu Coast Guard',
          number: '+91-44-2345-1234',
          type: 'coast_guard',
          location: 'Chennai',
          priority: 1
        }
      ],
      'Maharashtra': [
        {
          id: 'maharashtra_coast_guard',
          name: 'Maharashtra Coast Guard',
          number: '+91-22-2345-1234',
          type: 'coast_guard',
          location: 'Mumbai',
          priority: 1
        }
      ]
    };

    return stateContacts[state] || [];
  }

  // Send SMS notification
  private async sendSMSNotification(contact: EmergencyContact, alert: EmergencyAlert): Promise<void> {
    try {
      // Mock SMS sending - replace with actual SMS service like Twilio
      const message = `EMERGENCY ALERT: SOS signal received from ${alert.location.district}, ${alert.location.state}. Location: ${alert.location.coordinates[1]}, ${alert.location.coordinates[0]}. Time: ${alert.timestamp.toISOString()}. Message: ${alert.message}`;
      
      console.log(`SMS to ${contact.name} (${contact.number}): ${message}`);
      
      // In production, use actual SMS service:
      // await smsService.send(contact.number, message);
    } catch (error) {
      console.error('SMS notification error:', error);
    }
  }

  // Send email notification
  private async sendEmailNotification(contact: EmergencyContact, alert: EmergencyAlert): Promise<void> {
    try {
      // Mock email sending - replace with actual email service
      const subject = `EMERGENCY SOS ALERT - ${alert.location.state}`;
      const body = `
        Emergency SOS Alert Details:
        - Location: ${alert.location.district}, ${alert.location.state}
        - Coordinates: ${alert.location.coordinates[1]}, ${alert.location.coordinates[0]}
        - Time: ${alert.timestamp.toISOString()}
        - Type: ${alert.emergency_type}
        - Severity: ${alert.severity}
        - Message: ${alert.message}
        
        Please respond immediately.
      `;
      
      console.log(`Email to ${contact.name}: ${subject}`);
      
      // In production, use actual email service:
      // await emailService.send(contact.email, subject, body);
    } catch (error) {
      console.error('Email notification error:', error);
    }
  }

  // Store emergency alert in database
  private async storeEmergencyAlert(alert: EmergencyAlert): Promise<void> {
    try {
      // In production, store in MongoDB
      console.log('Storing emergency alert:', alert.id);
      
      // Example MongoDB storage:
      // await EmergencyAlertModel.create(alert);
    } catch (error) {
      console.error('Emergency alert storage error:', error);
    }
  }

  // Get emergency contacts
  getEmergencyContacts(): EmergencyContact[] {
    return this.emergencyContacts;
  }

  // Get emergency contacts by state
  getEmergencyContactsByState(state: string): EmergencyContact[] {
    const nationalContacts = this.emergencyContacts;
    const stateContacts = this.getStateSpecificContacts(state);
    return [...nationalContacts, ...stateContacts].sort((a, b) => a.priority - b.priority);
  }

  // Update emergency alert status
  async updateEmergencyStatus(alertId: string, status: 'acknowledged' | 'resolved'): Promise<void> {
    try {
      console.log(`Updating emergency alert ${alertId} to ${status}`);
      
      // In production, update in MongoDB:
      // await EmergencyAlertModel.findByIdAndUpdate(alertId, { status });
      
      // Broadcast status update
      this.io.emit('emergency-status-update', {
        alert_id: alertId,
        status,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Emergency status update error:', error);
    }
  }

  // Get active emergency alerts
  async getActiveEmergencyAlerts(): Promise<EmergencyAlert[]> {
    try {
      // In production, fetch from MongoDB:
      // return await EmergencyAlertModel.find({ status: 'active' });
      
      return []; // Mock return
    } catch (error) {
      console.error('Get active emergency alerts error:', error);
      return [];
    }
  }
}

export default EmergencyService;
