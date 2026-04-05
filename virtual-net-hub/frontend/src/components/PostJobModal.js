import React, { useState } from 'react';
import { View, StyleSheet, Modal, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppInput from './AppInput';
import AppButton from './AppButton';
import { colors, spacing, radius } from '../theme/theme';
import api from '../api/axios';

export default function PostJobModal({ isVisible, onClose, onSuccess }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title || !company || !description) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await api.post('/jobs', { title, company, description });
      setTitle('');
      setCompany('');
      setDescription('');
      onSuccess();
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Post a New Job</Text>
            <Ionicons name="close" size={24} color={colors.text} onPress={onClose} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <AppInput
              label="Job Title"
              placeholder="e.g. Software Engineer"
              value={title}
              onChangeText={setTitle}
            />
            <AppInput
              label="Company"
              placeholder="e.g. Google"
              value={company}
              onChangeText={setCompany}
            />
            <AppInput
              label="Description"
              placeholder="Describe the role and requirements..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: 'top' }}
            />
            
            <AppButton 
              title="Post Job" 
              onPress={handleSubmit} 
              loading={loading}
              style={styles.submitBtn}
            />
            <AppButton 
              title="Cancel" 
              variant="outline" 
              onPress={onClose} 
              style={styles.cancelBtn}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
  cancelBtn: {
    marginTop: spacing.sm,
    borderColor: 'transparent',
  },
});
