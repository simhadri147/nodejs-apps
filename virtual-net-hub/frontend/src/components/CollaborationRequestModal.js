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

const ACCENT = '#f59e0b'; // Amber for Collaboration

const COLLAB_TYPES = ['Company', 'Freelancer', 'Internet Center', 'Influencer', 'Individual'];

export default function CollaborationRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [collabType, setCollabType] = useState('Individual');
  const [companyName, setCompanyName] = useState('');
  const [experience, setExperience] = useState('');
  const [servicesProvided, setServicesProvided] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setName('');
    setMobile('');
    setEmail('');
    setCollabType('Individual');
    setCompanyName('');
    setExperience('');
    setServicesProvided('');
    setLocation('');
    setDescription('');
    setDocumentName('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim() || !mobile.trim() || !collabType) {
      Alert.alert('Required', 'Please fill in Name, Mobile Number, and Select a Collaboration Type.');
      return;
    }
    
    setLoading(true);
    try {
      await api.post('/collaboration-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        collaboration_type: collabType,
        company_name: companyName.trim(),
        experience: experience.trim(),
        services_provided: servicesProvided.trim(),
        location: location.trim(),
        description: description.trim(),
        document_name: documentName.trim()
      });
      
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted',
        'Your collaboration request has been received. Our team will review your profile and contact you shortly!',
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Collab request error:', err);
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
                <Ionicons name="briefcase" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Join Our Network</Text>
                <Text style={styles.headerSub}>Partner with Virtual Net Hub</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            <View style={styles.infoBanner}>
              <Ionicons name="business" size={18} color={ACCENT} />
              <Text style={styles.infoText}>We are looking for professionals and businesses to provide scalable services to our customers.</Text>
            </View>

            <Text style={styles.fieldLabel}>Full Name *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Your name" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
            </View>

            <Text style={styles.fieldLabel}>Mobile Number *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="10-digit mobile number" placeholderTextColor={colors.textMuted} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} />
            </View>
            
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="your@email.com" placeholderTextColor={colors.textMuted} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            </View>

            <Text style={styles.fieldLabel}>I want to partner as a: *</Text>
            <View style={styles.chipsContainer}>
              {COLLAB_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, collabType === type && styles.chipActive]}
                  onPress={() => setCollabType(type)}
                >
                  <Text style={[styles.chipText, collabType === type && styles.chipTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {(collabType === 'Company' || collabType === 'Internet Center') && (
              <>
                <Text style={styles.fieldLabel}>Company / Brand Name *</Text>
                <View style={styles.inputWrap}>
                  <Ionicons name="business-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="Registered business name" placeholderTextColor={colors.textMuted} value={companyName} onChangeText={setCompanyName} />
                </View>
              </>
            )}

            <Text style={styles.fieldLabel}>Location (City / State)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="location-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Where are you operating from?" placeholderTextColor={colors.textMuted} value={location} onChangeText={setLocation} />
            </View>

            <Text style={styles.fieldLabel}>Services Provided / Skills</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="construct-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="e.g. Graphic Design, Auditing, Passport Filing" placeholderTextColor={colors.textMuted} value={servicesProvided} onChangeText={setServicesProvided} />
            </View>

            <Text style={styles.fieldLabel}>Experience Details (Optional)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="time-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Years of exp or links to portfolio" placeholderTextColor={colors.textMuted} value={experience} onChangeText={setExperience} />
            </View>

            <Text style={styles.fieldLabel}>What kind of collaboration are you looking for?</Text>
            <TextInput 
              style={[styles.inputWrap, styles.inputMultiline]} 
              placeholder="Tell us how we can grow together..." 
              placeholderTextColor={colors.textMuted} 
              value={description} 
              onChangeText={setDescription} 
              multiline 
              textAlignVertical="top" 
            />

            <Text style={styles.fieldLabel}>Work Samples / Drive Links</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="link-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Attach links to drive/portfolio" placeholderTextColor={colors.textMuted} value={documentName} onChangeText={setDocumentName} />
            </View>

            <View style={[styles.infoBanner, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7', marginBottom: 15, marginTop: 15 }]}>
              <Ionicons name="alert-circle" size={16} color="#B45309" />
              <Text style={[styles.infoText, { color: '#B45309' }]}>
                Important: This is not a government portal. Virtual Net Hub provides assistance through experts to complete your service.
              </Text>
            </View>

            <AppButton title={loading ? 'Submitting...' : 'Request Service'} onPress={handleSubmit} loading={loading} style={styles.submitBtn} styleText={{backgroundColor: ACCENT, color: '#fff'}} customColor={ACCENT} />
            <AppButton title="Cancel" variant="outline" onPress={handleClose} style={styles.cancelBtn} />
            <View style={{ height: 30 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '90%', ...shadows.medium },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, paddingBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerIconBox: { width: 45, height: 45, borderRadius: radius.md, backgroundColor: ACCENT, justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm },
  headerTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  headerSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  closeBtn: { width: 32, height: 32, borderRadius: radius.round, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  body: { padding: spacing.lg, paddingTop: spacing.md },
  infoBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF3C7', borderRadius: radius.md, padding: spacing.md, gap: 8, borderWidth: 1, borderColor: '#FDE68A' },
  infoText: { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 18 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: spacing.xs, marginTop: spacing.md },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.xs },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.round, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: '#FEF3C7', borderColor: ACCENT },
  chipText: { fontSize: 13, color: colors.text, fontWeight: '500' },
  chipTextActive: { color: '#92400E', fontWeight: '700' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: Platform.OS === 'ios' ? 12 : 9 },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: 14, color: colors.text },
  inputMultiline: { alignItems: 'flex-start', paddingTop: spacing.sm, height: 90 },
  submitBtn: { marginTop: spacing.sm },
  cancelBtn: { marginTop: spacing.sm, borderColor: 'transparent' },
});
