import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Text, ActivityIndicator, Alert, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/axios';
import ScreenWrapper from '../components/ScreenWrapper';
import AppCard from '../components/AppCard';
import AppButton from '../components/AppButton';
import AadhaarRequestModal from '../components/AadhaarRequestModal';
import PANRequestModal from '../components/PANRequestModal';
import PassportRequestModal from '../components/PassportRequestModal';
import DrivingLicenceRequestModal from '../components/DrivingLicenceRequestModal';
import GovtJobRequestModal from '../components/GovtJobRequestModal';
import ResumeRequestModal from '../components/ResumeRequestModal';
import VoterIdRequestModal from '../components/VoterIdRequestModal';
import CustomServiceRequestModal from '../components/CustomServiceRequestModal';
import { colors, spacing, radius, shadows } from '../theme/theme';

const SERVICE_FEATURES = [
  { icon: 'flash-outline',             text: 'Easy Request Submission',  color: '#F59E0B' },
  { icon: 'shield-checkmark-outline',  text: 'Secure Document Handling', color: '#10B981' },
  { icon: 'time-outline',              text: 'Fast Processing Support',  color: '#6366F1' },
  { icon: 'chatbubble-ellipses-outline', text: 'Agent Support Available', color: '#0891B2' },
];

const PAN_FEATURES = [
  { icon: 'add-circle-outline',        text: 'New PAN Application',      color: '#D97706' },
  { icon: 'pencil-outline',            text: 'PAN Correction / Update',  color: '#0891B2' },
  { icon: 'flash-outline',             text: 'Quick Submission',         color: '#6366F1' },
  { icon: 'shield-checkmark-outline',  text: 'Secure Document Handling', color: '#10B981' },
];

const PASSPORT_FEATURES = [
  { icon: 'add-circle-outline',   text: 'New Passport Application', color: '#2563EB' },
  { icon: 'refresh-outline',      text: 'Renewal / Reissue',        color: '#0891B2' },
  { icon: 'alert-circle-outline', text: 'Lost / Damaged Passport',  color: '#EF4444' },
  { icon: 'shield-checkmark-outline', text: 'Expert Guidance',      color: '#10B981' },
];

