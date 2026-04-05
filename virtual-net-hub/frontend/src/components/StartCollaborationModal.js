import React, { useState } from 'react';
import { View, StyleSheet, Modal, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppInput from './AppInput';
import AppButton from './AppButton';
import { colors, spacing, radius } from '../theme/theme';
import api from '../api/axios';

export default function StartCollaborationModal({ isVisible, onClose, onSuccess }) {
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!projectName || !description) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      await api.post('/collaborations', { project_name: projectName, description });
      setProjectName('');
      setDescription('');
      onSuccess();
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to start collaboration');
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
            <Text style={styles.title}>Start Collaboration</Text>
            <Ionicons name="close" size={24} color={colors.text} onPress={onClose} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <AppInput
              label="Project Name"
              placeholder="e.g. Community Garden App"
              value={projectName}
              onChangeText={setProjectName}
            />
            <AppInput
              label="Proposal/Idea"
              placeholder="Describe your project and who you're looking for..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ height: 120, textAlignVertical: 'top' }}
            />
            
            <AppButton 
              title="Start Collaboration" 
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
