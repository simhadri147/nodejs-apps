import React, { useState } from 'react';
import { View, StyleSheet, Modal, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppInput from './AppInput';
import AppButton from './AppButton';
import { colors, spacing, radius } from '../theme/theme';
import api from '../api/axios';

const SERVICE_DATA = [
  {
    category: 'Government Services',
    icon: 'business-outline',
    items: ['PAN card', 'Aadhaar update', 'Passport booking', 'Driving license', 'Certificates']
  },
  {
    category: 'Documentation Services',
    icon: 'document-text-outline',
    items: ['Resume creation', 'Form filling', 'PDF editing', 'Photo resizing']
  },
  {
    category: 'Student Services',
    icon: 'school-outline',
    items: ['Scholarships', 'Exam forms', 'Hall tickets']
  },
  {
    category: 'Job Services',
    icon: 'briefcase-outline',
    items: ['Job application', 'Resume upload', 'Interview support']
  },
  {
    category: 'Financial Services',
    icon: 'card-outline',
    items: ['Bill payments', 'Recharge', 'Bank help']
  },
  {
    category: 'General Services',
    icon: 'apps-outline',
    items: ['Ticket booking', 'Online registrations', 'Data entry']
  }
];

export default function RequestServiceModal({ isVisible, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubItem, setSelectedSubItem] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedSubItem) {
      Alert.alert('Error', 'Please select a service category and item');
      return;
    }

    setLoading(true);
    try {
      await api.post('/services', { 
        name: selectedSubItem, 
        category: selectedCategory.category, 
        description, 
        provider: 'User Request' 
      });
      setSelectedCategory(null);
      setSelectedSubItem('');
      setDescription('');
      onSuccess();
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to request service');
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
            <Text style={styles.title}>Request a Service</Text>
            <Ionicons name="close" size={24} color={colors.text} onPress={onClose} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>1. Select Service Category</Text>
            <View style={styles.categoriesContainer}>
              {SERVICE_DATA.map((data) => (
                <TouchableOpacity 
                  key={data.category} 
                  style={[
                    styles.categoryChip, 
                    selectedCategory?.category === data.category && styles.categoryChipActive
                  ]}
                  onPress={() => {
                    setSelectedCategory(data);
                    setSelectedSubItem('');
                  }}
                >
                  <Ionicons 
                    name={data.icon} 
                    size={16} 
                    color={selectedCategory?.category === data.category ? colors.surface : colors.text} 
                  />
                  <Text style={[
                    styles.categoryText,
                    selectedCategory?.category === data.category && styles.categoryTextActive
                  ]}>{data.category}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {selectedCategory && (
              <>
                <Text style={styles.label}>2. Select Specific Service</Text>
                <View style={styles.subItemsContainer}>
                  {selectedCategory.items.map((item) => (
                    <TouchableOpacity 
                      key={item} 
                      style={[
                        styles.subItemChip, 
                        selectedSubItem === item && styles.subItemChipActive
                      ]}
                      onPress={() => setSelectedSubItem(item)}
                    >
                      <Text style={[
                        styles.subItemText,
                        selectedSubItem === item && styles.subItemTextActive
                      ]}>{item}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.label}>3. Additional Requirements (Optional)</Text>
            <AppInput
              label=""
              placeholder="e.g. Need urgent update before tomorrow morning."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              style={{ height: 100, textAlignVertical: 'top' }}
            />
            
            <AppButton 
              title="Request Service" 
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 13,
    color: colors.text,
    marginLeft: 6,
  },
  categoryTextActive: {
    color: colors.surface,
    fontWeight: '600',
  },
  subItemsContainer: {
    padding: spacing.md,
    backgroundColor: '#F9FAFB',
    borderRadius: radius.md,
    marginBottom: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  subItemChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.round,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  subItemChipActive: {
    backgroundColor: '#E6F4EA',
    borderColor: colors.primary,
  },
  subItemText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  subItemTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  submitBtn: {
    marginTop: spacing.md,
  },
  cancelBtn: {
    marginTop: spacing.sm,
    borderColor: 'transparent',
  },
});
