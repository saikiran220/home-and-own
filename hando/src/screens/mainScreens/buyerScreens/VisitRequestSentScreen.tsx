/**
 * VisitRequestSentScreen - Visit Request Confirmation Success Screen
 * 
 * Features:
 * - Success icon display
 * - Confirmation messages
 * - Navigation buttons (Home and Visit Requests)
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module VisitRequestSentScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  Button,
  IconButton,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type VisitRequestSentNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerIconSize: number;
  iconSize: number;
  titleFontSize: number;
  subtitleFontSize: number;
  messageFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  buttonBorderRadius: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
  spacingXl: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  SMALL_DEVICE_THRESHOLD: 375,
  TABLET_THRESHOLD: 768,
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const VisitRequestSentScreen: React.FC = () => {
  const navigation = useNavigation<VisitRequestSentNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const isSmallDevice = screenWidth < CONSTANTS.SMALL_DEVICE_THRESHOLD;
  const isTablet = screenWidth >= CONSTANTS.TABLET_THRESHOLD ||
    (isLandscape && screenWidth >= 600);

  const scale = useCallback((size: number) => {
    const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
    const scaleFactor = screenWidth / baseWidth;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, isLandscape]);

  const verticalScale = useCallback((size: number) => {
    const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
    const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);

  const responsiveValues = useMemo((): ResponsiveValues => {
    const scaleValue = (size: number) => scale(size);
    const verticalScaleValue = (size: number) => verticalScale(size);
    const fontMultiplier = isLandscape ? 1.15 : 1;

    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 16)),
      headerTitleFontSize: scaleValue(20) * fontMultiplier,
      headerIconSize: scaleValue(24),
      iconSize: scaleValue(isLandscape ? 120 : 140),
      titleFontSize: scaleValue(24) * fontMultiplier,
      subtitleFontSize: scaleValue(14) * fontMultiplier,
      messageFontSize: scaleValue(16) * fontMultiplier,
      buttonHeight: Math.max(48, Math.min(verticalScaleValue(52), isLandscape ? 56 : 52)),
      buttonFontSize: scaleValue(16) * fontMultiplier,
      buttonBorderRadius: scaleValue(10),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
      spacingXl: scaleValue(32),
    };
  }, [screenWidth, screenHeight, insets.top, scale, verticalScale, isLandscape]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleHomePress = useCallback(() => {
    navigation.navigate('BuyerHome');
  }, [navigation]);

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleVisitRequestsPress = useCallback(() => {
    // TODO: Navigate to Visit Requests screen when implemented
    // For now, navigate to home
    navigation.navigate('BuyerHome');
  }, [navigation]);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: '#FFFFFF' }]}
      edges={['top']}
    >
      {/* Header Section */}
      <Surface
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.primary,
            paddingTop: responsiveValues.headerPaddingTop,
          },
        ]}
        elevation={2}
      >
        <View style={styles.headerTop}>
          <IconButton
            icon="arrow-left"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleBackPress}
          />
          <View style={styles.headerTitleContainer}>
            <Text
              variant="headlineSmall"
              style={[
                styles.headerTitle,
                { fontSize: responsiveValues.headerTitleFontSize },
              ]}
            >
              Visit Request Sent
            </Text>
          </View>
          <View style={{ width: responsiveValues.headerIconSize }} />
        </View>
      </Surface>

      {/* Content Section */}
      <View
        style={[
          styles.contentContainer,
          { 
            paddingHorizontal: responsiveValues.spacingMd,
            paddingTop: responsiveValues.spacingLg,
          },
        ]}
      >
        {/* Success Icon */}
        <View
          style={[
            styles.iconContainer,
            {
              marginTop: responsiveValues.spacingLg,
              marginBottom: responsiveValues.spacingLg,
            },
          ]}
        >
          <Icon
            name="check-circle"
            size={responsiveValues.iconSize}
            color="#39D353"
          />
        </View>

        {/* Main Title */}
        <Text
          style={[
            styles.title,
            {
              fontSize: responsiveValues.titleFontSize,
              fontFamily: FONTS.HEADING,
              color: '#1E3A8A',
              marginBottom: responsiveValues.spacingMd,
            },
          ]}
        >
          Visit Request Sent
        </Text>

        {/* Subtitle */}
        <Text
          style={[
            styles.subtitle,
            {
              fontSize: responsiveValues.subtitleFontSize,
              fontFamily: FONTS.BODY,
              color: '#757575',
              
              marginBottom: responsiveValues.spacingXl,
              paddingHorizontal: responsiveValues.spacingLg,
            },
          ]}
        >
          You will receive a confirmation via email once it's approved.
        </Text>

      
        {/* Confirmation Message */}
        <Text
          style={[
            styles.message,
            {
              fontSize: responsiveValues.messageFontSize,
              fontFamily: FONTS.BODY,
              color: '#1E3A8A',
              marginBottom: responsiveValues.spacingXl * 2,
              paddingHorizontal: responsiveValues.spacingLg,
            },
          ]}
        >
          Your request has been submitted and is awaiting confirmation from the seller.
        </Text>

      </View>

      {/* Action Buttons */}
      <Surface
        style={[
          styles.buttonContainer,
          {
            paddingBottom: Math.max(insets.bottom, responsiveValues.spacingMd),
            paddingHorizontal: responsiveValues.spacingMd,
            paddingTop: responsiveValues.spacingMd,
          },
        ]}
        elevation={4}
      >
        {/* Home Button */}
        <Button
          mode="contained"
          onPress={handleHomePress}
          buttonColor="#8EC641"
          style={[
            styles.button,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
              marginBottom: responsiveValues.spacingMd,
            },
          ]}
          contentStyle={{
            height: responsiveValues.buttonHeight,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 0,
            paddingVertical: 0,
          }}
          labelStyle={{
            fontSize: responsiveValues.buttonFontSize,
            fontFamily: FONTS.BUTTON,
            textAlign: 'center',
            width: '100%',
          }}
        >
          Home
        </Button>

        {/* Visit Requests Button */}
        <Button
          mode="outlined"
          onPress={handleVisitRequestsPress}
          buttonColor="#8EC641"
          style={[
            styles.button,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
              borderColor: '#8EC641',
              borderWidth: 2,
              backgroundColor: '#FFFFFF',
            },
          ]}
          contentStyle={{
            height: responsiveValues.buttonHeight,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 0,
            paddingVertical: 0,
          }}
          labelStyle={{
            fontSize: responsiveValues.buttonFontSize,
            fontFamily: FONTS.BUTTON,
            color: '#8EC641',
            textAlign: 'center',
            width: '100%',
          }}
        >
          Visit Requests
        </Button>
      </Surface>
    </SafeAreaView>
  );
};

export default VisitRequestSentScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    letterSpacing: 0.5,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    textAlign: 'center',
    letterSpacing: 0.2,
    lineHeight: 20,
  },

  message: {
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: 24,
    fontWeight: '500',
  },
  buttonContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  button: {
    width: '100%',
  },
});

