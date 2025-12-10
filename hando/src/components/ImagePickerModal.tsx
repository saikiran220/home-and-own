/**
 * ImagePickerModal - Reusable Image Picker Modal Component
 * 
 * Features:
 * - Camera and Gallery options
 * - Responsive design
 * - React Native Paper Modal
 * 
 * @module ImagePickerModal
 */

import React from 'react';
import { View, StyleSheet, Pressable, Alert } from 'react-native';
import { Modal, Portal, Text, Surface, IconButton } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../constants/fonts';

interface ImagePickerModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSelectCamera?: () => void;
  onSelectGallery?: () => void;
  title?: string;
}

const ImagePickerModal: React.FC<ImagePickerModalProps> = ({
  visible,
  onDismiss,
  onSelectCamera,
  onSelectGallery,
  title = 'Select Image',
}) => {
  const handleCamera = () => {
    if (onSelectCamera) {
      onSelectCamera();
    } else {
      Alert.alert('Camera', 'Camera functionality coming soon');
    }
    onDismiss();
  };

  const handleGallery = () => {
    if (onSelectGallery) {
      onSelectGallery();
    } else {
      Alert.alert('Gallery', 'Gallery picker functionality coming soon');
    }
    onDismiss();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        <Surface style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {title}
            </Text>
            <IconButton
              icon="close"
              iconColor="#22357C"
              size={24}
              onPress={onDismiss}
            />
          </View>
          <View style={styles.optionsContainer}>
            <Pressable style={styles.option} onPress={handleCamera}>
              <View style={[styles.optionIconContainer, { backgroundColor: '#22357C15' }]}>
                <Icon name="camera" size={32} color="#22357C" />
              </View>
              <Text variant="bodyLarge" style={styles.optionLabel}>
                Camera
              </Text>
            </Pressable>
            <Pressable style={styles.option} onPress={handleGallery}>
              <View style={[styles.optionIconContainer, { backgroundColor: '#8EC64115' }]}>
                <Icon name="image" size={32} color="#8EC641" />
              </View>
              <Text variant="bodyLarge" style={styles.optionLabel}>
                Gallery
              </Text>
            </Pressable>
          </View>
        </Surface>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontFamily: FONTS.HEADING,
    fontWeight: 'bold',
    color: '#22357C',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 32,
    paddingTop: 32,
  },
  option: {
    alignItems: 'center',
    minWidth: 100,
  },
  optionIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionLabel: {
    fontFamily: FONTS.BUTTON,
    color: '#22357C',
    fontWeight: '500',
  },
});

export default ImagePickerModal;

