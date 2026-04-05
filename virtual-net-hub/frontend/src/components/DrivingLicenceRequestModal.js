import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from './AppButton';
import { colors, spacing, radius, shadows } from '../theme/theme';
import api from '../api/axios';

const SERVICE_TYPES = [
  'LLR Apply',
  'DL Apply',
  'Slot Booking',
  'Renewal',
  'Correction',
  'Duplicate Licence'
];

const VEHICLE_TYPES = ['Bike', 'Car', 'Both'];

const DOCUMENTS = [
  {
    label: 'Identity Proof (Any One)',
    icon: 'card-outline',
    color: '#10B981',
    bg: '#ECFDF5',
    items: ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Passport'],
  },
  {
    label: 'Address Proof (Any One)',
    icon: 'home-outline',
    color: '#0891B2',
    bg: '#ECFEFF',
    items: ['Electricity Bill', 'Bank Passbook', 'Ration Card', 'Gas Bill'],
  },
  {
    label: 'DOB Proof (Any One)',
    icon: 'calendar-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    items: ['Birth Certificate', '10th Marks Memo', 'Passport'],
  },
  {
    label: 'Additional Requirements',
    icon: 'attach-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    items: ['Passport size photo', 'Signature', 'Active mobile number'],
  },
];

const ACCENT = '#10B981'; // Emerald Green theme for Driving Licence

