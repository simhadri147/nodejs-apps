import React, { useState } from 'react';
import { View, StyleSheet, Text, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { colors, spacing, radius } from '../theme/theme';
import api from '../api/axios';

export default function CreateJobScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Other');
  const [loading, setLoading] = useState(false);

  const categories = ['Government Jobs', 'IT Jobs', 'Non-IT Jobs', 'Work From Home', 'Other'];

  const handleCreateJob = async () => {
    if (!title || !company || !description) {
      Alert.alert('Error', 'Please fill in all required fields (Title, Company, Description)');
      return;
    }

    try {
      setLoading(true);
      await api.post('/jobs', { 
        title, 
        company, 
        description,
        job_link: jobLink, // Add job link
        category,          // Add category
      });
      
      navigation.navigate('JobPostedSuccess');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to create job.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Job Details</Text>
            <Text style={styles.headerDesc}>Fill in the information below to post a new job opening.</Text>
          </View>

          <View style={styles.form}>
            <AppInput
              label="Job Title *"
              placeholder="e.g. Software Engineer"
              icon="briefcase-outline"
              value={title}
              onChangeText={setTitle}
            />

            <AppInput
              label="Company / Organization *"
              placeholder="e.g. Virtual Net Hub"
              icon="business-outline"
              value={company}
              onChangeText={setCompany}
            />

            <Text style={styles.label}>Job Category *</Text>
            <View style={styles.chipContainer}>
              {categories.map(cat => (
                <TouchableOpacity 
                  key={cat} 
                  style={[styles.chip, category === cat && styles.chipSelected]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextSelected]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <AppInput
                  label="Location"
                  placeholder="e.g. Remote"
                  icon="location-outline"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppInput
                  label="Salary (Monthly)"
                  placeholder="e.g. ₹25,000"
                  icon="cash-outline"
                  value={salary}
                  onChangeText={setSalary}
                />
              </View>
            </View>

            <AppInput
              label="Job Link / External URL"
              placeholder="e.g. https://linkedin.com/jobs/..."
              icon="link-outline"
              value={jobLink}
              onChangeText={setJobLink}
            />

            <AppInput
              label="Job Description *"
              placeholder="Describe the role, responsibilities, and requirements..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              style={{ minHeight: 120, textAlignVertical: 'top', paddingTop: spacing.sm }}
            />

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.infoText}>
                Note: Your job post will be reviewed by our admin team before becoming public.
              </Text>
            </View>

            <AppButton 
              title="Post Job for Verification" 
              onPress={handleCreateJob} 
              loading={loading}
              style={styles.submitBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  header: { marginBottom: spacing.xl },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  headerDesc: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  form: { 
    backgroundColor: colors.surface, 
    padding: spacing.lg, 
    borderRadius: radius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  row: { flexDirection: 'row' },
  infoBox: { 
    flexDirection: 'row', 
    backgroundColor: '#EEF2FF', 
    padding: spacing.md, 
    borderRadius: radius.md,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  infoText: { 
    flex: 1, 
    fontSize: 12, 
    color: colors.primary, 
    marginLeft: spacing.sm,
    lineHeight: 18,
  },
  submitBtn: { marginTop: spacing.sm },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginLeft: 4,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.lg,
    paddingHorizontal: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.round,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: '#EFFFFA',
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
});
