import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDI2jwh2WCIfl_p2SLiDv0aPfZj9r4E7Uo",
  authDomain: "connect-7e501.firebaseapp.com",
  databaseURL: "https://connect-7e501-default-rtdb.firebaseio.com",
  projectId: "connect-7e501",
  storageBucket: "connect-7e501.firebasestorage.app",
  messagingSenderId: "293934666838",
  appId: "1:293934666838:web:864a2745c12fda38d697f7",
  measurementId: "G-PSNHTQ4350"
};

// Validate Firebase Config
const isFirebaseConfigValid = Object.values(firebaseConfig).every(value => value && value !== 'undefined');

if (!isFirebaseConfigValid) {
  console.warn('⚠️ Firebase configuration is incomplete. Please check your .env file.');
  console.warn('Required variables: REACT_APP_FIREBASE_API_KEY, REACT_APP_FIREBASE_AUTH_DOMAIN, REACT_APP_FIREBASE_PROJECT_ID, REACT_APP_FIREBASE_STORAGE_BUCKET, REACT_APP_FIREBASE_MESSAGING_SENDER_ID, REACT_APP_FIREBASE_APP_ID, REACT_APP_FIREBASE_DATABASE_URL');
}

// Initialize Firebase
let app;
let auth;
let database;

try {
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase App initialized successfully');
  
  // Initialize Firebase Authentication and get a reference to the service
  auth = getAuth(app);
  console.log('✅ Firebase Auth initialized successfully');
  
  // Initialize Firebase Realtime Database with error handling
  database = getDatabase(app);
  console.log('✅ Firebase Database initialized successfully');
  
} catch (error) {
  console.error('❌ Firebase initialization error:', error);
  console.error('Error details:', {
    code: error.code,
    message: error.message
  });
}

// Set persistence to LOCAL so user stays logged in
if (auth) {
  setPersistence(auth, browserLocalPersistence).catch(err => {
    console.warn('Could not set persistence:', err.message);
  });
}

export {
  auth,
  database,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
};
