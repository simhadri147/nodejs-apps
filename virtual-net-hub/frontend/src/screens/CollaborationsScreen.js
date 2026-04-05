import React, { useState } from 'react';
import { View, StyleSheet, Text, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';
import AppButton from '../components/AppButton';
import { colors, spacing, radius, shadows } from '../theme/theme';
import api from '../api/axios';

const COLLABORATION_TYPES = [
  { label: 'Company', value: 'Company' },
  { label: 'Freelancer', value: 'Freelancer' },
  { label: 'Internet Center', value: 'Internet Center' },
  { label: 'Influencer', value: 'Influencer' },
  { label: 'Individual', value: 'Individual' },
];

export default function CollaborationsScreen() {
  const [formData, setFormData] = useState({
    fullName: '',
    type: '',
    description: '',
    contact: '',
    location: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return false;
    }
    if (!formData.type) {
      Alert.alert('Error', 'Please select collaboration type');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return false;
    }
    if (!formData.contact.trim()) {
      Alert.alert('Error', 'Please enter contact details');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const response = await api.post('/collaboration-requests', {
        name: formData.fullName,
        type: formData.type,
        description: formData.description,
        contact: formData.contact,
        location: formData.location,
        created_at: new Date().toISOString(),
      });

      Alert.alert(
        'Success!',
        'Your collaboration request has been submitted successfully.',
        [{ text: 'OK', onPress: () => resetForm() }]
      );
    } catch (error) {
      console.error('Submission error:', error);
      Alert.alert('Error', 'Failed to submit request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      type: '',
      description: '',
      contact: '',
      location: '',
    });
  };

  const renderTypeDropdown = () => (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity
        style={styles.dropdownHeader}
        onPress={() => setShowTypeDropdown(!showTypeDropdown)}
      >
        <Text style={formData.type ? styles.dropdownText : styles.placeholderText}>
          {formData.type || 'Select collaboration type'}
        </Text>
        <Ionicons 
          name={showTypeDropdown ? 'chevron-up' : 'chevron-down'} 
          size={20} 
          color={colors.textMuted} 
        />
      </TouchableOpacity>
      
      {showTypeDropdown && (
        <View style={styles.dropdownList}>
          {COLLABORATION_TYPES.map((type) => (
            <TouchableOpacity
              key={type.value}
              style={styles.dropdownItem}
              onPress={() => {
                handleInputChange('type', type.value);
                setShowTypeDropdown(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.dropdownItemText}>{type.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <ScreenWrapper>
      <TouchableWithoutFeedback onPress={() => setShowTypeDropdown(false)}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons name="people-circle-outline" size={40} color={colors.primary} />
            </View>
            <Text style={styles.headerTitle}>Request Collaboration</Text>
            <Text style={styles.subtitle}>
              Partner with us and grow your business with Virtual Net Hub
            </Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.fullName}
                onChangeText={(value) => handleInputChange('fullName', value)}
                placeholder="Enter your full name"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Type *</Text>
              {renderTypeDropdown()}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(value) => handleInputChange('description', value)}
                placeholder="Tell us about your collaboration interest, business, or services..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contact Details *</Text>
              <TextInput
                style={styles.input}
                value={formData.contact}
                onChangeText={(value) => handleInputChange('contact', value)}
                placeholder="Phone number or email address"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location (Optional)</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(value) => handleInputChange('location', value)}
                placeholder="City, State, Country"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <AppButton
              title={isSubmitting ? 'Submitting...' : 'Submit Request'}
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[
                styles.submitButton,
                isSubmitting && styles.disabledButton
              ]}
            />

            {isSubmitting && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.loadingText}>Submitting your request...</Text>
              </View>
            )}
          </View>

          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>What happens next?</Text>
              <Text style={styles.infoText}>
                Our team will review your collaboration request within 2-3 business days and contact you via the provided details.
              </Text>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingTop: spacing.xxl,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: spacing.lg,
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.medium,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: '#FAFAFA',
  },
  textArea: {
    height: 120,
    paddingTop: spacing.md,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: '#FAFAFA',
  },
  dropdownText: {
    fontSize: 16,
    color: colors.text,
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderTopWidth: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    zIndex: 1000,
    maxHeight: 200,
    elevation: 5, // Add elevation for Android
    ...shadows.medium,
  },
  dropdownItem: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemText: {
    fontSize: 16,
    color: colors.text,
  },
  submitButton: {
    marginTop: spacing.lg,
    paddingVertical: spacing.lg,
  },
  disabledButton: {
    opacity: 0.6,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.primary + '10',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
  },
});
