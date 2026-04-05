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

const REQUEST_TYPES = ['New Voter ID', 'Correction / Update', 'Address Change', 'Duplicate Card'];

const DOCUMENTS = [
  {
    label: 'Identity Proof',
    icon: 'person-outline',
    color: '#0D9488',
    bg: '#CCFBF1',
    items: ['Aadhaar Card', 'PAN Card', 'Passport', 'Driving Licence'],
  },
  {
    label: 'Address Proof',
    icon: 'home-outline',
    color: '#0284C7',
    bg: '#E0F2FE',
    items: ['Electricity Bill', 'Bank Passbook', 'Ration Card', 'Rent Agreement'],
  },
  {
    label: 'DOB Proof',
    icon: 'calendar-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    items: ['Birth Certificate', '10th Marks Memo', 'Passport'],
  },
  {
    label: 'Additional',
    icon: 'attach-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    items: ['Passport size photo', 'Signature', 'Active mobile number'],
  },
];

const ACCENT = '#0D9488'; // Teal/Cyan for Voter ID/Civic Duty

export default function VoterIdRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [requestType, setRequestType] = useState('');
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
    if (!name.trim() || !mobile.trim() || !requestType) {
      Alert.alert('Required', 'Please fill in Name, Mobile, and select Request Type.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/voter-id-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        request_type: requestType,
        document_name: documentName.trim() || null,
        photo_provided: photoProvided,
        signature_provided: signatureProvided,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your Voter ID request has been placed. An expert will verify your details and connect with you soon.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Voter ID request error:', err);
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
    <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconBox}>
                <Ionicons name="card" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Voter ID Service</Text>
                <Text style={styles.headerSub}>New / Correction / Duplicate</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabRow}>
            <TouchableOpacity style={[styles.tab, activeTab === 'form' && styles.tabActive]} onPress={() => setActiveTab('form')}>
              <Ionicons name="create-outline" size={15} color={activeTab === 'form' ? ACCENT : colors.textMuted} />
              <Text style={[styles.tabText, activeTab === 'form' && { color: ACCENT, fontWeight: '700' }]}>Request Form</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeTab === 'docs' && styles.tabActive]} onPress={() => setActiveTab('docs')}>
              <Ionicons name="documents-outline" size={15} color={activeTab === 'docs' ? ACCENT : colors.textMuted} />
              <Text style={[styles.tabText, activeTab === 'docs' && { color: ACCENT, fontWeight: '700' }]}>Requirements</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {activeTab === 'form' ? (
              <View>
                <Text style={styles.fieldLabel}>Full Name *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="Enter your full name" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
                </View>

                <Text style={styles.fieldLabel}>Mobile Number *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="call-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="10-digit mobile number" placeholderTextColor={colors.textMuted} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} />
                </View>

                <Text style={styles.fieldLabel}>Type of Request *</Text>
                <View style={styles.requestGrid}>
                  {REQUEST_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[styles.requestChip, requestType === type && styles.requestChipActive]}
                      onPress={() => setRequestType(type)}
                    >
                      <Ionicons
                        name={type.includes('New') ? 'add-circle-outline' : type.includes('Address') ? 'location-outline' : type.includes('Duplicate') ? 'copy-outline' : 'pencil-outline'}
                        size={16}
                        color={requestType === type ? ACCENT : colors.textMuted}
                      />
                      <Text style={[styles.requestChipText, requestType === type && styles.requestChipTextActive]}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.fieldLabel}>Document References</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="document-attach-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. Aadhaar, Photo, Rent Agreement..." placeholderTextColor={colors.textMuted} value={documentName} onChangeText={setDocumentName} />
                </View>

                <Text style={styles.fieldLabel}>Confirmations</Text>
                <View style={styles.checkboxContainer}>
                  <CheckBox label="I can provide a clear passport-size photo" value={photoProvided} onToggle={() => setPhotoProvided(!photoProvided)} />
                  <CheckBox label="I can provide a wet signature copy" value={signatureProvided} onToggle={() => setSignatureProvided(!signatureProvided)} />
                </View>

                <Text style={styles.fieldLabel}>Additional Notes (Optional)</Text>
                <TextInput style={[styles.inputWrap, styles.inputMultiline]} placeholder="Any specific requirements..." placeholderTextColor={colors.textMuted} value={description} onChangeText={setDescription} multiline numberOfLines={2} textAlignVertical="top" />

                <View style={styles.infoBanner}>
                  <Ionicons name="shield-checkmark" size={16} color={ACCENT} />
                  <Text style={styles.infoText}>Your data is securely stored and exclusively processed by a VNH verified coordinator.</Text>
                </View>

                <View style={[styles.infoBanner, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7', marginBottom: 15 }]}>
                  <Ionicons name="alert-circle" size={16} color="#B45309" />
                  <Text style={[styles.infoText, { color: '#B45309' }]}>
                    Important: This is not a government portal. Virtual Net Hub provides assistance through experts to complete your service.
                  </Text>
                </View>

                <AppButton title={loading ? 'Submitting...' : 'Request Service'} onPress={handleSubmit} loading={loading} style={styles.submitBtn} styleText={{backgroundColor: ACCENT, color: '#fff'}} customColor={ACCENT} />
                <AppButton title="Cancel" variant="outline" onPress={handleClose} style={styles.cancelBtn} />
                <View style={{ height: 30 }} />
              </View>
            ) : (
              <View>
                <Text style={styles.docsInfo}>Make sure you possess valid identity proofs before placing a request.</Text>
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
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '90%', ...shadows.medium },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerIconBox: { width: 45, height: 45, borderRadius: radius.md, backgroundColor: ACCENT, justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  headerSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: radius.round, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  tabRow: { flexDirection: 'row', marginHorizontal: spacing.lg, marginTop: spacing.md, backgroundColor: '#F3F4F6', borderRadius: radius.md, padding: 4 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, gap: 5, borderRadius: radius.sm },
  tabActive: { backgroundColor: colors.surface, ...shadows.soft },
  tabText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  body: { padding: spacing.lg },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: spacing.xs, marginTop: spacing.md },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: Platform.OS === 'ios' ? 12 : 9 },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: 14, color: colors.text },
  inputMultiline: { alignItems: 'flex-start', paddingTop: spacing.sm },
  requestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.xs },
  requestChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 10, width: '48%', borderRadius: radius.md, backgroundColor: '#F9FAFB', borderWidth: 1.5, borderColor: colors.border },
  requestChipActive: { backgroundColor: '#CCFBF1', borderColor: ACCENT },
  requestChipText: { fontSize: 12, color: colors.textMuted, fontWeight: '500', flexShrink: 1 },
  requestChipTextActive: { color: '#0F766E', fontWeight: '700' },
  checkboxContainer: { backgroundColor: '#F9FAFB', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  checkboxLabel: { fontSize: 13, color: colors.text, flex: 1 },
  infoBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDFA', borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, gap: 8, borderWidth: 1, borderColor: '#99F6E4' },
  infoText: { flex: 1, fontSize: 12, color: '#115E59', lineHeight: 18 },
  submitBtn: { marginTop: spacing.md },
  cancelBtn: { marginTop: spacing.sm, borderColor: 'transparent' },
  docsInfo: { fontSize: 14, color: colors.textMuted, marginBottom: spacing.md, lineHeight: 20 },
  docCard: { backgroundColor: '#F9FAFB', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  docHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  docIconBox: { width: 34, height: 34, borderRadius: radius.sm, justifyContent: 'center', alignItems: 'center' },
  docLabel: { fontSize: 14, fontWeight: '700', color: colors.text, flex: 1 },
  docItems: { paddingLeft: 42 },
  docItem: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  docDot: { width: 6, height: 6, borderRadius: 3 },
  docItemText: { fontSize: 13, color: colors.textMuted },
});
