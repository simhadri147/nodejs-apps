import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import apiService from '../services/api';
import { colors, spacing, radius, shadows } from '../theme/theme';
import { COLORS } from '../utils/constants';

const CATEGORIES = ['Government Jobs', 'IT Jobs', 'Non-IT Jobs', 'Work From Home', 'Other'];

export default function PostJobScreen() {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Other');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || !company.trim() || !description.trim()) {
      Alert.alert('Required fields', 'Please enter title, company, and description.');
      return;
    }

    setLoading(true);
    const result = await apiService.postExpertJob({
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      job_link: jobLink.trim(),
      category,
      location: location.trim() || undefined,
      salary_range: salaryRange.trim() || undefined,
    });
    setLoading(false);

    if (!result.ok) {
      Alert.alert(
        'Could not post job',
        result.error ||
          'Ensure the Expert backend is running and VNH_HUB_API_URL points to your Virtual Net Hub API (e.g. http://localhost:5000).'
      );
      return;
    }

    Alert.alert(
      'Submitted to Virtual Net Hub',
      result.data?.message ||
        'The job is in the same queue as posts from the main app. After verification it appears on the Jobs page.'
    );
    setTitle('');
    setCompany('');
    setLocation('');
    setSalaryRange('');
    setJobLink('');
    setDescription('');
    setCategory('Other');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.banner}>
            <Ionicons name="briefcase-outline" size={28} color={COLORS.surface} />
            <Text style={styles.bannerTitle}>Post a job</Text>
            <Text style={styles.bannerSub}>
              Listings go to Virtual Net Hub — same pipeline as the main app (verification, then Jobs page).
            </Text>
          </View>

          <View style={styles.form}>
            <AppInput
              label="Job title *"
              placeholder="e.g. Software Engineer"
              icon="briefcase-outline"
              value={title}
              onChangeText={setTitle}
            />
            <AppInput
              label="Company / organization *"
              placeholder="e.g. Acme Pvt Ltd"
              icon="business-outline"
              value={company}
              onChangeText={setCompany}
            />

            <Text style={styles.label}>Category *</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipSelected]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextSelected]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.row}>
              <View style={styles.rowHalf}>
                <AppInput
                  label="Location"
                  placeholder="e.g. Remote"
                  icon="location-outline"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
              <View style={styles.rowHalf}>
                <AppInput
                  label="Salary (monthly)"
                  placeholder="e.g. ₹25,000"
                  icon="cash-outline"
                  value={salaryRange}
                  onChangeText={setSalaryRange}
                />
              </View>
            </View>

            <AppInput
              label="Job link / external URL"
              placeholder="https://..."
              icon="link-outline"
              value={jobLink}
              onChangeText={setJobLink}
            />

            <AppInput
              label="Description *"
              placeholder="Role, responsibilities, requirements..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              style={{ minHeight: 120, textAlignVertical: 'top', paddingTop: spacing.sm }}
            />

            <View style={styles.infoBox}>
              <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
              <Text style={styles.infoText}>
                This post is sent to the Virtual Net Hub database. It appears on the public Jobs screen after
                verification (including from this Expert app).
              </Text>
            </View>

            <AppButton title="Submit to Virtual Net Hub" onPress={handleSubmit} loading={loading} style={styles.submit} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { paddingBottom: spacing.xl },
  banner: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: COLORS.primary,
  },
  bannerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.surface, marginTop: 8 },
  bannerSub: { fontSize: 14, color: 'rgba(255,255,255,0.92)', marginTop: 6, lineHeight: 20 },
  form: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadows.soft,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
    marginLeft: 4,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.round,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: colors.primary,
  },
  chipText: { fontSize: 13, color: colors.textMuted, fontWeight: '500' },
  chipTextSelected: { color: colors.primary, fontWeight: '700' },
  row: { flexDirection: 'row', gap: spacing.sm },
  rowHalf: { flex: 1 },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoText: { flex: 1, fontSize: 12, color: colors.primary, lineHeight: 18 },
  submit: { marginTop: spacing.sm },
});
