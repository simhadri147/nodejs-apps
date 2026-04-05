import React, { useState } from 'react';
import { View, StyleSheet, Text, Alert, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/axios';
import ScreenWrapper from '../components/ScreenWrapper';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { colors, spacing } from '../theme/theme';

export default function LoginScreen({ navigation }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [verificationId, setVerificationId] = useState(null);
  const [loading, setLoading] = useState(false);

  const requestOtp = async () => {
    // Basic phone validation (+1234567890 format or 10-digits)
    const formattedPhone = phone;
    
    if (formattedPhone.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setLoading(true);
      
      const res = await api.post('/auth/send-otp', {
        phone: formattedPhone
      });
      
      if (res.status === 200) {
        setVerificationId(formattedPhone);
        Alert.alert('OTP Sent', `A mock code has been generated. Use 123456 to login.`);
      }

    } catch (err) {
      console.error('Send OTP Error:', err);
      Alert.alert('Error', err.response?.data?.error || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    try {
      setLoading(true);
      
      const res = await api.post('/auth/verify-otp', { 
        phone: verificationId,
        otp: otp
      });
      
      if (res.data.user) {
        // Securely store the returned user ID into local storage!
        await AsyncStorage.setItem('user-id', res.data.user.id.toString());
        navigation.replace('Main');
      }
    } catch (err) {
      console.error('Verify OTP Error:', err);
      Alert.alert('Error', err.response?.data?.error || 'Invalid OTP Code.');
    } finally {
      setLoading(false);
    }
  };

  const handleDevTestBypass = async () => {
    // Fast bypass without API calls - directly navigate to main app
    try {
      setLoading(true);
      
      // Store a mock user ID locally without backend call
      await AsyncStorage.setItem('user-id', '999999');
      
      // Navigate immediately
      navigation.replace('Main');
    } catch (err) {
       console.error(err);
       Alert.alert('Bypass Error', 'Failed to bypass login.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert('Google Login', 'Google Sign-In is not yet configured, but the UI is ready!');
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('../../assets/images/logo.jpg')} 
              style={{ width: 100, height: 100, borderRadius: 50 }} 
              resizeMode="cover"
            />
          </View>
          <Text style={styles.title}>Virtual Net Hub</Text>
          <Text style={styles.subtitle}>Welcome to Virtual Net Hub</Text>
        </View>
        
        <View style={styles.formContainer}>
          {!verificationId ? (
            <>
              <AppInput
                label="Phone Number"
                placeholder="Enter 10-digit number"
                icon="call-outline"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <AppButton 
                title="Send Verification Code" 
                onPress={requestOtp} 
                loading={loading} 
                style={styles.actionBtn}
              />

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <AppButton 
                title="Continue with Google" 
                variant="outline"
                icon="logo-google"
                iconColor="#DB4437"
                onPress={handleGoogleLogin} 
                style={styles.googleBtn}
                textStyle={{ color: colors.text }}
              />
            </>
          ) : (
            <>
              <AppInput
                label="Verification Code"
                placeholder="Enter 6-digit OTP code (123456)"
                icon="keypad-outline"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
              />
              <AppButton 
                title="Verify Securely" 
                onPress={verifyOtp} 
                loading={loading} 
                style={styles.actionBtn}
              />
              <AppButton 
                title="Use different number" 
                variant="outline"
                onPress={() => setVerificationId(null)} 
                style={styles.actionBtn}
              />
            </>
          )}

          <AppButton 
            title="⚡ Quick Skip Login (No API)" 
            variant="outline"
            onPress={handleDevTestBypass} 
            loading={loading}
            style={[styles.actionBtn, { borderColor: colors.danger, marginTop: spacing.xl }]}
            textStyle={{ color: colors.danger }}
          />
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  logoContainer: { padding: spacing.xs, backgroundColor: 'transparent', borderRadius: 60, marginBottom: spacing.md, elevation: 0 },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text, marginBottom: spacing.xs },
  subtitle: { fontSize: 16, color: colors.textMuted },
  formContainer: { backgroundColor: colors.surface, padding: spacing.lg, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  actionBtn: { marginTop: spacing.md },
  googleBtn: { 
    marginTop: spacing.md, 
    borderColor: colors.border,
    backgroundColor: '#fff',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
});