export default function ServicesScreen() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false); // Start with false for immediate UI
  const [refreshing, setRefreshing] = useState(false);
  const [aadhaarModalVisible, setAadhaarModalVisible] = useState(false);
  const [panModalVisible, setPanModalVisible] = useState(false);
  const [passportModalVisible, setPassportModalVisible] = useState(false);
  const [dlModalVisible, setDlModalVisible] = useState(false);
  const [govtJobModalVisible, setGovtJobModalVisible] = useState(false);
  const [resumeModalVisible, setResumeModalVisible] = useState(false);
  const [voterIdModalVisible, setVoterIdModalVisible] = useState(false);
  const [customModalVisible, setCustomModalVisible] = useState(false);

  const fetchServices = async () => {
    try {
      const res = await api.get('/services');
      setServices(res.data);
    } catch (err) {
      console.error(err);
      // Don't show alert on initial load, only on manual refresh
      if (refreshing) {
        Alert.alert('Error', 'Failed to load services');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchServices();
  }, []);

  useEffect(() => {
    // Load services in background without blocking UI
    setTimeout(() => {
      fetchServices();
    }, 100);
  }, []);

  const getServiceIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('pan') || n.includes('aadhaar') || n.includes('passport')) return 'card-outline';
    if (n.includes('resume') || n.includes('documentation')) return 'document-text-outline';
    if (n.includes('gst') || n.includes('audit') || n.includes('consult')) return 'stats-chart-outline';
    return 'construct-outline';
  };

  const renderService = ({ item }) => (
    <AppCard style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: '#F5F3FF' }]}>
          <Ionicons name={getServiceIcon(item.name)} size={26} color={colors.secondary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>{item.name}</Text>
          <View style={styles.providerRow}>
            <Ionicons name="shield-checkmark" size={14} color={colors.success} />
            <Text style={styles.provider}>{item.provider}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={3}>{item.description}</Text>
      <View style={styles.footer}>
        <AppButton
          title="Request Service"
          variant="primary"
          style={styles.btn}
          textStyle={{ fontSize: 14 }}
          onPress={() => Alert.alert('Request', `Starting request for ${item.name}...`)}
        />
      </View>
    </AppCard>
  );


  const VoterIdTopCard = () => (
    <View style={styles.voterCard}>
      <View style={styles.voterTopBadge}>
        <Ionicons name="star" size={11} color="#0F766E" />
        <Text style={styles.voterTopBadgeText}>TOP GOVERNMENT SERVICE</Text>
      </View>
      <View style={styles.aadhaarHeader}>
        <View style={styles.voterIconBox}>
          <Ionicons name="card" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Voter ID Service</Text>
          <Text style={[styles.aadhaarProvider, { color: '#0D9488' }]}>
            <Ionicons name="shield-checkmark" size={12} color="#0D9488" /> VNH Verification
          </Text>
        </View>
      </View>
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>
      <View style={styles.featuresGrid}>
        {[
          { icon: 'add-circle-outline', text: 'New ID', color: '#0D9488' },
          { icon: 'pencil-outline', text: 'Correction', color: '#0284C7' },
          { icon: 'location-outline', text: 'Address Shift', color: '#D97706' },
          { icon: 'copy-outline', text: 'Duplicate ID', color: '#4F46E5' },
        ].map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.voterRequestBtn} onPress={() => setVoterIdModalVisible(true)} activeOpacity={0.85}>
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const GovtJobTopCard = () => (
    <View style={styles.govtCard}>
      <View style={styles.govtTopBadge}>
        <Ionicons name="trending-up" size={11} color="#9F1239" />
        <Text style={styles.govtTopBadgeText}>POPULAR SERVICE</Text>
      </View>
      <View style={styles.aadhaarHeader}>
        <View style={styles.govtIconBox}>
          <Ionicons name="library" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Govt Job Apply Service</Text>
          <Text style={[styles.aadhaarProvider, { color: '#E11D48' }]}>
            <Ionicons name="briefcase" size={12} color="#E11D48" /> Application Support
          </Text>
        </View>
      </View>
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>
      <View style={styles.featuresGrid}>
        {[
          { icon: 'checkmark-circle-outline', text: 'Error-Free Form Filling', color: '#E11D48' },
          { icon: 'alert-circle-outline', text: 'Latest Job Updates', color: '#0284C7' },
          { icon: 'document-attach-outline', text: 'Document Help', color: '#059669' },
          { icon: 'search-outline', text: 'Verification', color: '#D97706' },
        ].map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.govtRequestBtn} onPress={() => setGovtJobModalVisible(true)} activeOpacity={0.85}>
        <Ionicons name="briefcase-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const ResumeTopCard = () => (
    <View style={styles.resumeCard}>
      <View style={styles.resumeTopBadge}>
        <Ionicons name="star" size={11} color="#4C1D95" />
        <Text style={styles.resumeTopBadgeText}>PROFESSIONAL SERVICE</Text>
      </View>
      <View style={styles.aadhaarHeader}>
        <View style={styles.resumeIconBox}>
          <Ionicons name="document-text" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Resume Creation</Text>
          <Text style={[styles.aadhaarProvider, { color: '#7C3AED' }]}>
            <Ionicons name="shield-checkmark" size={12} color="#7C3AED" /> Expert Designers
          </Text>
        </View>
      </View>
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>
      <View style={styles.featuresGrid}>
        {[
          { icon: 'flash-outline', text: 'Quick Delivery', color: '#7C3AED' },
          { icon: 'briefcase-outline', text: 'ATS-Friendly', color: '#0891B2' },
          { icon: 'color-palette-outline', text: 'Modern Formats', color: '#D97706' },
          { icon: 'pencil-outline', text: 'Editable File', color: '#059669' },
        ].map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.resumeRequestBtn} onPress={() => setResumeModalVisible(true)} activeOpacity={0.85}>
        <Ionicons name="add-circle-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const DrivingLicenceTopCard = () => (
    <View style={styles.dlCard}>
      {/* Badge */}
      <View style={styles.dlTopBadge}>
        <Ionicons name="star" size={11} color="#065F46" />
        <Text style={styles.dlTopBadgeText}>TOP SERVICE</Text>
      </View>

      {/* Card Header */}
      <View style={styles.aadhaarHeader}>
        <View style={styles.dlIconBox}>
          <Ionicons name="car-sport" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Driving Licence Services</Text>
          <Text style={[styles.aadhaarProvider, { color: '#059669' }]}>
            <Ionicons name="shield-checkmark" size={12} color="#059669" /> VNH Expert Assistance
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>

      {/* Features */}
      <View style={styles.featuresGrid}>
        {[
          { icon: 'bicycle-outline',   text: 'LLR Apply',        color: '#10B981' },
          { icon: 'car-sport-outline', text: 'DL Apply',         color: '#059669' },
          { icon: 'calendar-outline',  text: 'Slot Booking',     color: '#0ea5e9' },
          { icon: 'refresh-outline',   text: 'Renewal / Update', color: '#8b5cf6' },
        ].map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Request types */}
      <Text style={styles.updateTypesLabel}>Available Requests:</Text>
      <View style={styles.updateTypesRow}>
        {['LLR Apply', 'DL Apply', 'Slot Booking', 'Renewal', 'Correction'].map((t) => (
          <View key={t} style={styles.dlTypeChip}>
            <Text style={styles.dlTypeChipText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.dlRequestBtn}
        onPress={() => setDlModalVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const PassportTopCard = () => (
    <View style={styles.passportCard}>
      {/* Badge */}
      <View style={styles.passportTopBadge}>
        <Ionicons name="star" size={11} color="#1E3A8A" />
        <Text style={styles.passportTopBadgeText}>TOP SERVICE</Text>
      </View>

      {/* Card Header */}
      <View style={styles.aadhaarHeader}>
        <View style={styles.passportIconBox}>
          <Ionicons name="book" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Passport Services</Text>
          <Text style={[styles.aadhaarProvider, { color: '#2563EB' }]}>
            <Ionicons name="shield-checkmark" size={12} color="#2563EB" /> VNH Expert Assistance
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>

      {/* Features */}
      <View style={styles.featuresGrid}>
        {PASSPORT_FEATURES.map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Request types */}
      <Text style={styles.updateTypesLabel}>Available Requests:</Text>
      <View style={styles.updateTypesRow}>
        {['New Passport', 'Renewal', 'Lost / Damaged', 'Other'].map((t) => (
          <View key={t} style={styles.passportTypeChip}>
            <Text style={styles.passportTypeChipText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.passportRequestBtn}
        onPress={() => setPassportModalVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const PANTopCard = () => (
    <View style={styles.panCard}>
      {/* Badge */}
      <View style={styles.panTopBadge}>
        <Ionicons name="star" size={11} color="#92400E" />
        <Text style={styles.panTopBadgeText}>TOP SERVICE</Text>
      </View>

      {/* Card Header */}
      <View style={styles.aadhaarHeader}>
        <View style={styles.panIconBox}>
          <Ionicons name="id-card" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>PAN Card Service</Text>
          <Text style={[styles.aadhaarProvider, { color: '#D97706' }]}>
            <Ionicons name="shield-checkmark" size={12} color="#D97706" /> Apply New / Correction
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>

      {/* Features */}
      <View style={styles.featuresGrid}>
        {PAN_FEATURES.map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      {/* Request types */}
      <Text style={styles.updateTypesLabel}>Available Requests:</Text>
      <View style={styles.updateTypesRow}>
        {['New PAN', 'Name Fix', 'DOB Fix', 'Address Fix', 'Other'].map((t) => (
          <View key={t} style={styles.panTypeChip}>
            <Text style={styles.panTypeChipText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.panRequestBtn}
        onPress={() => setPanModalVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  const AadhaarTopCard = () => (
    <View style={styles.aadhaarCard}>
      {/* Badge */}
      <View style={styles.topBadge}>
        <Ionicons name="star" size={11} color="#92400E" />
        <Text style={styles.topBadgeText}>TOP SERVICE</Text>
      </View>

      {/* Card Header */}
      <View style={styles.aadhaarHeader}>
        <View style={styles.aadhaarIconBox}>
          <Ionicons name="card" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Aadhaar Update Service</Text>
          <Text style={styles.aadhaarProvider}>
            <Ionicons name="shield-checkmark" size={12} color={colors.primary} /> Virtual Net Hub Experts
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.aadhaarDescription}>
        Request this service and our VNH Experts will assist you.
      </Text>

      {/* Service Features */}
      <View style={styles.featuresGrid}>
        {SERVICE_FEATURES.map((f) => (
          <View key={f.text} style={styles.featureItem}>
            <View style={[styles.featureIconBox, { backgroundColor: f.color + '20' }]}>
              <Ionicons name={f.icon} size={15} color={f.color} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </View>
        ))}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Update types */}
      <Text style={styles.updateTypesLabel}>Updates Available:</Text>
      <View style={styles.updateTypesRow}>
        {['Name', 'Address', 'DOB', 'Mobile', 'Photo'].map((t) => (
          <View key={t} style={styles.updateTypeChip}>
            <Text style={styles.updateTypeChipText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* CTA Button */}
      <TouchableOpacity
        style={styles.requestNowBtn}
        onPress={() => setAadhaarModalVisible(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="create-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );
  const CustomServiceBottomCard = () => (
    <View style={styles.customCard}>
      <View style={styles.customTopBadge}>
        <Ionicons name="sparkles" size={11} color="#334155" />
        <Text style={styles.customTopBadgeText}>ANY OTHER SERVICE / SUPPORT</Text>
      </View>
      <View style={styles.aadhaarHeader}>
        <View style={styles.customIconBox}>
          <Ionicons name="chatbubbles" size={30} color="#fff" />
        </View>
        <View style={styles.aadhaarTitleBlock}>
          <Text style={styles.aadhaarTitle}>Didn't find your service?</Text>
          <Text style={[styles.aadhaarProvider, { color: '#475569' }]}>
            <Ionicons name="help-circle" size={12} color="#475569" /> We support custom requests
          </Text>
        </View>
      </View>
      <Text style={styles.aadhaarDescription}>
        Whether it's a unique government application, a technical bug you need fixed, or general documentation support, you can submit a custom request describing exactly what you need!
      </Text>
      <View style={styles.divider} />
      <TouchableOpacity style={styles.customRequestBtn} onPress={() => setCustomModalVisible(true)} activeOpacity={0.85}>
        <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
        <Text style={styles.requestNowText}>Request Service</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Services Explorer</Text>
        <Text style={styles.subtitle}>Professional help for your daily needs</Text>
      </View>

      <View style={styles.disclaimerBanner}>
        <Ionicons name="alert-circle" size={16} color="#B45309" />
        <Text style={styles.disclaimerText}>
          This is not a government portal. Virtual Net Hub provides assistance through experts to complete your service.
        </Text>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderService}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.secondary]} />
        }
        ListHeaderComponent={
          <>
            <VoterIdTopCard />
            <GovtJobTopCard />
            <ResumeTopCard />
            <DrivingLicenceTopCard />
            <PassportTopCard />
            <PANTopCard />
            <AadhaarTopCard />
          </>
        }
        ListFooterComponent={
          <>
            <CustomServiceBottomCard />
            <View style={{ height: 20 }} />
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="construct" size={48} color={colors.border} />
            <Text style={styles.emptyText}>No other services available at the moment.</Text>
          </View>
        }
      />

      <AadhaarRequestModal
        isVisible={aadhaarModalVisible}
        onClose={() => setAadhaarModalVisible(false)}
        onSuccess={() => {
          setAadhaarModalVisible(false);
          fetchServices();
        }}
      />
      <PANRequestModal
        isVisible={panModalVisible}
        onClose={() => setPanModalVisible(false)}
        onSuccess={() => {
          setPanModalVisible(false);
          fetchServices();
        }}
      />
      <PassportRequestModal
        isVisible={passportModalVisible}
        onClose={() => setPassportModalVisible(false)}
        onSuccess={() => {
          setPassportModalVisible(false);
          fetchServices();
        }}
      />
      <DrivingLicenceRequestModal
        isVisible={dlModalVisible}
        onClose={() => setDlModalVisible(false)}
        onSuccess={() => { setDlModalVisible(false); fetchServices(); }}
      />
      <VoterIdRequestModal
        isVisible={voterIdModalVisible}
        onClose={() => setVoterIdModalVisible(false)}
        onSuccess={() => { setVoterIdModalVisible(false); fetchServices(); }}
      />
      <GovtJobRequestModal
        isVisible={govtJobModalVisible}
        onClose={() => setGovtJobModalVisible(false)}
        onSuccess={() => { setGovtJobModalVisible(false); fetchServices(); }}
      />
      <ResumeRequestModal
        isVisible={resumeModalVisible}
        onClose={() => setResumeModalVisible(false)}
        onSuccess={() => { setResumeModalVisible(false); fetchServices(); }}
      />
      <CustomServiceRequestModal
        isVisible={customModalVisible}
        onClose={() => setCustomModalVisible(false)}
        onSuccess={() => { setCustomModalVisible(false); fetchServices(); }}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  disclaimerBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBEB', marginHorizontal: spacing.lg, padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, borderColor: '#FEF3C7', gap: 6, marginBottom: spacing.sm },
  disclaimerText: { flex: 1, fontSize: 12, color: '#B45309', fontWeight: '500' },
  list: { padding: spacing.lg, paddingTop: 10, paddingBottom: 100 },

  // --- Aadhaar Top Card ---
  aadhaarCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.primary + '40',
    ...shadows.medium,
    overflow: 'hidden',
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: spacing.md,
    gap: 4,
  },
  topBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.8,
  },
  aadhaarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  aadhaarIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aadhaarTitleBlock: { flex: 1 },
  aadhaarTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 24,
  },
  aadhaarProvider: {
    fontSize: 13,
    color: colors.primary,
    marginTop: 4,
    fontWeight: '500',
  },
  aadhaarDescription: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '47%',
    gap: 6,
  },
  featureIconBox: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
    flexWrap: 'wrap',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  updateTypesLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  updateTypesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: spacing.md,
  },
  updateTypeChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#ECFDF5',
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: colors.primary + '50',
  },
  updateTypeChipText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  requestNowBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
    ...shadows.soft,
  },
  requestNowText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  // --- Other Service Cards ---
  card: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerText: { flex: 1 },
  title: { fontSize: 19, fontWeight: '700', color: colors.text },
  providerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  provider: { fontSize: 14, color: colors.textMuted, marginLeft: 4, fontWeight: '500' },
  description: { fontSize: 15, color: colors.text, lineHeight: 22, marginBottom: spacing.lg },
  footer: { borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: spacing.md },
  btn: { height: 44, marginTop: spacing.xs, borderRadius: radius.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 40 },
  emptyText: { textAlign: 'center', marginTop: spacing.md, color: colors.textMuted, fontSize: 16 },

  // --- PAN Card ---
  panCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: '#D9770640',
    ...shadows.medium,
    overflow: 'hidden',
  },
  panTopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: spacing.md,
    gap: 4,
  },
  panTopBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.8,
  },
  panIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: '#D97706',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panTypeChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#FFFBEB',
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: '#D9770650',
  },
  panTypeChipText: {
    fontSize: 12,
    color: '#D97706',
    fontWeight: '600',
  },
  panRequestBtn: {
    backgroundColor: '#D97706',
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
    ...shadows.soft,
  },

  // --- Passport Card ---
  passportCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: '#2563EB40',
    ...shadows.medium,
    overflow: 'hidden',
  },
  passportTopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: spacing.md,
    gap: 4,
  },
  passportTopBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1E3A8A',
    letterSpacing: 0.8,
  },
  passportIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  passportTypeChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#EFF6FF',
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: '#2563EB50',
  },
  passportTypeChipText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  passportRequestBtn: {
    backgroundColor: '#2563EB',
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
    ...shadows.soft,
  },

  // --- Driving Licence Card ---
  dlCard: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1.5,
    borderColor: '#10B98140',
    ...shadows.medium,
    overflow: 'hidden',
  },
  dlTopBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    borderRadius: radius.round,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: spacing.md,
    gap: 4,
  },
  dlTopBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
    letterSpacing: 0.8,
  },
  dlIconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dlTypeChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: '#ECFDF5',
    borderRadius: radius.round,
    borderWidth: 1,
    borderColor: '#10B98150',
  },
  dlTypeChipText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  dlRequestBtn: {
    backgroundColor: '#10B981',
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
    ...shadows.soft,
  },

  // --- Voter ID Card ---
  voterCard: { backgroundColor: '#fff', borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.lg, borderWidth: 1.5, borderColor: '#0D948840', ...shadows.medium, overflow: 'hidden' },
  voterTopBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#CCFBF1', borderRadius: radius.round, paddingHorizontal: 10, paddingVertical: 4, marginBottom: spacing.md, gap: 4 },
  voterTopBadgeText: { fontSize: 10, fontWeight: '800', color: '#0F766E', letterSpacing: 0.8 },
  voterIconBox: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: '#0D9488', justifyContent: 'center', alignItems: 'center' },
  voterRequestBtn: { backgroundColor: '#0D9488', borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, gap: 8, ...shadows.soft },

  // --- Govt Job Card ---
  govtCard: { backgroundColor: '#fff', borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.lg, borderWidth: 1.5, borderColor: '#E11D4840', ...shadows.medium, overflow: 'hidden' },
  govtTopBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#FFE4E6', borderRadius: radius.round, paddingHorizontal: 10, paddingVertical: 4, marginBottom: spacing.md, gap: 4 },
  govtTopBadgeText: { fontSize: 10, fontWeight: '800', color: '#9F1239', letterSpacing: 0.8 },
  govtIconBox: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: '#E11D48', justifyContent: 'center', alignItems: 'center' },
  govtRequestBtn: { backgroundColor: '#E11D48', borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, gap: 8, ...shadows.soft },

  // --- Resume Card ---
  resumeCard: { backgroundColor: '#fff', borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.lg, borderWidth: 1.5, borderColor: '#7C3AED40', ...shadows.medium, overflow: 'hidden' },
  resumeTopBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#F5F3FF', borderRadius: radius.round, paddingHorizontal: 10, paddingVertical: 4, marginBottom: spacing.md, gap: 4 },
  resumeTopBadgeText: { fontSize: 10, fontWeight: '800', color: '#4C1D95', letterSpacing: 0.8 },
  resumeIconBox: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: '#7C3AED', justifyContent: 'center', alignItems: 'center' },
  resumeRequestBtn: { backgroundColor: '#7C3AED', borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, gap: 8, ...shadows.soft },

  // --- Custom Service Card ---
  customCard: { backgroundColor: '#fff', borderRadius: radius.xl, padding: spacing.lg, marginTop: spacing.md, marginBottom: spacing.lg, borderWidth: 1.5, borderColor: '#47556940', ...shadows.medium, overflow: 'hidden' },
  customTopBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: '#F1F5F9', borderRadius: radius.round, paddingHorizontal: 10, paddingVertical: 4, marginBottom: spacing.md, gap: 4 },
  customTopBadgeText: { fontSize: 10, fontWeight: '800', color: '#334155', letterSpacing: 0.8 },
  customIconBox: { width: 60, height: 60, borderRadius: radius.lg, backgroundColor: '#475569', justifyContent: 'center', alignItems: 'center' },
  customRequestBtn: { backgroundColor: '#475569', borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 15, gap: 8, ...shadows.soft },

  });
