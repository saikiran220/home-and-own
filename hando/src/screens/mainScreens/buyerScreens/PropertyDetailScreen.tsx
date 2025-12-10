/**
 * PropertyDetailScreen - Detailed Property View Screen
 * 
 * Features:
 * - Image carousel with navigation
 * - Property overview with price, location, tags
 * - Description section with read more
 * - Property details list
 * - Amenities section
 * - Nearby highlights
 * - Floor plans
 * - Photos & Videos gallery
 * - Similar properties
 * - Fixed bottom action bar
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module PropertyDetailScreen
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
  ViewStyle,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
  Button,
  Chip,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useProperty } from '../../../hooks/useProperty';
import { useProperties, Property } from '../../../hooks/useProperties';
import { FONTS } from '../../../constants/fonts';
import ShareModal from '../../../components/ShareModal';
import apiService from '../../../services/api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type PropertyDetailNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerIconSize: number;
  imageHeight: number;
  titleFontSize: number;
  priceFontSize: number;
  sectionTitleFontSize: number;
  bodyFontSize: number;
  chipFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
  spacingXl: number;
}

interface Amenity {
  icon: string;
  label: string;
}

interface NearbyHighlight {
  icon: string;
  label: string;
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
  PRICE_THRESHOLDS: {
    CRORE: 10000000,
    LAKH: 100000,
    THOUSAND: 1000,
  },
  FALLBACK_IMAGE: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?w=400',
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
  AMENITIES: [
    { icon: 'elevator', label: 'Elevator Access' },
    { icon: 'cctv', label: '24/7 Security & CCTV' },
    { icon: 'parking', label: 'Parking' },
    { icon: 'power', label: 'Power Backup' },
    { icon: 'playground', label: "Children's Play Area" },
  ] as Amenity[],
  NEARBY_HIGHLIGHTS: [
    { icon: 'school', label: 'School' },
    { icon: 'hospital', label: 'Hospital' },
    { icon: 'tree', label: 'GHMC Park' },
    { icon: 'train', label: 'Railway Station' },
    { icon: 'fire', label: 'Fire Station' },
  ] as NearbyHighlight[],
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Formats price according to Indian currency standards
 */
