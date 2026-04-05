import React from 'react';
import { View, StyleSheet, Text, Linking, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../components/ScreenWrapper';
import AppButton from '../components/AppButton';
import { colors, spacing, radius } from '../theme/theme';

export default function JobPostedSuccessScreen({ navigation }) {
  const expertAppLink = 'vnhexpert://';

  const handleOpenExpertApp = async () => {
    try {
      const supported = await Linking.canOpenURL(expertAppLink);
      if (supported) {
        await Linking.openURL(expertAppLink);
      } else {
        // Fallback or info if app is not installed
        Linking.openURL('https://virtualnethub.com/expert');
      }
    } catch (err) {
      console.error('Expert Linking Error:', err);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark-done-circle" size={80} color={colors.success} />
        </View>
        
        <Text style={styles.title}>Job Submitted Successfully!</Text>
        
        <Text style={styles.description}>
          Your job has been posted and is now pending verification. To speed up the process or manage your roles, you can visit the VNH Expert app.
        </Text>

        <AppCard style={styles.expertCard}>
          <View style={styles.expertHeader}>
            <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
            <Text style={styles.expertTitle}>VNH Expert Hub</Text>
          </View>
          <Text style={styles.expertDesc}>
            Manage job approvals and coordinator tasks in the official expert app.
          </Text>
          <AppButton 
            title="Open VNH Expert App" 
            variant="primary" 
            onPress={handleOpenExpertApp} 
            style={styles.btn}
          />
        </AppCard>

        <TouchableOpacity 
          style={styles.homeLink} 
          onPress={() => navigation.navigate('Main')}
        >
          <Text style={styles.homeLinkText}>Go back to Home</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

// We need AppCard here, but for simplicity I will inline the card styles if AppCard is not easily accessible
// Actually, AppCard is already a common component.

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: spacing.xl 
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md
  },
  description: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl
  },
  expertCard: {
    width: '100%',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm
  },
  expertTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginLeft: spacing.sm
  },
  expertDesc: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.lg,
    lineHeight: 20
  },
  btn: {
    borderRadius: radius.md
  },
  homeLink: {
    marginTop: spacing.xl
  },
  homeLinkText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600'
  }
});
