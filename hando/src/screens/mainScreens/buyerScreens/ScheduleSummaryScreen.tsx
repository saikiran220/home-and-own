/**
 * ScheduleSummaryScreen - Schedule Summary Confirmation Screen
 * 
 * Features:
 * - Property information display
 * - Visit date and time confirmation
 * - Booking fee information banner
 * - Confirm booking button
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module ScheduleSummaryScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Pressable,
  Alert,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
  Button,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useProperty } from '../../../hooks/useProperty';
import apiService from '../../../services/api';
import { FONTS } from '../../../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type ScheduleSummaryNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerIconSize: number;
  bannerPaddingVertical: number;
  bannerFontSize: number;
  cardPadding: number;
  cardBorderRadius: number;
  propertyImageSize: number;
  propertyImageBorderRadius: number;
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
  DAYS_FULL: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  MONTHS_FULL: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format price for display
 */
const formatPrice = (price: number): string => {
  if (price >= 10000000) {
    const crores = price / 10000000;
    return `₹ ${crores.toFixed(2)} Cr onwards`;
  } else if (price >= 100000) {
    const lakhs = price / 100000;
    return `₹ ${lakhs.toFixed(2)} L onwards`;
  } else if (price >= 1000) {
    const thousands = price / 1000;
    return `₹ ${thousands.toFixed(2)} K onwards`;
  }
  return `₹ ${price}`;
};

/**
 * Format date for display
 */
const formatDateForDisplay = (dateString: string): string => {
  if (!dateString || dateString.trim() === '') {
    return 'Not selected';
  }
  try {
    // Handle YYYY-MM-DD format
    let date: Date;
    if (dateString.includes('-')) {
      const parts = dateString.split('-');
      if (parts.length === 3) {
        date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      } else {
        date = new Date(dateString);
      }
    } else {
      date = new Date(dateString);
    }
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return dateString;
    }
    
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const dayIndex = date.getDay();
    const dayName = dayIndex >= 0 && dayIndex < CONSTANTS.DAYS_FULL.length 
      ? CONSTANTS.DAYS_FULL[dayIndex].substring(0, 3) 
      : '';
    return `${day}/${month}/${year}${dayName ? `, ${dayName}` : ''}`;
  } catch (error) {
    console.error('[formatDateForDisplay] Error:', error);
    return dateString;
  }
};

/**
 * Format time for display
 */
const formatTimeForDisplay = (timeString: string): string => {
  if (!timeString || timeString.trim() === '') {
    return 'Not selected';
  }
  try {
    // Handle "HH:MM:SS" or "HH:MM" format
    const parts = timeString.split(':');
    if (parts.length < 2) {
      return timeString;
    }
    
    const hour = parseInt(parts[0], 10);
    const minutes = parts[1] || '00';
    
    if (isNaN(hour) || hour < 0 || hour > 23) {
      return timeString;
    }
    
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayMinutes = minutes.substring(0, 2).padStart(2, '0');
    return `${displayHour}:${displayMinutes} ${ampm}`;
  } catch (error) {
    console.error('[formatTimeForDisplay] Error:', error);
    return timeString;
  }
};

/**
 * Format property type and area
 */
