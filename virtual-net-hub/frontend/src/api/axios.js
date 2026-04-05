import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Same machine as Metro (Expo Go) — avoids hardcoding a stale LAN IP. */
function resolveDevHost() {
  const raw =
    Constants.expoGoConfig?.debuggerHost ??
    Constants.manifest2?.extra?.expoGo?.debuggerHost ??
    Constants.expoConfig?.hostUri;
  if (typeof raw === 'string' && raw.length > 0) {
    return raw.split(':')[0];
  }
  return null;
}

const host = resolveDevHost();
const API_URL =
  Platform.OS === 'web'
    ? 'http://localhost:5000/api'
    : host
      ? `http://${host}:5000/api`
      : 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
  try {
    const userId = await AsyncStorage.getItem('user-id');
    if (userId) {
      config.headers['user-id'] = userId;
    }
  } catch (err) {
    console.warn('Axios Interceptor Async Error:', err);
  }
  return config;
});

export default api;
