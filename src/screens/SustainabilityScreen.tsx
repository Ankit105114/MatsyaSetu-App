import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';
import { FishSpecies } from '../types';

const { width } = Dimensions.get('window');

interface SustainabilityScreenProps {
  navigation?: any;
}

const SustainabilityScreen: React.FC<SustainabilityScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'compliance' | 'education' | 'analytics'>('compliance');
  const [bannedSpecies, setBannedSpecies] = useState<FishSpecies[]>([]);
  const [seasonalBans, setSeasonalBans] = useState<any[]>([]);
  const [sustainabilityScore, setSustainabilityScore] = useState(85);

  // Mock banned species data
  const mockBannedSpecies: FishSpecies[] = [
    {
      _id: '1',
      common_name: 'Giant Grouper',
      scientific_name: 'Epinephelus lanceolatus',
      local_names: {
        hindi: 'बड़ा ग्रुपर',
        tamil: 'பெரிய குரூப்பர்',
        malayalam: 'വലിയ ഗ്രൂപ്പർ',
      },
      regions: ['All Coastal States'],
      seasonal_availability: [],
      regulations: {
        size_limit: 0,
        seasonal_ban: { start_date: '01-01', end_date: '12-31' },
        protected_status: true,
        catch_limit: 0,
      },
      market_info: {
        category: 'banned',
        average_price: 0,
        price_trends: [],
      },
      sustainability: {
        conservation_status: 'Critically Endangered',
        reproduction_season: 'Year-round',
        population_trend: 'critical',
      },
      images: [],
      description: 'Completely banned due to critically endangered status.',
      identification_tips: ['Large size', 'Dark spots', 'Thick lips'],
    },
    {
      _id: '2',
      common_name: 'Humphead Wrasse',
      scientific_name: 'Cheilinus undulatus',
      local_names: {
        hindi: 'हम्पहेड रास',
        tamil: 'ஹம்ப்ஹெட் ராஸ்',
        malayalam: 'ഹംപ്ഹെഡ് റാസ്',
      },
      regions: ['All Coastal States'],
      seasonal_availability: [],
      regulations: {
        size_limit: 0,
        seasonal_ban: { start_date: '01-01', end_date: '12-31' },
        protected_status: true,
        catch_limit: 0,
      },
      market_info: {
        category: 'banned',
        average_price: 0,
        price_trends: [],
      },
      sustainability: {
        conservation_status: 'Endangered',
        reproduction_season: 'Year-round',
        population_trend: 'critical',
      },
      images: [],
      description: 'Banned due to endangered status and slow reproduction.',
      identification_tips: ['Prominent hump', 'Blue-green color', 'Large size'],
    },
  ];

  // Mock seasonal bans
  const mockSeasonalBans = [
    {
      id: '1',
      species: 'Pomfret',
      ban_period: 'May 1 - July 31',
      reason: 'Breeding season',
      status: 'active',
      days_remaining: 45,
    },
    {
      id: '2',
      species: 'Kingfish',
      ban_period: 'June 1 - July 31',
      reason: 'Spawning season',
      status: 'upcoming',
      days_remaining: 15,
    },
    {
      id: '3',
      species: 'Sardine',
      ban_period: 'April 1 - May 31',
      reason: 'Breeding season',
      status: 'ended',
      days_remaining: 0,
    },
  ];

  useEffect(() => {
    setBannedSpecies(mockBannedSpecies);
    setSeasonalBans(mockSeasonalBans);
  }, []);

  const getConservationColor = (status: string) => {
    switch (status) {
      case 'Critically Endangered': return BeachTheme.colors.error;
      case 'Endangered': return BeachTheme.colors.warning;
      case 'Vulnerable': return BeachTheme.colors.info;
      case 'Near Threatened': return BeachTheme.colors.sunsetOrange;
      case 'Least Concern': return BeachTheme.colors.success;
      default: return BeachTheme.colors.gray;
    }
  };

  const getPopulationTrendColor = (trend: string) => {
    switch (trend) {
      case 'critical': return BeachTheme.colors.error;
      case 'declining': return BeachTheme.colors.warning;
      case 'stable': return BeachTheme.colors.info;
      case 'increasing': return BeachTheme.colors.success;
      default: return BeachTheme.colors.gray;
    }
  };

  const getBanStatusColor = (status: string) => {
    switch (status) {
      case 'active': return BeachTheme.colors.error;
      case 'upcoming': return BeachTheme.colors.warning;
      case 'ended': return BeachTheme.colors.success;
      default: return BeachTheme.colors.gray;
    }
  };

  const renderComplianceTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Sustainability Score */}
      <View style={styles.section}>
        <View style={styles.scoreCard}>
          <LinearGradient
            colors={BeachTheme.gradients.ocean}
            style={styles.scoreGradient}
          >
            <Text style={styles.scoreTitle}>Your Sustainability Score</Text>
            <Text style={styles.scoreValue}>{sustainabilityScore}/100</Text>
            <Text style={styles.scoreDescription}>
              Great job! You're following sustainable fishing practices.
            </Text>
          </LinearGradient>
        </View>
      </View>

      {/* Seasonal Bans */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Seasonal Bans</Text>
        {seasonalBans.map((ban) => (
          <View key={ban.id} style={styles.banCard}>
            <View style={styles.banHeader}>
              <Text style={styles.banSpecies}>{ban.species}</Text>
              <View style={[
                styles.banStatus,
                { backgroundColor: getBanStatusColor(ban.status) + '20' }
              ]}>
                <Text style={[
                  styles.banStatusText,
                  { color: getBanStatusColor(ban.status) }
                ]}>
                  {ban.status.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.banPeriod}>{ban.ban_period}</Text>
            <Text style={styles.banReason}>Reason: {ban.reason}</Text>
            {ban.status === 'active' && (
              <Text style={styles.banDaysRemaining}>
                {ban.days_remaining} days remaining
              </Text>
            )}
            {ban.status === 'upcoming' && (
              <Text style={styles.banDaysRemaining}>
                Starts in {ban.days_remaining} days
              </Text>
            )}
          </View>
        ))}
      </View>

      {/* Size Restrictions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Size Restrictions</Text>
        <View style={styles.restrictionsCard}>
          <Text style={styles.restrictionsTitle}>Minimum Size Limits</Text>
          <View style={styles.restrictionItem}>
            <Text style={styles.restrictionSpecies}>Pomfret</Text>
            <Text style={styles.restrictionSize}>20 cm minimum</Text>
          </View>
          <View style={styles.restrictionItem}>
            <Text style={styles.restrictionSpecies}>Kingfish</Text>
            <Text style={styles.restrictionSize}>50 cm minimum</Text>
          </View>
          <View style={styles.restrictionItem}>
            <Text style={styles.restrictionSpecies}>Sardine</Text>
            <Text style={styles.restrictionSize}>15 cm minimum</Text>
          </View>
          <View style={styles.restrictionItem}>
            <Text style={styles.restrictionSpecies}>Mackerel</Text>
            <Text style={styles.restrictionSize}>25 cm minimum</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderEducationTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Banned Species Guide */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Protected Species Guide</Text>
        <Text style={styles.sectionDescription}>
          These species are completely banned from fishing. Please release immediately if caught.
        </Text>
        {bannedSpecies.map((species) => (
          <View key={species._id} style={styles.speciesCard}>
            <View style={styles.speciesHeader}>
              <Text style={styles.speciesName}>{species.common_name}</Text>
              <View style={[
                styles.conservationStatus,
                { backgroundColor: getConservationColor(species.sustainability.conservation_status) + '20' }
              ]}>
                <Text style={[
                  styles.conservationStatusText,
                  { color: getConservationColor(species.sustainability.conservation_status) }
                ]}>
                  {species.sustainability.conservation_status}
                </Text>
              </View>
            </View>
            <Text style={styles.scientificName}>{species.scientific_name}</Text>
            <Text style={styles.speciesDescription}>{species.description}</Text>
            
            <View style={styles.identificationSection}>
              <Text style={styles.identificationTitle}>Identification Tips:</Text>
              {species.identification_tips.map((tip, index) => (
                <Text key={index} style={styles.identificationTip}>
                  • {tip}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Sustainable Practices */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sustainable Fishing Practices</Text>
        <View style={styles.practiceCard}>
          <Ionicons name="fish" size={24} color={BeachTheme.colors.oceanBlue} />
          <View style={styles.practiceContent}>
            <Text style={styles.practiceTitle}>Use Selective Gear</Text>
            <Text style={styles.practiceDescription}>
              Use nets with appropriate mesh sizes to avoid catching juvenile fish.
            </Text>
          </View>
        </View>
        
        <View style={styles.practiceCard}>
          <Ionicons name="time" size={24} color={BeachTheme.colors.oceanBlue} />
          <View style={styles.practiceContent}>
            <Text style={styles.practiceTitle}>Respect Breeding Seasons</Text>
            <Text style={styles.practiceDescription}>
              Avoid fishing during breeding seasons to allow fish populations to recover.
            </Text>
          </View>
        </View>
        
        <View style={styles.practiceCard}>
          <Ionicons name="shield-checkmark" size={24} color={BeachTheme.colors.oceanBlue} />
          <View style={styles.practiceContent}>
            <Text style={styles.practiceTitle}>Release Protected Species</Text>
            <Text style={styles.practiceDescription}>
              Immediately release any protected or undersized fish back to the sea.
            </Text>
          </View>
        </View>
        
        <View style={styles.practiceCard}>
          <Ionicons name="leaf" size={24} color={BeachTheme.colors.oceanBlue} />
          <View style={styles.practiceContent}>
            <Text style={styles.practiceTitle}>Avoid Overfishing</Text>
            <Text style={styles.practiceDescription}>
              Don't exceed daily catch limits and avoid fishing in the same area repeatedly.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderAnalyticsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Population Trends */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Fish Population Trends</Text>
        <View style={styles.trendsGrid}>
          <View style={styles.trendCard}>
            <Text style={styles.trendSpecies}>Pomfret</Text>
            <View style={styles.trendIndicator}>
              <Ionicons name="trending-up" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.trendText}>Stable</Text>
            </View>
            <Text style={styles.trendDescription}>Population is stable</Text>
          </View>
          
          <View style={styles.trendCard}>
            <Text style={styles.trendSpecies}>Kingfish</Text>
            <View style={styles.trendIndicator}>
              <Ionicons name="trending-down" size={20} color={BeachTheme.colors.warning} />
              <Text style={styles.trendText}>Declining</Text>
            </View>
            <Text style={styles.trendDescription}>Needs conservation</Text>
          </View>
          
          <View style={styles.trendCard}>
            <Text style={styles.trendSpecies}>Sardine</Text>
            <View style={styles.trendIndicator}>
              <Ionicons name="trending-up" size={20} color={BeachTheme.colors.success} />
              <Text style={styles.trendText}>Increasing</Text>
            </View>
            <Text style={styles.trendDescription}>Good recovery</Text>
          </View>
          
          <View style={styles.trendCard}>
            <Text style={styles.trendSpecies}>Mackerel</Text>
            <View style={styles.trendIndicator}>
              <Ionicons name="remove" size={20} color={BeachTheme.colors.info} />
              <Text style={styles.trendText}>Stable</Text>
            </View>
            <Text style={styles.trendDescription}>Population is stable</Text>
          </View>
        </View>
      </View>

      {/* Conservation Impact */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Conservation Impact</Text>
        <View style={styles.impactCard}>
          <LinearGradient
            colors={BeachTheme.gradients.seafoam}
            style={styles.impactGradient}
          >
            <Text style={styles.impactTitle}>Fish Saved This Month</Text>
            <Text style={styles.impactValue}>24</Text>
            <Text style={styles.impactDescription}>
              By following size limits and seasonal bans
            </Text>
          </LinearGradient>
        </View>
        
        <View style={styles.impactStats}>
          <View style={styles.impactStat}>
            <Text style={styles.impactStatValue}>15</Text>
            <Text style={styles.impactStatLabel}>Protected Species Released</Text>
          </View>
          <View style={styles.impactStat}>
            <Text style={styles.impactStatValue}>8</Text>
            <Text style={styles.impactStatLabel}>Undersized Fish Released</Text>
          </View>
          <View style={styles.impactStat}>
            <Text style={styles.impactStatValue}>1</Text>
            <Text style={styles.impactStatLabel}>Breeding Season Respected</Text>
          </View>
        </View>
      </View>

      {/* Recommendations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI Recommendations</Text>
        <View style={styles.recommendationCard}>
          <Ionicons name="bulb" size={20} color={BeachTheme.colors.sunsetOrange} />
          <Text style={styles.recommendationText}>
            Consider fishing in deeper waters (30-50m) to avoid juvenile fish in shallow areas.
          </Text>
        </View>
        
        <View style={styles.recommendationCard}>
          <Ionicons name="time" size={20} color={BeachTheme.colors.sunsetOrange} />
          <Text style={styles.recommendationText}>
            Kingfish breeding season starts in 15 days. Plan your fishing accordingly.
          </Text>
        </View>
        
        <View style={styles.recommendationCard}>
          <Ionicons name="location" size={20} color={BeachTheme.colors.sunsetOrange} />
          <Text style={styles.recommendationText}>
            Try fishing 2km north of your usual spot to reduce pressure on local fish populations.
          </Text>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <Header title="Sustainability" />
      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'compliance' && styles.activeTab]}
          onPress={() => setActiveTab('compliance')}
        >
          <Ionicons 
            name="shield-checkmark" 
            size={20} 
            color={activeTab === 'compliance' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'compliance' && styles.activeTabText]}>
            Compliance
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'education' && styles.activeTab]}
          onPress={() => setActiveTab('education')}
        >
          <Ionicons 
            name="book" 
            size={20} 
            color={activeTab === 'education' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'education' && styles.activeTabText]}>
            Education
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'analytics' && styles.activeTab]}
          onPress={() => setActiveTab('analytics')}
        >
          <Ionicons 
            name="analytics" 
            size={20} 
            color={activeTab === 'analytics' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'analytics' && styles.activeTabText]}>
            Analytics
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'compliance' && renderComplianceTab()}
      {activeTab === 'education' && renderEducationTab()}
      {activeTab === 'analytics' && renderAnalyticsTab()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    paddingHorizontal: BeachTheme.spacing.sm,
    paddingVertical: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.sm,
    paddingHorizontal: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.md,
  },
  activeTab: {
    backgroundColor: BeachTheme.colors.lightSand,
  },
  tabText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  activeTabText: {
    color: BeachTheme.colors.oceanBlue,
    fontWeight: '500',
  },
  tabContent: {
    flex: 1,
    padding: BeachTheme.spacing.md,
  },
  section: {
    marginBottom: BeachTheme.spacing.lg,
  },
  sectionTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  sectionDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.md,
    lineHeight: 20,
  },
  scoreCard: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.md,
  },
  scoreGradient: {
    padding: BeachTheme.spacing.lg,
    alignItems: 'center',
  },
  scoreTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.white,
    marginBottom: BeachTheme.spacing.sm,
  },
  scoreValue: {
    fontSize: BeachTheme.typography.fontSize.xxxl,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginBottom: BeachTheme.spacing.sm,
  },
  scoreDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  banCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    ...BeachTheme.shadows.sm,
  },
  banHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  banSpecies: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  banStatus: {
    paddingVertical: BeachTheme.spacing.xs,
    paddingHorizontal: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.md,
  },
  banStatusText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    fontWeight: 'bold',
  },
  banPeriod: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.oceanBlue,
    marginBottom: BeachTheme.spacing.xs,
  },
  banReason: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  banDaysRemaining: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.warning,
    fontWeight: '500',
  },
  restrictionsCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  restrictionsTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.md,
  },
  restrictionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: BeachTheme.colors.lightGray,
  },
  restrictionSpecies: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
  },
  restrictionSize: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.oceanBlue,
  },
  speciesCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  speciesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.sm,
  },
  speciesName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  conservationStatus: {
    paddingVertical: BeachTheme.spacing.xs,
    paddingHorizontal: BeachTheme.spacing.sm,
    borderRadius: BeachTheme.borderRadius.md,
  },
  conservationStatusText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    fontWeight: 'bold',
  },
  scientificName: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    fontStyle: 'italic',
    marginBottom: BeachTheme.spacing.sm,
  },
  speciesDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.sm,
    lineHeight: 20,
  },
  identificationSection: {
    marginTop: BeachTheme.spacing.sm,
  },
  identificationTitle: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  identificationTip: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginBottom: BeachTheme.spacing.xs,
  },
  practiceCard: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  practiceContent: {
    flex: 1,
    marginLeft: BeachTheme.spacing.md,
  },
  practiceTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  practiceDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    lineHeight: 18,
  },
  trendsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  trendCard: {
    width: (width - BeachTheme.spacing.md * 2 - BeachTheme.spacing.sm) / 2,
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    alignItems: 'center',
    ...BeachTheme.shadows.sm,
  },
  trendSpecies: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.sm,
  },
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  trendText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.xs,
  },
  trendDescription: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
  },
  impactCard: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: BeachTheme.spacing.md,
    ...BeachTheme.shadows.md,
  },
  impactGradient: {
    padding: BeachTheme.spacing.lg,
    alignItems: 'center',
  },
  impactTitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.white,
    marginBottom: BeachTheme.spacing.sm,
  },
  impactValue: {
    fontSize: BeachTheme.typography.fontSize.xxxl,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginBottom: BeachTheme.spacing.sm,
  },
  impactDescription: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.white,
    opacity: 0.9,
    textAlign: 'center',
  },
  impactStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  impactStat: {
    alignItems: 'center',
  },
  impactStatValue: {
    fontSize: BeachTheme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: BeachTheme.colors.oceanBlue,
  },
  impactStatLabel: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
    marginTop: BeachTheme.spacing.xs,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.sm,
    alignItems: 'flex-start',
    ...BeachTheme.shadows.sm,
  },
  recommendationText: {
    flex: 1,
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.sm,
    lineHeight: 18,
  },
});

export default SustainabilityScreen;
