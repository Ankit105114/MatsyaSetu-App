import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import NetworkService from '../services/networkService';

const { width } = Dimensions.get('window');

interface OfflineIndicatorProps {
  onSyncPress?: () => void;
}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ onSyncPress }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [syncStatus, setSyncStatus] = useState({
    lastSync: null as Date | null,
    pendingSync: 0,
    isOnline: true
  });
  const [slideAnim] = useState(new Animated.Value(-100));
  const [networkService] = useState(NetworkService.getInstance());

  useEffect(() => {
    // Add network listener
    const unsubscribe = networkService.addNetworkListener((online) => {
      setIsOnline(online);
      
      if (online) {
        // Slide out when online
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 300,
          useNativeDriver: true,
        }).start();
      } else {
        // Slide in when offline
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    });

    // Get initial sync status
    updateSyncStatus();

    return unsubscribe;
  }, []);

  const updateSyncStatus = async () => {
    try {
      const status = await networkService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Error getting sync status:', error);
    }
  };

  const handleSyncPress = async () => {
    if (onSyncPress) {
      onSyncPress();
    } else {
      // Default sync behavior
      try {
        await networkService.retryFailedRequests();
        await updateSyncStatus();
      } catch (error) {
        console.error('Error syncing data:', error);
      }
    }
  };

  if (isOnline) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.content}>
        <View style={styles.leftContent}>
          <Ionicons 
            name="cloud-offline" 
            size={20} 
            color={BeachTheme.colors.white} 
          />
          <Text style={styles.text}>Offline Mode</Text>
        </View>
        
        <View style={styles.rightContent}>
          {syncStatus.pendingSync > 0 && (
            <View style={styles.syncBadge}>
              <Text style={styles.syncBadgeText}>{syncStatus.pendingSync}</Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={styles.syncButton}
            onPress={handleSyncPress}
          >
            <Ionicons 
              name="refresh" 
              size={16} 
              color={BeachTheme.colors.white} 
            />
          </TouchableOpacity>
        </View>
      </View>
      
      {syncStatus.pendingSync > 0 && (
        <View style={styles.syncInfo}>
          <Text style={styles.syncInfoText}>
            {syncStatus.pendingSync} items pending sync
          </Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: BeachTheme.colors.error,
    zIndex: 1000,
    ...BeachTheme.shadows.lg,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: BeachTheme.spacing.md,
    paddingVertical: BeachTheme.spacing.sm,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    color: BeachTheme.colors.white,
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    marginLeft: BeachTheme.spacing.sm,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncBadge: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.round,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: BeachTheme.spacing.sm,
  },
  syncBadgeText: {
    color: BeachTheme.colors.error,
    fontSize: BeachTheme.typography.fontSize.xs,
    fontWeight: 'bold',
  },
  syncButton: {
    padding: BeachTheme.spacing.xs,
  },
  syncInfo: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: BeachTheme.spacing.md,
    paddingVertical: BeachTheme.spacing.xs,
  },
  syncInfoText: {
    color: BeachTheme.colors.white,
    fontSize: BeachTheme.typography.fontSize.xs,
    textAlign: 'center',
  },
});

export default OfflineIndicator;
