import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyC7-YIPjDX4uZK9mLf-_mKmEAbRoLeCFzE",
  authDomain: "matsyasetu-app.firebaseapp.com",
  databaseURL: "https://matsyasetu-app-default-rtdb.firebaseio.com",
  projectId: "matsyasetu-app",
  storageBucket: "matsyasetu-app.firebasestorage.app",
  messagingSenderId: "818627033635",
  appId: "1:818627033635:web:e488c686454e4c93ed4f96",
  measurementId: "G-XC3LGN4SZ7"
};

// Initialize Firebase (avoid duplicate initialization)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth with proper error handling
let auth: any;
try {
  // Check if auth is already initialized
  const existingAuth = getAuth(app);
  auth = existingAuth;
} catch (error) {
  try {
    // Try to initialize with persistence
    auth = initializeAuth(app);
  } catch (initError) {
    console.error('Firebase Auth initialization error:', initError);
    // Create a mock auth object if initialization fails
    auth = null;
  }
}

// Initialize Firestore
let db: any;
try {
  db = getFirestore(app);
} catch (error) {
  console.error('Firestore initialization error:', error);
  db = null;
}

// Initialize Storage
let storage: any;
try {
  storage = getStorage(app);
} catch (error) {
  console.error('Storage initialization error:', error);
  storage = null;
}

// Initialize Realtime Database
let database: any;
try {
  database = getDatabase(app);
} catch (error) {
  console.error('Database initialization error:', error);
  database = null;
}

export { auth, db, storage, database };
export default app;
