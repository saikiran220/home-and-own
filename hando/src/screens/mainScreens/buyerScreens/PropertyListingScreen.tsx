/**
 * PropertyListingScreen - Property Listing Screen with Filters
 * 
 * Features:
 * - Dark blue header with title and property count
 * - Filter buttons (Property, Budget, Size, Bedroom)
 * - Property cards with images, details, and action buttons
 * - Responsive design for all device sizes
 * - React Native Paper components for consistent UI
 * 
 * @module PropertyListingScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
  Pressable,
  ViewStyle,
  TextStyle,
} from 'react-native';
import {
  Text,
  Card,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
  Button,
  Portal,
  Modal,
  TextInput,
  Chip,
  Divider,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useProperties, Property } from '../../../hooks/useProperties';
import { FONTS } from '../../../constants/fonts';
import EmptyState from '../../../components/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type PropertyListingNavProp = NativeStackNavigationProp<RootStackParamList>;

interface PropertyCardData {
  id: string;
  image: string;
  title: string;
  location: string;
  price: string;
  area?: string;
  bedrooms: number;
  property_type: string;
  raw: Property;
}

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerSubtitleFontSize: number;
  headerIconSize: number;
  filterButtonHeight: number;
  filterButtonFontSize: number;
  filterButtonBorderRadius: number;
  cardMargin: number;
  cardBorderRadius: number;
  propertyImageHeight: number;
  propertyTitleFontSize: number;
  propertyLocationFontSize: number;
  propertyPriceFontSize: number;
  propertyAreaFontSize: number;
  tagFontSize: number;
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
  TABLET_LANDSCAPE_THRESHOLD: 600,
  FALLBACK_IMAGE: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?w=400',
  FAVORITES_STORAGE_KEY: '@favorites_properties',
  PRICE_THRESHOLDS: {
    CRORE: 10000000,
    LAKH: 100000,
    THOUSAND: 1000,
  },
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
 * Formats location string to match image format (e.g., "Kukatpally, Hyderabad, TS")
 */
const formatLocation = (property: Property): string => {
  const city = property.city || 'Hyderabad';
  const state = property.state || 'TS';
  const address = property.address || property.location || '';
  
  // If address contains city name, use it; otherwise use city from property
  if (address && address.includes(city)) {
    return `${address}, ${state}`;
  }
  
  // Try to extract locality from address if available
  if (address) {
    const parts = address.split(',').map(p => p.trim());
    if (parts.length > 0 && parts[0] !== city) {
      return `${parts[0]}, ${city}, ${state}`;
    }
  }
  
  return `${city}, ${state}`;
};

/**
 * Transforms raw property data into display-ready format
 */
const transformPropertyToCardData = (
  property: Property,
  index: number
): PropertyCardData => {
  const areaValue = property.area || property.area_sqft || 0;
  const bedrooms = property.bedrooms || 2;
  const propertyType = property.property_type || 'Flat';
  
  return {
    id: property.id || `prop-${index}`,
    image: property.images?.[0] || CONSTANTS.FALLBACK_IMAGE,
    title: `${bedrooms} BHK ${propertyType}`,
    location: formatLocation(property),
    price: `${formatPrice(property)} onwards`,
    area: areaValue > 0 ? `${areaValue} Sft` : undefined,
    bedrooms: bedrooms,
    property_type: propertyType.toLowerCase(),
    raw: property,
  };
};

// ============================================================================
// COMPONENTS
// ============================================================================

