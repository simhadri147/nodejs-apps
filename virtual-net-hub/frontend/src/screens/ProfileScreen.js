import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Text, ActivityIndicator, Alert, ScrollView, RefreshControl, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';
import ScreenWrapper from '../components/ScreenWrapper';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { colors, spacing, radius } from '../theme/theme';

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false); // Start with false for immediate UI
  const [saving, setSaving] = useState(false);
  const [errorState, setErrorState] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      setErrorState(false);
      // Ensure local 'user-id' token or auth logic passes
      const [profileRes, requestsRes] = await Promise.all([
        api.get('/users/profile'),
        api.get('/users/my-requests')
      ]);
      setProfile(profileRes.data);
      setName(profileRes.data.name || '');
      setRequests(requestsRes.data || []);
    } catch (err) {
      console.warn("Profile Load Error:", err?.response?.status || err.message);
      if (err.response && (err.response.status === 401 || err.response.status === 404)) {
         // User is not authorized or does not exist (effectively logged out)
         navigation.replace('Login');
         return;
      }
      setErrorState(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // Load profile in background without blocking UI
    setTimeout(() => {
      fetchData();
    }, 200);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const updateProfile = async () => {
    try {
      setSaving(true);
      const res = await api.put('/users/profile', { name });
      setProfile(res.data);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (err) {
      Alert.alert('Error', 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Log Out', 
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem('user-id');
          } catch(e){}
          navigation.replace('Login');
        }
      }
    ]);
  };

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('completed')) return colors.success;
    if (s.includes('progress') || s.includes('assigned')) return colors.primary;
    if (s.includes('reject')) return colors.danger;
    return '#F59E0B'; // Pending
  };

  if (loading) {
    return (
      <ScreenWrapper>
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      </ScreenWrapper>
    );
  }

  if (!profile || errorState) {
    return (
      <ScreenWrapper>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={60} color={colors.textMuted} />
          <Text style={styles.errorText}>Unable to load profile. Please try again.</Text>
          <AppButton title="Retry connection" onPress={() => { setLoading(true); fetchData(); }} style={{ marginTop: 20 }} />
          <AppButton title="Back to Login" variant="outline" onPress={() => navigation.replace('Login')} style={{ marginTop: 10, borderWidth: 0 }} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView 
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}</Text>
          </View>
          <Text style={styles.userName}>{profile.name || 'Virtual Net Hub User'}</Text>
          <Text style={styles.phoneText}>{profile.phone}</Text>
        </View>

        {/* Edit Profile Block */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Ionicons name="person-circle" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Edit Profile</Text>
          </View>
          <AppInput
            label="Full Name"
            placeholder="Enter your full name"
            icon="person-outline"
            value={name}
            onChangeText={setName}
          />
          {/* Note: In a real environment, you'd add Expo ImagePicker logic here for profile_photo updates */}
          <AppButton 
            title="Update Details" 
            onPress={updateProfile} 
            loading={saving} 
            style={styles.saveBtn}
          />
        </View>

        {/* My Requests Tracked Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Ionicons name="documents" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>My Requests ({requests.length})</Text>
          </View>
          
          {requests.length === 0 ? (
            <Text style={styles.emptyRequestsText}>You haven't requested any services yet.</Text>
          ) : (
            requests.map((req, idx) => (
              <View key={`${req.service_name}-${req.id}-${idx}`} style={styles.requestCard}>
                <View style={styles.requestIconBlock}>
                  <Ionicons name="document-text" size={20} color={colors.primary} />
                </View>
                <View style={styles.requestInfo}>
                  <Text style={styles.reqServiceName}>{req.service_name}</Text>
                  <Text style={styles.reqDate}>
                    {new Date(req.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(req.status) + '15' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(req.status) }]}>{req.status || 'Pending'}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Account Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeadingRow}>
            <Ionicons name="settings" size={20} color={colors.primary} />
            <Text style={styles.sectionTitle}>Account Settings</Text>
          </View>
          <View style={styles.settingItem}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            <Text style={styles.settingText}>Push Notifications</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
          <View style={styles.settingItem}>
            <Ionicons name="shield-checkmark-outline" size={22} color={colors.text} />
            <Text style={styles.settingText}>Privacy & Security</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
          <View style={[styles.settingItem, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <Ionicons name="headset-outline" size={22} color={colors.text} />
            <Text style={styles.settingText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </View>
        </View>

        {/* Logout */}
        <AppButton 
          title="Log Out" 
          variant="outline" 
          onPress={handleLogout} 
          style={styles.logoutBtn}
          textStyle={{ color: colors.danger, fontWeight: 'bold' }}
        />
        
        <Text style={styles.versionText}>Virtual Net Hub v1.0.0</Text>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: 100 },
  header: { alignItems: 'center', marginBottom: spacing.xl, marginTop: spacing.md },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  avatarText: { fontSize: 36, fontWeight: 'bold', color: colors.surface },
  userName: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  phoneText: { fontSize: 15, color: colors.textMuted, fontWeight: '500' },
  section: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: radius.xl, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border },
  sectionHeadingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, gap: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  saveBtn: { marginTop: spacing.sm },
  settingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  settingText: { flex: 1, fontSize: 15, marginLeft: spacing.md, color: colors.text, fontWeight: '500' },
  logoutBtn: { backgroundColor: '#FEF2F2', borderColor: '#FECACA', marginTop: spacing.sm },
  
  // Requests List
  emptyRequestsText: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', paddingVertical: spacing.md },
  requestCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6', gap: 12 },
  requestIconBlock: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
  requestInfo: { flex: 1 },
  reqServiceName: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 2 },
  reqDate: { fontSize: 12, color: colors.textMuted },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.round },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },

  // Empty states
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl },
  errorText: { marginTop: spacing.md, fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 24 },
  versionText: { textAlign: 'center', marginTop: 20, color: '#9CA3AF', fontSize: 12, fontWeight: '600' }
});
