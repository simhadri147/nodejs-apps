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

const UPDATE_TYPES = ['Name', 'Address', 'Date of Birth', 'Mobile Number', 'Photo'];

const DOCUMENTS = [
  {
    label: 'Identity Proof (Any One)',
    icon: 'card-outline',
    color: '#4F46E5',
    bg: '#EEF2FF',
    items: ['Aadhaar Card', 'PAN Card', 'Passport', 'Voter ID'],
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
    label: 'Mobile Number',
    icon: 'phone-portrait-outline',
    color: '#059669',
    bg: '#ECFDF5',
    items: ['Active number required for OTP'],
  },
];

export default function AadhaarRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [updateType, setUpdateType] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'docs'

  const reset = () => {
    setName('');
    setMobile('');
    setUpdateType('');
    setDocumentName('');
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
    if (!updateType) {
      Alert.alert('Required', 'Please select the type of update needed.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/aadhaar-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        update_type: updateType,
        document_name: documentName.trim() || null,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your Aadhaar update request has been received. Our VNH coordinator will contact you shortly on your mobile number.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Aadhaar request error:', err);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
                <Ionicons name="card" size={22} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Aadhaar Update Service</Text>
                <Text style={styles.headerSub}>VNH Expert Support</Text>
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
                color={activeTab === 'form' ? colors.primary : colors.textMuted}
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
                color={activeTab === 'docs' ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.tabText, activeTab === 'docs' && styles.tabTextActive]}>
                Documents Required
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {activeTab === 'form' ? (
              <View>
                {/* Name */}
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

                {/* Type of Update */}
                <Text style={styles.fieldLabel}>Type of Update *</Text>
                <View style={styles.updateTypeGrid}>
                  {UPDATE_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.updateChip,
                        updateType === type && styles.updateChipActive,
                      ]}
                      onPress={() => setUpdateType(type)}
                    >
                      <Text
                        style={[
                          styles.updateChipText,
                          updateType === type && styles.updateChipTextActive,
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Document Name */}
                <Text style={styles.fieldLabel}>Document You Will Provide</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="document-attach-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Aadhaar Card, PAN Card..."
                    placeholderTextColor={colors.textMuted}
                    value={documentName}
                    onChangeText={setDocumentName}
                  />
                </View>

                {/* Description */}
                <Text style={styles.fieldLabel}>Additional Notes (Optional)</Text>
                <TextInput
                  style={[styles.inputWrap, styles.inputMultiline]}
                  placeholder="Describe the specific change needed..."
                  placeholderTextColor={colors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />

                {/* Info Banner */}
                <View style={styles.infoBanner}>
                  <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
                  <Text style={styles.infoText}>
                    Your request is securely handled. Only VNH coordinators can access your details.
                  </Text>
                </View>

                {/* Buttons */}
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
                  Keep the following documents ready before submitting your request.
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
    maxHeight: '92%',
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
    backgroundColor: colors.primary,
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
    color: colors.primary,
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
  updateTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.xs,
  },
  updateChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.round,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: colors.border,
  },
  updateChipActive: {
    backgroundColor: '#ECFDF5',
    borderColor: colors.primary,
  },
  updateChipText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  updateChipTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.primary,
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
