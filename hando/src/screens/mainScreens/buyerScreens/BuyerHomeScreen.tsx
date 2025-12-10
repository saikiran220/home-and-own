/**
 * BuyerHomeScreen - Professional Real Estate Home Screen
 * 
 * Features:
 * - Instant UI rendering with skeleton loaders
 * - Intelligent caching for offline support
 * - Responsive design for all device sizes
 * - Smooth animations and transitions
 * - Error handling with retry mechanisms
 * - Type-safe implementation with TypeScript
 * 
 * @module BuyerHomeScreen
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Animated,
  Dimensions,
  Pressable,
  ViewStyle,
  TextStyle,
  ImageStyle,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useProperties, Property } from '../../../hooks/useProperties';
import BottomNavBar from '../../../components/BottomNavBar';
import { FONTS } from '../../../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type BuyerHomeNavProp = NativeStackNavigationProp<RootStackParamList>;

interface PropertyCardData {
  id: string;
  image: string;
  title: string;
  location: string;
  price: string;
  area?: string;
  tag?: string;
  type: 'sale' | 'rent';
  bedrooms: number;
  property_type: string;
  raw: Property;
}

interface Locality {
  name: string;
  active: boolean;
}

interface ResponsiveValues {
  headerPaddingTop: number;
  locationHeaderFontSize: number;
  locationSubheaderFontSize: number;
  locationIconSize: number;
  notificationIconSize: number;
  searchIconSize: number;
  searchInputFontSize: number;
  searchInputHeight: number;
  filterButtonBorderRadius: number;
  filterButtonHeight: number;
  filterButtonFontSize: number;
  filterArrowSize: number;
  taglineFontSize: number;
  propertyCountFontSize: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
  spacingXl: number;
  sectionTitleFontSize: number;
  seeAllTextFontSize: number;
  cardWidth: number;
  cardMargin: number;
  propertyImageHeight: number;
  smallCardWidth: number;
  indicatorWidth: number;
  indicatorHeight: number;
  indicatorBorderRadius: number;
  featureCardBorderRadius: number;
  featureCardHeight: number;
  featureOverlayHeight: number;
  featureTitleFontSize: number;
  featurePriceFontSize: number;
  featureOnwardsFontSize: number;
  localityChipBorderRadius: number;
  localityTextFontSize: number;
  promotionCardBorderRadius: number;
  promotionTitleFontSize: number;
  promotionSubtitleFontSize: number;
  promotionImageWidth: number;
  promotionImageHeight: number;
  buttonHeight: number;
  buttonBorderRadius: number;
  buttonFontSize: number;
  propertyTitleFontSize: number;
  propertyLocationFontSize: number;
      propertyPriceFontSize: number;
      propertyAreaFontSize: number;
      propertyTagFontSize: number;
}

interface SkeletonCardProps {
  style?: ViewStyle;
}

interface PropertyCardProps {
  property: PropertyCardData;
  onPress: () => void;
  style?: ViewStyle;
  imageHeight?: number;
  responsiveValues?: ResponsiveValues;
}

interface EmptyStateProps {
  title: string;
  message: string;
  style?: ViewStyle;
}

interface SectionHeaderProps {
  title: string;
  onSeeAll: () => void;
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
  CAROUSEL_INTERVAL: 3000,
  CAROUSEL_MAX_ITEMS: 5,
  SKELETON_COUNT: 5,
  PROPERTIES_PREVIEW_LIMIT: 6,
  LOCALITY_PROPERTIES_LIMIT: 4,
  ANIMATION_DURATION: 300,
  SHIMMER_DURATION: 1000,
  PRICE_THRESHOLDS: {
    CRORE: 10000000,
    LAKH: 100000,
    THOUSAND: 1000,
  },
  DEFAULT_LOCATION: {
    city: 'Hyderabad',
    state: 'Telangana, India',
  },
  TYPOGRAPHY: {
    FONT_FAMILIES: {
      BOLD: 'Poppins-Bold',
      SEMI_BOLD: 'Poppins-SemiBold',
      MEDIUM: 'Poppins-Medium',
      REGULAR: 'Poppins-Regular',
    },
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
  TOP_LOCALITIES: [
    { name: 'Hyderabad', active: true },
    { name: 'Kukatpally', active: false },
    { name: 'Gachibowli', active: false },
    { name: 'Hi-Tech', active: false },
  ],
  FALLBACK_IMAGE: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?w=400',
  PROMOTION_IMAGE: 'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?w=200',
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Formats price according to Indian currency standards
 * @param property - Property object with price or monthly_rent
 * @returns Formatted price string (e.g., "₹ 1.5Cr", "₹ 50L", "₹ 25k")
 */
