import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Button, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';

export default function AdminProfileScreen({ navigation }) {
  const [expertId, setExpertId] = useState('—');

  useEffect(() => {
    (async () => {
      const id = await AsyncStorage.getItem('expert-id');
      if (id) setExpertId(id);
    })();
  }, []);

  const signOut = () => {
    Alert.alert('Sign out', 'Leave the VNH Expert admin session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.multiRemove(['expert-id']);
          const root = navigation.getParent?.() ?? navigation;
          root.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <Ionicons name="shield-checkmark" size={40} color={COLORS.surface} />
          </View>
          <Text style={styles.heroTitle}>Admin Profile</Text>
          <Text style={styles.heroSubtitle}>VNH Expert — platform administrator</Text>
        </View>

        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <Text style={styles.sectionLabel}>Account</Text>
            <View style={styles.row}>
              <Ionicons name="person-circle-outline" size={22} color={COLORS.primary} />
              <View style={styles.rowText}>
                <Text style={styles.label}>Role</Text>
                <Text style={styles.value}>Expert Admin</Text>
              </View>
            </View>
            <Divider style={styles.divider} />
            <View style={styles.row}>
              <Ionicons name="key-outline" size={22} color={COLORS.primary} />
              <View style={styles.rowText}>
                <Text style={styles.label}>Expert ID</Text>
                <Text style={styles.value}>{expertId}</Text>
              </View>
            </View>
            <Divider style={styles.divider} />
            <View style={styles.row}>
              <Ionicons name="mail-outline" size={22} color={COLORS.primary} />
              <View style={styles.rowText}>
                <Text style={styles.label}>Admin contact</Text>
                <Text style={styles.value}>admin@virtualnethub.expert</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <Text style={styles.sectionLabel}>Access</Text>
            <Text style={styles.hint}>
              You can review jobs, services, and collaboration requests from the other tabs. This profile is always
              available from the Admin tab.
            </Text>
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          buttonColor={COLORS.danger}
          style={styles.signOutBtn}
          contentStyle={styles.signOutContent}
          onPress={signOut}
        >
          Sign out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingBottom: 32 },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    backgroundColor: COLORS.primary,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', color: COLORS.surface },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  card: { marginHorizontal: 16, marginTop: 16, backgroundColor: COLORS.surface },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: COLORS.neutral[400], textTransform: 'uppercase', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  rowText: { flex: 1 },
  label: { fontSize: 13, color: COLORS.text.secondary },
  value: { fontSize: 16, fontWeight: '600', color: COLORS.text.primary, marginTop: 2 },
  divider: { marginVertical: 14 },
  hint: { fontSize: 14, color: COLORS.text.secondary, lineHeight: 20 },
  signOutBtn: { marginHorizontal: 16, marginTop: 24 },
  signOutContent: { paddingVertical: 6 },
});
