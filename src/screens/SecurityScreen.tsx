import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';

const { width } = Dimensions.get('window');

interface EmergencyContact {
  id: string;
  name: string;
  number: string;
  type: 'coast_guard' | 'marine_police' | 'fisheries' | 'emergency' | 'medical';
  description: string;
  icon: string;
}

interface SecurityFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  action: () => void;
  color: string;
}

interface SecurityScreenProps {
  navigation?: any;
}

const SecurityScreen: React.FC<SecurityScreenProps> = ({ navigation }) => {
  const [emergencyContacts] = useState<EmergencyContact[]>([
    {
      id: '1',
      name: 'Coastal Guard',
      number: '+91-1554',
      type: 'coast_guard',
      description: '24/7 Coastal emergency response',
      icon: 'boat',
    },
    {
      id: '2',
      name: 'Marine Police',
      number: '+91-100',
      type: 'marine_police',
      description: 'Marine law enforcement',
      icon: 'shield',
    },
    {
      id: '3',
      name: 'Fisheries Department',
      number: '+91-1800-180-1551',
      type: 'fisheries',
      description: 'Fisheries and marine resources',
      icon: 'fish',
    },
    {
      id: '4',
      name: 'Emergency Services',
      number: '+91-108',
      type: 'emergency',
      description: 'General emergency services',
      icon: 'call',
    },
    {
      id: '5',
      name: 'Medical Emergency',
      number: '+91-102',
      type: 'medical',
      description: 'Medical emergency response',
      icon: 'medical',
    },
    {
      id: '6',
      name: 'Weather Alert',
      number: '+91-1800-180-1551',
      type: 'emergency',
      description: 'Weather emergency alerts',
      icon: 'cloudy',
    },
  ]);

  const [securityFeatures] = useState<SecurityFeature[]>([
    {
      id: '1',
      title: 'Send SOS Alert',
      description: 'Send emergency alert to nearby vessels and authorities',
      icon: 'warning',
      action: () => handleSOSAlert(),
      color: '#FF6B6B',
    },
    {
      id: '2',
      title: 'Share Location',
      description: 'Share your current location with emergency contacts',
      icon: 'location',
      action: () => handleShareLocation(),
      color: '#4A90E2',
    },
    {
      id: '3',
      title: 'Emergency Checklist',
      description: 'View emergency preparedness checklist',
      icon: 'list',
      action: () => handleEmergencyChecklist(),
      color: '#FF9800',
    },
    {
      id: '4',
      title: 'Safety Guidelines',
      description: 'View marine safety guidelines and protocols',
      icon: 'book',
      action: () => handleSafetyGuidelines(),
      color: '#4CAF50',
    },
  ]);

  const handleSOSAlert = () => {
    Alert.alert(
      'SOS Alert',
      'This will send an emergency alert to nearby vessels and emergency services. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: () => {
            // Simulate SOS alert
            Alert.alert(
              'SOS Alert Sent',
              'Emergency alert has been sent to:\n• Coastal Guard\n• Marine Police\n• Nearby vessels\n• Emergency contacts',
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  const handleShareLocation = () => {
    Alert.alert(
      'Share Location',
      'Your current location will be shared with your emergency contacts.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Share',
          onPress: () => {
            Alert.alert('Location Shared', 'Your location has been shared with emergency contacts.');
          },
        },
      ]
    );
  };

  const handleEmergencyChecklist = () => {
    Alert.alert(
      'Emergency Checklist',
      '• Life jackets for all crew\n• Emergency flares\n• First aid kit\n• Radio communication\n• Emergency food and water\n• Navigation equipment\n• Emergency contact list',
      [{ text: 'OK' }]
    );
  };

  const handleSafetyGuidelines = () => {
    Alert.alert(
      'Safety Guidelines',
      '• Always check weather conditions\n• Inform someone of your fishing plans\n• Carry proper safety equipment\n• Stay within communication range\n• Follow marine traffic rules\n• Keep emergency contacts handy',
      [{ text: 'OK' }]
    );
  };

  const handleCallContact = (contact: EmergencyContact) => {
    Alert.alert(
      `Call ${contact.name}`,
      `Do you want to call ${contact.name} at ${contact.number}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Call',
          onPress: () => {
            Linking.openURL(`tel:${contact.number}`);
          },
        },
      ]
    );
  };

  const getContactIcon = (type: string) => {
    switch (type) {
      case 'coast_guard': return 'boat';
      case 'marine_police': return 'shield';
      case 'fisheries': return 'fish';
      case 'emergency': return 'call';
      case 'medical': return 'medical';
      default: return 'call';
    }
  };

  const getContactColor = (type: string) => {
    switch (type) {
      case 'coast_guard': return '#4A90E2';
      case 'marine_police': return '#FF6B6B';
      case 'fisheries': return '#4CAF50';
      case 'emergency': return '#FF9800';
      case 'medical': return '#E91E63';
      default: return BeachTheme.colors.gray;
    }
  };

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Security & Safety"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />

      <ScrollView style={styles.scrollView}>
        {/* SOS Button */}
        <View style={styles.sosSection}>
          <TouchableOpacity style={styles.sosButton} onPress={handleSOSAlert}>
            <LinearGradient
              colors={['#FF6B6B', '#FF5252']}
              style={styles.sosButtonGradient}
            >
              <Ionicons name="warning" size={40} color="#FFFFFF" />
              <Text style={styles.sosButtonText}>SOS ALERT</Text>
              <Text style={styles.sosButtonSubtext}>Emergency Help</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Security Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security Features</Text>
          <View style={styles.featuresGrid}>
            {securityFeatures.map((feature) => (
              <TouchableOpacity
                key={feature.id}
                style={styles.featureCard}
                onPress={feature.action}
              >
                <View style={[styles.featureIcon, { backgroundColor: feature.color }]}>
                  <Ionicons name={feature.icon as any} size={24} color="#FFFFFF" />
                </View>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contacts</Text>
          {emergencyContacts.map((contact) => (
            <TouchableOpacity
              key={contact.id}
              style={styles.contactCard}
              onPress={() => handleCallContact(contact)}
            >
              <View style={styles.contactHeader}>
                <View style={styles.contactIconContainer}>
                  <Ionicons
                    name={getContactIcon(contact.type) as any}
                    size={24}
                    color={getContactColor(contact.type)}
                  />
                </View>
                <View style={styles.contactContent}>
                  <Text style={styles.contactName}>{contact.name}</Text>
                  <Text style={styles.contactDescription}>{contact.description}</Text>
                  <Text style={styles.contactNumber}>{contact.number}</Text>
                </View>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCallContact(contact)}
                >
                  <Ionicons name="call" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Safety Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Safety Tips</Text>
          <View style={styles.tipsCard}>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Always wear a life jacket</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Check weather conditions before going out</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Inform someone about your fishing plans</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Carry emergency communication devices</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Keep emergency contacts handy</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.tipText}>Follow marine traffic rules</Text>
            </View>
          </View>
        </View>

        {/* Emergency Procedures */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Procedures</Text>
          <View style={styles.procedureCard}>
            <Text style={styles.procedureTitle}>In Case of Emergency:</Text>
            <Text style={styles.procedureStep}>1. Stay calm and assess the situation</Text>
            <Text style={styles.procedureStep}>2. Use SOS button to send emergency alert</Text>
            <Text style={styles.procedureStep}>3. Call emergency contacts immediately</Text>
            <Text style={styles.procedureStep}>4. Share your location with authorities</Text>
            <Text style={styles.procedureStep}>5. Follow instructions from emergency services</Text>
            <Text style={styles.procedureStep}>6. Stay with your vessel if safe to do so</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  scrollView: {
    flex: 1,
  },
  sosSection: {
    padding: BeachTheme.spacing.md,
  },
  sosButton: {
    borderRadius: BeachTheme.borderRadius.xl,
    overflow: 'hidden',
    ...BeachTheme.shadows.lg,
  },
  sosButtonGradient: {
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.xl,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  sosButtonText: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: BeachTheme.spacing.sm,
  },
  sosButtonSubtext: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: '#E0E0E0',
    marginTop: BeachTheme.spacing.xs,
  },
  section: {
    padding: BeachTheme.spacing.md,
  },
  sectionTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureCard: {
    width: '48%',
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    marginBottom: BeachTheme.spacing.sm,
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: BeachTheme.borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  featureTitle: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    textAlign: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  featureDescription: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
  },
  contactCard: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIconContainer: {
    marginRight: BeachTheme.spacing.md,
  },
  contactContent: {
    flex: 1,
  },
  contactName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  contactDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  contactNumber: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.oceanBlue,
  },
  callButton: {
    backgroundColor: BeachTheme.colors.success,
    width: 40,
    height: 40,
    borderRadius: BeachTheme.borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipsCard: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  tipText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.sm,
    flex: 1,
  },
  procedureCard: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  procedureTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  procedureStep: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.sm,
    lineHeight: 20,
  },
});

export default SecurityScreen;