const formatPropertyInfo = (property: any): string => {
  const bedrooms = property?.bedrooms || 0;
  const bathrooms = property?.bathrooms || 0;
  const area = property?.area || property?.area_sqft || 0;
  
  let info = '';
  if (bedrooms > 0) {
    info = `${bedrooms} BHK`;
  }
  
  if (area > 0) {
    info += info ? ` • ${area} Sft` : `${area} Sft`;
  }
  
  return info || 'Property Details';
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ScheduleSummaryScreen: React.FC = () => {
  const navigation = useNavigation<ScheduleSummaryNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(false);

  // Get route params with safe defaults
  const routeParams = route.params as {
    propertyId?: string;
    visitDate?: string;
    visitTime?: string;
    note?: string;
  } | undefined;

  const propertyId = routeParams?.propertyId || '';
  const visitDate = routeParams?.visitDate || '';
  const visitTime = routeParams?.visitTime || '';
  const note = routeParams?.note || '';

  // Fetch property data only if propertyId exists
  const { property, loading: propertyLoading } = useProperty(propertyId || undefined);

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
      bannerPaddingVertical: verticalScaleValue(12),
      bannerFontSize: scaleValue(13) * fontMultiplier,
      cardPadding: scaleValue(16),
      cardBorderRadius: scaleValue(12),
      propertyImageSize: scaleValue(isLandscape ? 80 : 100),
      propertyImageBorderRadius: scaleValue(8),
      propertyTitleFontSize: scaleValue(18) * fontMultiplier,
      propertyPriceFontSize: scaleValue(20) * fontMultiplier,
      propertyLocationFontSize: scaleValue(14) * fontMultiplier,
      detailLabelFontSize: scaleValue(14) * fontMultiplier,
      detailValueFontSize: scaleValue(16) * fontMultiplier,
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

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleConfirmBooking = useCallback(async () => {
    if (!propertyId || !visitDate || !visitTime) {
      Alert.alert('Error', 'Missing required information. Please go back and try again.');
      return;
    }

    setLoading(true);
    try {
      // Parse visit time to get start_time and end_time
      const [hours, minutes] = visitTime.split(':');
      const hour = parseInt(hours, 10);
      const startTime = `${hours}:${minutes || '00'}:00`;
      // Default end time is 1 hour after start time
      const endHour = (hour + 1) % 24;
      const endTime = `${String(endHour).padStart(2, '0')}:${minutes || '00'}:00`;

      // Format visit date as YYYY-MM-DD
      let visitDateStr = visitDate;
      if (visitDate.includes('/')) {
        const [day, month, year] = visitDate.split('/');
        visitDateStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }

      const visitData = {
        property_id: propertyId,
        visit_date: visitDateStr,
        start_time: startTime,
        end_time: endTime,
        note: note.trim() || undefined,
      };

      const response = await apiService.scheduleVisit(visitData);
      
      if (response.success) {
        // Navigate to success screen
        navigation.navigate('VisitRequestSent');
      } else {
        throw new Error(response.error || 'Failed to confirm booking');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to confirm booking. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [navigation, propertyId, visitDate, visitTime, note]);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  // Safe property data extraction
  const propertyImage = useMemo(() => {
    if (!property) return 'https://via.placeholder.com/400x300?text=Property+Image';
    if (Array.isArray(property.images) && property.images.length > 0) {
      return property.images[0];
    }
    if (typeof property.images === 'string') {
      return property.images;
    }
    return 'https://via.placeholder.com/400x300?text=Property+Image';
  }, [property]);

  const propertyInfo = useMemo(() => {
    return formatPropertyInfo(property || {});
  }, [property]);

  const propertyPrice = useMemo(() => {
    if (property?.price) {
      return formatPrice(property.price);
    }
    if (property?.monthly_rent) {
      return `₹ ${(property.monthly_rent / 1000).toFixed(0)}K/month`;
    }
    return 'Price on request';
  }, [property]);

  const propertyLocation = useMemo(() => {
    if (!property) return 'Location not available';
    const locationParts: string[] = [];
    if (property.city) locationParts.push(property.city);
    if (property.district) locationParts.push(property.district);
    if (property.state) locationParts.push(property.state);
    if (locationParts.length > 0) {
      return locationParts.join(', ');
    }
    return property.location || property.address || 'Location not available';
  }, [property]);

  // Show loading state while fetching property data
  if (propertyLoading && propertyId) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: '#FFFFFF' }]}
        edges={['top']}
      >
        <Surface
          style={[
            styles.header,
            {
              backgroundColor: '#1E3A8A',
              paddingTop: responsiveValues.headerPaddingTop,
            },
          ]}
          elevation={2}
        >
          <View style={styles.headerContent}>
            <IconButton
              icon="arrow-left"
              iconColor="#FFFFFF"
              size={responsiveValues.headerIconSize}
              onPress={handleBackPress}
            />
            <Text
              variant="headlineSmall"
              style={[
                styles.headerTitle,
                { fontSize: responsiveValues.headerTitleFontSize },
              ]}
            >
              Schedule Summary
            </Text>
            <View style={{ width: responsiveValues.headerIconSize }} />
          </View>
        </Surface>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      </SafeAreaView>
    );
  }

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
            backgroundColor: '#1E3A8A',
            paddingTop: responsiveValues.headerPaddingTop,
          },
        ]}
        elevation={2}
      >
        <View style={styles.headerContent}>
          <IconButton
            icon="arrow-left"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleBackPress}
          />
          <Text
            variant="headlineSmall"
            style={[
              styles.headerTitle,
              { fontSize: responsiveValues.headerTitleFontSize },
            ]}
          >
            Schedule Summary
          </Text>
          <View style={{ width: responsiveValues.headerIconSize }} />
        </View>
      </Surface>

      {/* Content Section */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingHorizontal: responsiveValues.spacingMd },
        ]}
      >
        {/* Booking Fee Banner */}
        <View
          style={[
            styles.banner,
            {
              backgroundColor: '#E8F5E9',
              paddingVertical: responsiveValues.bannerPaddingVertical,
              paddingHorizontal: responsiveValues.spacingMd,
              marginTop: responsiveValues.spacingMd,
              borderRadius: responsiveValues.cardBorderRadius,
            },
          ]}
        >
          <Text
            style={[
              styles.bannerText,
              {
                fontSize: responsiveValues.bannerFontSize,
                fontFamily: FONTS.BODY,
                color: '#424242',
              },
            ]}
          >
            A booking fee is applicable to schedule a property visit.
          </Text>
        </View>

        {/* Property and Visit Details Card */}
        <Surface
          style={[
            styles.detailsCard,
            {
              padding: responsiveValues.cardPadding,
              borderRadius: responsiveValues.cardBorderRadius,
              marginTop: responsiveValues.spacingLg,
            },
          ]}
          elevation={2}
        >
          {/* Property Information */}
          <View style={styles.propertySection}>
            <Image
              source={{ uri: propertyImage }}
              style={[
                styles.propertyImage,
                {
                  width: responsiveValues.propertyImageSize,
                  height: responsiveValues.propertyImageSize,
                  borderRadius: responsiveValues.propertyImageBorderRadius,
                },
              ]}
              resizeMode="cover"
            />
            <View style={styles.propertyInfo}>
              <Text
                style={[
                  styles.propertyTitle,
                  {
                    fontSize: responsiveValues.propertyTitleFontSize,
                    fontFamily: FONTS.HEADING,
                    color: '#1A1A1A',
                    marginBottom: responsiveValues.spacingXs,
                  },
                ]}
              >
                {propertyInfo}
              </Text>
              <Text
                style={[
                  styles.propertyPrice,
                  {
                    fontSize: responsiveValues.propertyPriceFontSize,
                    fontFamily: FONTS.NUMBER,
                    color: '#0288D1',
                    marginBottom: responsiveValues.spacingXs,
                  },
                ]}
              >
                {propertyPrice}
              </Text>
              <View style={styles.locationRow}>
                <Icon
                  name="map-marker-outline"
                  size={responsiveValues.propertyLocationFontSize}
                  color="#757575"
                />
                <Text
                  style={[
                    styles.propertyLocation,
                    {
                      fontSize: responsiveValues.propertyLocationFontSize,
                      fontFamily: FONTS.BODY,
                      color: '#424242',
                      marginLeft: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  {propertyLocation}
                </Text>
              </View>
            </View>
          </View>

          {/* Visit Schedule Details */}
          <View style={styles.visitSection}>
            <View style={styles.detailRow}>
              <Text
                style={[
                  styles.detailLabel,
                  {
                    fontSize: responsiveValues.detailLabelFontSize,
                    fontFamily: FONTS.LABEL,
                    color: '#424242',
                  },
                ]}
              >
                Visit Date:
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  {
                    fontSize: responsiveValues.detailValueFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#1A1A1A',
                  },
                ]}
              >
                {visitDate ? formatDateForDisplay(visitDate) : 'Not selected'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text
                style={[
                  styles.detailLabel,
                  {
                    fontSize: responsiveValues.detailLabelFontSize,
                    fontFamily: FONTS.LABEL,
                    color: '#424242',
                  },
                ]}
              >
                Visit Time:
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  {
                    fontSize: responsiveValues.detailValueFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#1A1A1A',
                  },
                ]}
              >
                {formatTimeForDisplay(visitTime)}
              </Text>
            </View>
          </View>
        </Surface>

        {/* Bottom Spacing */}
        <View style={{ height: responsiveValues.spacingXl }} />
      </ScrollView>

      {/* Confirm Booking Button */}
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
        <Button
          mode="contained"
          onPress={handleConfirmBooking}
          loading={loading}
          disabled={loading}
          buttonColor="#8EC641"
          style={[
            styles.confirmButton,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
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
          Confirm Booking
        </Button>
      </Surface>
    </SafeAreaView>
  );
};

export default ScheduleSummaryScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    letterSpacing: 0.5,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  banner: {
    width: '100%',
  },
  bannerText: {
    textAlign: 'left',
    letterSpacing: 0.2,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    width: '100%',
  },
  propertySection: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  propertyImage: {
    marginRight: 16,
  },
  propertyInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  propertyTitle: {
    letterSpacing: 0.3,
  },
  propertyPrice: {
    letterSpacing: 0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  propertyLocation: {
    flex: 1,
    letterSpacing: 0.2,
  },
  visitSection: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  detailLabel: {
    minWidth: 100,
    letterSpacing: 0.2,
  },
  detailValue: {
    flex: 1,
    letterSpacing: 0.2,
  },
  buttonContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  confirmButton: {
    width: '100%',
  },
});

