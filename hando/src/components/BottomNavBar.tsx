/**
 * BottomNavBar - Reusable Bottom Navigation Component
 * 
 * Features:
 * - Responsive design for all device sizes
 * - Safe area support
 * - Active state highlighting
 * - React Native Paper components
 * - Professional typography
 * 
 * @module BottomNavBar
 */

import React from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import { FONTS } from '../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type BottomNavBarNavProp = NativeStackNavigationProp<RootStackParamList>;

export type BottomNavTab = 'home' | 'request' | 'favorites' | 'messages' | 'profile';

interface BottomNavBarProps {
  activeTab: BottomNavTab;
}

interface NavItem {
  id: BottomNavTab;
  label: string;
  icon: string;
  activeIcon?: string;
  route?: keyof RootStackParamList | string; // Allow string for routes not yet added to navigation
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
  TYPOGRAPHY: {
    FONT_SIZES: {
      LABEL_SMALL: 11,
    },
  },
  BASE_WIDTH: 375,
  MAX_SCALE_FACTOR: 1.8,
} as const;

const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
    route: 'BuyerHome',
  },
  {
    id: 'request',
    label: 'Request',
    icon: 'file-document-outline',
    activeIcon: 'file-document',
    route: 'RequestScreen',
  },
  {
    id: 'favorites',
    label: 'Favorites',
    icon: 'heart-outline',
    activeIcon: 'heart',
    route: 'Favorites',
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: 'message-outline',
    route: 'MessagesScreen', // TODO: Add to navigation
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'account-outline',
    route: 'BuyerProfile',
  },
];

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * BottomNavBar Component
 * Reusable bottom navigation bar for buyer screens
 */
const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab }) => {
  const navigation = useNavigation<BottomNavBarNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions] = React.useState(Dimensions.get('window'));
  const screenWidth = dimensions.width;

  // Responsive scaling
  const scale = React.useCallback(
    (size: number) => {
      const scaleFactor = screenWidth / CONSTANTS.BASE_WIDTH;
      return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    },
    [screenWidth]
  );

  const responsiveValues = React.useMemo(
    () => ({
      navIconSize: scale(24),
      navLabelFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_SMALL),
      paddingBottom: Math.max(insets.bottom, 12),
      paddingTop: scale(8),
    }),
    [scale, insets.bottom]
  );

  const handleNavPress = React.useCallback(
    (item: NavItem) => {
      // Only navigate if clicking a different tab
      if (item.id !== activeTab && item.route) {
        try {
          // Type assertion needed for routes not yet in RootStackParamList
          // This allows navigation to routes that exist but aren't typed yet
          (navigation.navigate as any)(item.route);
        } catch (error) {
          console.warn(`[BottomNavBar] Navigation to ${item.route} not implemented yet`, error);
        }
      }
    },
    [navigation, activeTab]
  );

  return (
    <Surface
      style={[
        styles.bottomNav,
        {
          paddingBottom: responsiveValues.paddingBottom,
          paddingTop: responsiveValues.paddingTop,
        },
      ]}
      elevation={4}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        const iconName = isActive && item.activeIcon ? item.activeIcon : item.icon;
        const iconColor = isActive ? theme.colors.primary : theme.colors.onSurfaceVariant;
        const labelColor = isActive ? theme.colors.primary : theme.colors.onSurfaceVariant;
        const labelFontFamily = isActive
          ? FONTS.BUTTON
          : FONTS.LABEL;

        return (
          <Pressable
            key={item.id}
            style={styles.navItem}
            onPress={() => handleNavPress(item)}
            android_ripple={{ color: theme.colors.primaryContainer, borderless: true }}
          >
            <Icon name={iconName} size={responsiveValues.navIconSize} color={iconColor} />
            <Text
              style={[
                styles.navLabel,
                {
                  fontSize: responsiveValues.navLabelFontSize,
                  color: labelColor,
                  fontFamily: labelFontFamily,
                },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </Surface>
  );
};

export default BottomNavBar;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    minHeight: 60,
  },
  navLabel: {
    marginTop: 4,
    letterSpacing: 0.2,
  },
});

