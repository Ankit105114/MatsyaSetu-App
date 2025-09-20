import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';

const { width } = Dimensions.get('window');

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  vesselName: string;
  licenseNumber: string;
  experience: string;
  location: string;
  avatar: string;
}

interface SettingItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'toggle' | 'navigation' | 'action';
  value?: boolean;
  onPress?: () => void;
}

interface ProfileScreenProps {
  navigation?: any;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const [userProfile] = useState<UserProfile>({
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@email.com',
    phone: '+91 98765 43210',
    vesselName: 'MV Sea Explorer',
    licenseNumber: 'FL-2024-001234',
    experience: '15 years',
    location: 'Mumbai, Maharashtra',
    avatar: '👨‍✈️',
  });

  const [settings, setSettings] = useState<SettingItem[]>([
    {
      id: '1',
      title: 'Notifications',
      description: 'Push notifications for weather alerts and emergencies',
      icon: 'notifications',
      type: 'toggle',
      value: true,
    },
    {
      id: '2',
      title: 'Location Services',
      description: 'Allow app to access your location for better services',
      icon: 'location',
      type: 'toggle',
      value: true,
    },
    {
      id: '3',
      title: 'Offline Mode',
      description: 'Enable offline functionality for critical features',
      icon: 'cloud-offline',
      type: 'toggle',
      value: false,
    },
    {
      id: '4',
      title: 'Dark Mode',
      description: 'Switch to dark theme for better visibility',
      icon: 'moon',
      type: 'toggle',
      value: false,
    },
    {
      id: '5',
      title: 'Edit Profile',
      description: 'Update your personal information',
      icon: 'person',
      type: 'navigation',
      onPress: () => handleEditProfile(),
    },
    {
      id: '6',
      title: 'Fishing License',
      description: 'View and manage your fishing license',
      icon: 'card',
      type: 'navigation',
      onPress: () => handleFishingLicense(),
    },
    {
      id: '7',
      title: 'Catch History',
      description: 'View your fishing catch history',
      icon: 'fish',
      type: 'navigation',
      onPress: () => handleCatchHistory(),
    },
    {
      id: '8',
      title: 'Achievements',
      description: 'View your fishing achievements and badges',
      icon: 'trophy',
      type: 'navigation',
      onPress: () => handleAchievements(),
    },
    {
      id: '9',
      title: 'Help & Support',
      description: 'Get help and contact support',
      icon: 'help-circle',
      type: 'navigation',
      onPress: () => handleHelpSupport(),
    },
    {
      id: '10',
      title: 'About',
      description: 'App version and information',
      icon: 'information-circle',
      type: 'navigation',
      onPress: () => handleAbout(),
    },
    {
      id: '11',
      title: 'Logout',
      description: 'Sign out of your account',
      icon: 'log-out',
      type: 'action',
      onPress: () => handleLogout(),
    },
  ]);

