import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, Alert } from 'react-native';
import { Card, ActivityIndicator, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiService from '../services/api';
import { COLORS } from '../utils/constants';

const DashboardScreen = ({ navigation }) => {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [_stats, _jobs, _services] = await Promise.all([
        apiService.getExpertStats(),
        apiService.getPendingJobs(),
        apiService.getPendingServices(),
      ]);
      setStats(_stats || { pendingJobs: 0, pendingServices: 0, urgentRequests: 0, completedToday: 0 });
      setJobs(_jobs || []);
      setServices(_services || []);
    } catch(err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleVerifyJob = async (id) => {
    try {
      await apiService.verifyJob(id);
      Alert.alert('Success', 'Job verified and published on Virtual Net Hub.');
      loadData();
    } catch (e) {
      Alert.alert('Error', 'Failed to verify job.');
    }
  };

  const handleRejectJob = async (id) => {
    try {
      await apiService.rejectJob(id);
      Alert.alert('Success', 'Job rejected and removed.');
      loadData();
    } catch (e) {
      Alert.alert('Error', 'Failed to reject job.');
    }
  };

  const handleAcceptService = async (service) => {
    try {
      await apiService.acceptService(service.service_type, service.id);
      Alert.alert('Success', `Accepted ${service.service_type} request for ${service.user_name}.`);
      loadData();
    } catch (e) {
      Alert.alert('Error', 'Failed to accept service.');
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.header}>
            <Text style={styles.title}>VNH Expert Control Panel</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, { borderLeftColor: COLORS.warning }]}>
            <Card.Content>
              <Text style={styles.statValue}>{stats?.pendingJobs}</Text>
              <Text style={styles.statLabel}>Pending Jobs</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, { borderLeftColor: COLORS.primary }]}>
            <Card.Content>
              <Text style={styles.statValue}>{stats?.pendingServices}</Text>
              <Text style={styles.statLabel}>Pending Services</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, { borderLeftColor: COLORS.danger }]}>
            <Card.Content>
              <Text style={styles.statValue}>{stats?.urgentRequests}</Text>
              <Text style={styles.statLabel}>Urgent</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.statCard, { borderLeftColor: COLORS.success }]}>
            <Card.Content>
              <Text style={styles.statValue}>{stats?.completedToday}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Verification Queue - Jobs</Text>
        </View>

        {jobs.length === 0 ? (
          <Text style={styles.emptyText}>No pending jobs found.</Text>
        ) : jobs.map((job) => (
          <Card key={job.id} style={styles.jobCard}>
            <Card.Title title={job.title} subtitle={job.company} titleStyle={styles.cardTitle} />
            <Card.Content>
              <Text style={styles.jobText}>🔖 {job.category || 'Other'}</Text>
              {job.job_link ? (
                <Text style={styles.jobText} numberOfLines={1}>
                  🔗 {job.job_link}
                </Text>
              ) : null}
              <Text numberOfLines={4} style={[styles.jobText, { marginTop: 4 }]}>
                {job.description || 'No description.'}
              </Text>
            </Card.Content>
            <Card.Actions>
              <Button mode="outlined" textColor={COLORS.danger} onPress={() => handleRejectJob(job.id)}>Reject</Button>
              <Button mode="contained" buttonColor={COLORS.success} onPress={() => handleVerifyJob(job.id)}>Verify</Button>
            </Card.Actions>
          </Card>
        ))}

        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pending Service Requests</Text>
        </View>
        
        {services.length === 0 ? (
          <Text style={styles.emptyText}>No pending services found.</Text>
        ) : services.map((svc) => (
          <Card key={`${svc.service_type}-${svc.id}`} style={[styles.jobCard, { borderLeftWidth: 3, borderLeftColor: COLORS.primary }]}>
            <Card.Title title={`${svc.service_type} Request`} subtitle={`By: ${svc.user_name} (${svc.mobile})`} titleStyle={styles.cardTitle} />
            <Card.Content>
              <Text style={styles.jobText}>📝 Detail: {svc.detail}</Text>
              <Text style={styles.jobText}>⏳ Date: {new Date(svc.created_at).toLocaleDateString()}</Text>
            </Card.Content>
            <Card.Actions>
              <Button mode="contained" buttonColor={COLORS.primary} onPress={() => handleAcceptService(svc)}>Accept Request</Button>
            </Card.Actions>
          </Card>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { padding: 20, backgroundColor: COLORS.primary },
  title: { fontSize: 24, fontWeight: 'bold', color: COLORS.surface },
  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', padding: 10, gap: 10, justifyContent: 'space-between' },
  statCard: { width: '47%', borderLeftWidth: 4, elevation: 2, marginBottom: 10, backgroundColor: COLORS.surface },
  statValue: { fontSize: 28, fontWeight: 'bold', color: COLORS.text.primary, marginBottom: 5 },
  statLabel: { fontSize: 13, color: COLORS.text.secondary, fontWeight: '600' },
  sectionHeader: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 5 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: COLORS.text.primary },
  jobCard: { marginHorizontal: 20, marginBottom: 15, backgroundColor: COLORS.surface, elevation: 1 },
  cardTitle: { fontWeight: 'bold', fontSize: 18 },
  jobText: { color: COLORS.text.secondary, marginVertical: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  badge: { backgroundColor: COLORS.neutral[100], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginRight: 8, marginBottom: 8 },
  badgeText: { fontSize: 12, color: COLORS.primary, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: COLORS.neutral[400], marginTop: 20 }
});

export default DashboardScreen;
