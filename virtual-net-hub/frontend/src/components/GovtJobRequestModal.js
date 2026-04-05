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

const DOCUMENTS = [
  {
    label: 'Identity Proof',
    icon: 'card-outline',
    color: '#E11D48',
    bg: '#FFE4E6',
    items: ['Aadhaar Card (Mandatory)', 'PAN/Passport (Optional)'],
  },
  {
    label: 'Educational Certificates',
    icon: 'school-outline',
    color: '#0284C7',
    bg: '#E0F2FE',
    items: ['10th Marks Memo', '12th / Inter Certificate', 'Degree Certificates'],
  },
  {
    label: 'Required Uploads',
    icon: 'attach-outline',
    color: '#059669',
    bg: '#ECFDF5',
    items: ['Recent Passport Size Photo', 'Clean format Signature', 'Caste Certificate (if applicable)', 'Income Certificate (if applicable)'],
  },
];

const ACCENT = '#E11D48'; // Deep Rose/Crimson for Government Jobs

export default function GovtJobRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [jobName, setJobName] = useState('');
  const [qualification, setQualification] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  const reset = () => {
    setName('');
    setMobile('');
    setJobName('');
    setQualification('');
    setDocumentName('');
    setDescription('');
    setActiveTab('form');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim() || !mobile.trim() || !jobName.trim()) {
      Alert.alert('Required', 'Please fill in Name, Mobile, and Job Name correctly.');
      return;
    }
    if (mobile.length < 10) {
      Alert.alert('Invalid', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/govt-job-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        job_name: jobName.trim(),
        qualification: qualification.trim() || null,
        document_name: documentName.trim() || null,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your job application request has been securely forwarded to a VNH Coordinator. We will assist you shortly.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Govt Job request error:', err);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent={true} onRequestClose={handleClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconBox}>
                <Ionicons name="library" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Govt Job Apply</Text>
                <Text style={styles.headerSub}>Central & State Gov Exams</Text>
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
              <Text style={[styles.tabText, activeTab === 'docs' && { color: ACCENT, fontWeight: '700' }]}>Documents Required</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {activeTab === 'form' ? (
              <View>
                <Text style={styles.fieldLabel}>Full Name (As per 10th cert) *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="Enter your full name" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
                </View>

                <Text style={styles.fieldLabel}>Mobile Number *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="call-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="10-digit mobile number" placeholderTextColor={colors.textMuted} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} />
                </View>

                <Text style={styles.fieldLabel}>Job Name / Exam Name *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="briefcase-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. SSC CGL, RRB NTPC..." placeholderTextColor={colors.textMuted} value={jobName} onChangeText={setJobName} />
                </View>

                <Text style={styles.fieldLabel}>Highest Qualification</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="school-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. B.Tech, Degree..." placeholderTextColor={colors.textMuted} value={qualification} onChangeText={setQualification} />
                </View>

                <Text style={styles.fieldLabel}>Documents You Can Provide</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="folder-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. Aadhaar, Degree Memos, Photo" placeholderTextColor={colors.textMuted} value={documentName} onChangeText={setDocumentName} />
                </View>

                <Text style={styles.fieldLabel}>Additional Details (Optional)</Text>
                <TextInput style={[styles.inputWrap, styles.inputMultiline]} placeholder="Category requirements, post preferences..." placeholderTextColor={colors.textMuted} value={description} onChangeText={setDescription} multiline numberOfLines={3} textAlignVertical="top" />

                <View style={styles.infoBanner}>
                  <Ionicons name="checkmark-done-circle" size={16} color={ACCENT} />
                  <Text style={styles.infoText}>We ensure zero mistakes during application submission. Your docs are verified before uploading.</Text>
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
                <Text style={styles.docsInfo}>Keep your documents physically ready or softly scanned for seamless application filing by our experts.</Text>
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
  inputMultiline: { alignItems: 'flex-start', height: 90, paddingTop: spacing.sm },
  infoBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF1F2', borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, gap: 8, borderWidth: 1, borderColor: '#FECDD3' },
  infoText: { flex: 1, fontSize: 12, color: '#9F1239', lineHeight: 18 },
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
