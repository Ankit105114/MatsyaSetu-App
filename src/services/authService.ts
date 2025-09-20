import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
    state: string;
    district: string;
  };
  preferences?: {
    fishingExperience: 'beginner' | 'intermediate' | 'expert';
    preferredSpecies: string[];
    notificationSettings: {
      weather: boolean;
      community: boolean;
      emergency: boolean;
    };
  };
  createdAt: Date;
  lastLoginAt: Date;
}

class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private authStateListeners: Array<(user: User | null) => void> = [];
  private isInitialized: boolean = false;

  private constructor() {
    this.initializeAuth();
  }

  private async initializeAuth() {
    try {
      // Check if auth is available
      if (!auth) {
        console.warn('Firebase Auth is not available');
        this.isInitialized = true;
        return;
      }

      // Listen to auth state changes
      onAuthStateChanged(auth, async (user) => {
        this.currentUser = user;
        this.authStateListeners.forEach(listener => listener(user));
        
        if (user) {
          // Update last login time
          await this.updateLastLogin(user.uid);
        }
      });
      
      this.isInitialized = true;
    } catch (error) {
      console.error('Auth initialization error:', error);
      this.isInitialized = true;
    }
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Check if auth is ready
  public isAuthReady(): boolean {
    return this.isInitialized && auth !== null;
  }

  // Sign up with email and password
  async signUp(email: string, password: string, displayName: string): Promise<UserProfile> {
    if (!this.isAuthReady()) {
      throw new Error('Firebase Auth is not available');
    }
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update display name
      await updateProfile(user, { displayName });

      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        displayName,
        photoURL: user.photoURL || undefined,
        phoneNumber: user.phoneNumber || undefined,
        preferences: {
          fishingExperience: 'beginner',
          preferredSpecies: [],
          notificationSettings: {
            weather: true,
            community: true,
            emergency: true
          }
        },
        createdAt: new Date(),
        lastLoginAt: new Date()
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);

      return userProfile;
    } catch (error) {
      console.error('Sign up error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Sign in with email and password
  async signIn(email: string, password: string): Promise<UserProfile> {
    if (!this.isAuthReady()) {
      throw new Error('Firebase Auth is not available');
    }
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Get user profile from Firestore
      const userProfile = await this.getUserProfile(user.uid);
      if (!userProfile) {
        throw new Error('User profile not found');
      }
      return userProfile;
    } catch (error) {
      console.error('Sign in error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Sign in with Google
  async signInWithGoogle(googleCredential: any): Promise<UserProfile> {
    if (!this.isAuthReady()) {
      throw new Error('Firebase Auth is not available');
    }
    
    try {
      const credential = GoogleAuthProvider.credential(googleCredential.idToken);
      const userCredential = await signInWithCredential(auth, credential);
      const user = userCredential.user;

      // Check if user profile exists, create if not
      let userProfile = await this.getUserProfile(user.uid);
      if (!userProfile) {
        userProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          phoneNumber: user.phoneNumber || undefined,
          preferences: {
            fishingExperience: 'beginner',
            preferredSpecies: [],
            notificationSettings: {
              weather: true,
              community: true,
              emergency: true
            }
          },
          createdAt: new Date(),
          lastLoginAt: new Date()
        };

        await setDoc(doc(db, 'users', user.uid), userProfile);
      }

      return userProfile;
    } catch (error) {
      console.error('Google sign in error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    if (!this.isAuthReady()) {
      throw new Error('Firebase Auth is not available');
    }
    
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Get user profile from Firestore
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        return userDoc.data() as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  // Update user profile
  async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
    try {
      await setDoc(doc(db, 'users', uid), updates, { merge: true });
    } catch (error) {
      console.error('Update user profile error:', error);
      throw error;
    }
  }

  // Update last login time
  private async updateLastLogin(uid: string): Promise<void> {
    try {
      await setDoc(doc(db, 'users', uid), { lastLoginAt: new Date() }, { merge: true });
    } catch (error) {
      console.error('Update last login error:', error);
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<void> {
    if (!this.isAuthReady()) {
      throw new Error('Firebase Auth is not available');
    }
    
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Reset password error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Listen to auth state changes
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.authStateListeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  // Get Firebase Auth token for backend requests
  async getAuthToken(): Promise<string | null> {
    if (!this.isAuthReady()) {
      return null;
    }
    
    try {
      if (this.currentUser) {
        return await this.currentUser.getIdToken();
      }
      return null;
    } catch (error) {
      console.error('Get auth token error:', error);
      return null;
    }
  }

  // Handle authentication errors
  private handleAuthError(error: any): Error {
    let message = 'An authentication error occurred';
    
    if (error.code) {
      switch (error.code) {
        case 'auth/user-not-found':
          message = 'No user found with this email address';
          break;
        case 'auth/wrong-password':
          message = 'Incorrect password';
          break;
        case 'auth/email-already-in-use':
          message = 'An account with this email already exists';
          break;
        case 'auth/weak-password':
          message = 'Password should be at least 6 characters';
          break;
        case 'auth/invalid-email':
          message = 'Invalid email address';
          break;
        case 'auth/too-many-requests':
          message = 'Too many failed attempts. Please try again later';
          break;
        case 'auth/network-request-failed':
          message = 'Network error. Please check your connection';
          break;
        default:
          message = error.message || message;
      }
    }
    
    return new Error(message);
  }
}

export default AuthService.getInstance();
