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
    label: 'Profile Foundation',
    icon: 'text-outline',
    color: '#7C3AED',
    bg: '#F5F3FF',
    items: ['Academic Details & Percentages', 'Career Objective or Summary'],
  },
  {
    label: 'Experience & Skills',
    icon: 'briefcase-outline',
    color: '#0891B2',
    bg: '#ECFEFF',
    items: ['Internship / Job Experience', 'Technical & Soft Skills', 'Projects Completed'],
  },
  {
    label: 'Additional',
    icon: 'image-outline',
    color: '#D97706',
    bg: '#FFFBEB',
    items: ['Professional Profile Photo (Optional)'],
  },
];

const ACCENT = '#7C3AED'; // Indigo/Purple for Resume/Professional

export default function ResumeRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('');
  const [skills, setSkills] = useState('');
  const [experience, setExperience] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  const reset = () => {
    setName('');
    setMobile('');
    setEmail('');
    setQualification('');
    setSkills('');
    setExperience('');
    setDocumentName('');
    setDescription('');
    setActiveTab('form');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim() || !mobile.trim() || !email.trim()) {
      Alert.alert('Required', 'Please fill in Name, Mobile, and Email correctly.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/resume-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        qualification: qualification.trim() || null,
        skills: skills.trim() || null,
        experience: experience.trim() || null,
        document_name: documentName.trim() || null,
        description: description.trim() || null,
      });
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted!',
        'Your resume request has been placed. An expert will draft an ATS-friendly resume and contact you soon.',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Resume request error:', err);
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
                <Ionicons name="document-text" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Resume Creation</Text>
                <Text style={styles.headerSub}>Professional ATS Formats</Text>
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
              <Text style={[styles.tabText, activeTab === 'form' && { color: ACCENT, fontWeight: '700' }]}>Resume Details</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeTab === 'docs' && styles.tabActive]} onPress={() => setActiveTab('docs')}>
              <Ionicons name="list-outline" size={15} color={activeTab === 'docs' ? ACCENT : colors.textMuted} />
              <Text style={[styles.tabText, activeTab === 'docs' && { color: ACCENT, fontWeight: '700' }]}>What We Need</Text>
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

                <View style={styles.row}>
                  <View style={{flex: 1, marginRight: 8}}>
                    <Text style={styles.fieldLabel}>Mobile Number *</Text>
                    <View style={styles.inputWrap}>
                      <TextInput style={styles.input} placeholder="10-digits" placeholderTextColor={colors.textMuted} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} />
                    </View>
                  </View>
                  <View style={{flex: 1, marginLeft: 8}}>
                    <Text style={styles.fieldLabel}>Email ID *</Text>
                    <View style={styles.inputWrap}>
                      <TextInput style={styles.input} placeholder="you@email.com" placeholderTextColor={colors.textMuted} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                    </View>
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Latest Qualification</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="school-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. B.Tech in CSE / MBA Finance" placeholderTextColor={colors.textMuted} value={qualification} onChangeText={setQualification} />
                </View>

                <Text style={styles.fieldLabel}>Key Skills</Text>
                <TextInput style={[styles.inputWrap, styles.inputMultiline, {height: 70}]} placeholder="React, Node.js, Communication..." placeholderTextColor={colors.textMuted} value={skills} onChangeText={setSkills} multiline textAlignVertical="top" />

                <Text style={styles.fieldLabel}>Experience (if any)</Text>
                <TextInput style={[styles.inputWrap, styles.inputMultiline, {height: 70}]} placeholder="e.g. 2 years at TechCorp..." placeholderTextColor={colors.textMuted} value={experience} onChangeText={setExperience} multiline textAlignVertical="top" />

                <Text style={styles.fieldLabel}>Upload Details Reference</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="cloud-upload-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="e.g. Link to old resume or portfolio" placeholderTextColor={colors.textMuted} value={documentName} onChangeText={setDocumentName} />
                </View>

                <Text style={styles.fieldLabel}>Career Objective / Note (Optional)</Text>
                <TextInput style={[styles.inputWrap, styles.inputMultiline]} placeholder="What specific role are you targeting?" placeholderTextColor={colors.textMuted} value={description} onChangeText={setDescription} multiline numberOfLines={2} textAlignVertical="top" />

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
                <Text style={styles.docsInfo}>To generate a comprehensive resume, keep these details handy when the coordinator contacts you.</Text>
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
  row: { flexDirection: 'row', alignItems: 'center' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: Platform.OS === 'ios' ? 12 : 9 },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: 14, color: colors.text },
  inputMultiline: { alignItems: 'flex-start', paddingTop: spacing.sm },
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