  const handleToggleSetting = (id: string) => {
    setSettings(prev =>
      prev.map(setting =>
        setting.id === id ? { ...setting, value: !setting.value } : setting
      )
    );
  };

  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Profile editing feature will be available soon.');
  };

  const handleFishingLicense = () => {
    Alert.alert(
      'Fishing License',
      `License Number: ${userProfile.licenseNumber}\nValid Until: December 31, 2024\nStatus: Active`,
      [{ text: 'OK' }]
    );
  };

  const handleCatchHistory = () => {
    Alert.alert('Catch History', 'Your fishing catch history will be displayed here.');
  };

  const handleAchievements = () => {
    Alert.alert('Achievements', 'Your fishing achievements and badges will be shown here.');
  };

  const handleHelpSupport = () => {
    Alert.alert(
      'Help & Support',
      'For support, please contact:\nEmail: support@matsyasetu.com\nPhone: +91 1800 123 4567',
      [{ text: 'OK' }]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About MatsyaSetu',
      'Version: 1.0.0\nBuild: 2024.01.15\n\nMatsyaSetu - Your fishing companion for safe and sustainable fishing.',
      [{ text: 'OK' }]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Logged Out', 'You have been successfully logged out.');
          },
        },
      ]
    );
  };

  const renderSettingItem = (setting: SettingItem) => (
    <TouchableOpacity
      key={setting.id}
      style={styles.settingItem}
      onPress={() => {
        if (setting.type === 'toggle') {
          handleToggleSetting(setting.id);
        } else if (setting.onPress) {
          setting.onPress();
        }
      }}
    >
      <View style={styles.settingContent}>
        <View style={styles.settingIcon}>
          <Ionicons name={setting.icon as any} size={24} color={BeachTheme.colors.oceanBlue} />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{setting.title}</Text>
          <Text style={styles.settingDescription}>{setting.description}</Text>
        </View>
        {setting.type === 'toggle' ? (
          <Switch
            value={setting.value}
            onValueChange={() => handleToggleSetting(setting.id)}
            trackColor={{ false: '#E0E0E0', true: BeachTheme.colors.oceanBlue }}
            thumbColor={setting.value ? '#FFFFFF' : '#FFFFFF'}
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color={BeachTheme.colors.gray} />
        )}
      </View>
    </TouchableOpacity>
  );

  const handleNavigation = (screen: string) => {
    if (navigation) {
      navigation.navigate(screen);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Profile"
        showBackButton={true}
        onBackPress={() => navigation?.goBack()}
        onWeatherPress={() => handleNavigation('Weather')}
        onAlertsPress={() => handleNavigation('Alerts')}
        onSecurityPress={() => handleNavigation('Security')}
        onProfilePress={() => handleNavigation('Profile')}
      />

      <ScrollView style={styles.scrollView}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <LinearGradient
            colors={BeachTheme.gradients.ocean}
            style={styles.profileGradient}
          >
            <View style={styles.profileContent}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatar}>{userProfile.avatar}</Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{userProfile.name}</Text>
                <Text style={styles.profileEmail}>{userProfile.email}</Text>
                <Text style={styles.profileLocation}>
                  <Ionicons name="location" size={14} color="#FFFFFF" />
                  {' '}{userProfile.location}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Profile Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <View style={styles.detailsCard}>
            <View style={styles.detailItem}>
              <Ionicons name="boat" size={20} color={BeachTheme.colors.oceanBlue} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Vessel Name</Text>
                <Text style={styles.detailValue}>{userProfile.vesselName}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="card" size={20} color={BeachTheme.colors.oceanBlue} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>License Number</Text>
                <Text style={styles.detailValue}>{userProfile.licenseNumber}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time" size={20} color={BeachTheme.colors.oceanBlue} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Experience</Text>
                <Text style={styles.detailValue}>{userProfile.experience}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="call" size={20} color={BeachTheme.colors.oceanBlue} />
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Phone</Text>
                <Text style={styles.detailValue}>{userProfile.phone}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>127</Text>
              <Text style={styles.statLabel}>Total Catches</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>45</Text>
              <Text style={styles.statLabel}>Fishing Days</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>₹2.4L</Text>
              <Text style={styles.statLabel}>Total Earnings</Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsCard}>
            {settings.map(renderSettingItem)}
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
  profileCard: {
    margin: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.xl,
    overflow: 'hidden',
    ...BeachTheme.shadows.lg,
  },
  profileGradient: {
    padding: BeachTheme.spacing.lg,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: BeachTheme.spacing.md,
  },
  avatar: {
    fontSize: 48,
    width: 80,
    height: 80,
    borderRadius: BeachTheme.borderRadius.round,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    textAlign: 'center',
    lineHeight: 80,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: BeachTheme.spacing.xs,
  },
  profileEmail: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: '#E0E0E0',
    marginBottom: BeachTheme.spacing.xs,
  },
  profileLocation: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: '#E0E0E0',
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
  detailsCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.md,
  },
  detailContent: {
    marginLeft: BeachTheme.spacing.md,
    flex: 1,
  },
  detailLabel: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  detailValue: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
    marginBottom: BeachTheme.spacing.xs,
  },
  statLabel: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
  },
  settingsCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    ...BeachTheme.shadows.sm,
  },
  settingItem: {
    padding: BeachTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: BeachTheme.colors.lightGray,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: BeachTheme.spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  settingDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
  },
});

export default ProfileScreen;