export default function DrivingLicenceRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [vehicleType, setVehicleType] = useState('Bike');
  const [documentName, setDocumentName] = useState('');
  const [photoProvided, setPhotoProvided] = useState(false);
  const [signatureProvided, setSignatureProvided] = useState(false);
  const [slotDate, setSlotDate] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  const reset = () => {
    setName('');
    setMobile('');
    setServiceType('');
    setVehicleType('Bike');
    setDocumentName('');
    setPhotoProvided(false);
    setSignatureProvided(false);
    setSlotDate('');
    setDescription('');
    setActiveTab('form');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter your full name.');
      return;
    }
    if (!mobile.trim() || mobile.length < 10) {
      Alert.alert('Required', 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!serviceType) {
      Alert.alert('Required', 'Please select the type of service.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/driving-licence-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        service_type: serviceType,
        vehicle_type: vehicleType,
        document_name: documentName.trim() || null,
        photo_provided: photoProvided,
        signature_provided: signatureProvided,
        slot_date: slotDate.trim() || null,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your Driving Licence request has been received. A VNH coordinator will handle this application and contact you on your registered mobile number shortly.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('DL request error:', err);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const CheckBox = ({ label, value, onToggle }) => (
    <TouchableOpacity style={styles.checkboxRow} onPress={onToggle} activeOpacity={0.7}>
      <View style={[styles.checkbox, value && { backgroundColor: ACCENT, borderColor: ACCENT }]}>
        {value && <Ionicons name="checkmark" size={13} color="#fff" />}
      </View>
      <Text style={styles.checkboxLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconBox}>
                <Ionicons name="car-sport" size={26} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Driving Licence Services</Text>
                <Text style={styles.headerSub}>LLR / DL / Slot Booking</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'form' && styles.tabActive]}
              onPress={() => setActiveTab('form')}
            >
              <Ionicons name="create-outline" size={15} color={activeTab === 'form' ? ACCENT : colors.textMuted} />
              <Text style={[styles.tabText, activeTab === 'form' && { color: ACCENT, fontWeight: '700' }]}>
                Request Form
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'docs' && styles.tabActive]}
              onPress={() => setActiveTab('docs')}
            >
              <Ionicons name="documents-outline" size={15} color={activeTab === 'docs' ? ACCENT : colors.textMuted} />
              <Text style={[styles.tabText, activeTab === 'docs' && { color: ACCENT, fontWeight: '700' }]}>
                Documents Required
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {activeTab === 'form' ? (
              <View>
                {/* Full Name */}
                <Text style={styles.fieldLabel}>Full Name *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter your full name as per Aadhaar"
                    placeholderTextColor={colors.textMuted}
                    value={name}
                    onChangeText={setName}
                  />
                </View>

                {/* Mobile */}
                <Text style={styles.fieldLabel}>Mobile Number *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="call-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="10-digit active mobile number"
                    placeholderTextColor={colors.textMuted}
                    value={mobile}
                    onChangeText={setMobile}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                {/* Service Type */}
                <Text style={styles.fieldLabel}>Type of Service *</Text>
                <View style={styles.requestGrid}>
                  {SERVICE_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.requestChip, serviceType === type && styles.requestChipActive]}
                      onPress={() => setServiceType(type)}
                    >
                      <Ionicons
                        name={
                          type.includes('LLR') ? 'bicycle-outline' :
                          type.includes('DL Apply') ? 'car-sport-outline' :
                          type.includes('Slot') ? 'calendar-outline' :
                          type.includes('Renewal') ? 'refresh-outline' :
                          type.includes('Duplicate') ? 'copy-outline' : 'construct-outline'
                        }
                        size={16}
                        color={serviceType === type ? ACCENT : colors.textMuted}
                      />
                      <Text style={[styles.requestChipText, serviceType === type && styles.requestChipTextActive]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Vehicle Type */}
                <Text style={styles.fieldLabel}>Vehicle Type</Text>
                <View style={styles.passportTypeRow}>
                  {VEHICLE_TYPES.map((vt) => (
                    <TouchableOpacity
                      key={vt}
                      style={[styles.ptChip, vehicleType === vt && styles.ptChipActive]}
                      onPress={() => setVehicleType(vt)}
                    >
                      <Ionicons
                        name={vt === 'Bike' ? 'bicycle-outline' : vt === 'Car' ? 'car-sport-outline' : 'layers-outline'}
                        size={16}
                        color={vehicleType === vt ? '#fff' : colors.textMuted}
                      />
                      <Text style={[styles.ptChipText, vehicleType === vt && styles.ptChipTextActive]}>
                        {vt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Slot Date - Conditional */}
                {serviceType === 'Slot Booking' && (
                  <>
                    <Text style={styles.fieldLabel}>Preferred Slot Date</Text>
                    <View style={styles.inputWrap}>
                      <Ionicons name="calendar-clear-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="e.g. Next Monday, 25th Oct"
                        placeholderTextColor={colors.textMuted}
                        value={slotDate}
                        onChangeText={setSlotDate}
                      />
                    </View>
                  </>
                )}

                {/* Document Name */}
                <Text style={styles.fieldLabel}>Provided Documents Info</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="document-text-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Aadhaar Card, 10th Memo..."
                    placeholderTextColor={colors.textMuted}
                    value={documentName}
                    onChangeText={setDocumentName}
                  />
                </View>

                {/* Checkboxes */}
                <Text style={styles.fieldLabel}>Document Upload Confirmations</Text>
                <View style={styles.checkboxContainer}>
                  <CheckBox
                    label="I have a passport-size photo ready to submit"
                    value={photoProvided}
                    onToggle={() => setPhotoProvided(!photoProvided)}
                  />
                  <CheckBox
                    label="I have my original signature copy ready"
                    value={signatureProvided}
                    onToggle={() => setSignatureProvided(!signatureProvided)}
                  />
                </View>

                {/* Description */}
                <Text style={styles.fieldLabel}>Any Specific Instructions / Details (Optional)</Text>
                <TextInput
                  style={[styles.inputWrap, styles.inputMultiline]}
                  placeholder="e.g. Previous DL number, RTO office preference..."
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />

                {/* Security Notice */}
                <View style={styles.infoBanner}>
                  <Ionicons name="shield-checkmark" size={16} color={ACCENT} />
                  <Text style={styles.infoText}>
                    Your personal details and documents are highly secured. Only assigned experts will have access via the Coordinator Dashboard.
                  </Text>
                </View>

                <View style={[styles.infoBanner, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7', marginBottom: 15, marginTop: 15 }]}>
                  <Ionicons name="alert-circle" size={16} color="#B45309" />
                  <Text style={[styles.infoText, { color: '#B45309' }]}>
                    Important: This is not a government portal. Virtual Net Hub provides assistance through experts to complete your service.
                  </Text>
                </View>

                <AppButton
                  title={loading ? 'Submitting...' : 'Request Service'}
                  onPress={handleSubmit}
                  loading={loading}
                  style={styles.submitBtn}
                  styleText={{backgroundColor: ACCENT, color: '#fff'}}
                  customColor={ACCENT}
                />
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={handleClose}
                  style={styles.cancelBtn}
                />
                <View style={{ height: 30 }} />
              </View>
            ) : (
              <View>
                <Text style={styles.docsInfo}>
                  Make sure you have valid copies of the following documents before applying.
                </Text>
                {DOCUMENTS.map((doc) => (
                  <View key={doc.label} style={styles.docCard}>
                    <View style={styles.docHeader}>
                      <View style={[styles.docIconBox, { backgroundColor: doc.bg }]}>
                        <Ionicons name={doc.icon} size={18} color={doc.color} />
                      </View>
                      <Text style={styles.docLabel}>{doc.label}</Text>
                    </View>
                    <View style={styles.docItems}>
                      {doc.items.map((item) => (
                        <View key={item} style={styles.docItem}>
                          <View style={[styles.docDot, { backgroundColor: doc.color }]} />
                          <Text style={styles.docItemText}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
                <View style={{ height: 30 }} />
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '93%',
    ...shadows.medium,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: ACCENT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  headerSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.round,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: '#F3F4F6',
    borderRadius: radius.md,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    gap: 5,
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  tabText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  body: { padding: spacing.lg },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 13 : 10,
  },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: 15, color: colors.text },
  inputMultiline: { alignItems: 'flex-start', height: 90, paddingTop: spacing.sm },
  requestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.xs,
  },
  requestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    width: '48%',
    borderRadius: radius.md,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  requestChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: ACCENT,
  },
  requestChipText: { fontSize: 12, color: colors.textMuted, fontWeight: '500', flexShrink: 1 },
  requestChipTextActive: { color: ACCENT, fontWeight: '700' },
  passportTypeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.xs,
  },
  ptChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  ptChipActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  ptChipText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  ptChipTextActive: { color: '#fff', fontWeight: '700' },
  checkboxContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxLabel: { fontSize: 13, color: colors.text, flex: 1 },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  infoText: { flex: 1, fontSize: 12, color: '#065F46', lineHeight: 18 },
  submitBtn: { marginTop: spacing.md },
  cancelBtn: { marginTop: spacing.sm, borderColor: 'transparent' },
  docsInfo: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.md, lineHeight: 20 },
  docCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  docHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  docIconBox: { width: 34, height: 34, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' },
  docLabel: { fontSize: 14, fontWeight: '700', color: colors.text, flex: 1 },
  docItems: { paddingLeft: 42 },
  docItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  docDot: { width: 6, height: 6, borderRadius: 3 },
  docItemText: { fontSize: 13, color: colors.textMuted },
});
