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

const ACCENT = '#475569'; // Slate Gray for Custom Service Request

export default function CustomServiceRequestModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [serviceTitle, setServiceTitle] = useState('');
  const [description, setDescription] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setName('');
    setMobile('');
    setServiceTitle('');
    setDescription('');
    setDocumentName('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name.trim() || !mobile.trim()) {
      Alert.alert('Required', 'Please fill in Name and Mobile Number.');
      return;
    }
    
    if (description.trim().length < 20) {
      Alert.alert('Validation Error', 'Please describe your requirement in at least 20 characters so we can understand your needs accurately.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/custom-service-requests', {
        user_name: name.trim(),
        mobile: mobile.trim(),
        service_title: serviceTitle.trim() || 'Custom Request',
        description: description.trim(),
        document_name: documentName.trim() || null,
      });
      
      const tagDetected = response.data?.auto_tag_detected || 'General';
      
      reset();
      onSuccess?.();
      Alert.alert(
        '✅ Request Submitted',
        `Your request has been successfully auto-assigned under the [${tagDetected}] category. An expert will reach out to you shortly!`,
        [{ text: 'OK', onPress: onClose }]
      );
    } catch (err) {
      console.error('Custom request error:', err);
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
                <Ionicons name="chatbubbles" size={24} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Custom Support Request</Text>
                <Text style={styles.headerSub}>Any unlisted service or help</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            <View style={styles.infoBanner}>
              <Ionicons name="information-circle" size={18} color={ACCENT} />
              <Text style={styles.infoText}>Describe your exact need below. Be sure to provide at least 20 characters in the description.</Text>
            </View>

            <Text style={styles.fieldLabel}>Full Name *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Your full name" placeholderTextColor={colors.textMuted} value={name} onChangeText={setName} />
            </View>

            <Text style={styles.fieldLabel}>Mobile Number *</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="call-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="10-digit mobile number for callback" placeholderTextColor={colors.textMuted} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" maxLength={10} />
            </View>

            <Text style={styles.fieldLabel}>Service Title</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="pencil-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="What do you need help with in a few words?" placeholderTextColor={colors.textMuted} value={serviceTitle} onChangeText={setServiceTitle} />
            </View>

            <View style={styles.descHeader}>
              <Text style={styles.fieldLabel}>Description (Mandatory) *</Text>
              <Text style={[styles.charCount, description.length < 20 ? {color: '#EF4444'} : {color: '#10B981'}]}>
                {description.length}/20 chars min
              </Text>
            </View>
            
            <TextInput 
              style={[styles.inputWrap, styles.inputMultiline, description.length > 0 && description.length < 20 && {borderColor: '#FECACA', borderWidth: 1.5}]} 
              placeholder="Explain exactly what type of service, documentation, or technical help you require. We are flexible!" 
              placeholderTextColor={colors.textMuted} 
              value={description} 
              onChangeText={setDescription} 
              multiline 
              textAlignVertical="top" 
            />

            <Text style={styles.fieldLabel}>Links or Upload References (Optional)</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="link-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="Mention file names, cloud links, etc." placeholderTextColor={colors.textMuted} value={documentName} onChangeText={setDocumentName} />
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
  infoBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: radius.md, padding: spacing.md, gap: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  infoText: { flex: 1, fontSize: 13, color: '#334155', lineHeight: 18 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: spacing.xs, marginTop: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: Platform.OS === 'ios' ? 12 : 9 },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, fontSize: 14, color: colors.text },
  inputMultiline: { alignItems: 'flex-start', paddingTop: spacing.sm, height: 120 },
  descHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  charCount: { fontSize: 11, fontWeight: '600', marginBottom: spacing.xs },
  submitBtn: { marginTop: spacing.lg },
  cancelBtn: { marginTop: spacing.sm, borderColor: 'transparent' },
});
