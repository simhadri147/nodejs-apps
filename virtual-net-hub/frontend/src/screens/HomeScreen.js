import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity, Alert, ActivityIndicator, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';
import AppCard from '../components/AppCard';
import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import { colors, spacing, radius } from '../theme/theme';
import api from '../api/axios';

// Import new modals
import RequestServiceModal from '../components/RequestServiceModal';
import StartCollaborationModal from '../components/StartCollaborationModal';

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [stats, setStats] = useState({ jobs: 5, services: 5 }); // Default stats for immediate display
  const [isServiceModalVisible, setServiceModalVisible] = useState(false);
  const [isCollabModalVisible, setCollabModalVisible] = useState(false);

  // Fetch initial stats in background
  const fetchStats = async () => {
    try {
      const [jobsRes, servicesRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/services')
      ]);
      setStats({
        jobs: jobsRes.data.length,
        services: servicesRes.data.length
      });
    } catch (err) {
      console.error('Stats error:', err);
      // Keep default stats on error
    }
  };

  useEffect(() => {
    // Load stats in background without blocking UI
    setTimeout(() => {
      fetchStats();
    }, 200);
  }, []);

  // Real-time search logic
  const performSearch = useCallback(async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      // Fetch both jobs and services in parallel
      const [jobsRes, servicesRes] = await Promise.all([
        api.get(`/jobs?q=${query}`),
        api.get(`/services?q=${query}`)
      ]);

      // Combine and label results
      const combined = [
        ...jobsRes.data.map(j => ({ ...j, type: 'job' })),
        ...servicesRes.data.map(s => ({ ...s, type: 'service' }))
      ];
      
      setSearchResults(combined);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, performSearch]);

  const renderSearchResult = ({ item }) => (
    <AppCard 
      style={styles.resultCard} 
      onPress={() => item.type === 'job' ? navigation.navigate('Jobs') : navigation.navigate('Services')}
    >
      <View style={styles.resultHeader}>
        <View style={[styles.typeBadge, { backgroundColor: item.type === 'job' ? '#EEF2FF' : '#F5F3FF' }]}>
          <Text style={[styles.typeText, { color: item.type === 'job' ? colors.primary : colors.secondary }]}>
            {item.type.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.resultTitle} numberOfLines={1}>{item.title || item.name}</Text>
      </View>
      <Text style={styles.resultDesc} numberOfLines={2}>{item.description}</Text>
      <View style={styles.resultFooter}>
        <Text style={styles.resultSubtitle}>{item.company || item.provider}</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.primary} />
      </View>
    </AppCard>
  );

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={styles.locationText}>Kurnool, AP</Text>
          </View>
          <Text style={styles.name}>Welcome to Virtual Net Hub</Text>
        </View>
        <TouchableOpacity style={styles.avatarPlaceholder} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <AppInput
          placeholder="Search jobs or services..."
          value={search}
          onChangeText={setSearch}
          icon="search-outline"
          containerStyle={styles.searchBarInputContainer}
        />
        <TouchableOpacity style={styles.filterBtn}>
          <Ionicons name="options-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {search.trim().length > 0 ? (
        <View style={{ flex: 1 }}>
          <View style={styles.searchHeaderRow}>
            <Text style={styles.sectionTitle}>Search Results</Text>
            {isSearching && <ActivityIndicator size="small" color={colors.primary} />}
          </View>
          
          <FlatList
            data={searchResults}
            keyExtractor={(item, index) => `${item.type}-${item.id || index}`}
            renderItem={renderSearchResult}
            contentContainerStyle={styles.resultsList}
            ListEmptyComponent={
              !isSearching && (
                <Text style={styles.emptyText}>No matches found for "{search}"</Text>
              )
            }
          />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
          <View style={styles.statsContainer}>
            <View style={[styles.statBox, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="briefcase-outline" size={28} color={colors.primary} />
              <Text style={styles.statNumber}>{stats.jobs}</Text>
              <Text style={styles.statLabel}>New Jobs</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: '#F5F3FF' }]}>
              <Ionicons name="construct-outline" size={28} color={colors.secondary} />
              <Text style={styles.statNumber}>{stats.services}</Text>
              <Text style={styles.statLabel}>Services</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <AppCard style={styles.actionCard} onPress={() => navigation.navigate('CreateJob')}>
            <View style={styles.actionContent}>
              <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="add-circle" size={24} color={colors.success} />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={styles.actionTitle}>Post a Job</Text>
                <Text style={styles.actionDesc}>Find the right talent quickly.</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </View>
          </AppCard>

          <AppCard style={styles.actionCard} onPress={() => setServiceModalVisible(true)}>
            <View style={styles.actionContent}>
              <View style={[styles.iconBox, { backgroundColor: '#FFFBEB' }]}>
                <Ionicons name="color-wand" size={24} color={colors.warning} />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={styles.actionTitle}>Request Service</Text>
                <Text style={styles.actionDesc}>Get help from professionals.</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </View>
          </AppCard>

          <AppCard style={styles.actionCard} onPress={() => setCollabModalVisible(true)}>
            <View style={styles.actionContent}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="people" size={24} color={colors.danger} />
              </View>
              <View style={styles.actionTextContent}>
                <Text style={styles.actionTitle}>Start Collaboration</Text>
                <Text style={styles.actionDesc}>Team up on exciting projects.</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </View>
          </AppCard>
        </ScrollView>
      )}

      {/* Modals */}
      <RequestServiceModal 
        isVisible={isServiceModalVisible} 
        onClose={() => setServiceModalVisible(false)} 
        onSuccess={() => {
          setServiceModalVisible(false);
          Alert.alert('Success', 'Service request submitted!');
        }}
      />

      <StartCollaborationModal 
        isVisible={isCollabModalVisible} 
        onClose={() => setCollabModalVisible(false)} 
        onSuccess={() => {
          setCollabModalVisible(false);
          Alert.alert('Success', 'Collaboration started!');
        }}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: spacing.xl 
  },
  greeting: { fontSize: 16, color: colors.textMuted },
  name: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginTop: 4 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
  locationText: { fontSize: 13, color: colors.primary, fontWeight: '600', marginLeft: 4 },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  searchBarInputContainer: {
    flex: 1,
    marginBottom: 0,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    paddingLeft: spacing.sm,
  },
  filterBtn: {
    width: 50,
    height: 50,
    backgroundColor: '#EEF2FF',
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  statBox: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginHorizontal: 5,
    alignItems: 'flex-start',
  },
  statNumber: { fontSize: 28, fontWeight: 'bold', color: colors.text, marginVertical: spacing.xs },
  statLabel: { fontSize: 14, color: colors.textMuted, fontWeight: '500' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  actionCard: { padding: spacing.md, marginBottom: spacing.md },
  actionContent: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 48, height: 48, borderRadius: radius.md, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  actionTextContent: { flex: 1 },
  actionTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  actionDesc: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  
  // Search Results Styles
  searchHeaderRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm 
  },
  resultsList: { paddingHorizontal: spacing.lg, paddingBottom: 100 },
  resultCard: { padding: spacing.md, marginBottom: spacing.md },
  resultHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.sm, marginRight: spacing.sm },
  typeText: { fontSize: 10, fontWeight: 'bold' },
  resultTitle: { fontSize: 16, fontWeight: '700', color: colors.text, flex: 1 },
  resultDesc: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.sm },
  resultFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm
  },
  resultSubtitle: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  emptyText: { textAlign: 'center', marginTop: spacing.xl, color: colors.textMuted, fontSize: 15 },
});
