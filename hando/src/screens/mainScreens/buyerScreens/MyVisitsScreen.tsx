/**
 * MyVisitsScreen - Buyer Visits Management Screen
 * 
 * Features:
 * - List of scheduled property visits
 * - Empty state with call to action
 * - Filter tabs (Buy/Rent)
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module MyVisitsScreen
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
  ActivityIndicator,
  IconButton,
  Card,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import { useRequests } from '../../../hooks/useRequests';
import BottomNavBar from '../../../components/BottomNavBar';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type MyVisitsNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerSubtitleFontSize: number;
  headerIconSize: number;
  tabFontSize: number;
  tabHeight: number;
  emptyIconSize: number;
  emptyTitleFontSize: number;
  emptySubtitleFontSize: number;
  emptyLinkFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  cardMarginBottom: number;
  imageHeight: number;
  propertyTitleFontSize: number;
  propertyPriceFontSize: number;
  propertyLocationFontSize: number;
  visitLabelFontSize: number;
  visitValueFontSize: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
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
  TABLET_LANDSCAPE_THRESHOLD: 600,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
  TYPOGRAPHY: {
    FONT_SIZES: {
      HEADLINE_LARGE: 28,
      HEADLINE_MEDIUM: 24,
      HEADLINE_SMALL: 20,
      TITLE_LARGE: 22,
      TITLE_MEDIUM: 18,
      TITLE_SMALL: 16,
      BODY_LARGE: 16,
      BODY_MEDIUM: 15,
      BODY_SMALL: 14,
      LABEL_LARGE: 14,
      LABEL_MEDIUM: 12,
      LABEL_SMALL: 11,
    },
  },
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const MyVisitsScreen = () => {
  const navigation = useNavigation<MyVisitsNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent'>('buy');

  const { requests, loading } = useRequests();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Calculate orientation and screen dimensions
  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const isSmallDevice = screenWidth < CONSTANTS.SMALL_DEVICE_THRESHOLD;
  const isTablet = screenWidth >= CONSTANTS.TABLET_THRESHOLD || 
                   (isLandscape && screenWidth >= CONSTANTS.TABLET_LANDSCAPE_THRESHOLD);

  // Responsive scaling functions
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

  // Responsive values
  const responsiveValues = useMemo<ResponsiveValues>(() => {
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
      headerTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      headerSubtitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      headerIconSize: scaleValue(24),
      tabFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      tabHeight: verticalScaleValue(44),
      emptyIconSize: scaleValue(120),
      emptyTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      emptySubtitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      emptyLinkFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      buttonHeight: Math.max(44, Math.min(verticalScaleValue(50), isLandscape ? 56 : 50)),
      buttonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      cardMarginBottom: verticalScaleValue(16),
      imageHeight: verticalScaleValue(200),
      propertyTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_MEDIUM) * fontMultiplier,
      propertyPriceFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      propertyLocationFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      visitLabelFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      visitValueFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet, insets.top, fontMultiplier]);

  // Filter visits by tab
  const filteredVisits = useMemo(() => {
    if (!requests) return [];
    return requests.filter((request) => {
      // For now, return all visits. Can filter by property type later
      return request.status === 'confirmed' || request.status === 'completed';
    });
  }, [requests, selectedTab]);

  const visitsCount = filteredVisits.length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#22357C' }]} edges={['top']}>
      {/* Header */}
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
            name="arrow-left"
            size={responsiveValues.headerIconSize}
            color="#FFFFFF"
            onPress={() => navigation.goBack()}
            style={styles.backIcon}
          />
          <View style={styles.headerTextContainer}>
            <Text
              variant="headlineMedium"
              style={[
                styles.headerTitle,
                {
                  fontSize: responsiveValues.headerTitleFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.HEADING,
                },
              ]}
            >
              My Visits
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.headerSubtitle,
                {
                  fontSize: responsiveValues.headerSubtitleFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.BODY,
                },
              ]}
            >
              {visitsCount} visits
            </Text>
          </View>
          <IconButton
            icon="filter-outline"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={() => {
              // TODO: Open filter modal
            }}
          />
        </View>
      </Surface>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { paddingHorizontal: responsiveValues.spacingMd, marginTop: responsiveValues.spacingMd }]}>
        <Pressable
          style={[
            styles.tab,
            selectedTab === 'buy' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
              backgroundColor: selectedTab === 'buy' ? '#22357C' : '#FFFFFF',
              borderColor: selectedTab === 'buy' ? '#22357C' : '#E0E0E0',
            },
          ]}
          onPress={() => setSelectedTab('buy')}
        >
          <Icon 
            name="home" 
            size={responsiveValues.tabFontSize} 
            color={selectedTab === 'buy' ? '#FFFFFF' : '#22357C'} 
          />
          <Text
            variant="titleMedium"
            style={[
              styles.tabText,
              {
                fontSize: responsiveValues.tabFontSize,
                color: selectedTab === 'buy' ? '#FFFFFF' : '#22357C',
                fontFamily: FONTS.BUTTON,
                marginLeft: responsiveValues.spacingXs,
              },
            ]}
          >
            Buy
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            selectedTab === 'rent' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
              backgroundColor: selectedTab === 'rent' ? '#22357C' : '#FFFFFF',
              borderColor: selectedTab === 'rent' ? '#22357C' : '#E0E0E0',
            },
          ]}
          onPress={() => setSelectedTab('rent')}
        >
          <Icon 
            name="key" 
            size={responsiveValues.tabFontSize} 
            color={selectedTab === 'rent' ? '#FFFFFF' : '#22357C'} 
          />
          <Text
            variant="titleMedium"
            style={[
              styles.tabText,
              {
                fontSize: responsiveValues.tabFontSize,
                color: selectedTab === 'rent' ? '#FFFFFF' : '#22357C',
                fontFamily: FONTS.BUTTON,
                marginLeft: responsiveValues.spacingXs,
              },
            ]}
          >
            Rent
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, responsiveValues.spacingLg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          </View>
        ) : visitsCount === 0 ? (
          // Empty State
          <View style={styles.emptyContainer}>
            <Icon name="calendar" size={responsiveValues.emptyIconSize} color="#22357C" />
            <Text
              variant="titleLarge"
              style={[
                styles.emptyTitle,
                {
                  fontSize: responsiveValues.emptyTitleFontSize,
                  color: '#22357C',
                  fontFamily: FONTS.HEADING,
                  marginTop: responsiveValues.spacingLg,
                },
              ]}
            >
              No Visits Yet
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.emptySubtitle,
                {
                  fontSize: responsiveValues.emptySubtitleFontSize,
                  color: '#6B7280',
                  fontFamily: FONTS.BODY,
                  marginTop: responsiveValues.spacingSm,
                  textAlign: 'center',
                },
              ]}
            >
              You haven't scheduled any property visits.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('BuyerHome')}
            >
              <Text
                variant="bodyMedium"
                style={[
                  styles.emptyLink,
                  {
                    fontSize: responsiveValues.emptyLinkFontSize,
                    color: '#22357C',
                    fontFamily: FONTS.BODY,
                    marginTop: responsiveValues.spacingMd,
                    textDecorationLine: 'underline',
                  },
                ]}
              >
                Start exploring properties to schedule your first visit.
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.browseButton,
                {
                  height: responsiveValues.buttonHeight,
                  marginTop: responsiveValues.spacingLg,
                },
              ]}
              onPress={() => navigation.navigate('BuyerHome')}
            >
              <Text
                variant="titleMedium"
                style={[
                  styles.browseButtonText,
                  {
                    fontSize: responsiveValues.buttonFontSize,
                    color: '#FFFFFF',
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Browse Properties
              </Text>
            </Pressable>
          </View>
        ) : (
          // Visits List
          <View style={styles.visitsList}>
            {filteredVisits.map((visit) => (
              <Card
                key={visit.id}
                style={[
                  styles.visitCard,
                  {
                    marginBottom: responsiveValues.cardMarginBottom,
                  },
                ]}
                elevation={2}
              >
                <Card.Content>
                  <View style={styles.visitCardContent}>
                    <View style={styles.visitInfo}>
                      <Text
                        variant="titleMedium"
                        style={[
                          styles.visitPropertyTitle,
                          {
                            fontSize: responsiveValues.propertyTitleFontSize,
                            fontFamily: FONTS.HEADING,
                          },
                        ]}
                      >
                        {visit.property?.title || 'Property Visit'}
                      </Text>
                      <Text
                        variant="bodySmall"
                        style={[
                          styles.visitDate,
                          {
                            fontSize: responsiveValues.visitValueFontSize,
                            fontFamily: FONTS.BODY,
                            marginTop: responsiveValues.spacingXs,
                          },
                        ]}
                      >
                        Visit on: {visit.visit_date || 'N/A'}
                      </Text>
                      <Text
                        variant="bodySmall"
                        style={[
                          styles.visitTime,
                          {
                            fontSize: responsiveValues.visitValueFontSize,
                            fontFamily: FONTS.BODY,
                            marginTop: responsiveValues.spacingXs,
                          },
                        ]}
                      >
                        Time: {visit.start_time || 'N/A'}
                      </Text>
                    </View>
                    <Pressable
                      style={[
                        styles.viewDetailsButton,
                        {
                          borderColor: '#8EC641',
                        },
                      ]}
                      onPress={() => {
                        if (visit.id) {
                          navigation.navigate('RequestDetail', { requestId: visit.id });
                        }
                      }}
                    >
                      <Text
                        variant="bodyMedium"
                        style={[
                          styles.viewDetailsText,
                          {
                            fontSize: responsiveValues.buttonFontSize,
                            color: '#8EC641',
                            fontFamily: FONTS.BUTTON,
                          },
                        ]}
                      >
                        View Details
                      </Text>
                    </Pressable>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNavBar activeTab="request" />
    </SafeAreaView>
  );
};

// ============================================================================
// STYLES
// ============================================================================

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
  backIcon: {
    padding: 8,
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontWeight: 'bold',
  },
  headerSubtitle: {
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 4,
  },
  tabActive: {
    borderWidth: 2,
  },
  tabText: {
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontWeight: 'bold',
  },
  emptySubtitle: {
    fontWeight: '400',
  },
  emptyLink: {
    fontWeight: '400',
  },
  browseButton: {
    backgroundColor: '#8EC641',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    width: '100%',
  },
  browseButtonText: {
    fontWeight: 'bold',
  },
  visitsList: {
    paddingTop: 16,
  },
  visitCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  visitCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  visitInfo: {
    flex: 1,
  },
  visitPropertyTitle: {
    fontWeight: 'bold',
  },
  visitDate: {
    color: '#6B7280',
  },
  visitTime: {
    color: '#6B7280',
  },
  viewDetailsButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    fontWeight: '500',
  },
});

export default MyVisitsScreen;

