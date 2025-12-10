/**
 * RequestsScreen - Visit Requests List Screen
 * 
 * Features:
 * - Tab navigation (Pending, Confirm, Cancelled, Completed)
 * - Request cards list
 * - Notification bell
 * - Request count display
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module RequestsScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  FlatList,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import { useRequests, VisitRequestStatus } from '../../../hooks/useRequests';
import RequestCard from '../../../components/RequestCard';
import BottomNavBar, { BottomNavTab } from '../../../components/BottomNavBar';
import EmptyState from '../../../components/EmptyState';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type RequestsNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerSubtitleFontSize: number;
  headerIconSize: number;
  tabFontSize: number;
  cardMarginBottom: number;
  imageHeight: number;
  imageBorderRadius: number;
  tagFontSize: number;
  propertyTitleFontSize: number;
  propertyPriceFontSize: number;
  propertyLocationFontSize: number;
  detailLabelFontSize: number;
  detailValueFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  buttonBorderRadius: number;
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
  TABS: [
    { id: 'pending' as VisitRequestStatus, label: 'Pending' },
    { id: 'confirmed' as VisitRequestStatus, label: 'Confirm' },
    { id: 'cancelled' as VisitRequestStatus, label: 'Cancelled' },
    { id: 'completed' as VisitRequestStatus, label: 'Completed' },
  ],
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const RequestsScreen: React.FC = () => {
  const navigation = useNavigation<RequestsNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [activeTab, setActiveTab] = useState<VisitRequestStatus>('pending');

  // Fetch requests based on active tab
  const { requests, loading, error, refetch } = useRequests(activeTab);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      // Update dimensions state to trigger re-render with new sizes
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

  const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
  const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;

  const scale = useCallback((size: number) => {
    const scaleFactor = screenWidth / baseWidth;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, baseWidth]);

  const verticalScale = useCallback((size: number) => {
    const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
    const limitedFactor = Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    return size * limitedFactor;
  }, [screenWidth, screenHeight, baseHeight, isLandscape]);

  const responsiveValues = useMemo((): ResponsiveValues => {
    const scaleValue = (size: number) => scale(size);
    const verticalScaleValue = (size: number) => verticalScale(size);

    // For landscape mode, increase font sizes like BuyerHomeScreen
    const fontMultiplier = isLandscape ? 1.15 : 1;
    // For landscape mode, increase header and tab font sizes significantly like BuyerHomeScreen
    const headerFontMultiplier = isLandscape ? 1.4 : 1;
    const tabFontMultiplier = isLandscape ? 1.35 : 1;

    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 16)),
      headerTitleFontSize: scaleValue(20) * headerFontMultiplier,
      headerSubtitleFontSize: scaleValue(13) * headerFontMultiplier,
      headerIconSize: scaleValue(24) * (isLandscape ? 1.2 : 1),
      tabFontSize: scaleValue(14) * tabFontMultiplier,
      cardMarginBottom: scaleValue(16),
      imageHeight: isLandscape ? scaleValue(100) : scaleValue(100),
      imageBorderRadius: scaleValue(8),
      tagFontSize: scaleValue(11) * fontMultiplier,
      propertyTitleFontSize: scaleValue(16) * fontMultiplier,
      propertyPriceFontSize: scaleValue(18) * fontMultiplier,
      propertyLocationFontSize: scaleValue(13) * fontMultiplier,
      detailLabelFontSize: scaleValue(14) * fontMultiplier,
      detailValueFontSize: scaleValue(14) * fontMultiplier,
      buttonHeight: Math.max(44, Math.min(verticalScaleValue(44), isLandscape ? 56 : 52)),
      buttonFontSize: scaleValue(14) * fontMultiplier,
      buttonBorderRadius: scaleValue(8),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, insets.top, scale, verticalScale, isLandscape]);

  // Calculate total requests count
  const totalRequestsCount = useMemo(() => {
    // In a real app, you'd fetch all requests to get the total count
    // For now, use the current tab's count
    return requests.length;
  }, [requests.length]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleTabPress = useCallback((tabId: VisitRequestStatus) => {
    setActiveTab(tabId);
  }, []);

  const handleRequestPress = useCallback((requestId: string) => {
    navigation.navigate('RequestDetail', { requestId });
  }, [navigation]);

  const handleNotificationPress = useCallback(() => {
    // TODO: Navigate to notifications screen
  }, []);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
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
          <View style={styles.headerTitleContainer}>
            <Text
              variant="headlineMedium"
              style={[
                styles.headerTitle,
                { fontSize: responsiveValues.headerTitleFontSize },
              ]}
            >
              Request
            </Text>
            <Text
              variant="bodySmall"
              style={[
                styles.headerSubtitle,
                { fontSize: responsiveValues.headerSubtitleFontSize },
              ]}
            >
              {totalRequestsCount} request{totalRequestsCount !== 1 ? 's' : ''} raised
            </Text>
          </View>
          <IconButton
            icon="bell-outline"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleNotificationPress}
            style={styles.notificationButton}
          />
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {CONSTANTS.TABS.map((tab, index) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                style={[
                  styles.tab,
                  index < CONSTANTS.TABS.length - 1 && styles.tabWithSeparator,
                ]}
                onPress={() => handleTabPress(tab.id)}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      fontSize: responsiveValues.tabFontSize,
                      fontFamily: isActive ? FONTS.BUTTON : FONTS.BODY,
                      color: isActive ? '#FFFFFF' : '#B0BEC5',
                    },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}
                  minimumFontScale={0.8}
                >
                  {tab.label}
                </Text>
                {isActive && (
                  <View
                    style={[
                      styles.tabIndicator,
                      {
                        marginTop: responsiveValues.spacingXs,
                      },
                    ]}
                  />
                )}
              </Pressable>
            );
          })}
        </View>
      </Surface>

      {/* Content Section */}
      {loading && requests.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading requests...
          </Text>
        </View>
      ) : (error && requests.length === 0) || requests.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          iconSize={80}
          iconColor="#9E9E9E"
          title="No bookings found"
          message="You haven't made any tours yet."
          actionLabel="Browse Properties"
          onAction={() => navigation.navigate('BuyerHome')}
          titleFontSize={responsiveValues.headerTitleFontSize}
          messageFontSize={responsiveValues.headerSubtitleFontSize}
          actionFontSize={responsiveValues.buttonFontSize}
        />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RequestCard
              request={item}
              onPress={() => handleRequestPress(item.id)}
              responsiveValues={responsiveValues}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={loading}
        />
      )}

      {/* Bottom Navigation */}
      <BottomNavBar activeTab="request" />
    </SafeAreaView>
  );
};

export default RequestsScreen;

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
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    fontFamily: FONTS.BODY,
    letterSpacing: 0.2,
  },
  notificationButton: {
    margin: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabWithSeparator: {
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.3)',
  },
  tabText: {
    letterSpacing: 0.3,
  },
  tabIndicator: {
    width: '80%',
    height: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontFamily: FONTS.BODY,
    color: '#666666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  errorText: {
    fontFamily: FONTS.HEADING,
    color: '#333333',
    textAlign: 'center',
  },
  errorSubtext: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  emptyTitle: {
    fontFamily: FONTS.HEADING,
    color: '#333333',
    textAlign: 'center',
  },
  emptyMessage: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    textAlign: 'center',
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 80, // Space for bottom nav
  },
});

