import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Card, ActivityIndicator, Button, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiService from '../services/api';
import { COLORS } from '../utils/constants';

const statusStyle = {
  pending: { color: COLORS.warning, bg: '#FFFBEB' },
  approved: { color: COLORS.success, bg: '#ECFDF5' },
  declined: { color: COLORS.danger, bg: '#FEF2F2' },
};

export default function CollaborationRequestsScreen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actingId, setActingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await apiService.getCollaborationRequests();
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const handleApprove = async (id) => {
    setActingId(id);
    try {
      const res = await apiService.respondToCollaboration(id, 'approve');
      if (!res?.ok) {
        Alert.alert('Error', 'Could not approve this request.');
        return;
      }
      Alert.alert('Approved', 'Collaboration request approved.');
      await load();
    } catch (e) {
      Alert.alert('Error', 'Could not approve this request.');
    } finally {
      setActingId(null);
    }
  };

  const handleDecline = async (id) => {
    setActingId(id);
    try {
      const res = await apiService.respondToCollaboration(id, 'decline');
      if (!res?.ok) {
        Alert.alert('Error', 'Could not decline this request.');
        return;
      }
      Alert.alert('Declined', 'Collaboration request declined.');
      await load();
    } catch (e) {
      Alert.alert('Error', 'Could not decline this request.');
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const pending = items.filter((x) => x.status === 'pending');
  const done = items.filter((x) => x.status !== 'pending');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Collaboration requests</Text>
        <Text style={styles.bannerSub}>Review partners who want to work with VNH Expert</Text>
      </View>

      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Needs your action</Text>
          <Text style={styles.sectionHint}>{pending.length} pending</Text>
        </View>

        {pending.length === 0 ? (
          <Text style={styles.emptyText}>No pending collaboration requests.</Text>
        ) : (
          pending.map((c) => (
            <Card key={c.id} style={styles.card}>
              <Card.Title
                title={c.partner_name || 'Partner'}
                subtitle={c.organization || 'Organization'}
                titleStyle={styles.cardTitle}
              />
              <Card.Content>
                <Chip style={styles.chip} textStyle={styles.chipText}>
                  {c.request_type || 'Collaboration'}
                </Chip>
                <Text style={styles.body}>{c.summary || c.message || 'No details provided.'}</Text>
                <Text style={styles.meta}>
                  Requested {c.requested_at ? new Date(c.requested_at).toLocaleString() : '—'}
                </Text>
              </Card.Content>
              <Card.Actions style={styles.actions}>
                <Button
                  mode="outlined"
                  textColor={COLORS.danger}
                  disabled={actingId === c.id}
                  onPress={() => handleDecline(c.id)}
                >
                  Decline
                </Button>
                <Button
                  mode="contained"
                  buttonColor={COLORS.success}
                  disabled={actingId === c.id}
                  loading={actingId === c.id}
                  onPress={() => handleApprove(c.id)}
                >
                  Approve
                </Button>
              </Card.Actions>
            </Card>
          ))
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent decisions</Text>
        </View>

        {done.length === 0 ? (
          <Text style={styles.emptyText}>No completed decisions yet.</Text>
        ) : (
          done.map((c) => {
            const st = statusStyle[c.status] || statusStyle.pending;
            return (
              <Card key={c.id} style={[styles.card, { opacity: 0.95 }]}>
                <Card.Content>
                  <View style={styles.doneRow}>
                    <Text style={styles.doneTitle}>{c.partner_name}</Text>
                    <View style={[styles.badge, { backgroundColor: st.bg }]}>
                      <Text style={[styles.badgeText, { color: st.color }]}>{c.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.bodySmall} numberOfLines={2}>
                    {c.summary || c.message}
                  </Text>
                  <Text style={styles.meta}>
                    Updated {c.updated_at ? new Date(c.updated_at).toLocaleString() : '—'}
                  </Text>
                </Card.Content>
              </Card>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { justifyContent: 'center', alignItems: 'center' },
  banner: {
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: COLORS.primary,
  },
  bannerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.surface },
  bannerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text.primary },
  sectionHint: { fontSize: 13, color: COLORS.neutral[400], fontWeight: '600' },
  card: { marginHorizontal: 16, marginBottom: 12, backgroundColor: COLORS.surface },
  cardTitle: { fontWeight: '700', fontSize: 17 },
  chip: { alignSelf: 'flex-start', marginBottom: 8, backgroundColor: COLORS.neutral[100] },
  chipText: { fontSize: 12 },
  body: { fontSize: 15, color: COLORS.text.secondary, lineHeight: 22 },
  bodySmall: { fontSize: 14, color: COLORS.text.secondary, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.neutral[400], marginTop: 10 },
  actions: { justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 },
  emptyText: { textAlign: 'center', color: COLORS.neutral[400], marginVertical: 24, paddingHorizontal: 24 },
  doneRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  doneTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text.primary, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
});
