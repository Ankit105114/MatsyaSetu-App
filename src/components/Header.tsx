import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';

const { width } = Dimensions.get('window');

interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  onWeatherPress?: () => void;
  onAlertsPress?: () => void;
  onSecurityPress?: () => void;
  onProfilePress?: () => void;
}

const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = false,
  onBackPress,
  onWeatherPress,
  onAlertsPress,
  onSecurityPress,
  onProfilePress,
}) => {
  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Left side - Profile button or Back button */}
        <View style={styles.leftSection}>
          {showBackButton ? (
            <TouchableOpacity style={styles.backButton} onPress={onBackPress}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.profileButton} onPress={onProfilePress}>
              <Ionicons name="person" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>

        {/* Center - Title */}
        <View style={styles.centerSection}>
          <Text style={styles.headerTitle}>{title}</Text>
        </View>

        {/* Right side - Action buttons */}
        <View style={styles.rightSection}>
          <TouchableOpacity style={styles.headerButton} onPress={onWeatherPress}>
            <Ionicons name="cloudy" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={onAlertsPress}>
            <Ionicons name="notifications" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={onSecurityPress}>
            <Ionicons name="shield" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: BeachTheme.colors.oceanBlue,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: BeachTheme.spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    width: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BeachTheme.borderRadius.round,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: BeachTheme.borderRadius.round,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: BeachTheme.borderRadius.round,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: BeachTheme.spacing.xs,
  },
});

export default Header;
