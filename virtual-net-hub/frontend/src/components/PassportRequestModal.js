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

const REQUEST_TYPES = ['New Passport', 'Renewal', 'Correction', 'Lost / Damaged'];
const PASSPORT_TYPES = ['Normal', 'Tatkal'];

const DOCUMENTS = [
  {
    label: 'Identity Proof (Any One)',
    icon: 'card-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    items: ['Aadhaar Card', 'PAN Card', 'Voter ID', 'Driving License'],
  },
  {
    label: 'Address Proof (Any One)',
    icon: 'home-outline',
    color: '#0891B2',
    bg: '#ECFEFF',
    items: ['Electricity Bill', 'Bank Statement', 'Rent Agreement', 'Gas Bill'],
  },
  {
    label: 'DOB Proof (Any One)',
    icon: 'calendar-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    items: ['Birth Certificate', '10th Marks Memo', 'Previous Passport'],
  },
  {
    label: 'Additional Requirements',
    icon: 'attach-outline',
    color: '#059669',
    bg: '#ECFDF5',
    items: ['Passport size photos (white background)', 'Signature copy', 'Active mobile number for OTP'],
  },
];

const ACCENT = '#2563EB'; // Blue theme for passport

export default function PassportRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [requestType, setRequestType] = useState('');
  const [passportType, setPassportType] = useState('Normal');
  const [documentName, setDocumentName] = useState('');
  const [photoProvided, setPhotoProvided] = useState(false);
  const [signatureProvided, setSignatureProvided] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  const reset = () => {
    setName('');
    setMobile('');
    setRequestType('');
    setPassportType('Normal');
    setDocumentName('');
    setPhotoProvided(false);
    setSignatureProvided(false);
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
    if (!requestType) {
      Alert.alert('Required', 'Please select the type of passport request.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/passport-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        request_type: requestType,
        passport_type: passportType,
        document_name: documentName.trim() || null,
        photo_provided: photoProvided,
        signature_provided: signatureProvided,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your Passport request has been received. A VNH coordinator will contact you on your registered mobile number shortly.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Passport request error:', err);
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
                <Ionicons name="globe" size={22} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Passport Service</Text>
                <Text style={styles.headerSub}>Apply New / Renewal / Correction</Text>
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
                    placeholder="Enter your full name"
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
                    placeholder="10-digit mobile number"
                    placeholderTextColor={colors.textMuted}
                    value={mobile}
                    onChangeText={setMobile}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                {/* Request Type */}
                <Text style={styles.fieldLabel}>Type of Request *</Text>
                <View style={styles.requestGrid}>
                  {REQUEST_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.requestChip, requestType === type && styles.requestChipActive]}
                      onPress={() => setRequestType(type)}
                    >
                      <Ionicons
                        name={
                          type === 'New Passport' ? 'add-circle-outline' :
                          type === 'Renewal' ? 'refresh-outline' :
                          type === 'Correction' ? 'pencil-outline' : 'alert-circle-outline'
                        }
                        size={16}
                        color={requestType === type ? ACCENT : colors.textMuted}
                      />
                      <Text style={[styles.requestChipText, requestType === type && styles.requestChipTextActive]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Passport Type */}
                <Text style={styles.fieldLabel}>Passport Type</Text>
                <View style={styles.passportTypeRow}>
                  {PASSPORT_TYPES.map((pt) => (
                    <TouchableOpacity
                      key={pt}
                      style={[styles.ptChip, passportType === pt && styles.ptChipActive]}
                      onPress={() => setPassportType(pt)}
                    >
                      <Ionicons
                        name={pt === 'Normal' ? 'time-outline' : 'flash-outline'}
                        size={16}
                        color={passportType === pt ? '#fff' : colors.textMuted}
                      />
                      <Text style={[styles.ptChipText, passportType === pt && styles.ptChipTextActive]}>
                        {pt}
                      </Text>
                      {pt === 'Tatkal' && (
                        <View style={styles.tatkalBadge}>
                          <Text style={styles.tatkalBadgeText}>Fast</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Document Name */}
                <Text style={styles.fieldLabel}>Document You Will Provide</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="document-attach-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Aadhaar Card, Birth Certificate..."
                    placeholderTextColor={colors.textMuted}
                    value={documentName}
                    onChangeText={setDocumentName}
                  />
                </View>

                {/* Checkboxes */}
                <Text style={styles.fieldLabel}>Additional Confirmations</Text>
                <View style={styles.checkboxContainer}>
                  <CheckBox
                    label="I will provide passport size photos (white background)"
                    value={photoProvided}
                    onToggle={() => setPhotoProvided(!photoProvided)}
                  />
                  <CheckBox
                    label="I will provide a signature copy"
                    value={signatureProvided}
                    onToggle={() => setSignatureProvided(!signatureProvided)}
                  />
                </View>

                {/* Description */}
                <Text style={styles.fieldLabel}>Additional Notes (Optional)</Text>
                <TextInput
                  style={[styles.inputWrap, styles.inputMultiline]}
                  placeholder="Any specific instructions or details..."
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />

                {/* Security Notice */}
                <View style={styles.infoBanner}>
                  <Ionicons name="lock-closed" size={16} color={ACCENT} />
                  <Text style={styles.infoText}>
                    Your documents and personal details are handled securely. Only VNH coordinators can access your request.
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
                  Keep the following documents ready before submitting your passport request.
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
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: ACCENT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  headerSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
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
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: '47%',
    borderRadius: radius.md,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  requestChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: ACCENT,
  },
  requestChipText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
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
  ptChipText: { fontSize: 14, color: colors.textMuted, fontWeight: '600' },
  ptChipTextActive: { color: '#fff', fontWeight: '700' },
  tatkalBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: radius.round,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tatkalBadgeText: { fontSize: 10, color: '#92400E', fontWeight: '700' },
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
    backgroundColor: '#EFF6FF',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoText: { flex: 1, fontSize: 12, color: '#1E40AF', lineHeight: 18 },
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