interface PropertyCardProps {
  property: PropertyCardData;
  onPress: () => void;
  onInquiry: () => void;
  onBookVisit: () => void;
  responsiveValues: ResponsiveValues;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
  onInquiry,
  onBookVisit,
  responsiveValues,
  isFavorite,
  onToggleFavorite,
}) => {
  const theme = useTheme();

  const handleFavoritePress = (e: any) => {
    e.stopPropagation();
    onToggleFavorite();
  };

  return (
    <Card
      style={[
        styles.propertyCard,
        {
          borderRadius: responsiveValues.cardBorderRadius,
          marginBottom: responsiveValues.cardMargin,
        },
      ]}
      elevation={2}
      onPress={onPress}
    >
      <View style={styles.propertyImageContainer}>
        <Card.Cover
          source={{ uri: property.image }}
          style={[
            styles.propertyImage,
            { height: responsiveValues.propertyImageHeight },
          ]}
        />
        <View style={styles.propertyImageOverlay}>
          <View style={styles.recentlyAddedTag}>
            <Text
              style={[
                styles.recentlyAddedText,
                { fontSize: responsiveValues.tagFontSize },
              ]}
            >
              Recently added
            </Text>
          </View>
          <IconButton
            icon={isFavorite ? "heart" : "heart-outline"}
            iconColor={isFavorite ? "#FF4444" : "#FFFFFF"}
            size={24}
            style={styles.favoriteButton}
            onPress={handleFavoritePress}
          />
        </View>
      </View>

      <Card.Content style={styles.propertyContent}>
        <Text
          variant="titleMedium"
          style={[
            styles.propertyTitle,
            { fontSize: responsiveValues.propertyTitleFontSize },
          ]}
          numberOfLines={1}
        >
          {property.title}
          {property.area && ` • ${property.area}`}
          {` • ${property.price}`}
        </Text>

        <View style={styles.propertyLocationRow}>
          <Icon
            name="map-marker-outline"
            size={16}
            color={theme.colors.onSurfaceVariant}
          />
          <Text
            variant="bodyMedium"
            style={[
              styles.propertyLocation,
              { fontSize: responsiveValues.propertyLocationFontSize },
            ]}
            numberOfLines={1}
          >
            {property.location}
          </Text>
          <IconButton
            icon="share-variant-outline"
            iconColor={theme.colors.onSurfaceVariant}
            size={20}
            style={styles.shareButton}
            onPress={() => {}}
          />
        </View>

        <View style={styles.propertyActions}>
          <Button
            mode="outlined"
            onPress={onInquiry}
            style={[
              styles.actionButton,
              styles.inquiryButton,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                borderColor: '#8EC641',
                backgroundColor: '#FFFFFF',
                minWidth: 0,
                flex: 1,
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
              styles.actionButtonLabel,
              styles.inquiryButtonLabel,
              { 
                fontSize: responsiveValues.buttonFontSize,
                textAlign: 'center',
                width: '100%',
              },
            ]}
          >
            Get Inquiry
          </Button>
          <Button
            mode="contained"
            onPress={onBookVisit}
            buttonColor="#8EC641"
            style={[
              styles.actionButton,
              styles.bookVisitButton,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                minWidth: 0,
                flex: 1,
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
              styles.actionButtonLabel,
              styles.bookVisitButtonLabel,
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
      </Card.Content>
    </Card>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PropertyListingScreen: React.FC = () => {
  const navigation = useNavigation<PropertyListingNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [favoriteProperties, setFavoriteProperties] = useState<Set<string>>(
    new Set()
  );
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterType, setFilterType] = useState<'property' | 'budget' | 'size' | 'bedroom' | null>(null);
  
  // Filter states
  const [selectedPropertyType, setSelectedPropertyType] = useState<string | undefined>(undefined);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minArea, setMinArea] = useState<number | undefined>(undefined);
  const [maxArea, setMaxArea] = useState<number | undefined>(undefined);
  const [bedrooms, setBedrooms] = useState<number | undefined>(undefined);

  // Get route params with safe defaults
  const routeParams = route.params as { listingType?: 'SALE' | 'RENT' } | undefined;
  const listingType: 'SALE' | 'RENT' = (routeParams?.listingType === 'SALE' || routeParams?.listingType === 'RENT') 
    ? routeParams.listingType 
    : 'SALE'; // Default to SALE if invalid or missing

  // API Data with filters
  const propertiesParams = useMemo(
    () => ({
      limit: 100,
      listing_type: listingType,
      property_type: selectedPropertyType,
      min_price: minPrice,
      max_price: maxPrice,
      min_area: minArea,
      max_area: maxArea,
      bedrooms: bedrooms,
    }),
    [listingType, selectedPropertyType, minPrice, maxPrice, minArea, maxArea, bedrooms]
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

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const stored = await AsyncStorage.getItem(CONSTANTS.FAVORITES_STORAGE_KEY);
        if (stored) {
          const favorites = JSON.parse(stored) as string[];
          setFavoriteProperties(new Set(favorites));
        }
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    };
    loadFavorites();
  }, []);

  // Save favorites to AsyncStorage whenever they change
  useEffect(() => {
    const saveFavorites = async () => {
      try {
        const favoritesArray = Array.from(favoriteProperties);
        await AsyncStorage.setItem(
          CONSTANTS.FAVORITES_STORAGE_KEY,
          JSON.stringify(favoritesArray)
        );
      } catch (error) {
        console.error('Error saving favorites:', error);
      }
    };
    // Only save if we have loaded favorites (avoid saving empty set on initial mount)
    if (favoriteProperties.size >= 0) {
      saveFavorites();
    }
  }, [favoriteProperties]);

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
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 16)),
      headerTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      headerSubtitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      headerIconSize: scaleValue(24),
      filterButtonHeight: Math.max(36, Math.min(verticalScaleValue(40), isLandscape ? 44 : 40)),
      filterButtonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      filterButtonBorderRadius: scaleValue(8),
      cardMargin: scaleValue(16),
      cardBorderRadius: scaleValue(12),
      propertyImageHeight: verticalScaleValue(isLandscape ? 160 : 200),
      propertyTitleFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_MEDIUM) * fontMultiplier,
      propertyLocationFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL) * fontMultiplier,
      propertyPriceFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.TITLE_LARGE) * fontMultiplier,
      propertyAreaFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      tagFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.LABEL_SMALL) * fontMultiplier,
      buttonHeight: Math.max(44, Math.min(verticalScaleValue(44), isLandscape ? 52 : 44)),
      buttonFontSize: scaleValue(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      buttonBorderRadius: scaleValue(8),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, insets.top, scale, verticalScale, isLandscape]);

  const propertyCards = useMemo((): PropertyCardData[] => {
    return properties.map((property, index) =>
      transformPropertyToCardData(property, index)
    );
  }, [properties]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleSearchPress = useCallback(() => {
    // TODO: Implement search functionality
  }, []);

  const handleFilterPress = useCallback((filterType: string) => {
    if (filterType === 'all') {
      setFilterType(null);
      setShowFilterModal(true);
    } else {
      const filterMap: Record<string, 'property' | 'budget' | 'size' | 'bedroom'> = {
        'Property': 'property',
        'Budget': 'budget',
        'Size': 'size',
        'Bedroom': 'bedroom',
      };
      setFilterType(filterMap[filterType] || null);
      setSelectedFilter(filterType);
      setShowFilterModal(true);
    }
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedPropertyType(undefined);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setMinArea(undefined);
    setMaxArea(undefined);
    setBedrooms(undefined);
    setSelectedFilter(null);
    setFilterType(null);
  }, []);

  const handleApplyFilters = useCallback(() => {
    setShowFilterModal(false);
    // Filters are automatically applied via propertiesParams useMemo
  }, []);

  const handlePropertyPress = useCallback((property: PropertyCardData) => {
    navigation.navigate('PropertyDetail', { propertyId: property.id });
  }, [navigation]);

  const handleInquiry = useCallback((property: PropertyCardData) => {
    // TODO: Implement inquiry functionality
  }, []);

  const handleBookVisit = useCallback((property: PropertyCardData) => {
    if (property.id) {
      navigation.navigate('ScheduleVisit', { propertyId: property.id });
    }
  }, [navigation]);

  const handleToggleFavorite = useCallback((propertyId: string) => {
    setFavoriteProperties((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
      } else {
        newSet.add(propertyId);
      }
      return newSet;
    });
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
          <IconButton
            icon="arrow-left"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleBackPress}
          />
          <View style={styles.headerTitleContainer}>
            <Text
              variant="headlineMedium"
              style={[
                styles.headerTitle,
                { fontSize: responsiveValues.headerTitleFontSize },
              ]}
            >
              {listingType === 'SALE' ? 'Sale' : 'Rent'}
            </Text>
            <Text
              variant="bodySmall"
              style={[
                styles.headerSubtitle,
                { fontSize: responsiveValues.headerSubtitleFontSize },
              ]}
            >
              {properties.length} Properties
            </Text>
          </View>
          <IconButton
            icon="magnify"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleSearchPress}
          />
        </View>

        {/* Filter Bar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterBar}
        >
          <Pressable
            style={[
              styles.filterIconButton,
              {
                height: responsiveValues.filterButtonHeight,
                borderRadius: responsiveValues.filterButtonBorderRadius,
              },
            ]}
            onPress={() => handleFilterPress('all')}
          >
            <Icon name="filter-variant" size={20} color="#FFFFFF" />
          </Pressable>
          {['Property', 'Budget', 'Size', 'Bedroom'].map((filter) => (
            <Pressable
              key={filter}
              style={[
                styles.filterButton,
                {
                  height: responsiveValues.filterButtonHeight,
                  borderRadius: responsiveValues.filterButtonBorderRadius,
                  borderColor: selectedFilter === filter ? '#FFFFFF' : 'rgba(255, 255, 255, 0.5)',
                },
                selectedFilter === filter && styles.filterButtonActive,
              ]}
              onPress={() => handleFilterPress(filter)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  { fontSize: responsiveValues.filterButtonFontSize },
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </Surface>

      {/* Content Section */}
      {loading && properties.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Loading properties...
          </Text>
        </View>
      ) : error && properties.length === 0 ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle-outline" size={48} color={theme.colors.error} />
          <Text variant="titleMedium" style={styles.errorText}>
            Unable to load properties
          </Text>
          <Button
            mode="contained"
            onPress={refetch}
            style={styles.retryButton}
          >
            Retry
          </Button>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.contentContainer,
            { paddingHorizontal: responsiveValues.spacingMd },
          ]}
        >
          {propertyCards.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onPress={() => handlePropertyPress(property)}
              onInquiry={() => handleInquiry(property)}
              onBookVisit={() => handleBookVisit(property)}
              responsiveValues={responsiveValues}
              isFavorite={favoriteProperties.has(property.id)}
              onToggleFavorite={() => handleToggleFavorite(property.id)}
            />
          ))}
          {propertyCards.length === 0 && !loading && (
            <EmptyState
              icon="home-search-outline"
              iconSize={80}
              iconColor={theme.colors.onSurfaceVariant}
              title="No properties found"
              message="Try adjusting your filters or check back later"
              titleFontSize={responsiveValues.propertyTitleFontSize}
              messageFontSize={responsiveValues.propertyLocationFontSize}
            />
          )}
        </ScrollView>
      )}

      {/* Filter Modal */}
      <Portal>
        <Modal
          visible={showFilterModal}
          onDismiss={() => setShowFilterModal(false)}
          contentContainerStyle={styles.filterModalContainer}
        >
          <Surface style={styles.filterModal}>
            <View style={styles.filterModalHeader}>
              <Text variant="titleLarge" style={styles.filterModalTitle}>
                Filters
              </Text>
              <IconButton
                icon="close"
                iconColor="#22357C"
                size={24}
                onPress={() => setShowFilterModal(false)}
              />
            </View>
            <ScrollView style={styles.filterModalContent}>
              {/* Property Type Filter */}
              <View style={styles.filterSection}>
                <Text variant="titleMedium" style={styles.filterSectionTitle}>
                  Property Type
                </Text>
                <View style={styles.chipContainer}>
                  {['Apartment', 'Villa', 'House', 'Plot', 'Commercial'].map((type) => (
                    <Chip
                      key={type}
                      selected={selectedPropertyType === type}
                      onPress={() => setSelectedPropertyType(selectedPropertyType === type ? undefined : type)}
                      style={styles.filterChip}
                      textStyle={{ fontFamily: FONTS.BUTTON }}
                    >
                      {type}
                    </Chip>
                  ))}
                </View>
              </View>

              <Divider style={styles.filterDivider} />

              {/* Budget Filter */}
              <View style={styles.filterSection}>
                <Text variant="titleMedium" style={styles.filterSectionTitle}>
                  Budget ({listingType === 'SALE' ? 'Price' : 'Rent'})
                </Text>
                <View style={styles.priceInputContainer}>
                  <TextInput
                    label="Min Price"
                    value={minPrice?.toString() || ''}
                    onChangeText={(text) => setMinPrice(text ? parseFloat(text) : undefined)}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.priceInput}
                    right={<TextInput.Affix text="₹" />}
                  />
                  <TextInput
                    label="Max Price"
                    value={maxPrice?.toString() || ''}
                    onChangeText={(text) => setMaxPrice(text ? parseFloat(text) : undefined)}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.priceInput}
                    right={<TextInput.Affix text="₹" />}
                  />
                </View>
              </View>

              <Divider style={styles.filterDivider} />

              {/* Size Filter */}
              <View style={styles.filterSection}>
                <Text variant="titleMedium" style={styles.filterSectionTitle}>
                  Size (Area)
                </Text>
                <View style={styles.priceInputContainer}>
                  <TextInput
                    label="Min Area"
                    value={minArea?.toString() || ''}
                    onChangeText={(text) => setMinArea(text ? parseFloat(text) : undefined)}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.priceInput}
                    right={<TextInput.Affix text="sqft" />}
                  />
                  <TextInput
                    label="Max Area"
                    value={maxArea?.toString() || ''}
                    onChangeText={(text) => setMaxArea(text ? parseFloat(text) : undefined)}
                    keyboardType="numeric"
                    mode="outlined"
                    style={styles.priceInput}
                    right={<TextInput.Affix text="sqft" />}
                  />
                </View>
              </View>

              <Divider style={styles.filterDivider} />

              {/* Bedroom Filter */}
              <View style={styles.filterSection}>
                <Text variant="titleMedium" style={styles.filterSectionTitle}>
                  Bedrooms
                </Text>
                <View style={styles.chipContainer}>
                  {[1, 2, 3, 4, 5, '5+'].map((bed) => (
                    <Chip
                      key={bed.toString()}
                      selected={bedrooms === (bed === '5+' ? 5 : bed)}
                      onPress={() => setBedrooms(bedrooms === (bed === '5+' ? 5 : bed) ? undefined : (bed === '5+' ? 5 : bed as number))}
                      style={styles.filterChip}
                      textStyle={{ fontFamily: FONTS.BUTTON }}
                    >
                      {bed === '5+' ? '5+' : `${bed} BHK`}
                    </Chip>
                  ))}
                </View>
              </View>
            </ScrollView>
            <View style={styles.filterModalActions}>
              <Button
                mode="outlined"
                onPress={handleResetFilters}
                style={styles.filterResetButton}
                labelStyle={{ color: '#8EC641', fontFamily: FONTS.BUTTON }}
              >
                Reset All
              </Button>
              <Button
                mode="contained"
                onPress={handleApplyFilters}
                style={styles.filterApplyButton}
                buttonColor="#8EC641"
                labelStyle={{ fontFamily: FONTS.BUTTON }}
              >
                Apply Filters
              </Button>
            </View>
          </Surface>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

