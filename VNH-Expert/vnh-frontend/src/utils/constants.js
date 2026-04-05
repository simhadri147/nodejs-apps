import { Platform } from 'react-native';

export const COLORS = {
  primary: '#1E40AF', // Professional Blue
  warning: '#D97706', // Pending Amber
  danger: '#DC2626', // Rejected Red
  success: '#059669', // Verified Green
  background: '#F9FAFB',
  surface: '#ffffff',
  text: {
    primary: '#111827',
    secondary: '#374151',
    inverse: '#ffffff',
  },
  neutral: {
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
  }
};

/** VNH Expert API (vnh-backend). Use a different port than Virtual Net Hub main API (typically 5000). */
export const API_URL = Platform.select({
  web: 'http://localhost:5001/api/expert',
  android: 'http://10.61.8.151:5001/api/expert',
  default: 'http://10.61.8.151:5001/api/expert',
});
