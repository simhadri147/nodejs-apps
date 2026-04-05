import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// ⚠️ REPLACE THESE WITH YOUR ACTUAL FIREBASE WEB APP CONFIG ⚠️
// You can get this from Firebase Console -> Project Settings -> General -> Web App
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
