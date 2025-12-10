/**
 * EmptyState - Reusable Empty State Component
 * 
 * Features:
 * - Customizable icon, title, message, and CTA
 * - Responsive design
 * - Consistent styling across app
 * 
 * @module EmptyState
 */

import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../constants/fonts';

interface EmptyStateProps {
  icon: string;
  iconSize?: number;
  iconColor?: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  titleFontSize?: number;
  messageFontSize?: number;
  actionFontSize?: number;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  iconSize = 80,
  iconColor = '#22357C',
  title,
  message,
  actionLabel,
  onAction,
  titleFontSize = 18,
  messageFontSize = 14,
  actionFontSize = 14,
}) => {
  return (
    <View style={styles.container}>
      <Icon name={icon} size={iconSize} color={iconColor} />
      <Text
        variant="titleLarge"
        style={[
          styles.title,
          {
            fontSize: titleFontSize,
            fontFamily: FONTS.HEADING,
            marginTop: 24,
          },
        ]}
      >
        {title}
      </Text>
      {message && (
        <Text
          variant="bodyMedium"
          style={[
            styles.message,
            {
              fontSize: messageFontSize,
              fontFamily: FONTS.BODY,
              marginTop: 8,
            },
          ]}
        >
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Pressable
          style={[
            styles.actionButton,
            {
              marginTop: 24,
            },
          ]}
          onPress={onAction}
        >
          <Text
            style={[
              styles.actionText,
              {
                fontSize: actionFontSize,
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  title: {
    fontWeight: 'bold',
    color: '#22357C',
    textAlign: 'center',
  },
  message: {
    color: '#6B7280',
    textAlign: 'center',
  },
  actionButton: {
    backgroundColor: '#8EC641',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default EmptyState;

