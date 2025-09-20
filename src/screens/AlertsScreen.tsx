import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';

const { width } = Dimensions.get('window');

interface AlertItem {
  id: string;
  type: 'weather' | 'sos' | 'hotspot' | 'emergency';
  title: string;
  description: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  location?: string;
  distance?: number;
  isRead: boolean;
}

interface HotspotItem {
  id: string;
  name: string;
  type: 'fishing' | 'emergency' | 'weather' | 'community';
  description: string;
  location: string;
  distance: number;
  participants: number;
  timestamp: Date;
}

interface AlertsScreenProps {
  navigation?: any;
}

const AlertsScreen: React.FC<AlertsScreenProps> = ({ navigation }) => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [hotspots, setHotspots] = useState<HotspotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'alerts' | 'hotspots'>('alerts');

  // Mock data
  const mockAlerts: AlertItem[] = [
    {
      id: '1',
      type: 'weather',
      title: 'Heavy Rain Warning',
      description: 'Heavy rainfall expected in the next 2 hours. Avoid fishing in open waters.',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      severity: 'high',
      location: 'Coastal Area',
      isRead: false,
    },
    {
      id: '2',
      type: 'sos',
      title: 'SOS Alert from Fisherman',
      description: 'Emergency call from fishing vessel MV-1234. Requires immediate assistance.',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      severity: 'critical',
      location: '12.5 km from your location',
      distance: 12.5,
      isRead: false,
    },
    {
      id: '3',
      type: 'hotspot',
      title: 'New Fishing Hotspot',
      description: 'High fish activity detected in Zone PFZ-003. Multiple catches reported.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      severity: 'medium',
      location: 'PFZ-003',
      distance: 8.2,
      isRead: true,
    },
    {
      id: '4',
      type: 'emergency',
      title: 'Coastal Guard Alert',
      description: 'Emergency rescue operation in progress. Stay clear of affected area.',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      severity: 'high',
      location: 'North Bay',
      distance: 15.8,
      isRead: true,
    },
  ];

  const mockHotspots: HotspotItem[] = [
    {
      id: '1',
      name: 'Emergency Response Team',
      type: 'emergency',
      description: 'Coastal emergency response coordination',
      location: 'Port Area',
      distance: 5.2,
      participants: 12,
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
      id: '2',
      name: 'Weather Watch Group',
      type: 'weather',
      description: 'Monitoring weather conditions and sharing updates',
      location: 'Marina',
      distance: 3.8,
      participants: 8,
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
    },
    {
      id: '3',
      name: 'Fishing Community',
      type: 'fishing',
      description: 'Local fishing community sharing catch information',
      location: 'Fishing Harbor',
      distance: 7.5,
      participants: 25,
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
    },
    {
      id: '4',
      name: 'Safety Patrol',
      type: 'emergency',
      description: 'Coastal safety patrol and rescue coordination',
      location: 'Beach Area',
      distance: 2.1,
      participants: 6,
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAlerts(mockAlerts);
      setHotspots(mockHotspots);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const markAsRead = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, isRead: true } : alert
      )
    );
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'weather': return 'cloudy';
      case 'sos': return 'warning';
      case 'hotspot': return 'location';
      case 'emergency': return 'alert-circle';
      default: return 'information-circle';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'low': return BeachTheme.colors.success;
      case 'medium': return BeachTheme.colors.warning;
      case 'high': return '#FF6B6B';
      case 'critical': return '#FF0000';
      default: return BeachTheme.colors.gray;
    }
  };

  const getHotspotIcon = (type: string) => {
    switch (type) {
      case 'fishing': return 'fish';
      case 'emergency': return 'medical';
      case 'weather': return 'cloudy';
      case 'community': return 'people';
      default: return 'location';
    }
  };

  const getHotspotColor = (type: string) => {
    switch (type) {
      case 'fishing': return BeachTheme.colors.oceanBlue;
      case 'emergency': return '#FF6B6B';
      case 'weather': return '#4A90E2';
      case 'community': return BeachTheme.colors.success;
      default: return BeachTheme.colors.gray;
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 60) {
      return `${minutes}m ago`;
    } else {
      return `${hours}h ago`;
    }
  };

  const handleSOSResponse = (alert: AlertItem) => {
    Alert.alert(
      'SOS Alert Response',
      `Do you want to respond to the SOS alert from ${alert.location}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Respond', 
          onPress: () => {
            // Handle SOS response
            Alert.alert('Response Sent', 'Your response has been sent to the emergency services.');
            markAsRead(alert.id);
          }
        },
      ]
    );
  };

  const renderAlertItem = (alert: AlertItem) => (
    <TouchableOpacity
      key={alert.id}
      style={[
        styles.alertItem,
        !alert.isRead && styles.unreadAlert,
      ]}
      onPress={() => {
        if (alert.type === 'sos') {
          handleSOSResponse(alert);
        } else {
          markAsRead(alert.id);
        }
      }}
    >
      <View style={styles.alertHeader}>
        <View style={styles.alertIconContainer}>
          <Ionicons
            name={getAlertIcon(alert.type)}
            size={24}
            color={getAlertColor(alert.severity)}
          />
        </View>
        <View style={styles.alertContent}>
          <Text style={styles.alertTitle}>{alert.title}</Text>
          <Text style={styles.alertDescription}>{alert.description}</Text>
          {alert.location && (
            <Text style={styles.alertLocation}>
              <Ionicons name="location" size={14} color={BeachTheme.colors.gray} />
              {' '}{alert.location}
            </Text>
          )}
        </View>
        <View style={styles.alertMeta}>
          <Text style={styles.alertTime}>{formatTimeAgo(alert.timestamp)}</Text>
          {alert.severity === 'critical' && (
            <View style={styles.criticalBadge}>
              <Text style={styles.criticalText}>CRITICAL</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderHotspotItem = (hotspot: HotspotItem) => (
    <TouchableOpacity key={hotspot.id} style={styles.hotspotItem}>
      <View style={styles.hotspotHeader}>
        <View style={styles.hotspotIconContainer}>
          <Ionicons
            name={getHotspotIcon(hotspot.type)}
            size={24}
            color={getHotspotColor(hotspot.type)}
          />
        </View>
        <View style={styles.hotspotContent}>
          <Text style={styles.hotspotName}>{hotspot.name}</Text>
          <Text style={styles.hotspotDescription}>{hotspot.description}</Text>
          <Text style={styles.hotspotLocation}>
            <Ionicons name="location" size={14} color={BeachTheme.colors.gray} />
            {' '}{hotspot.location} • {hotspot.distance} km away
          </Text>
        </View>
        <View style={styles.hotspotMeta}>
          <View style={styles.participantCount}>
            <Ionicons name="people" size={16} color={BeachTheme.colors.gray} />
            <Text style={styles.participantText}>{hotspot.participants}</Text>
          </View>
          <Text style={styles.hotspotTime}>{formatTimeAgo(hotspot.timestamp)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header
          title="Alerts & Notifications"
          showBackButton={true}
          onBackPress={() => navigation?.goBack()}
          onWeatherPress={() => handleNavigation('Weather')}
          onAlertsPress={() => handleNavigation('Alerts')}
          onSecurityPress={() => handleNavigation('Security')}
          onProfilePress={() => handleNavigation('Profile')}
        />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading alerts...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="Alerts & Notifications"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'alerts' && styles.activeTab]}
          onPress={() => setActiveTab('alerts')}
        >
          <Text style={[styles.tabText, activeTab === 'alerts' && styles.activeTabText]}>
            Alerts ({alerts.filter(a => !a.isRead).length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'hotspots' && styles.activeTab]}
          onPress={() => setActiveTab('hotspots')}
        >
          <Text style={[styles.tabText, activeTab === 'hotspots' && styles.activeTabText]}>
            Hotspots ({hotspots.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'alerts' ? (
          <View style={styles.alertsContainer}>
            {alerts.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle" size={64} color={BeachTheme.colors.gray} />
                <Text style={styles.emptyStateText}>No alerts at the moment</Text>
                <Text style={styles.emptyStateSubtext}>You're all caught up!</Text>
              </View>
            ) : (
              alerts.map(renderAlertItem)
            )}
          </View>
        ) : (
          <View style={styles.hotspotsContainer}>
            {hotspots.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="location" size={64} color={BeachTheme.colors.gray} />
                <Text style={styles.emptyStateText}>No hotspots nearby</Text>
                <Text style={styles.emptyStateSubtext}>Check back later for updates</Text>
              </View>
            ) : (
              hotspots.map(renderHotspotItem)
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.gray,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    marginHorizontal: BeachTheme.spacing.md,
    marginTop: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: 4,
    ...BeachTheme.shadows.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: BeachTheme.spacing.sm,
    alignItems: 'center',
    borderRadius: BeachTheme.borderRadius.md,
  },
  activeTab: {
    backgroundColor: BeachTheme.colors.oceanBlue,
  },
  tabText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.gray,
  },
  activeTabText: {
    color: BeachTheme.colors.white,
  },
  scrollView: {
    flex: 1,
  },
  alertsContainer: {
    padding: BeachTheme.spacing.md,
  },
  hotspotsContainer: {
    padding: BeachTheme.spacing.md,
  },
  alertItem: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  unreadAlert: {
    borderLeftWidth: 4,
    borderLeftColor: BeachTheme.colors.oceanBlue,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  alertIconContainer: {
    marginRight: BeachTheme.spacing.md,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  alertDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  alertLocation: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
  },
  alertMeta: {
    alignItems: 'flex-end',
  },
  alertTime: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  criticalBadge: {
    backgroundColor: '#FF0000',
    paddingHorizontal: BeachTheme.spacing.xs,
    paddingVertical: 2,
    borderRadius: BeachTheme.borderRadius.sm,
  },
  criticalText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  hotspotItem: {
    backgroundColor: BeachTheme.colors.white,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  hotspotHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  hotspotIconContainer: {
    marginRight: BeachTheme.spacing.md,
  },
  hotspotContent: {
    flex: 1,
  },
  hotspotName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  hotspotDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  hotspotLocation: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
  },
  hotspotMeta: {
    alignItems: 'flex-end',
  },
  participantCount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  participantText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  hotspotTime: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.xl,
  },
  emptyStateText: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginTop: BeachTheme.spacing.md,
  },
  emptyStateSubtext: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
});

export default AlertsScreen;
