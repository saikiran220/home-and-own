/**
 * ConfirmDialog - Reusable Confirmation Dialog Component
 * 
 * Features:
 * - Customizable title and message
 * - Primary and secondary actions
 * - Responsive design
 * - React Native Paper Dialog
 * 
 * @module ConfirmDialog
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Dialog, Text, Button, Portal } from 'react-native-paper';
import { FONTS } from '../constants/fonts';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmColor?: string;
  loading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  confirmColor = '#8EC641',
  loading = false,
}) => {
  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onCancel} style={styles.dialog}>
        <Dialog.Title style={styles.title}>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        </Dialog.Content>
        <Dialog.Actions style={styles.actions}>
          <Button
            onPress={onCancel}
            textColor="#6B7280"
            style={styles.cancelButton}
            labelStyle={styles.buttonLabel}
          >
            {cancelText}
          </Button>
          <Button
            onPress={onConfirm}
            mode="contained"
            buttonColor={confirmColor}
            loading={loading}
            disabled={loading}
            style={styles.confirmButton}
            labelStyle={styles.buttonLabel}
          >
            {confirmText}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
};

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 12,
  },
  title: {
    fontFamily: FONTS.HEADING,
    fontWeight: 'bold',
  },
  message: {
    fontFamily: FONTS.BODY,
    color: '#6B7280',
  },
  actions: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  cancelButton: {
    marginRight: 8,
  },
  confirmButton: {
    minWidth: 100,
  },
  buttonLabel: {
    fontFamily: FONTS.BUTTON,
    fontWeight: '500',
  },
});

export default ConfirmDialog;

