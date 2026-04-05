import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Text, ActivityIndicator, Alert, RefreshControl, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/axios';
import ScreenWrapper from '../components/ScreenWrapper';
import AppCard from '../components/AppCard';
import AppButton from '../components/AppButton';
import { colors, spacing, radius } from '../theme/theme';

export default function JobsScreen() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true); // Start with true to prevent empty state flash
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', 'Government Jobs', 'IT Jobs', 'Non-IT Jobs', 'Work From Home', 'Other'];

  const fetchJobs = async () => {
    try {
      const url = selectedCategory === 'All' ? '/jobs' : `/jobs?category=${encodeURIComponent(selectedCategory)}`;
      const res = await api.get(url);
      setJobs(res.data);
    } catch (err) {
      console.error(err);
      // Don't show alert on initial load, only on manual refresh
      if (refreshing) {
        Alert.alert('Error', 'Failed to load jobs');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchJobs();
  }, []);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      fetchJobs();
    }, 100);
  }, [selectedCategory]);

  const renderJob = ({ item }) => (
    <AppCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{item.title}</Text>
          <View style={[styles.badge, { backgroundColor: '#ECFDF5' }]}>
            <Text style={styles.badgeText}>Verified</Text>
          </View>
        </View>
        <Text style={styles.companyText}>
          <Ionicons name="business" size={14} color={colors.primary} /> {item.company}
        </Text>
        {item.category && item.category !== 'Other' && (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        )}
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={16} color={colors.textMuted} />
          <Text style={styles.infoText}>{item.location || 'Remote'}</Text>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="cash-outline" size={16} color={colors.textMuted} />
          <Text style={styles.infoText}>{item.salary || 'Not specified'}</Text>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={3}>{item.description}</Text>
      
      <View style={styles.footer}>
        <AppButton 
          title="Apply Now" 
          style={styles.btn} 
          textStyle={{ fontSize: 14, fontWeight: '600' }} 
          onPress={() => Alert.alert('Apply', `Applying for ${item.title}...`)}
        />
      </View>
    </AppCard>
  );

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Jobs</Text>
        <Text style={styles.subtitle}>Find your next opportunity in Kurnool</Text>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.sm }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.catChip, selectedCategory === cat && styles.catChipSelected]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextSelected]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderJob}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search" size={48} color={colors.border} />
              <Text style={styles.emptyText}>No verified jobs found right now.</Text>
            </View>
          }
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  list: { padding: spacing.lg, paddingTop: 10, paddingBottom: 100 },
  card: { 
    marginBottom: spacing.lg, 
    padding: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  cardHeader: { marginBottom: spacing.md },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  title: { fontSize: 19, fontWeight: '700', color: colors.text, flex: 1, marginRight: spacing.sm },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.md },
  badgeText: { color: colors.success, fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  companyText: { fontSize: 15, color: colors.primary, marginTop: 4, fontWeight: '600' },
  infoRow: { flexDirection: 'row', marginBottom: spacing.md, flexWrap: 'wrap' },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginRight: spacing.lg, marginTop: 4 },
  infoText: { fontSize: 14, color: colors.textMuted, marginLeft: 6 },
  description: { fontSize: 15, color: colors.text, lineHeight: 22, marginBottom: spacing.lg },
  footer: { 
    flexDirection: 'row', 
    justifyContent: 'flex-end', 
    borderTopWidth: 1, 
    borderTopColor: '#F3F4F6', 
    paddingTop: spacing.md 
  },
  btn: { height: 44, width: 140, marginVertical: 0, borderRadius: radius.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { textAlign: 'center', marginTop: spacing.md, color: colors.textMuted, fontSize: 16 },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    marginTop: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
  },
  categoryScroll: {
    paddingRight: spacing.lg,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  catText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  catTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
});