const formatPricePreview = (property: Property | null | undefined): string => {
  if (!property) return '₹ 0';
  
  const price = property.price || property.monthly_rent || 0;
  
  if (price >= CONSTANTS.PRICE_THRESHOLDS.CRORE) {
    return `₹ ${(price / CONSTANTS.PRICE_THRESHOLDS.CRORE).toFixed(1)}Cr`;
  }
  if (price >= CONSTANTS.PRICE_THRESHOLDS.LAKH) {
    return `₹ ${(price / CONSTANTS.PRICE_THRESHOLDS.LAKH).toFixed(1)}L`;
  }
  if (price >= CONSTANTS.PRICE_THRESHOLDS.THOUSAND) {
    return `₹ ${(price / CONSTANTS.PRICE_THRESHOLDS.THOUSAND).toFixed(0)}k`;
  }
  
  return `₹ ${price}`;
};

/**
 * Transforms raw property data into display-ready format
 * @param property - Raw property object from API
 * @param index - Index for fallback ID generation
 * @returns Transformed PropertyCardData object
 */
const transformPropertyToCardData = (
  property: Property,
  index: number
): PropertyCardData => {
  const areaValue = property.area || property.area_sqft || 0;
  const listingType = (property.listing_type || 'SALE').toUpperCase();
  const isSale = listingType === 'SALE';
  
  return {
    id: property.id || `prop-${index}`,
    image: property.images?.[0] || CONSTANTS.FALLBACK_IMAGE,
    title: property.title || `${property.bedrooms || 2}BHK ${property.property_type || 'Apartment'}`,
    location: property.city || property.location || property.address || `${CONSTANTS.DEFAULT_LOCATION.city}, ${CONSTANTS.DEFAULT_LOCATION.state}`,
    price: formatPricePreview(property),
    area: areaValue > 0 ? `${areaValue} Sft` : undefined,
    tag: isSale ? 'For sale' : 'For Rent',
    type: isSale ? 'sale' : 'rent',
    bedrooms: property.bedrooms || 0,
    property_type: property.property_type || 'apartment',
    raw: property,
  };
};

// ============================================================================
// COMPONENTS
// ============================================================================

/**
 * Skeleton Card Component with shimmer animation
 * Displays while properties are loading
 */
const SkeletonCard: React.FC<SkeletonCardProps> = ({ style }) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: CONSTANTS.SHIMMER_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: CONSTANTS.SHIMMER_DURATION,
          useNativeDriver: true,
        }),
      ])
    );
    
    shimmerAnimation.start();
    
    return () => shimmerAnimation.stop();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Card style={[stylesLocal.skeletonCard, style]} elevation={1}>
      <Card.Content>
        <Animated.View style={[stylesLocal.skeletonImage, { opacity }]} />
        <Animated.View style={[stylesLocal.skeletonRow, { opacity }]} />
        <Animated.View style={[stylesLocal.skeletonRow, { width: '60%', opacity }]} />
      </Card.Content>
    </Card>
  );
};

/**
 * Property Card Component with press animations
 * Displays individual property information
 */
const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
  style,
  imageHeight,
  responsiveValues,
}) => {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }, [scaleAnim]);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={style}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Card style={styles.propertyCard} elevation={3}>
          <View style={styles.propertyImageContainer}>
            <Card.Cover
              source={{ uri: property.image }}
              style={[styles.propertyImage, imageHeight ? { height: imageHeight } : {}]}
            />
            {property.tag && (
              <View style={styles.propertyTag}>
                <Text
                  style={[
                    styles.propertyTagText,
                    responsiveValues ? { fontSize: responsiveValues.propertyTagFontSize } : {},
                  ]}
                >
                  {property.tag}
                </Text>
              </View>
            )}
          </View>
          <Card.Content style={styles.propertyContent}>
            <Text
              variant="titleLarge"
              style={[
                styles.propertyTitle,
                responsiveValues ? { fontSize: responsiveValues.propertyTitleFontSize } : {},
              ]}
              numberOfLines={2}
            >
              {property.title}
            </Text>
            <View style={styles.propertyLocationRow}>
              <Icon name="map-marker-outline" size={16} color={theme.colors.onSurfaceVariant} />
              <Text
                variant="bodyMedium"
                style={[
                  styles.propertyLocation,
                  responsiveValues ? { fontSize: responsiveValues.propertyLocationFontSize } : {},
                ]}
                numberOfLines={1}
              >
                {property.location}
              </Text>
            </View>
            <View style={styles.propertyPriceRow}>
              <Text
                variant="titleLarge"
                style={[
                  styles.propertyPrice,
                  responsiveValues ? { fontSize: responsiveValues.propertyPriceFontSize } : {},
                ]}
              >
                {property.price}
              </Text>
              {property.area && (
                <Text
                  variant="bodySmall"
                  style={[
                    styles.propertyArea,
                    responsiveValues ? { fontSize: responsiveValues.propertyAreaFontSize } : {},
                  ]}
                >
                  • {property.area}
                </Text>
              )}
            </View>
          </Card.Content>
        </Card>
      </Animated.View>
    </Pressable>
  );
};

