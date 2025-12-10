/**
 * RequestDetailScreen - Visit Request Detail Screen
 * 
 * Features:
 * - Property image carousel
 * - Property details
 * - Visit details with status
 * - Agent details
 * - Action buttons based on status
 * - Rating section (for completed)
 * - Notes section (for cancelled)
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module RequestDetailScreen
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Pressable,
  FlatList,
  Alert,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
  Button,
  Chip,
  TextInput,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import { useProperty } from '../../../hooks/useProperty';
import { useVisitRequestDetail } from '../../../hooks/useVisitRequestDetail';
import apiService from '../../../services/api';
import ConfirmDialog from '../../../components/ConfirmDialog';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type RequestDetailNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerIconSize: number;
  imageHeight: number;
  titleFontSize: number;
  priceFontSize: number;
  sectionTitleFontSize: number;
  bodyFontSize: number;
  chipFontSize: number;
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
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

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

const formatDateForDisplay = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const dayName = CONSTANTS.DAYS_FULL[date.getDay()].substring(0, 3);
    return `${day}/${month}/${year}, ${dayName}`;
  } catch (error) {
    return dateString;
  }
};

const formatTimeForDisplay = (timeString: string): string => {
  try {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayMinutes = minutes ? minutes.substring(0, 2) : '00';
    return `${displayHour}:${displayMinutes} ${ampm}`;
  } catch (error) {
    return timeString;
  }
};

const formatPropertyInfo = (property: any): string => {
  const bedrooms = property?.bedrooms || 0;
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

const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#FFC107'; // Yellow
    case 'confirmed':
      return '#8EC641'; // Green
    case 'cancelled':
      return '#F44336'; // Red
    case 'completed':
      return '#8EC641'; // Green
    default:
      return '#757575'; // Gray
  }
};

const getStatusBackgroundColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#FFF9C4'; // Light Yellow
    case 'confirmed':
      return '#E8F5E9'; // Light Green
    case 'cancelled':
      return '#FFEBEE'; // Light Red
    case 'completed':
      return '#E8F5E9'; // Light Green
    default:
      return '#F5F5F5'; // Light Gray
  }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const RequestDetailScreen: React.FC = () => {
  const navigation = useNavigation<RequestDetailNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  // Get route params
  const routeParams = route.params as { requestId: string } | undefined;
  const requestId = routeParams?.requestId || '';

  // Fetch request detail from API
  const { request: requestData, loading: requestLoading, error: requestError, refetch: refetchRequest } = useVisitRequestDetail(requestId || undefined);

  // Fetch property data if property_id exists
  const propertyId = requestData?.property_id || '';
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
      imageHeight: verticalScaleValue(isLandscape ? 200 : 250),
      titleFontSize: scaleValue(18) * fontMultiplier,
      priceFontSize: scaleValue(20) * fontMultiplier,
      sectionTitleFontSize: scaleValue(16) * fontMultiplier,
      bodyFontSize: scaleValue(14) * fontMultiplier,
      chipFontSize: scaleValue(12) * fontMultiplier,
      buttonHeight: Math.max(48, Math.min(verticalScaleValue(48), isLandscape ? 56 : 48)),
      buttonFontSize: scaleValue(14) * fontMultiplier,
      buttonBorderRadius: scaleValue(8),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
      spacingXl: scaleValue(32),
    };
  }, [screenWidth, screenHeight, insets.top, scale, verticalScale, isLandscape]);

  const propertyImages = useMemo(() => {
    if (!property) return [];
    if (Array.isArray(property.images)) {
      return property.images.length > 0 ? property.images : ['https://via.placeholder.com/400x300?text=Property+Image'];
    }
    if (typeof property.images === 'string') {
      return [property.images];
    }
    return ['https://via.placeholder.com/400x300?text=Property+Image'];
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

  const requestStatus = requestData?.status || 'pending';
  const visitDate = requestData?.visit_date || '';
  const visitTime = requestData?.start_time || '';
  const agent = requestData?.agent;
  const cancellationReason = requestData?.cancellation_reason;
  const createdAt = requestData?.created_at;
  const statusColor = getStatusColor(requestStatus);
  const statusBgColor = getStatusBackgroundColor(requestStatus);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleCancelRequest = useCallback(() => {
    setShowCancelDialog(true);
  }, []);

  const confirmCancelRequest = useCallback(async () => {
    setLoading(true);
    setShowCancelDialog(false);
    try {
      const response = await apiService.cancelVisitRequest(requestId);
      if (response.success) {
        Alert.alert('Success', 'Visit request cancelled successfully', [
          { text: 'OK', onPress: () => {
            refetchRequest();
            navigation.goBack();
          }},
        ]);
      } else {
        throw new Error(response.error || 'Failed to cancel request');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to cancel request');
    } finally {
      setLoading(false);
    }
  }, [requestId, navigation, refetchRequest]);

  const handleReschedulePress = useCallback(() => {
    if (propertyId) {
      navigation.navigate('ScheduleVisit', { propertyId });
    }
  }, [propertyId, navigation]);

  const handleCallAgent = useCallback(() => {
    // TODO: Implement call functionality
    Alert.alert('Call Agent', 'Calling agent...');
  }, []);

  const handleChatAgent = useCallback(() => {
    // TODO: Implement chat functionality
    Alert.alert('Chat', 'Opening chat...');
  }, []);

  const handleSaveProperty = useCallback(() => {
    // TODO: Implement save property functionality
    Alert.alert('Save Property', 'Property saved to favorites');
  }, []);

  const handleGetInquiry = useCallback(() => {
    // TODO: Implement inquiry functionality
    Alert.alert('Get Inquiry', 'Inquiry request sent');
  }, []);

  const handleRateVisit = useCallback(async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a rating');
      return;
    }
    setLoading(true);
    try {
      const response = await apiService.rateVisit(requestId, rating);
      if (response.success) {
        Alert.alert('Success', 'Thank you for your feedback!');
        refetchRequest();
        setRating(0);
      } else {
        throw new Error(response.error || 'Failed to submit rating');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  }, [requestId, rating, refetchRequest]);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  if ((requestLoading || propertyLoading) && (!requestData || !property)) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: '#FFFFFF' }]}
        edges={['top']}
      >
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
      {/* Header */}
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
            View Details
          </Text>
          <IconButton
            icon="bell-outline"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={() => {}}
          />
        </View>
      </Surface>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Status Banner */}
        {requestStatus === 'cancelled' && (
          <View style={[styles.banner, { backgroundColor: '#E8F5E9' }]}>
            <Text
              style={[
                styles.bannerText,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#424242',
                },
              ]}
            >
              Your visit request was declined by the seller or agent.
            </Text>
          </View>
        )}
        {requestStatus === 'confirmed' && (
          <View style={[styles.banner, { backgroundColor: '#E8F5E9' }]}>
            <Text
              style={[
                styles.bannerText,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#424242',
                },
              ]}
            >
              Bring a valid ID needed by the community gate.
            </Text>
          </View>
        )}
        {requestStatus === 'completed' && (
          <View style={[styles.banner, { backgroundColor: '#E8F5E9' }]}>
            <Text
              style={[
                styles.bannerText,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#424242',
                },
              ]}
            >
              You have successfully visited this property.
            </Text>
          </View>
        )}

        {/* Image Carousel */}
        <View style={styles.imageSection}>
          <FlatList
            data={propertyImages}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, index) => `image-${index}`}
            onMomentumScrollEnd={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
              setCurrentImageIndex(index);
            }}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={[
                  styles.carouselImage,
                  { height: responsiveValues.imageHeight, width: screenWidth },
                ]}
                resizeMode="cover"
              />
            )}
          />
          {/* Pagination Dots */}
          {propertyImages.length > 1 && (
            <View style={styles.paginationDots}>
              {propertyImages.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    {
                      backgroundColor: index === currentImageIndex ? '#8EC641' : '#FFFFFF',
                      opacity: index === currentImageIndex ? 1 : 0.5,
                    },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Property Details */}
        <Surface style={styles.section} elevation={0}>
          <View style={styles.propertyHeader}>
            <View style={styles.propertyInfoContainer}>
              <Text
                style={[
                  styles.propertyTitle,
                  {
                    fontSize: responsiveValues.titleFontSize,
                    fontFamily: FONTS.HEADING,
                    color: '#1A1A1A',
                    marginBottom: responsiveValues.spacingXs,
                  },
                ]}
              >
                {propertyInfo}
              </Text>
              <View style={styles.priceRow}>
                <Text
                  style={[
                    styles.propertyPrice,
                    {
                      fontSize: responsiveValues.priceFontSize,
                      fontFamily: FONTS.NUMBER,
                      color: '#0288D1',
                    },
                  ]}
                >
                  {propertyPrice}
                </Text>
                {property?.listing_type && (
                  <Chip
                    style={[styles.saleChip, { backgroundColor: '#0288D1' }]}
                    textStyle={{
                      fontSize: responsiveValues.chipFontSize,
                      fontFamily: FONTS.BUTTON,
                      color: '#FFFFFF',
                    }}
                  >
                    {property.listing_type === 'SALE' ? 'Sale' : 'Rent'}
                  </Chip>
                )}
              </View>
              <View style={styles.locationRow}>
                <Icon
                  name="map-marker-outline"
                  size={responsiveValues.bodyFontSize}
                  color="#757575"
                />
                <Text
                  style={[
                    styles.propertyLocation,
                    {
                      fontSize: responsiveValues.bodyFontSize,
                      fontFamily: FONTS.BODY,
                      color: '#424242',
                      marginLeft: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  {propertyLocation}
                </Text>
              </View>
              {property && (
                <View style={styles.verifiedRow}>
                  <Chip
                    style={[styles.verifiedChip, { backgroundColor: '#0288D1' }]}
                    textStyle={{
                      fontSize: responsiveValues.chipFontSize,
                      fontFamily: FONTS.BUTTON,
                      color: '#FFFFFF',
                    }}
                    icon="check"
                  >
                    Verified
                  </Chip>
                  <Text
                    style={[
                      styles.requestedDate,
                      {
                        fontSize: responsiveValues.bodyFontSize,
                        fontFamily: FONTS.BODY,
                        color: '#1A1A1A',
                        marginLeft: responsiveValues.spacingMd,
                      },
                    ]}
                  >
                    Requested on {createdAt ? formatDateForDisplay(createdAt) : 'N/A'}
                  </Text>
                </View>
              )}
              <Pressable
                style={styles.moreDetailsRow}
                onPress={() => {
                  if (propertyId) {
                    navigation.navigate('PropertyDetailsFull', { propertyId });
                  }
                }}
              >
                <Text
                  style={[
                    styles.moreDetailsText,
                    {
                      fontSize: responsiveValues.bodyFontSize,
                      fontFamily: FONTS.BUTTON,
                      color: '#1A1A1A',
                    },
                  ]}
                >
                  More Details
                </Text>
                <Icon name="chevron-right" size={20} color="#1A1A1A" />
              </Pressable>
            </View>
          </View>
        </Surface>

        {/* Visit Details */}
        <Surface style={styles.section} elevation={0}>
          <Text
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                fontFamily: FONTS.HEADING,
                color: '#1A1A1A',
                marginBottom: responsiveValues.spacingMd,
              },
            ]}
          >
            Visit Details
          </Text>
          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.LABEL,
                  color: '#424242',
                },
              ]}
            >
              Visit Date :
            </Text>
            <Text
              style={[
                styles.detailValue,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#1A1A1A',
                },
              ]}
            >
              {visitDate ? formatDateForDisplay(visitDate) : 'N/A'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.LABEL,
                  color: '#424242',
                },
              ]}
            >
              Visit Time :
            </Text>
            <Text
              style={[
                styles.detailValue,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#1A1A1A',
                },
              ]}
            >
              {visitTime ? formatTimeForDisplay(visitTime) : 'N/A'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text
              style={[
                styles.detailLabel,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.LABEL,
                  color: '#424242',
                },
              ]}
            >
              Visit Status :
            </Text>
            <Chip
              style={[
                styles.statusChip,
                {
                  backgroundColor: statusBgColor,
                },
              ]}
              textStyle={{
                fontSize: responsiveValues.chipFontSize,
                fontFamily: FONTS.BUTTON,
                color: statusColor,
              }}
            >
              {requestStatus.charAt(0).toUpperCase() + requestStatus.slice(1)}
            </Chip>
          </View>
        </Surface>

        {/* Agent Details */}
        <Surface style={styles.section} elevation={0}>
          <Text
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                fontFamily: FONTS.HEADING,
                color: '#1A1A1A',
                marginBottom: responsiveValues.spacingMd,
              },
            ]}
          >
            Agent Details
          </Text>
          {agent ? (
            <View style={styles.agentRow}>
              <Image
                source={{
                  uri: agent.profile_image || 'https://via.placeholder.com/50?text=Agent',
                }}
                style={styles.agentAvatar}
              />
              <Text
                style={[
                  styles.agentName,
                  {
                    fontSize: responsiveValues.bodyFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#1A1A1A',
                    flex: 1,
                    marginLeft: responsiveValues.spacingMd,
                  },
                ]}
              >
                {agent.name}
              </Text>
              <IconButton
                icon="message-outline"
                iconColor="#757575"
                size={24}
                onPress={handleChatAgent}
              />
              <IconButton
                icon="phone-outline"
                iconColor="#757575"
                size={24}
                onPress={handleCallAgent}
              />
            </View>
          ) : (
            <View style={styles.notAssignedContainer}>
              <Text
                style={[
                  styles.notAssignedText,
                  {
                    fontSize: responsiveValues.bodyFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#0288D1',
                  },
                ]}
              >
                Not Assigned
              </Text>
            </View>
          )}
        </Surface>

        {/* Rating Section (for completed) */}
        {requestStatus === 'completed' && (
          <Surface style={styles.section} elevation={0}>
            <Text
              style={[
                styles.sectionTitle,
                {
                  fontSize: responsiveValues.sectionTitleFontSize,
                  fontFamily: FONTS.HEADING,
                  color: '#1A1A1A',
                  marginBottom: responsiveValues.spacingMd,
                },
              ]}
            >
              How was the Visit?
            </Text>
            <View style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                >
                  <Icon
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={32}
                    color={star <= rating ? '#FFC107' : '#E0E0E0'}
                  />
                </Pressable>
              ))}
            </View>
            {rating > 0 && (
              <Button
                mode="contained"
                onPress={handleRateVisit}
                loading={loading}
                buttonColor="#8EC641"
                style={[
                  styles.rateButton,
                  {
                    height: responsiveValues.buttonHeight,
                    borderRadius: responsiveValues.buttonBorderRadius,
                    marginTop: responsiveValues.spacingMd,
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
                Submit Rating
              </Button>
            )}
          </Surface>
        )}

        {/* Note Section (for cancelled) */}
        {requestStatus === 'cancelled' && cancellationReason && (
          <Surface style={styles.section} elevation={0}>
            <Text
              style={[
                styles.sectionTitle,
                {
                  fontSize: responsiveValues.sectionTitleFontSize,
                  fontFamily: FONTS.HEADING,
                  color: '#1A1A1A',
                  marginBottom: responsiveValues.spacingMd,
                },
              ]}
            >
              Note
            </Text>
            <Text
              style={[
                styles.noteText,
                {
                  fontSize: responsiveValues.bodyFontSize,
                  fontFamily: FONTS.BODY,
                  color: '#424242',
                },
              ]}
            >
              {cancellationReason}
            </Text>
          </Surface>
        )}

        {/* Bottom Spacing */}
        <View style={{ height: responsiveValues.spacingXl }} />
      </ScrollView>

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
        {requestStatus === 'pending' && (
          <Button
            mode="outlined"
            onPress={handleCancelRequest}
            loading={loading}
            buttonColor="#F44336"
            style={[
              styles.actionButton,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                borderColor: '#F44336',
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
              color: '#F44336',
              textAlign: 'center',
              width: '100%',
            }}
          >
            Cancel Request
          </Button>
        )}

        {requestStatus === 'confirmed' && agent && (
          <Button
            mode="contained"
            onPress={handleCallAgent}
            buttonColor="#8EC641"
            icon="phone"
            style={[
              styles.actionButton,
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
            Call Agent
          </Button>
        )}

        {requestStatus === 'cancelled' && (
          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={handleReschedulePress}
              icon="calendar"
              style={[
                styles.actionButton,
                styles.halfButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.buttonBorderRadius,
                  borderColor: '#1E3A8A',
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
                color: '#1E3A8A',
                textAlign: 'center',
                width: '100%',
              }}
            >
              Reschedule visit
            </Button>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('PropertyListing', {})}
              buttonColor="#8EC641"
              style={[
                styles.actionButton,
                styles.halfButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.buttonBorderRadius,
                  marginLeft: responsiveValues.spacingMd,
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
              Explore Properties
            </Button>
          </View>
        )}

        {requestStatus === 'completed' && (
          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={handleSaveProperty}
              style={[
                styles.actionButton,
                styles.halfButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.buttonBorderRadius,
                  borderColor: '#8EC641',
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
              Save property
            </Button>
            <Button
              mode="contained"
              onPress={handleGetInquiry}
              buttonColor="#8EC641"
              style={[
                styles.actionButton,
                styles.halfButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.buttonBorderRadius,
                  marginLeft: responsiveValues.spacingMd,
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
              Get Inquiry
            </Button>
          </View>
        )}
      </Surface>

      <ConfirmDialog
        visible={showCancelDialog}
        title="Cancel Request"
        message="Are you sure you want to cancel this visit request? This action cannot be undone."
        confirmText="Yes, Cancel"
        cancelText="No"
        confirmColor="#F44336"
        onConfirm={confirmCancelRequest}
        onCancel={() => setShowCancelDialog(false)}
        loading={loading}
      />
    </SafeAreaView>
  );
};

export default RequestDetailScreen;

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
  scrollContent: {
    paddingBottom: 24,
  },
  banner: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 8,
  },
  bannerText: {
    textAlign: 'left',
    letterSpacing: 0.2,
  },
  imageSection: {
    position: 'relative',
    marginBottom: 16,
  },
  carouselImage: {
    width: Dimensions.get('window').width,
  },
  paginationDots: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  propertyHeader: {
    marginBottom: 8,
  },
  propertyInfoContainer: {
    flex: 1,
  },
  propertyTitle: {
    letterSpacing: 0.3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  propertyPrice: {
    letterSpacing: 0.3,
  },
  saleChip: {
    height: 24,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  propertyLocation: {
    flex: 1,
    letterSpacing: 0.2,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  verifiedChip: {
    height: 24,
  },
  requestedDate: {
    letterSpacing: 0.2,
  },
  moreDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  moreDetailsText: {
    letterSpacing: 0.3,
  },
  sectionTitle: {
    letterSpacing: 0.3,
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
  statusChip: {
    height: 28,
  },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  agentAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  agentName: {
    letterSpacing: 0.2,
  },
  notAssignedContainer: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    borderRadius: 8,
    alignItems: 'center',
  },
  notAssignedText: {
    letterSpacing: 0.2,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  rateButton: {
    width: '100%',
  },
  noteText: {
    letterSpacing: 0.2,
    lineHeight: 20,
  },
  buttonContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  actionButton: {
    width: '100%',
  },
  buttonRow: {
    flexDirection: 'row',
  },
  halfButton: {
    flex: 1,
  },
});