export default PropertyListingScreen;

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
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    fontFamily: FONTS.LABEL,
    marginTop: 2,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  filterIconButton: {
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterButton: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterButtonText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
  contentContainer: {
    paddingTop: 16,
    paddingBottom: 24,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyTitle: {
    fontFamily: FONTS.HEADING,
    color: '#333333',
  },
  emptyMessage: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    textAlign: 'center',
  },
  propertyCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    overflow: 'hidden',
  },
  propertyImageContainer: {
    position: 'relative',
  },
  propertyImage: {
    width: '100%',
  },
  propertyImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 12,
  },
  recentlyAddedTag: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  recentlyAddedText: {
    color: '#FFFFFF',
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
  favoriteButton: {
    margin: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  propertyContent: {
    padding: 16,
  },
  propertyTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  propertyLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  propertyLocation: {
    flex: 1,
    marginLeft: 6,
    fontFamily: FONTS.LABEL,
    color: '#666666',
  },
  shareButton: {
    margin: 0,
  },
  propertyActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inquiryButton: {
    borderWidth: 1.5,
  },
  bookVisitButton: {
    // Contained button styling handled by mode="contained"
  },
  actionButtonLabel: {
    fontFamily: FONTS.BUTTON,
    letterSpacing: 0.3,
  },
  inquiryButtonLabel: {
    color: '#8EC641',
  },
  bookVisitButtonLabel: {
    color: '#FFFFFF',
  },
  filterModalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  filterModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  filterModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  filterModalTitle: {
    fontFamily: FONTS.HEADING,
    fontWeight: 'bold',
    color: '#22357C',
  },
  filterModalContent: {
    padding: 16,
    maxHeight: 400,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontFamily: FONTS.HEADING,
    color: '#22357C',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  filterDivider: {
    marginVertical: 16,
  },
  priceInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  filterModalActions: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  filterResetButton: {
    flex: 1,
    borderColor: '#8EC641',
  },
  filterApplyButton: {
    flex: 1,
  },
});

