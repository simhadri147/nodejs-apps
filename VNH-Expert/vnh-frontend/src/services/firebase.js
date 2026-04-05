import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBeOTeP6rc793bXGu3jo5z84nIgOIqAFnQ',
  authDomain: 'vnh-expert.firebaseapp.com',
  projectId: 'vnh-expert',
  storageBucket: 'vnh-expert.firebasestorage.app',
  messagingSenderId: '852921468588',
  appId: '1:852921468588:web:2ddff3385700b8983e8109',
  measurementId: 'G-D7LXFQNBCP',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance;
try {
  authInstance = initializeAuth(firebaseApp, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(firebaseApp);
}

export const auth = authInstance;
