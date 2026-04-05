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

const REQUEST_TYPES = ['New PAN', 'Correction'];
const CORRECTION_TYPES = ['Name', 'Date of Birth', 'Address', 'Other'];

const DOCUMENTS = [
  {
    label: 'Identity Proof (Any One)',
    icon: 'card-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    items: ['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License'],
  },
  {
    label: 'Address Proof (Any One)',
    icon: 'home-outline',
    color: '#0891B2',
    bg: '#ECFEFF',
    items: ['Electricity Bill', 'Bank Statement', 'Ration Card', 'Rent Agreement'],
  },
  {
    label: 'DOB Proof (Any One)',
    icon: 'calendar-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    items: ['Birth Certificate', '10th Certificate', 'Passport'],
  },
  {
    label: 'Additional Requirements',
    icon: 'attach-outline',
    color: '#059669',
    bg: '#ECFDF5',
    items: ['Passport size photo', 'Signature copy', 'Active mobile number for OTP'],
  },
];

export default function PANRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [requestType, setRequestType] = useState('');
  const [correctionType, setCorrectionType] = useState('');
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
    setCorrectionType('');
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
      Alert.alert('Required', 'Please select the type of request (New PAN or Correction).');
      return;
    }
    if (requestType === 'Correction' && !correctionType) {
      Alert.alert('Required', 'Please select the correction type.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/pan-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        request_type: requestType,
        correction_type: requestType === 'Correction' ? correctionType : null,
        document_name: documentName.trim() || null,
        photo_provided: photoProvided,
        signature_provided: signatureProvided,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your PAN Card request has been received. A VNH coordinator will contact you on your registered mobile number shortly.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('PAN request error:', err);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const CheckBox = ({ label, value, onToggle, color = colors.primary }) => (
    <TouchableOpacity style={styles.checkboxRow} onPress={onToggle} activeOpacity={0.7}>
      <View style={[styles.checkbox, value && { backgroundColor: color, borderColor: color }]}>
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
                <Ionicons name="id-card" size={22} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>PAN Card Service</Text>
                <Text style={styles.headerSub}>Apply New / Correction</Text>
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
              <Ionicons
                name="create-outline"
                size={15}
                color={activeTab === 'form' ? '#D97706' : colors.textMuted}
              />
              <Text style={[styles.tabText, activeTab === 'form' && styles.tabTextActive]}>
                Request Form
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'docs' && styles.tabActive]}
              onPress={() => setActiveTab('docs')}
            >
              <Ionicons
                name="documents-outline"
                size={15}
                color={activeTab === 'docs' ? '#D97706' : colors.textMuted}
              />
              <Text style={[styles.tabText, activeTab === 'docs' && styles.tabTextActive]}>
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
                <View style={styles.chipRow}>
                  {REQUEST_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.bigChip, requestType === type && styles.bigChipActive]}
                      onPress={() => {
                        setRequestType(type);
                        setCorrectionType('');
                      }}
                    >
                      <Ionicons
                        name={type === 'New PAN' ? 'add-circle-outline' : 'pencil-outline'}
                        size={18}
                        color={requestType === type ? '#D97706' : colors.textMuted}
                      />
                      <Text style={[styles.bigChipText, requestType === type && styles.bigChipTextActive]}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Correction type — only shown when Correction is selected */}
                {requestType === 'Correction' && (
                  <>
                    <Text style={styles.fieldLabel}>Correction Type *</Text>
                    <View style={styles.correctionGrid}>
                      {CORRECTION_TYPES.map((ct) => (
                        <TouchableOpacity
                          key={ct}
                          style={[styles.corrChip, correctionType === ct && styles.corrChipActive]}
                          onPress={() => setCorrectionType(ct)}
                        >
                          <Text style={[styles.corrChipText, correctionType === ct && styles.corrChipTextActive]}>
                            {ct}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}

                {/* Document Name */}
                <Text style={styles.fieldLabel}>Document You Will Provide</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="document-attach-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Aadhaar Card, Passport..."
                    placeholderTextColor={colors.textMuted}
                    value={documentName}
                    onChangeText={setDocumentName}
                  />
                </View>

                {/* Checkboxes */}
                <Text style={styles.fieldLabel}>Additional Confirmations</Text>
                <View style={styles.checkboxContainer}>
                  <CheckBox
                    label="I will provide a passport size photo"
                    value={photoProvided}
                    onToggle={() => setPhotoProvided(!photoProvided)}
                    color="#D97706"
                  />
                  <CheckBox
                    label="I will provide a signature copy"
                    value={signatureProvided}
                    onToggle={() => setSignatureProvided(!signatureProvided)}
                    color="#D97706"
                  />
                </View>

                {/* Description */}
                <Text style={styles.fieldLabel}>Additional Notes (Optional)</Text>
                <TextInput
                  style={[styles.inputWrap, styles.inputMultiline]}
                  placeholder="Any specific details or instructions..."
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />

                {/* Security Notice */}
                <View style={styles.infoBanner}>
                  <Ionicons name="lock-closed" size={16} color="#D97706" />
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
                  Keep the following documents ready before submitting your PAN request.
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
    gap: spacing.sm,
  },
  headerIconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: '#D97706',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  headerSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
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
  tabText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#D97706',
    fontWeight: '700',
  },
  body: {
    padding: spacing.lg,
  },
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
  inputIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  inputMultiline: {
    alignItems: 'flex-start',
    height: 90,
    paddingTop: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: spacing.xs,
  },
  bigChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: '#F9FAFB',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  bigChipActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#D97706',
  },
  bigChipText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
  bigChipTextActive: {
    color: '#D97706',
    fontWeight: '700',
  },
  correctionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.xs,
  },
  corrChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.round,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: colors.border,
  },
  corrChipActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#D97706',
  },
  corrChipText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  corrChipTextActive: {
    color: '#D97706',
    fontWeight: '700',
  },
  checkboxContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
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
  checkboxLabel: {
    fontSize: 13,
    color: colors.text,
    flex: 1,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 18,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
  cancelBtn: {
    marginTop: spacing.sm,
    borderColor: 'transparent',
  },
  // Docs tab
  docsInfo: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  docCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  docIconBox: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  docLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  docItems: {
    paddingLeft: 42,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },
  docDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  docItemText: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
