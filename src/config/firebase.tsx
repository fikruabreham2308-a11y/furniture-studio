
import { initializeApp, getApps, getApp } from 'firebase/app'
import { getFunctions } from 'firebase/functions'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// =====================================
// FIREBASE CONFIGURATION
// =====================================

const firebaseConfig = {
  apiKey: 'AIzaSyAl5NpelxUPFXH1awTZOP0OMyJk5g47GAw',
  authDomain: 'furniture-studio-6ca20.firebaseapp.com',
  projectId: 'furniture-studio-6ca20',
  storageBucket: 'furniture-studio-6ca20.firebasestorage.app',
  messagingSenderId: '347045606587',
  appId: '1:347045606587:web:0945e16eccf5459f8d659e',
  measurementId: 'G-Y2FJL6L1L2',
}

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig)

// =====================================
// FIREBASE SERVICES
// =====================================

export const auth = getAuth(app)

export const db = getFirestore(app)

export const storage = getStorage(app)

// Firebase Cloud Functions
export const functions = getFunctions(app, 'us-central1')

// =====================================
// EXPORT FIREBASE APP
// =====================================

export default app
