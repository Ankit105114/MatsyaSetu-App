import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BeachTheme } from '../constants/theme';
import AuthService, { UserProfile } from '../services/authService';

interface AuthScreenProps {
  onAuthSuccess: (user: UserProfile) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Listen for auth state changes
    const authService = AuthService.getInstance();
    const unsubscribe = authService.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const userProfile = await authService.getUserProfile(user.uid);
          if (userProfile) {
            onAuthSuccess(userProfile);
          }
        } catch (error) {
          console.error('Error getting user profile:', error);
        }
      }
    });

    return unsubscribe;
  }, [onAuthSuccess]);

  const handleSignUp = async () => {
    if (!email || !password || !displayName) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const authService = AuthService.getInstance();
      const userProfile = await authService.signUp(email, password, displayName);
      onAuthSuccess(userProfile);
    } catch (error) {
      Alert.alert('Sign Up Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in email and password');
      return;
    }

    try {
      setLoading(true);
      const authService = AuthService.getInstance();
      const userProfile = await authService.signIn(email, password);
      onAuthSuccess(userProfile);
    } catch (error) {
      Alert.alert('Sign In Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    try {
      const authService = AuthService.getInstance();
      await authService.resetPassword(email);
      Alert.alert('Success', 'Password reset email sent!');
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={[BeachTheme.colors.oceanBlue, BeachTheme.colors.seafoamGreen]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Ionicons name="fish" size={60} color={BeachTheme.colors.white} />
            <Text style={styles.title}>MatsyaSetu</Text>
            <Text style={styles.subtitle}>Your AI-Powered Fishing Companion</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tab, isLogin && styles.activeTab]}
                onPress={() => setIsLogin(true)}
              >
                <Text style={[styles.tabText, isLogin && styles.activeTabText]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, !isLogin && styles.activeTab]}
                onPress={() => setIsLogin(false)}
              >
                <Text style={[styles.tabText, !isLogin && styles.activeTabText]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              {!isLogin && (
                <View style={styles.inputContainer}>
                  <Ionicons name="person" size={20} color={BeachTheme.colors.gray} />
                  <TextInput
                    style={styles.input}
                    placeholder="Full Name"
                    value={displayName}
                    onChangeText={setDisplayName}
                    autoCapitalize="words"
                  />
                </View>
              )}

              <View style={styles.inputContainer}>
                <Ionicons name="mail" size={20} color={BeachTheme.colors.gray} />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color={BeachTheme.colors.gray} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={isLogin ? handleSignIn : handleSignUp}
                disabled={loading}
              >
                <LinearGradient
                  colors={[BeachTheme.colors.sunsetOrange, BeachTheme.colors.coral]}
                  style={styles.submitButtonGradient}
                >
                  {loading ? (
                    <ActivityIndicator color={BeachTheme.colors.white} />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {isLogin ? 'Sign In' : 'Sign Up'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {isLogin && (
                <TouchableOpacity
                  style={styles.forgotPassword}
                  onPress={handleForgotPassword}
                >
                  <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: BeachTheme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: BeachTheme.spacing.xl,
  },
  title: {
    fontSize: BeachTheme.typography.fontSize.xxl,
    fontWeight: 'bold',
    color: BeachTheme.colors.white,
    marginTop: BeachTheme.spacing.sm,
  },
  subtitle: {
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.white,
    opacity: 0.9,
    textAlign: 'center',
    marginTop: BeachTheme.spacing.xs,
  },
  formContainer: {
    backgroundColor: BeachTheme.colors.white,
    borderRadius: BeachTheme.borderRadius.lg,
    padding: BeachTheme.spacing.lg,
    ...BeachTheme.shadows.lg,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: BeachTheme.spacing.lg,
    backgroundColor: BeachTheme.colors.lightGray,
    borderRadius: BeachTheme.borderRadius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: BeachTheme.spacing.sm,
    alignItems: 'center',
    borderRadius: BeachTheme.borderRadius.sm,
  },
  activeTab: {
    backgroundColor: BeachTheme.colors.white,
    ...BeachTheme.shadows.sm,
  },
  tabText: {
    fontSize: BeachTheme.typography.fontSize.md,
    fontWeight: '500',
    color: BeachTheme.colors.gray,
  },
  activeTabText: {
    color: BeachTheme.colors.oceanBlue,
  },
  form: {
    gap: BeachTheme.spacing.md,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BeachTheme.colors.lightGray,
    borderRadius: BeachTheme.borderRadius.md,
    paddingHorizontal: BeachTheme.spacing.md,
    paddingVertical: BeachTheme.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: BeachTheme.typography.fontSize.md,
    color: BeachTheme.colors.darkGray,
    marginLeft: BeachTheme.spacing.sm,
  },
  submitButton: {
    borderRadius: BeachTheme.borderRadius.lg,
    overflow: 'hidden',
    marginTop: BeachTheme.spacing.md,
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
  forgotPassword: {
    alignItems: 'center',
    marginTop: BeachTheme.spacing.sm,
  },
  forgotPasswordText: {
    fontSize: BeachTheme.typography.fontSize.sm,
    color: BeachTheme.colors.oceanBlue,
    textDecorationLine: 'underline',
  },
});

export default AuthScreen;
