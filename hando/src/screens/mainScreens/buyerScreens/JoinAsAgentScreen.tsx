/**
 * JoinAsAgentScreen - Join as Agent Screen
 * 
 * Features:
 * - Agent registration information
 * - Call to action button
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module JoinAsAgentScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';

type JoinAsAgentNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const JoinAsAgentScreen = () => {
  const navigation = useNavigation<JoinAsAgentNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;

  const scale = useCallback(
    (size: number) => {
      const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
      const scaleFactor = screenWidth / baseWidth;
      return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    },
    [screenWidth, isLandscape]
  );

  const verticalScale = useCallback(
    (size: number) => {
      const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
      const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
      return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    },
    [screenHeight, screenWidth, isLandscape]
  );

  const fontMultiplier = isLandscape ? CONSTANTS.FONT_MULTIPLIER_LANDSCAPE : 1;

  const responsiveValues = useMemo(() => {
    const scaleValue = (size: number) => {
      const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
      const scaleFactor = screenWidth / baseWidth;
      return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    };
    const verticalScaleValue = (size: number) => {
      const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
      const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
      return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    };

    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 20)),
      headerTitleFontSize: scaleValue(20) * fontMultiplier,
      headerIconSize: scaleValue(24),
      iconSize: scaleValue(120),
      titleFontSize: scaleValue(18) * fontMultiplier,
      subtitleFontSize: scaleValue(14) * fontMultiplier,
      buttonHeight: verticalScaleValue(50),
      buttonFontSize: scaleValue(16) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#22357C' }]} edges={['top']}>
      <Surface
        style={[
          styles.header,
          {
            paddingTop: responsiveValues.headerPaddingTop,
            paddingBottom: responsiveValues.spacingMd,
            paddingHorizontal: responsiveValues.spacingMd,
            backgroundColor: '#22357C',
          },
        ]}
      >
        <View style={styles.headerRow}>
          <IconButton
            icon="arrow-left"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={() => navigation.goBack()}
          />
          <Text
            variant="titleLarge"
            style={[
              styles.headerTitle,
              {
                fontSize: responsiveValues.headerTitleFontSize,
                color: '#FFFFFF',
                fontFamily: FONTS.HEADING,
              },
            ]}
          >
            Join as Agent
          </Text>
          <View style={{ width: responsiveValues.headerIconSize + 16 }} />
        </View>
      </Surface>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, responsiveValues.spacingLg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Icon name="account-tie" size={responsiveValues.iconSize} color="#22357C" />
          </View>
          <Text
            variant="titleLarge"
            style={[
              styles.title,
              {
                fontSize: responsiveValues.titleFontSize,
                color: '#22357C',
                fontFamily: FONTS.HEADING,
                marginTop: responsiveValues.spacingLg,
                textAlign: 'center',
              },
            ]}
          >
            Interested in helping others find homes?
          </Text>
          <Text
            variant="bodyMedium"
            style={[
              styles.subtitle,
              {
                fontSize: responsiveValues.subtitleFontSize,
                color: '#6B7280',
                fontFamily: FONTS.BODY,
                marginTop: responsiveValues.spacingMd,
                textAlign: 'center',
              },
            ]}
          >
            Join as a verified agent and grow your real estate business.
          </Text>
          <Pressable
            style={[
              styles.switchButton,
              {
                height: responsiveValues.buttonHeight,
                marginTop: responsiveValues.spacingLg * 2,
              },
            ]}
            onPress={() => {
              // TODO: Navigate to agent registration
            }}
          >
            <Text
              variant="titleMedium"
              style={[
                styles.switchButtonText,
                {
                  fontSize: responsiveValues.buttonFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.BUTTON,
                },
              ]}
            >
              Switch as Agent
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    marginTop: -18,
    paddingTop: 18,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 60,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: 'bold',
  },
  subtitle: {
    fontWeight: '400',
  },
  switchButton: {
    backgroundColor: '#8EC641',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    width: '100%',
  },
  switchButtonText: {
    fontWeight: 'bold',
  },
});

export default JoinAsAgentScreen;

