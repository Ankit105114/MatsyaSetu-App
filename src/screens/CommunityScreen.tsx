import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import Header from '../components/Header';
import { ChatRoom, ChatMessage, CommunityHotspot } from '../types';
import ApiService from '../services/apiService';
import LocationService from '../services/locationService';
import FirebaseService from '../services/firebaseService';

const { width } = Dimensions.get('window');

interface CommunityScreenProps {
  navigation?: any;
}

const CommunityScreen: React.FC<CommunityScreenProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'hotspots'>('chat');
  const [selectedChat, setSelectedChat] = useState<'all_india' | 'location_wise'>('all_india');
  const [showHotspotModal, setShowHotspotModal] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [hotspots, setHotspots] = useState<CommunityHotspot[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<any>(null);

  const apiService = ApiService.getInstance();
  const locationService = LocationService.getInstance();

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      setIsLoading(true);
      
      // Get current location
      const location = await locationService.getCurrentLocation();
      if (location) {
        setCurrentLocation(location);
        
        // Load nearby hotspots
        await loadHotspots(location.latitude, location.longitude);
      }
      
      // Load chat messages
      await loadChatMessages();
      
    } catch (error) {
      console.error('Error initializing data:', error);
      Alert.alert('Error', 'Failed to load community data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadHotspots = async (latitude: number, longitude: number) => {
    try {
      const response = await apiService.getCommunityHotspots({
        latitude,
        longitude,
        radius: 25 // 25km radius
      });
      if (response.success && response.data?.hotspots) {
        setHotspots(response.data.hotspots);
      }
    } catch (error) {
      console.error('Error loading hotspots:', error);
    }
  };

  const loadChatMessages = async () => {
    try {
      // For now, use mock data - in real app, you'd have a chat API
      setChatMessages(mockMessages);
    } catch (error) {
      console.error('Error loading chat messages:', error);
    }
  };

  // Mock chat messages
  const mockMessages: ChatMessage[] = [
    {
      id: '1',
      user_id: 'user1',
      content: 'Great catch today near Mangalore port! Found some big pomfret.',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      type: 'text',
    },
    {
      id: '2',
      user_id: 'user2',
      content: 'Weather looks good for tomorrow. Planning to go out early morning.',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      type: 'text',
    },
    {
      id: '3',
      user_id: 'user3',
      content: 'Anyone know the current market price for kingfish in Kochi?',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      type: 'text',
    },
    {
      id: '4',
      user_id: 'user4',
      content: '₹380-400 per kg in Kochi market today',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      type: 'text',
    },
  ];

  // Live hotspots will be fetched from API

  useEffect(() => {
    fetchLiveData();
  }, []);

  const fetchLiveData = async () => {
    try {
      setIsLoading(true);
      const firebaseService = FirebaseService.getInstance();
      
      // Get current location to filter hotspots by state
      const location = await locationService.getCurrentLocation();
      if (location) {
        const state = getStateFromLocation(location);
        const hotspots = await firebaseService.getHotspotsByState(state);
        setHotspots(hotspots);
      } else {
        // If no location, get all hotspots
        const hotspots = await firebaseService.getHotspots();
        setHotspots(hotspots);
      }
    } catch (error) {
      console.error('Error fetching live data:', error);
      setHotspots([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStateFromLocation = (location: any): string => {
    const { latitude, longitude } = location;
    
    if (latitude > 20 && latitude < 25 && longitude > 68 && longitude < 75) return 'Gujarat';
    if (latitude > 15 && latitude < 20 && longitude > 72 && longitude < 77) return 'Maharashtra';
    if (latitude > 8 && latitude < 13 && longitude > 74 && longitude < 78) return 'Kerala';
    if (latitude > 8 && latitude < 14 && longitude > 76 && longitude < 81) return 'Tamil Nadu';
    if (latitude > 12 && latitude < 20 && longitude > 77 && longitude < 85) return 'Andhra Pradesh';
    if (latitude > 11 && latitude < 19 && longitude > 74 && longitude < 78) return 'Karnataka';
    if (latitude > 14 && latitude < 16 && longitude > 73 && longitude < 75) return 'Goa';
    if (latitude > 17 && latitude < 23 && longitude > 81 && longitude < 88) return 'Odisha';
    if (latitude > 21 && latitude < 27 && longitude > 85 && longitude < 90) return 'West Bengal';
    
    return 'Maharashtra'; // Default to Maharashtra
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      user_id: 'current_user',
      content: newMessage.trim(),
      timestamp: new Date(),
      type: 'text',
    };

    setChatMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const handleAddHotspot = () => {
    setShowHotspotModal(true);
  };

  const handleReportHotspot = (hotspotId: string) => {
    Alert.alert(
      'Report Hotspot',
      'Are you sure you want to report this hotspot as inappropriate?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Report', 
          style: 'destructive',
          onPress: () => {
            // Implement hotspot reporting
            console.log('Hotspot reported:', hotspotId);
          }
        },
      ]
    );
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return BeachTheme.colors.success;
      case 'good': return BeachTheme.colors.info;
      case 'average': return BeachTheme.colors.warning;
      case 'poor': return BeachTheme.colors.error;
      default: return BeachTheme.colors.gray;
    }
  };

  const renderChatTab = () => (
    <View style={styles.chatContainer}>
      {/* Chat Selection */}
      <View style={styles.chatSelector}>
        <TouchableOpacity
          style={[
            styles.chatOption,
            selectedChat === 'all_india' && styles.selectedChatOption,
          ]}
          onPress={() => setSelectedChat('all_india')}
        >
          <Text style={[
            styles.chatOptionText,
            selectedChat === 'all_india' && styles.selectedChatOptionText,
          ]}>
            All India
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.chatOption,
            selectedChat === 'location_wise' && styles.selectedChatOption,
          ]}
          onPress={() => setSelectedChat('location_wise')}
        >
          <Text style={[
            styles.chatOptionText,
            selectedChat === 'location_wise' && styles.selectedChatOptionText,
          ]}>
            Location-wise
          </Text>
        </TouchableOpacity>
      </View>

      {/* Chat Messages */}
      <ScrollView style={styles.messagesContainer} showsVerticalScrollIndicator={false}>
        {chatMessages.map((message) => (
          <View key={message.id} style={styles.messageContainer}>
            <View style={styles.messageBubble}>
              <Text style={styles.messageText}>{message.content}</Text>
              <Text style={styles.messageTime}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Message Input */}
      <View style={styles.messageInputContainer}>
        <TextInput
          style={styles.messageInput}
          value={newMessage}
          onChangeText={setNewMessage}
          placeholder="Type your message..."
          multiline
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
          <Ionicons name="send" size={20} color={BeachTheme.colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderHotspotsTab = () => (
    <ScrollView style={styles.hotspotsContainer} showsVerticalScrollIndicator={false}>
      {/* Add Hotspot Button */}
      <TouchableOpacity style={styles.addHotspotButton} onPress={handleAddHotspot}>
        <LinearGradient
          colors={BeachTheme.gradients.ocean}
          style={styles.addHotspotGradient}
        >
          <Ionicons name="add" size={20} color={BeachTheme.colors.white} />
          <Text style={styles.addHotspotText}>Add New Hotspot</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Hotspots List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BeachTheme.colors.sunsetOrange} />
          <Text style={styles.loadingText}>Loading hotspots...</Text>
        </View>
      ) : hotspots.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={48} color={BeachTheme.colors.gray} />
          <Text style={styles.emptyText}>No hotspots found</Text>
          <Text style={styles.emptySubtext}>Be the first to add a fishing hotspot in your area!</Text>
        </View>
      ) : (
        hotspots.map((hotspot) => (
        <View key={hotspot._id} style={styles.hotspotCard}>
          <View style={styles.hotspotHeader}>
            <View style={styles.hotspotInfo}>
              <Text style={styles.hotspotName}>{hotspot.location.name}</Text>
              <Text style={styles.hotspotLocation}>
                {hotspot.location.district}, {hotspot.location.state}
              </Text>
            </View>
            <View style={styles.hotspotRating}>
              <Ionicons name="star" size={16} color={BeachTheme.colors.sunsetOrange} />
              <Text style={styles.ratingText}>{hotspot.community_rating}</Text>
            </View>
          </View>

          <View style={styles.hotspotDetails}>
            <View style={styles.hotspotDetail}>
              <Ionicons name="people" size={14} color={BeachTheme.colors.gray} />
              <Text style={styles.hotspotDetailText}>
                {hotspot.total_reports} reports
              </Text>
            </View>
            <View style={styles.hotspotDetail}>
              <Ionicons name="time" size={14} color={BeachTheme.colors.gray} />
              <Text style={styles.hotspotDetailText}>
                {hotspot.last_verified.toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.hotspotDetail}>
              <Ionicons name="shield-checkmark" size={14} color={BeachTheme.colors.gray} />
              <Text style={styles.hotspotDetailText}>
                {Math.round(hotspot.ai_confidence_score * 100)}% confidence
              </Text>
            </View>
          </View>

          {hotspot.reports.length > 0 && (
            <View style={styles.hotspotReports}>
              <Text style={styles.reportsTitle}>Recent Reports:</Text>
              {hotspot.reports.slice(0, 2).map((report, index) => (
                <View key={index} style={styles.reportItem}>
                  <View style={[
                    styles.qualityIndicator,
                    { backgroundColor: getQualityColor(report.catch_quality) }
                  ]} />
                  <Text style={styles.reportText}>
                    {report.catch_quality} - {report.species_found.join(', ')}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.hotspotActions}>
            <TouchableOpacity style={styles.hotspotAction}>
              <Ionicons name="navigate" size={16} color={BeachTheme.colors.oceanBlue} />
              <Text style={styles.hotspotActionText}>Navigate</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.hotspotAction}>
              <Ionicons name="add-circle" size={16} color={BeachTheme.colors.seafoamGreen} />
              <Text style={styles.hotspotActionText}>Add Report</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.hotspotAction}
              onPress={() => handleReportHotspot(hotspot._id)}
            >
              <Ionicons name="flag" size={16} color={BeachTheme.colors.error} />
              <Text style={styles.hotspotActionText}>Report</Text>
            </TouchableOpacity>
          </View>
        </View>
        ))
      )}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <Header title="Community" />
      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chat' && styles.activeTab]}
          onPress={() => setActiveTab('chat')}
        >
          <Ionicons 
            name="chatbubbles" 
            size={20} 
            color={activeTab === 'chat' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'chat' && styles.activeTabText]}>
            Chat
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'hotspots' && styles.activeTab]}
          onPress={() => setActiveTab('hotspots')}
        >
          <Ionicons 
            name="location" 
            size={20} 
            color={activeTab === 'hotspots' ? BeachTheme.colors.oceanBlue : BeachTheme.colors.gray} 
          />
          <Text style={[styles.tabText, activeTab === 'hotspots' && styles.activeTabText]}>
            Hotspots
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'chat' && renderChatTab()}
      {activeTab === 'hotspots' && renderHotspotsTab()}

      {/* Add Hotspot Modal */}
      <Modal
        visible={showHotspotModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Hotspot</Text>
            <TouchableOpacity onPress={() => setShowHotspotModal(false)}>
              <Ionicons name="close" size={24} color={BeachTheme.colors.gray} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Hotspot Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter hotspot name"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Catch Quality</Text>
              <View style={styles.qualityButtons}>
                {['excellent', 'good', 'average', 'poor'].map((quality) => (
                  <TouchableOpacity
                    key={quality}
                    style={[
                      styles.qualityButton,
                      { backgroundColor: getQualityColor(quality) + '20' }
                    ]}
                  >
                    <Text style={styles.qualityButtonText}>
                      {quality.charAt(0).toUpperCase() + quality.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Species Found</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter species (comma separated)"
                multiline
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add any additional notes..."
                multiline
                numberOfLines={3}
              />
            </View>
            
            <TouchableOpacity style={styles.submitButton}>
              <LinearGradient
                colors={BeachTheme.gradients.ocean}
                style={styles.submitButtonGradient}
              >
                <Text style={styles.submitButtonText}>Add Hotspot</Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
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
  chatContainer: {
    flex: 1,
  },
  chatSelector: {
    flexDirection: 'row',
    backgroundColor: BeachTheme.colors.white,
    margin: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.xs,
    ...BeachTheme.shadows.sm,
  },
  chatOption: {
    flex: 1,
    paddingVertical: BeachTheme.spacing.sm,
    alignItems: 'center',
    borderRadius: BeachTheme.borderRadius.md,
  },
  selectedChatOption: {
    backgroundColor: BeachTheme.colors.oceanBlue,
  },
  chatOptionText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
  },
  selectedChatOptionText: {
    color: BeachTheme.colors.white,
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
    padding: BeachTheme.spacing.md,
  },
  messageContainer: {
    marginBottom: BeachTheme.spacing.sm,
  },
  messageBubble: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    maxWidth: '80%',
    ...BeachTheme.shadows.sm,
  },
  messageText: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  messageTime: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
  },
  messageInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: BeachTheme.spacing.md,
    backgroundColor: BeachTheme.colors.white,
    ...BeachTheme.shadows.sm,
  },
  messageInput: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginRight: BeachTheme.spacing.sm,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: BeachTheme.colors.oceanBlue,
    borderRadius: BeachTheme.borderRadius.round,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hotspotsContainer: {
    flex: 1,
    padding: BeachTheme.spacing.md,
  },
  addHotspotButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    marginBottom: BeachTheme.spacing.lg,
    ...BeachTheme.shadows.md,
  },
  addHotspotGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  addHotspotText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginLeft: BeachTheme.spacing.sm,
  },
  hotspotCard: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    marginBottom: BeachTheme.spacing.md,
    ...BeachTheme.shadows.sm,
  },
  hotspotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: BeachTheme.spacing.sm,
  },
  hotspotInfo: {
    flex: 1,
  },
  hotspotName: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  hotspotLocation: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.xs,
  },
  hotspotRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.xs,
  },
  hotspotDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: BeachTheme.spacing.sm,
  },
  hotspotDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hotspotDetailText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
    marginLeft: BeachTheme.spacing.xs,
  },
  hotspotReports: {
    marginBottom: BeachTheme.spacing.sm,
  },
  reportsTitle: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.xs,
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xs,
  },
  qualityIndicator: {
    width: 8,
    height: 8,
    borderRadius: BeachTheme.borderRadius.round,
    marginRight: BeachTheme.spacing.sm,
  },
  reportText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.gray,
  },
  hotspotActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  hotspotAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.sm,
    paddingHorizontal: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.md,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  hotspotActionText: {
    fontSize: BeachTheme.typography.fontSize.xs,
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.xs,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: BeachTheme.colors.lightSand,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: BeachTheme.spacing.md,
    backgroundColor: BeachTheme.colors.white,
    ...BeachTheme.shadows.sm,
  },
  modalTitle: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
  },
  modalContent: {
    flex: 1,
    padding: BeachTheme.spacing.md,
  },
  inputGroup: {
    marginBottom: BeachTheme.spacing.lg,
  },
  inputLabel: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
    marginBottom: BeachTheme.spacing.sm,
  },
  input: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.md,
    fontSize: BeachTheme.typography.fontSize.md,
    ...BeachTheme.shadows.sm,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  qualityButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: BeachTheme.spacing.sm,
  },
  qualityButton: {
    paddingVertical: BeachTheme.spacing.sm,
    paddingHorizontal: BeachTheme.spacing.md,
    borderRadius: BeachTheme.borderRadius.md,
  },
  qualityButtonText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    fontWeight: '500',
    color: BeachTheme.colors.darkGray,
  },
  submitButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    ...BeachTheme.shadows.md,
  },
  submitButtonGradient: {
    alignItems: 'center',
    paddingVertical: BeachTheme.spacing.md,
    paddingHorizontal: BeachTheme.spacing.lg,
  },
  submitButtonText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.xl,
  },
  loadingText: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.gray,
    marginTop: BeachTheme.spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: BeachTheme.spacing.xl,
  },
  emptyText: {
    fontSize: BeachTheme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: BeachTheme.colors.darkGray,
    marginTop: BeachTheme.spacing.sm,
  },
  emptySubtext: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.gray,
    textAlign: 'center',
    marginTop: BeachTheme.spacing.xs,
  },
});

export default CommunityScreen;
