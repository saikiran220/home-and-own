/**
 * ShareModal - Reusable Share Modal Component
 * 
 * Features:
 * - Share options (WhatsApp, Email, SMS, Copy Link, More)
 * - Responsive design
 * - React Native Paper Modal
 * 
 * @module ShareModal
 */

import React from 'react';
import { View, StyleSheet, Pressable, Share, Linking } from 'react-native';
import { Modal, Portal, Text, Surface, IconButton } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../constants/fonts';

interface ShareModalProps {
  visible: boolean;
  onDismiss: () => void;
  shareUrl?: string;
  shareTitle?: string;
  shareMessage?: string;
}

const ShareModal: React.FC<ShareModalProps> = ({
  visible,
  onDismiss,
  shareUrl = '',
  shareTitle = 'Property',
  shareMessage = 'Check out this property!',
}) => {
  const handleShare = async (method: string) => {
    const message = `${shareTitle}\n${shareMessage}\n${shareUrl}`;

    try {
      switch (method) {
        case 'whatsapp':
          const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
          const canOpenWhatsApp = await Linking.canOpenURL(whatsappUrl);
          if (canOpenWhatsApp) {
            await Linking.openURL(whatsappUrl);
          } else {
            await Share.share({ message, title: shareTitle });
          }
          break;
        case 'email':
          const emailUrl = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(message)}`;
          await Linking.openURL(emailUrl);
          break;
        case 'sms':
          const smsUrl = `sms:?body=${encodeURIComponent(message)}`;
          await Linking.openURL(smsUrl);
          break;
        case 'copy':
          // TODO: Implement copy to clipboard
          await Share.share({ message: shareUrl, title: 'Link copied' });
          break;
        case 'more':
          await Share.share({ message, title: shareTitle, url: shareUrl });
          break;
        default:
          await Share.share({ message, title: shareTitle });
      }
      onDismiss();
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const shareOptions = [
    { id: 'whatsapp', icon: 'whatsapp', label: 'WhatsApp', color: '#25D366' },
    { id: 'email', icon: 'email', label: 'Email', color: '#22357C' },
    { id: 'sms', icon: 'message-text', label: 'SMS', color: '#22357C' },
    { id: 'copy', icon: 'content-copy', label: 'Copy Link', color: '#22357C' },
    { id: 'more', icon: 'share-variant', label: 'More', color: '#22357C' },
  ];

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
              Share Property
            </Text>
            <IconButton
              icon="close"
              iconColor="#22357C"
              size={24}
              onPress={onDismiss}
            />
          </View>
          <View style={styles.shareOptions}>
            {shareOptions.map((option) => (
              <Pressable
                key={option.id}
                style={styles.shareOption}
                onPress={() => handleShare(option.id)}
              >
                <View style={[styles.shareIconContainer, { backgroundColor: `${option.color}15` }]}>
                  <Icon name={option.icon} size={24} color={option.color} />
                </View>
                <Text variant="bodyMedium" style={styles.shareOptionLabel}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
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
  shareOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  shareOption: {
    alignItems: 'center',
    minWidth: 60,
  },
  shareIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shareOptionLabel: {
    fontFamily: FONTS.BODY,
    color: '#22357C',
    fontSize: 12,
  },
});

export default ShareModal;