/**
 * Empty State Component
 * Displays when no properties are available
 */
const EmptyState: React.FC<EmptyStateProps> = ({ title, message, style }) => {
  const theme = useTheme();
  
  return (
    <View style={[styles.emptyState, style]}>
      <Icon
        name="home-search-outline"
        size={64}
        color={theme.colors.onSurfaceVariant}
        style={styles.emptyStateIcon}
      />
      <Text variant="titleLarge" style={styles.emptyStateTitle}>
        {title}
      </Text>
      <Text variant="bodyMedium" style={styles.emptyStateMessage}>
        {message}
      </Text>
    </View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * BuyerHomeScreen Component
 * Main home screen for buyers displaying property listings
 */
const BuyerHomeScreen: React.FC = () => {
  const navigation = useNavigation<BuyerHomeNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [searchText, setSearchText] = useState('');
  const [currentSaleIndex, setCurrentSaleIndex] = useState(0);
  const [cachedProperties, setCachedProperties] = useState<Property[]>([]);
  
  // Refs
  const prevPropertiesRef = useRef<Property[]>([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // API Data
  const propertiesParams = useMemo(
    () => ({ limit: 50 }),
    []
  );
  
  const { properties = [], loading, error, refetch } = useProperties(propertiesParams);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    try {
      if (Array.isArray(properties) && properties.length > 0) {
        const currentPropsString = JSON.stringify(properties);
        const prevPropsString = JSON.stringify(prevPropertiesRef.current);
        
        if (currentPropsString !== prevPropsString) {
          setCachedProperties(properties);
          prevPropertiesRef.current = properties;
        }
      }
    } catch (error) {
      console.error('[BuyerHomeScreen] Error updating cache:', error);
    }
  }, [properties]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: CONSTANTS.ANIMATION_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: CONSTANTS.ANIMATION_DURATION,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const isSmallDevice = screenWidth < CONSTANTS.SMALL_DEVICE_THRESHOLD;
  const isTablet = screenWidth >= CONSTANTS.TABLET_THRESHOLD || 
                   (isLandscape && screenWidth >= CONSTANTS.TABLET_LANDSCAPE_THRESHOLD);

  const scale = useCallback((size: number) => {
    const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
    const scaleFactor = Math.min(screenWidth, screenHeight) / baseWidth;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);

  const verticalScale = useCallback((size: number) => {
    const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
    const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);

  const widthPercentage = useCallback((p: number) => (screenWidth * p) / 100, [screenWidth]);

  const responsiveValues = useMemo((): ResponsiveValues => {
    const basePadding = isSmallDevice ? 16 : isTablet ? 24 : 20;
    const headerPadding = isSmallDevice ? 24 : isTablet ? 40 : 32;
    const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
    const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
    const scaleFactor = screenWidth / baseWidth;
    const verticalScaleFactor = screenHeight / baseHeight;
    const fontMultiplier = isLandscape ? 1.15 : 1;

    const scaleValue = (size: number) => size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
    const verticalScaleValue = (size: number) => size * Math.min(verticalScaleFactor, CONSTANTS.MAX_SCALE_FACTOR);

    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 20)),
      // Typography - Professional font sizes
      locationHeaderFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      locationSubheaderFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      locationIconSize: scaleValue(24),
      notificationIconSize: scaleValue(24),
      searchIconSize: scaleValue(20),
      searchInputFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      searchInputHeight: Math.max(44, Math.min(verticalScaleValue(48), isLandscape ? 52 : 48)),
      filterButtonBorderRadius: scaleValue(8),
      filterButtonHeight: Math.max(32, Math.min(verticalScaleValue(36), isLandscape ? 40 : 36)),
      filterButtonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_LARGE) * fontMultiplier,
      filterArrowSize: scaleValue(12),
      taglineFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      propertyCountFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_MEDIUM) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
      spacingXl: scaleValue(32),
      sectionTitleFontSize: isLandscape
        ? scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_SMALL)
        : isSmallDevice
          ? scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_SMALL)
          : isTablet
            ? scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM)
            : scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE),
      seeAllTextFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      cardWidth: widthPercentage(isLandscape ? 48 : 64),
      cardMargin: scaleValue(12),
      propertyImageHeight: verticalScaleValue(isLandscape ? 150 : 180),
      smallCardWidth: widthPercentage(isLandscape ? 40 : 48),
      indicatorWidth: scaleValue(40),
      indicatorHeight: scaleValue(4),
      indicatorBorderRadius: scaleValue(2),
      featureCardBorderRadius: scaleValue(16),
      featureCardHeight: verticalScaleValue(isLandscape ? 220 : 270),
      featureOverlayHeight: verticalScaleValue(isLandscape ? 80 : 100),
      featureTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_SMALL) * fontMultiplier,
      featurePriceFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      featureOnwardsFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      localityChipBorderRadius: scaleValue(20),
      localityTextFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      promotionCardBorderRadius: scaleValue(16),
      promotionTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_SMALL) * fontMultiplier,
      promotionSubtitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      promotionImageWidth: scaleValue(isLandscape ? 80 : 100),
      promotionImageHeight: verticalScaleValue(isLandscape ? 100 : 120),
      buttonHeight: Math.max(44, Math.min(verticalScaleValue(48), isLandscape ? 56 : 48)),
      buttonBorderRadius: scaleValue(8),
      buttonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      // Property card typography
      propertyTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_MEDIUM) * fontMultiplier,
      propertyLocationFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      propertyPriceFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      propertyAreaFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_MEDIUM) * fontMultiplier,
      propertyTagFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_SMALL) * fontMultiplier,
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet, insets.top, widthPercentage]);

  const activeProperties = useMemo(() => {
    if (Array.isArray(properties) && properties.length > 0) {
      return properties;
    }
    if (cachedProperties.length > 0) {
      return cachedProperties;
    }
    return [];
  }, [properties, cachedProperties]);

  const skeletonProperties = useMemo(
    () => Array.from({ length: CONSTANTS.SKELETON_COUNT }).map((_, i) => ({ id: `skeleton-${i}` })),
    []
  );

  const allPropertiesPreview = useMemo((): PropertyCardData[] => {
    if (!activeProperties || activeProperties.length === 0) return [];
    return activeProperties
      .slice(0, CONSTANTS.PROPERTIES_PREVIEW_LIMIT)
      .map((property, index) => transformPropertyToCardData(property, index));
  }, [activeProperties]);

  const nearbyProperties = useMemo((): PropertyCardData[] => {
    return activeProperties
      .slice(0, CONSTANTS.PROPERTIES_PREVIEW_LIMIT)
      .map((property, index) => transformPropertyToCardData(property, index));
  }, [activeProperties]);

  const saleProperties = useMemo((): Property[] => {
    return activeProperties.filter((p) => {
      const listingType = (p.listing_type || '').toUpperCase();
      return listingType === 'SALE';
    });
  }, [activeProperties]);

  const localityProperties = useMemo((): PropertyCardData[] => {
    return activeProperties
      .slice(0, CONSTANTS.LOCALITY_PROPERTIES_LIMIT)
      .map((property, index) => transformPropertyToCardData(property, index));
  }, [activeProperties]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleNotificationPress = useCallback(() => {
    // TODO: Navigate to notification screen
    // navigation.navigate('BuyerNotificationScreen');
  }, []);

  const handleProfilePress = useCallback(() => {
    navigation.navigate('BuyerProfile');
  }, [navigation]);

  const handleFilterPress = useCallback(() => {
    // TODO: Navigate to filters screen
    // navigation.navigate('FiltersScreen');
  }, []);

  const handlePropertyPress = useCallback((property: PropertyCardData) => {
    if (property?.raw?.id) {
      navigation.navigate('PropertyDetail', { propertyId: property.raw.id });
    }
  }, [navigation]);

  const handleSeeAllPress = useCallback((sectionType: string) => {
    try {
      // Determine listing type based on section
      const listingType: 'SALE' | 'RENT' = sectionType === 'sale' ? 'SALE' : 
                         sectionType === 'rent' ? 'RENT' : 
                         'SALE'; // Default to SALE for 'all' and 'nearby'
      
      console.log('[BuyerHome] Navigating to PropertyListing with listingType:', listingType);
      navigation.navigate('PropertyListing', { listingType });
    } catch (error: any) {
      console.error('[BuyerHome] Error navigating to PropertyListing:', error);
      // Fallback: try navigating without params
      try {
        navigation.navigate('PropertyListing', {});
      } catch (fallbackError) {
        console.error('[BuyerHome] Fallback navigation also failed:', fallbackError);
      }
    }
  }, [navigation]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const renderSectionHeader = useCallback(({ title, onSeeAll }: SectionHeaderProps) => (
    <View style={[styles.sectionHeader, { marginBottom: responsiveValues.spacingLg }]}>
      <Text
        variant={isTablet ? 'headlineMedium' : 'headlineSmall'}
        style={[styles.sectionTitle, { fontSize: responsiveValues.sectionTitleFontSize }]}
      >
        {title}
      </Text>
      <Pressable onPress={onSeeAll}>
        <Text
          variant="titleMedium"
          style={[styles.seeAllText, { fontSize: responsiveValues.seeAllTextFontSize }]}
        >
          See all
        </Text>
      </Pressable>
    </View>
  ), [isTablet, responsiveValues]);

  const renderErrorBanner = useCallback(() => {
    if (!error || loading) return null;
    
    return (
      <Surface style={styles.errorBanner} elevation={2}>
        <View style={styles.errorBannerContent}>
          <Icon name="alert-circle-outline" size={20} color={theme.colors.onErrorContainer} />
          <View style={styles.errorBannerTextContainer}>
            <Text variant="bodySmall" style={styles.errorText}>
              Unable to load newest listings
            </Text>
            <Text variant="bodySmall" style={styles.errorSubtext}>
              Showing cached results
            </Text>
          </View>
          <Button
            mode="contained"
            onPress={refetch}
            compact
            buttonColor={theme.colors.error}
            textColor={theme.colors.onError}
            style={styles.errorRetryButton}
            contentStyle={{
              justifyContent: 'center',
              alignItems: 'center',
            }}
            labelStyle={[
              styles.errorRetryButtonLabel,
              { textAlign: 'center' },
            ]}
          >
            Retry
          </Button>
        </View>
      </Surface>
    );
  }, [error, loading, theme, refetch]);

  const renderPropertyStatus = useCallback(() => {
    if (loading) {
      return (
        <View style={styles.loadingIndicatorContainer}>
          <ActivityIndicator size="small" color={theme.colors.onPrimary} />
          <Text
                    variant="bodyMedium"
                    style={[
                      styles.propertyCount,
                      {
                        fontSize: responsiveValues.propertyCountFontSize,
                        marginLeft: responsiveValues.spacingXs,
                      },
                    ]}
          >
            Loading properties...
          </Text>
        </View>
      );
    }

    if ((activeProperties?.length || 0) > 0) {
      return (
        <View style={styles.successIndicatorContainer}>
          <Icon name="check-circle" size={18} color={theme.colors.onPrimary} />
          <Text
                    variant="bodyMedium"
                    style={[
                      styles.propertyCount,
                      {
                        fontSize: responsiveValues.propertyCountFontSize,
                        marginLeft: responsiveValues.spacingXs,
                      },
                    ]}
          >
            {activeProperties?.length || 0} properties available
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyIndicatorContainer}>
        <Icon name="home-outline" size={18} color={theme.colors.onPrimary} />
        <Text
                    variant="bodyMedium"
                    style={[
                      styles.propertyCount,
                      {
                        fontSize: responsiveValues.propertyCountFontSize,
                        marginLeft: responsiveValues.spacingXs,
                      },
                    ]}
        >
          No properties found
        </Text>
      </View>
    );
  }, [loading, activeProperties, theme, responsiveValues]);

  const renderPropertyList = useCallback((
    properties: PropertyCardData[],
    isLoading: boolean,
    emptyTitle: string,
    emptyMessage: string
  ) => {
    // Show loading skeletons if loading and no cached properties
    if (isLoading && activeProperties.length === 0) {
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {skeletonProperties.map((s) => (
            <SkeletonCard key={s.id} style={{ width: responsiveValues.cardWidth }} />
          ))}
        </ScrollView>
      );
    }

    // Show error state if there's an error and no properties
    if (error && activeProperties.length === 0 && !isLoading) {
      return (
        <EmptyState
          title={emptyTitle}
          message={error || emptyMessage}
          style={styles.emptyState}
        />
      );
    }

    if (properties.length > 0) {
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {properties.map((item, index) => (
                  <PropertyCard
                    key={item.id || `prop-${index}`}
                    property={item}
                    onPress={() => handlePropertyPress(item)}
                    style={{
                      width: responsiveValues.cardWidth,
                      marginRight: responsiveValues.cardMargin,
                    }}
                    imageHeight={responsiveValues.propertyImageHeight}
                    responsiveValues={responsiveValues}
                  />
          ))}
        </ScrollView>
      );
    }

    return (
      <EmptyState title={emptyTitle} message={emptyMessage} style={styles.emptyState} />
    );
  }, [activeProperties.length, skeletonProperties, responsiveValues, handlePropertyPress, error]);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <Animated.View
        style={[
          styles.animatedContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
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
            <View style={[styles.headerTop, { paddingHorizontal: responsiveValues.spacingMd }]}>
              <View style={styles.locationContainer}>
                <Icon
                  name="map-marker"
                  size={responsiveValues.locationIconSize + 4}
                  color={theme.colors.onPrimary}
                />
                <View style={styles.locationTextContainer}>
                  <Text
                    variant={isTablet ? 'headlineSmall' : 'titleLarge'}
                    style={[
                      styles.locationHeader,
                      {
                        fontSize: responsiveValues.locationHeaderFontSize,
                        color: theme.colors.onPrimary,
                      },
                    ]}
                  >
                    {CONSTANTS.DEFAULT_LOCATION.city}
                  </Text>
                  <Text
                    variant="bodyMedium"
                    style={[
                      styles.locationSubheader,
                      {
                        fontSize: responsiveValues.locationSubheaderFontSize,
                        color: theme.colors.onPrimary,
                      },
                    ]}
                  >
                    {CONSTANTS.DEFAULT_LOCATION.state}
                  </Text>
                </View>
              </View>
              <View style={styles.headerIconsContainer}>
                <IconButton
                  icon="account-circle"
                  size={responsiveValues.notificationIconSize + 4}
                  iconColor={theme.colors.onPrimary}
                  onPress={handleProfilePress}
                />
                <IconButton
                  icon="bell"
                  size={responsiveValues.notificationIconSize + 4}
                  iconColor={theme.colors.onPrimary}
                  onPress={handleNotificationPress}
                />
              </View>
            </View>

            {/* Search Bar */}
            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: theme.colors.surface,
                  marginHorizontal: responsiveValues.spacingMd,
                },
              ]}
            >
              <Icon
                name="magnify"
                size={responsiveValues.searchIconSize - 2}
                color={theme.colors.onSurfaceVariant}
              />
              <TextInput
                style={[
                  styles.searchInput,
                  {
                    fontSize: responsiveValues.searchInputFontSize,
                    height: responsiveValues.searchInputHeight - 8,
                  },
                ]}
                placeholder="Search by locality"
                placeholderTextColor={theme.colors.onSurfaceVariant}
                value={searchText}
                onChangeText={setSearchText}
                mode="flat"
                underlineColor="transparent"
                activeUnderlineColor="transparent"
              />
              <Pressable
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: theme.colors.secondary,
                    borderRadius: responsiveValues.filterButtonBorderRadius,
                    height: responsiveValues.filterButtonHeight - 4,
                  },
                ]}
                onPress={handleFilterPress}
              >
                <Text
                  variant="bodySmall"
                  style={[
                    styles.filterButtonText,
                    { fontSize: responsiveValues.filterButtonFontSize },
                  ]}
                >
                  Buy
                </Text>
                <Icon
                  name="chevron-down"
                  size={responsiveValues.filterArrowSize - 2}
                  color={theme.colors.onSecondary}
                />
              </Pressable>
            </View>

            {/* Tagline */}
            <Text
              variant="bodyLarge"
              style={[styles.tagline, { fontSize: responsiveValues.taglineFontSize }]}
            >
              Your home journey, made easy
            </Text>

            {/* Property Status */}
            <View
              style={[
                styles.propertyCountContainer,
                {
                  marginTop: responsiveValues.spacingMd,
                  marginBottom: responsiveValues.spacingSm,
                },
              ]}
            >
              {renderPropertyStatus()}
            </View>
          </Surface>

          {/* Error Banner */}
          {renderErrorBanner()}

          {/* All Properties Section */}
          <View style={styles.section}>
            {renderSectionHeader({
              title: 'All Properties',
              onSeeAll: () => handleSeeAllPress('all'),
            })}
            {renderPropertyList(
              allPropertiesPreview,
              loading,
              'No Properties Available',
              'Check back later for new listings'
            )}
          </View>

          {/* Nearby Properties Section */}
          <View style={styles.section}>
            {renderSectionHeader({
              title: 'Nearby Properties',
              onSeeAll: () => handleSeeAllPress('nearby'),
            })}
            {renderPropertyList(
              nearbyProperties,
              loading,
              'No Nearby Properties',
              'Check back later for new listings'
            )}
          </View>

          {/* Properties for Sale Carousel */}
          {saleProperties.length > 0 && (
            <View style={styles.section}>
              {renderSectionHeader({
                title: 'Properties for Sale',
                onSeeAll: () => handleSeeAllPress('sale'),
              })}
              <View style={styles.carouselContainer}>
                <View style={styles.carouselIndicators}>
                  {Array.from({ length: CONSTANTS.CAROUSEL_MAX_ITEMS }).map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.indicator,
                        {
                          width: responsiveValues.indicatorWidth,
                          height: responsiveValues.indicatorHeight,
                          borderRadius: responsiveValues.indicatorBorderRadius,
                        },
                        index === currentSaleIndex % CONSTANTS.CAROUSEL_MAX_ITEMS && [
                          styles.indicatorActive,
                          { backgroundColor: theme.colors.secondary },
                        ],
                      ]}
                    />
                  ))}
                </View>
                <Pressable
                  style={[
                    styles.featureCard,
                    {
                      borderRadius: responsiveValues.featureCardBorderRadius,
                      height: responsiveValues.featureCardHeight,
                    },
                  ]}
                  onPress={() => {
                    const currentProperty = saleProperties[currentSaleIndex];
                    if (currentProperty?.id) {
                      handlePropertyPress(transformPropertyToCardData(currentProperty, currentSaleIndex));
                    }
                  }}
                >
                  <Image
                    source={{
                      uri: saleProperties[currentSaleIndex]?.images?.[0] || CONSTANTS.FALLBACK_IMAGE,
                    }}
                    style={styles.featureImage}
                    resizeMode="cover"
                  />
                  <View
                    style={[
                      styles.featureOverlay,
                      { height: responsiveValues.featureOverlayHeight },
                    ]}
                  />
                  <View style={styles.featureContent}>
                    <Text
                      variant="headlineSmall"
                      style={[
                        styles.featureTitle,
                        { fontSize: responsiveValues.featureTitleFontSize },
                      ]}
                    >
                      {saleProperties[currentSaleIndex]?.title || 'Properties for Sale'}
                    </Text>
                    <Text
                      variant="titleLarge"
                      style={[
                        styles.featurePrice,
                        { fontSize: responsiveValues.featurePriceFontSize },
                      ]}
                    >
                      {saleProperties[currentSaleIndex]
                        ? formatPricePreview(saleProperties[currentSaleIndex])
                        : '₹ 70-80L'}
                      <Text
                        variant="bodyLarge"
                        style={[
                          styles.featureOnwards,
                          { fontSize: responsiveValues.featureOnwardsFontSize },
                        ]}
                      >
                        {' '}onwards
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          )}

          {/* Top Localities Section */}
          {localityProperties.length > 0 && (
            <View style={styles.section}>
              <Text
                variant={isTablet ? 'headlineMedium' : 'headlineSmall'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    marginBottom: responsiveValues.spacingMd,
                  },
                ]}
              >
                Top Localities
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.localityChips}
              >
                {CONSTANTS.TOP_LOCALITIES.map((locality, index) => (
                  <Pressable
                    key={`${locality.name}-${index}`}
                    style={[
                      styles.localityChip,
                      {
                        borderRadius: responsiveValues.localityChipBorderRadius,
                      },
                      locality.active && [
                        styles.localityChipActive,
                        { backgroundColor: theme.colors.secondary },
                      ],
                    ]}
                  >
                    <Text
                      variant="bodyMedium"
                      style={[
                        styles.localityText,
                        { fontSize: responsiveValues.localityTextFontSize },
                        locality.active && [
                          styles.localityTextActive,
                          { color: theme.colors.onSecondary },
                        ],
                      ]}
                    >
                      {locality.name}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {localityProperties.map((item) => (
                  <PropertyCard
                    key={item.id}
                    property={item}
                    onPress={() => handlePropertyPress(item)}
                    style={{
                      width: responsiveValues.smallCardWidth,
                      marginRight: responsiveValues.cardMargin,
                    }}
                    imageHeight={responsiveValues.propertyImageHeight}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* App Promotion Section */}
          <Card
            style={[
              styles.promotionCard,
              {
                borderRadius: responsiveValues.promotionCardBorderRadius,
                margin: responsiveValues.spacingMd,
              },
            ]}
            elevation={2}
          >
            <View style={styles.promotionContent}>
              <Text
                variant="titleLarge"
                style={[
                  styles.promotionTitle,
                  { fontSize: responsiveValues.promotionTitleFontSize },
                ]}
              >
                Enjoying HomeAndOwn?
              </Text>
              <Text
                variant="bodyLarge"
                style={[
                  styles.promotionSubtitle,
                  { fontSize: responsiveValues.promotionSubtitleFontSize },
                ]}
              >
                Leave us a quick rating on the{'\n'}app store!
              </Text>
              <Button
                mode="contained"
                onPress={() => {
                  // TODO: Implement rating functionality
                }}
                style={[
                  styles.rateButton,
                  {
                    height: responsiveValues.buttonHeight,
                    borderRadius: responsiveValues.buttonBorderRadius,
                  },
                ]}
                contentStyle={{
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                labelStyle={{ 
                  fontSize: responsiveValues.buttonFontSize,
                  textAlign: 'center',
                }}
              >
                Rate Now
              </Button>
            </View>
            <Image
              source={{ uri: CONSTANTS.PROMOTION_IMAGE }}
              style={[
                styles.promotionImage,
                {
                  width: responsiveValues.promotionImageWidth,
                  height: responsiveValues.promotionImageHeight,
                },
              ]}
              resizeMode="cover"
            />
          </Card>
        </ScrollView>
      </Animated.View>

      {/* Bottom Navigation Bar */}
      <BottomNavBar activeTab="home" />
    </SafeAreaView>
  );
};

export default BuyerHomeScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  animatedContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 4,
  },
  locationTextContainer: {
    marginLeft: 10,
  },
  locationHeader: {
    fontFamily: FONTS.HEADING,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  locationSubheader: {
    color: '#FFFFFF',
    opacity: 0.85,
    fontFamily: FONTS.LABEL,
    letterSpacing: 0.2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontFamily: FONTS.LABEL,
    backgroundColor: 'transparent',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginLeft: 6,
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
    marginRight: 4,
  },
  tagline: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: FONTS.LABEL,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  propertyCountContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  loadingIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  successIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emptyIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  propertyCount: {
    color: '#FFFFFF',
    opacity: 0.95,
    fontFamily: FONTS.LABEL,
  },
  section: {
    paddingHorizontal: 20,
    marginVertical: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: FONTS.HEADING,
    letterSpacing: 0.5,
  },
  seeAllText: {
    color: '#8EC641',
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.2,
  },
  horizontalList: {
    paddingRight: 20,
    paddingBottom: 16,
  },
  emptyState: {
    paddingVertical: 60,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateIcon: {
    marginBottom: 16,
    opacity: 0.6,
  },
  emptyStateTitle: {
    fontFamily: FONTS.HEADING,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  emptyStateMessage: {
    fontFamily: FONTS.BODY,
    textAlign: 'center',
    opacity: 0.75,
    lineHeight: 22,
  },
  propertyCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  propertyImageContainer: {
    position: 'relative',
  },
  propertyImage: {
    height: 180,
  },
  propertyTag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(142, 198, 65, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  propertyTagText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.5,
  },
  propertyContent: {
    padding: 14,
  },
  propertyTitle: {
    fontFamily: FONTS.HEADING,
    marginBottom: 8,
    color: '#1A1A1A',
    letterSpacing: 0.2,
    lineHeight: 24,
  },
  propertyLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  propertyLocation: {
    fontFamily: FONTS.LABEL,
    marginLeft: 6,
    color: '#666666',
    flex: 1,
    letterSpacing: 0.1,
  },
  propertyPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
  },
  propertyPrice: {
    fontFamily: FONTS.NUMBER,
    color: '#8EC641',
    marginRight: 6,
    letterSpacing: 0.3,
  },
  propertyArea: {
    fontFamily: FONTS.BODY,
    color: '#999999',
    letterSpacing: 0.1,
  },
  carouselContainer: {
    marginTop: 8,
  },
  carouselIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 8,
  },
  indicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
  },
  indicatorActive: {
    backgroundColor: '#8EC641',
  },
  featureCard: {
    borderRadius: 16,
    overflow: 'hidden',
    height: 270,
  },
  featureImage: {
    width: '100%',
    height: '100%',
  },
  featureOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  featureContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  featureTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    marginBottom: 4,
    letterSpacing: 0.3,
    lineHeight: 28,
  },
  featurePrice: {
    color: '#FFFFFF',
    fontFamily: FONTS.NUMBER,
    letterSpacing: 0.5,
  },
  featureOnwards: {
    opacity: 0.95,
    fontFamily: FONTS.LABEL,
    letterSpacing: 0.2,
  },
  localityChips: {
    marginBottom: 16,
  },
  localityChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  localityChipActive: {
    borderColor: '#8EC641',
  },
  localityText: {
    fontFamily: FONTS.LABEL,
    color: '#666',
    letterSpacing: 0.2,
  },
  localityTextActive: {
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
  promotionCard: {
    margin: 20,
    backgroundColor: '#8EC641',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  promotionContent: {
    flex: 1,
    padding: 24,
  },
  promotionTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  promotionSubtitle: {
    color: '#FFFFFF',
    opacity: 0.95,
    marginBottom: 16,
    fontFamily: FONTS.BODY,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  rateButton: {
    alignSelf: 'flex-start',
  },
  promotionImage: {
    width: 100,
    height: 120,
  },
  errorBanner: {
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  errorBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  errorBannerTextContainer: {
    flex: 1,
  },
  errorText: {
    color: '#E65100',
    fontFamily: FONTS.BUTTON,
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  errorSubtext: {
    color: '#E65100',
    fontFamily: FONTS.BODY,
    opacity: 0.85,
    letterSpacing: 0.1,
  },
  errorRetryButton: {
    borderRadius: 8,
    height: 32,
  },
  errorRetryButtonLabel: {
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
});

const stylesLocal = StyleSheet.create({
  skeletonCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
  },
  skeletonImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#E0E0E0',
    borderRadius: 8,
    marginBottom: 12,
  },
  skeletonRow: {
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    marginBottom: 8,
    width: '80%',
  },
});