const formatPrice = (property: Property | null | undefined): string => {
  if (!property) return '₹ 0';
  
  const price = property.price || property.monthly_rent || 0;
  
  if (price >= CONSTANTS.PRICE_THRESHOLDS.CRORE) {
    return `₹ ${(price / CONSTANTS.PRICE_THRESHOLDS.CRORE).toFixed(2)} Cr`;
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
 * Formats date string
 */
const formatDate = (dateString?: string): string => {
  if (!dateString) return 'Recently';
  try {
    const date = new Date(dateString);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${month}, ${year}`;
  } catch {
    return 'Recently';
  }
};

/**
 * Formats location string
 */
const formatLocation = (property: Property): string => {
  const city = property.city || 'Hyderabad';
  const state = property.state || 'TS';
  const address = property.address || property.location || '';
  
  if (address && address.includes(city)) {
    return `${address}, ${state}`;
  }
  
  if (address) {
    const parts = address.split(',').map(p => p.trim());
    if (parts.length > 0 && parts[0] !== city) {
      return `${parts[0]}, ${city}, ${state}`;
    }
  }
  
  return `${city}, ${state}`;
};

// ============================================================================
// COMPONENTS
// ============================================================================

interface ImageCarouselProps {
  images: string[];
  responsiveValues: ResponsiveValues;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images, responsiveValues }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  return (
    <View style={styles.imageCarouselContainer}>
      <FlatList
        ref={flatListRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `image-${index}`}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={[
              styles.carouselImage,
              { height: responsiveValues.imageHeight },
            ]}
            resizeMode="cover"
          />
        )}
      />
      <View style={styles.imageIndicators}>
        {images.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              index === currentIndex && styles.indicatorActive,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
  responsiveValues: ResponsiveValues;
}

const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
  responsiveValues,
}) => {
  const theme = useTheme();
  const areaValue = property.area || property.area_sqft || 0;
  const listingType = (property.listing_type || 'SALE').toUpperCase();
  const isSale = listingType === 'SALE';

  return (
    <Pressable onPress={onPress}>
      <Card style={styles.similarPropertyCard} elevation={2}>
        <Card.Cover
          source={{ uri: property.images?.[0] || CONSTANTS.FALLBACK_IMAGE }}
          style={styles.similarPropertyImage}
        />
        <View style={styles.similarPropertyTag}>
          <Text style={styles.similarPropertyTagText}>
            {isSale ? 'For sale' : 'For Rent'}
          </Text>
        </View>
        <Card.Content style={styles.similarPropertyContent}>
          <Text
            variant="titleSmall"
            style={[
              styles.similarPropertyLocation,
              { fontSize: responsiveValues.bodyFontSize },
            ]}
          >
            {property.city || property.location || 'Hyderabad'}
          </Text>
          <Text
            variant="bodyMedium"
            style={[
              styles.similarPropertyDetails,
              { fontSize: responsiveValues.bodyFontSize },
            ]}
          >
            {areaValue > 0 ? `${areaValue} Sft` : ''} • {formatPrice(property)} onwards
          </Text>
        </Card.Content>
      </Card>
    </Pressable>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PropertyDetailScreen: React.FC = () => {
  const navigation = useNavigation<PropertyDetailNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [selectedBHK, setSelectedBHK] = useState<string>('3');
  const [showShareModal, setShowShareModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Get property ID from route params
  const routeParams = route.params as { propertyId?: string } | undefined;
  const propertyId = routeParams?.propertyId;

  // Fetch property details
  const { property, loading, error, refetch } = useProperty(propertyId);

  // Fetch similar properties
  const { properties: similarProperties = [] } = useProperties({
    limit: 5,
    listing_type: property?.listing_type,
    property_type: property?.property_type,
  });

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Check if property is favorited when property loads
  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (!propertyId) return;
      
      try {
        console.log('[PropertyDetail] Checking favorite status for property:', propertyId);
        const response = await apiService.getBuyerFavorites();
        console.log('[PropertyDetail] Favorites response:', JSON.stringify(response, null, 2));
        
        if (response.success && response.data) {
          // Backend returns {success: true, properties: [...], total: X}
          // API service wraps it as: {success: true, data: {success: true, properties: [...], total: X}}
          let favorites = [];
          
          // Check if data has properties array (backend response wrapped)
          if (response.data.properties && Array.isArray(response.data.properties)) {
            favorites = response.data.properties;
          } 
          // Check if data is directly an array
          else if (Array.isArray(response.data)) {
            favorites = response.data;
          }
          // Check if data has a nested data object
          else if (response.data.data && Array.isArray(response.data.data)) {
            favorites = response.data.data;
          }
          // Fallback: check if properties key exists anywhere
          else if (response.properties && Array.isArray(response.properties)) {
            favorites = response.properties;
          }
          
          const isFavorited = favorites.some((fav: Property) => {
            const favId = fav.id?.toString() || fav.id;
            const propId = propertyId?.toString() || propertyId;
            return favId === propId;
          });
          console.log('[PropertyDetail] Property is favorited:', isFavorited, 'Total favorites:', favorites.length);
          setIsFavorite(isFavorited);
        } else {
          console.log('[PropertyDetail] No favorites found or error:', response.error);
          setIsFavorite(false);
        }
      } catch (error) {
        console.error('[PropertyDetail] Error checking favorite status:', error);
      }
    };

    if (propertyId) {
      checkFavoriteStatus();
    }
  }, [propertyId]);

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
      headerIconSize: scaleValue(24),
      imageHeight: verticalScaleValue(isLandscape ? 250 : 300),
      titleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      priceFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      sectionTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_MEDIUM) * fontMultiplier,
      bodyFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      chipFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_SMALL) * fontMultiplier,
      buttonHeight: Math.max(48, Math.min(verticalScaleValue(50), isLandscape ? 56 : 50)),
      buttonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
      spacingXl: scaleValue(32),
    };
  }, [screenWidth, screenHeight, scale, verticalScale, isLandscape]);

  const propertyImages = useMemo(() => {
    if (!property?.images || property.images.length === 0) {
      return [CONSTANTS.FALLBACK_IMAGE];
    }
    return property.images;
  }, [property]);

  const propertyDetails = useMemo(() => {
    if (!property) return [];
    
    const details: Array<{ label: string; value: string }> = [];
    
    // Property type
    const propertyType = property.property_type || 'Flat';
    const bedrooms = property.bedrooms || 0;
    if (bedrooms > 0) {
      details.push({ label: 'Property type', value: `${bedrooms} BHK ${propertyType}` });
    } else {
      details.push({ label: 'Property type', value: propertyType });
    }
    
    // Property Size
    const area = property.area_sqft || property.area || 0;
    if (area > 0) {
      details.push({ label: 'Property Size', value: `${area} Sft` });
    }
    
    // Property Facing
    if (property.facing) {
      details.push({ label: 'Property Facing', value: property.facing });
    }
    
    // Rera ID
    if (property.rera_number) {
      details.push({ label: 'Rera ID', value: property.rera_number });
    }
    
    // Floor
    if (property.floor !== undefined && property.floor !== null && property.total_floors) {
      details.push({ label: 'Floor', value: `${property.floor} out of ${property.total_floors}` });
    } else if (property.floor !== undefined && property.floor !== null) {
      details.push({ label: 'Floor', value: `${property.floor}` });
    }
    
    // Bedrooms
    if (property.bedrooms !== undefined && property.bedrooms !== null) {
      details.push({ label: 'Bedrooms', value: `${property.bedrooms}` });
    }
    
    // Furnishing
    if (property.furnishing_status) {
      details.push({ label: 'Furnishing', value: property.furnishing_status });
    }
    
    return details;
  }, [property]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleFavoritePress = useCallback(async () => {
    if (!propertyId || favoriteLoading) return;

    try {
      setFavoriteLoading(true);
      console.log('[PropertyDetail] Toggling favorite for property:', propertyId, 'Current status:', isFavorite);

      if (isFavorite) {
        // Remove from favorites
        const response = await apiService.unsaveProperty(propertyId);
        console.log('[PropertyDetail] Unsave response:', response);
        if (response.success) {
          setIsFavorite(false);
          console.log('[PropertyDetail] Property removed from favorites');
        } else {
          console.error('[PropertyDetail] Failed to remove favorite:', response.error);
          Alert.alert('Error', response.error || 'Failed to remove from favorites');
        }
      } else {
        // Add to favorites
        console.log('[PropertyDetail] Attempting to save property:', propertyId);
        const response = await apiService.saveProperty(propertyId);
        console.log('[PropertyDetail] Save response:', JSON.stringify(response, null, 2));
        if (response.success) {
          setIsFavorite(true);
          console.log('[PropertyDetail] ✅ Property added to favorites successfully');
          // Show success message
          Alert.alert('Success', 'Property added to favorites!', [
            { 
              text: 'OK',
              onPress: () => {
                // Optionally navigate to favorites or refresh
                console.log('[PropertyDetail] Property saved, favorites should refresh on next visit');
              }
            }
          ]);
        } else {
          console.error('[PropertyDetail] ❌ Failed to save favorite:', response.error);
          console.error('[PropertyDetail] Full error response:', JSON.stringify(response, null, 2));
          const errorMsg = response.error || response.detail || response.message || 'Failed to add to favorites';
          console.error('[PropertyDetail] Error message:', errorMsg);
          Alert.alert('Error', errorMsg);
        }
      }
    } catch (error: any) {
      console.error('[PropertyDetail] Error toggling favorite:', error);
      console.error('[PropertyDetail] Error details:', JSON.stringify(error, null, 2));
      Alert.alert('Error', error.message || error.detail || 'Failed to update favorite. Please check if the saved_properties table exists in your database.');
    } finally {
      setFavoriteLoading(false);
    }
  }, [propertyId, isFavorite, favoriteLoading]);

  const handleSharePress = useCallback(() => {
    setShowShareModal(true);
  }, []);

  const handleInquiry = useCallback(() => {
    // TODO: Implement inquiry functionality
  }, []);

  const handleBookVisit = useCallback(() => {
    if (propertyId) {
      navigation.navigate('ScheduleVisit', { propertyId });
    } else {
      Alert.alert('Error', 'Property information is not available');
    }
  }, [navigation, propertyId]);

  const handlePropertyPress = useCallback((property: Property) => {
    navigation.push('PropertyDetail', { propertyId: property.id });
  }, [navigation]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading property details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle-outline" size={64} color={theme.colors.error} />
          <Text variant="titleLarge" style={styles.errorText}>
            {error || 'Property not found'}
          </Text>
          <Button mode="contained" onPress={refetch} style={styles.retryButton}>
            Retry
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Image Carousel */}
        <View style={styles.imageSection}>
          <ImageCarousel images={propertyImages} responsiveValues={responsiveValues} />
          <View style={styles.imageOverlay}>
            <IconButton
              icon="chevron-left"
              iconColor="#FFFFFF"
              size={responsiveValues.headerIconSize}
              style={styles.backButton}
              onPress={handleBackPress}
            />
            <IconButton
              icon={isFavorite ? "heart" : "heart-outline"}
              iconColor={isFavorite ? "#FF4444" : "#FFFFFF"}
              size={responsiveValues.headerIconSize}
              style={styles.favoriteButton}
              onPress={handleFavoritePress}
              disabled={favoriteLoading}
            />
          </View>
        </View>

        {/* Property Overview */}
        <Surface style={styles.overviewSection} elevation={0}>
          <View style={styles.overviewHeader}>
            <Text
              variant="titleLarge"
              style={[
                styles.propertyTitle,
                { fontSize: responsiveValues.titleFontSize },
              ]}
            >
              {property.title || `${property.bedrooms || 2} BHK Flat in ${property.city || 'Kukatpally'}`}
            </Text>
            <IconButton
              icon="share-variant-outline"
              iconColor={theme.colors.onSurface}
              size={24}
              onPress={handleSharePress}
            />
          </View>

          <Text
            variant="headlineMedium"
            style={[
              styles.propertyPrice,
              { fontSize: responsiveValues.priceFontSize },
            ]}
          >
            {formatPrice(property)} onwards
          </Text>

          <View style={styles.locationRow}>
            <Icon name="map-marker-outline" size={18} color={theme.colors.onSurfaceVariant} />
            <Text
              variant="bodyMedium"
              style={[
                styles.propertyLocation,
                { fontSize: responsiveValues.bodyFontSize },
              ]}
            >
              {formatLocation(property)}
            </Text>
          </View>

          <View style={styles.tagsRow}>
            <Chip
              style={styles.tagChip}
              textStyle={[
                styles.tagText,
                { fontSize: responsiveValues.chipFontSize },
              ]}
            >
              {property.listing_type === 'SALE' ? 'Sale' : 'Rent'}
            </Chip>
            <Chip
              style={styles.tagChip}
              textStyle={[
                styles.tagText,
                { fontSize: responsiveValues.chipFontSize },
              ]}
            >
              Verified
            </Chip>
          </View>

          <Text
            variant="bodySmall"
            style={[
              styles.listedDate,
              { fontSize: responsiveValues.bodyFontSize - 2 },
            ]}
          >
            Listed on {formatDate(property.created_at)}
          </Text>
        </Surface>

        {/* Description Section */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Description
          </Text>
          <Text
            variant="bodyMedium"
            style={[
              styles.descriptionText,
              { fontSize: responsiveValues.bodyFontSize },
            ]}
            numberOfLines={showFullDescription ? undefined : 3}
          >
            {property.description || 'This well-ventilated 2BHK apartment is part of a gated community with 24/7 security, power backup, and amenities. Located in a prime residential area close to metro and schools.'}
          </Text>
          {!showFullDescription && (
            <Pressable onPress={() => setShowFullDescription(true)}>
              <Text style={styles.readMoreText}>Read More</Text>
            </Pressable>
          )}
        </Surface>

        {/* Property Details */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Property Details
          </Text>
          {propertyDetails.map((detail, index) => (
            <View key={index} style={styles.detailRow}>
              <Text
                variant="bodyMedium"
                style={[
                  styles.detailLabel,
                  { fontSize: responsiveValues.bodyFontSize },
                ]}
              >
                {detail.label}:
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.detailValue,
                  { fontSize: responsiveValues.bodyFontSize },
                ]}
              >
                {detail.value}
              </Text>
            </View>
          ))}
          <Pressable
            style={styles.allDetailsButton}
            onPress={() => {
              if (property?.id) {
                navigation.navigate('PropertyDetailsFull', { propertyId: property.id });
              }
            }}
            android_ripple={{ color: 'rgba(0, 0, 0, 0.1)' }}
          >
            <Text style={styles.allDetailsText}>All Details</Text>
            <Icon name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        </Surface>

        {/* Amenities */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Amenities
          </Text>
          <View style={styles.amenitiesGrid}>
            {CONSTANTS.AMENITIES.map((amenity, index) => (
              <View key={index} style={styles.amenityItem}>
                <Icon name={amenity.icon} size={24} color={theme.colors.primary} />
                <Text
                  variant="bodySmall"
                  style={[
                    styles.amenityLabel,
                    { fontSize: responsiveValues.bodyFontSize - 2 },
                  ]}
                >
                  {amenity.label}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            style={styles.allDetailsButton}
            onPress={() => {
              if (property?.id) {
                navigation.navigate('AmenitiesFull', { propertyId: property.id });
              }
            }}
          >
            <Text style={styles.allDetailsText}>+6 Amenities</Text>
            <Icon name="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        </Surface>

        {/* Nearby Highlights */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Nearby highlights
          </Text>
          <View style={styles.amenitiesGrid}>
            {CONSTANTS.NEARBY_HIGHLIGHTS.map((highlight, index) => (
              <View key={index} style={styles.amenityItem}>
                <Icon name={highlight.icon} size={24} color={theme.colors.primary} />
                <Text
                  variant="bodySmall"
                  style={[
                    styles.amenityLabel,
                    { fontSize: responsiveValues.bodyFontSize - 2 },
                  ]}
                >
                  {highlight.label}
                </Text>
              </View>
            ))}
          </View>
        </Surface>

        {/* Floor Plans */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Floor Plans
          </Text>
          <View style={styles.floorPlanButtons}>
            <Pressable
              style={[
                styles.floorPlanButton,
                selectedBHK === '3' && styles.floorPlanButtonActive,
              ]}
              onPress={() => setSelectedBHK('3')}
            >
              <Text
                style={[
                  styles.floorPlanButtonText,
                  selectedBHK === '3' && styles.floorPlanButtonTextActive,
                ]}
              >
                + 3 BHK
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.floorPlanButton,
                selectedBHK === '4' && styles.floorPlanButtonActive,
              ]}
              onPress={() => setSelectedBHK('4')}
            >
              <Text
                style={[
                  styles.floorPlanButtonText,
                  selectedBHK === '4' && styles.floorPlanButtonTextActive,
                ]}
              >
                + 4 BHK
              </Text>
            </Pressable>
          </View>
          <Card style={styles.floorPlanCard} elevation={1}>
            <Card.Cover
              source={{ uri: propertyImages[0] }}
              style={styles.floorPlanImage}
            />
            <Card.Content style={styles.floorPlanContent}>
              <Text variant="titleSmall" style={styles.floorPlanTitle}>
                3 BHK Flat • 1800 Sft
              </Text>
              <Text variant="titleMedium" style={styles.floorPlanPrice}>
                ₹ 2.0 Cr onwards
              </Text>
              <Button
                mode="contained"
                buttonColor="#8EC641"
                style={styles.viewPropertyButton}
                contentStyle={{
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                labelStyle={[
                  styles.viewPropertyButtonLabel,
                  { textAlign: 'center' },
                ]}
              >
                View Property
              </Button>
            </Card.Content>
          </Card>
        </Surface>

        {/* Photos & Videos */}
        <Surface style={styles.section} elevation={0}>
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Photos & Videos
          </Text>
          <Pressable 
            style={styles.photosContainer}
            onPress={() => {
              if (property?.id) {
                navigation.navigate('PhotosVideos', { propertyId: property.id });
              }
            }}
          >
            <Image
              source={{ uri: propertyImages[0] }}
              style={styles.photosThumbnail}
              resizeMode="cover"
            />
            <View style={styles.photosOverlay}>
              <Icon name="play-circle-outline" size={48} color="#FFFFFF" />
              <Icon name="image-multiple-outline" size={48} color="#FFFFFF" />
            </View>
            <Text style={styles.viewAllText}>View all</Text>
          </Pressable>
        </Surface>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <Surface style={styles.section} elevation={0}>
            <View style={styles.similarPropertiesHeader}>
              <Text
                variant="titleMedium"
                style={[
                  styles.sectionTitle,
                  { fontSize: responsiveValues.sectionTitleFontSize },
                ]}
              >
                Similar Properties
              </Text>
              <Pressable>
                <Text style={styles.seeAllText}>See all</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.similarPropertiesList}
            >
              {similarProperties
                .filter(p => p.id !== property.id)
                .slice(0, 5)
                .map((similarProperty) => (
                  <PropertyCard
                    key={similarProperty.id}
                    property={similarProperty}
                    onPress={() => handlePropertyPress(similarProperty)}
                    responsiveValues={responsiveValues}
                  />
                ))}
            </ScrollView>
          </Surface>
        )}
      </ScrollView>

      {/* Bottom Action Bar */}
      <Surface style={styles.bottomBar} elevation={5}>
        <View style={styles.bottomBarContent}>
          <Text style={styles.logoText}>HOME & OWN</Text>
          <View style={styles.bottomButtons}>
            <Button
              mode="outlined"
              onPress={handleInquiry}
              style={[
                styles.bottomButton,
                styles.inquiryButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.spacingMd,
                  borderColor: '#8EC641',
                },
              ]}
              contentStyle={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
              labelStyle={[
                styles.bottomButtonLabel,
                { 
                  fontSize: responsiveValues.buttonFontSize,
                  textAlign: 'center',
                },
              ]}
            >
              Get Enquiry
            </Button>
            <Button
              mode="contained"
              onPress={handleBookVisit}
              buttonColor="#8EC641"
              style={[
                styles.bottomButton,
                styles.bookVisitButton,
                {
                  height: responsiveValues.buttonHeight,
                  borderRadius: responsiveValues.spacingMd,
                },
              ]}
              contentStyle={{
                height: responsiveValues.buttonHeight,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 0,
                paddingVertical: 0,
              }}
              labelStyle={[
                styles.bottomButtonLabel,
                { 
                  fontSize: responsiveValues.buttonFontSize,
                  textAlign: 'center',
                  width: '100%',
                  lineHeight: responsiveValues.buttonFontSize * 1.4,
                  includeFontPadding: false,
                },
              ]}
            >
              Book a Visit
            </Button>
          </View>
        </View>
      </Surface>

      <ShareModal
        visible={showShareModal}
        onDismiss={() => setShowShareModal(false)}
        shareUrl={property ? `https://homeandown.com/property/${property.id}` : ''}
        shareTitle={property?.title || 'Property'}
        shareMessage={`Check out this ${property?.bedrooms || ''} BHK property in ${property?.location || ''}`}
      />
    </SafeAreaView>
  );
};

export default PropertyDetailScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontFamily: FONTS.LABEL,
    color: '#666666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 32,
  },
  errorText: {
    fontFamily: FONTS.BUTTON,
    color: '#666666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
  },
  imageSection: {
    position: 'relative',
  },
  imageCarouselContainer: {
    position: 'relative',
  },
  carouselImage: {
    width: Dimensions.get('window').width,
  },
  imageIndicators: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  indicatorActive: {
    backgroundColor: '#8EC641',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingHorizontal: 8,
  },
  backButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    margin: 0,
  },
  favoriteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    margin: 0,
  },
  overviewSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  propertyTitle: {
    flex: 1,
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    letterSpacing: 0.3,
  },
  propertyPrice: {
    fontFamily: FONTS.NUMBER,
    color: '#1a237e',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  propertyLocation: {
    fontFamily: FONTS.LABEL,
    color: '#666666',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  tagChip: {
    backgroundColor: '#2196F3',
    height: 28,
  },
  tagText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
  },
  listedDate: {
    fontFamily: FONTS.BODY,
    color: '#999999',
  },
  section: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  descriptionText: {
    fontFamily: FONTS.BODY,
    color: '#333333',
    lineHeight: 24,
    marginBottom: 8,
  },
  readMoreText: {
    color: '#2196F3',
    fontFamily: FONTS.BUTTON,
    textDecorationLine: 'underline',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontFamily: FONTS.LABEL,
    color: '#666666',
  },
  detailValue: {
    fontFamily: FONTS.BUTTON,
    color: '#1A1A1A',
  },
  allDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  allDetailsText: {
    color: '#999999',
    fontFamily: FONTS.LABEL,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  amenityItem: {
    width: '30%',
    alignItems: 'center',
    gap: 8,
  },
  amenityLabel: {
    fontFamily: FONTS.LABEL,
    color: '#333333',
    textAlign: 'center',
  },
  floorPlanButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  floorPlanButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  floorPlanButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  floorPlanButtonText: {
    fontFamily: FONTS.BUTTON,
    color: '#666666',
  },
  floorPlanButtonTextActive: {
    color: '#FFFFFF',
  },
  floorPlanCard: {
    marginTop: 8,
    overflow: 'hidden',
  },
  floorPlanImage: {
    height: 150,
  },
  floorPlanContent: {
    padding: 16,
  },
  floorPlanTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 4,
  },
  floorPlanPrice: {
    fontFamily: FONTS.NUMBER,
    color: '#1a237e',
    marginBottom: 12,
  },
  viewPropertyButton: {
    alignSelf: 'flex-start',
  },
  viewPropertyButtonLabel: {
    fontFamily: FONTS.BUTTON,
    color: '#FFFFFF',
  },
  photosContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  photosThumbnail: {
    width: '100%',
    height: 200,
  },
  photosOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 24,
  },
  viewAllText: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
  },
  similarPropertiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    color: '#8EC641',
    fontFamily: FONTS.BUTTON,
  },
  similarPropertiesList: {
    gap: 12,
  },
  similarPropertyCard: {
    width: 200,
    overflow: 'hidden',
  },
  similarPropertyImage: {
    height: 120,
  },
  similarPropertyTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#2196F3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  similarPropertyTagText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
    fontSize: 11,
  },
  similarPropertyContent: {
    padding: 12,
  },
  similarPropertyLocation: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 4,
  },
  similarPropertyDetails: {
    fontFamily: FONTS.LABEL,
    color: '#666666',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  bottomBarContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 20,
  },
  logoText: {
    textAlign: 'center',
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    fontSize: 12,
    marginBottom: 8,
    letterSpacing: 1,
  },
  bottomButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  bottomButton: {
    flex: 1,
  },
  inquiryButton: {
    borderWidth: 1.5,
  },
  bookVisitButton: {
    // Contained button styling handled by mode="contained"
  },
  bottomButtonLabel: {
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
});

