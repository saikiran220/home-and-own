/**
 * PropertyDetailsFullScreen - Full Property Details View
 * 
 * Displays all property details from database in a clean white-themed list format
 * 
 * @module PropertyDetailsFullScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProperty } from '../../../hooks/useProperty';
import { FONTS } from '../../../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type PropertyDetailsFullNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  TYPOGRAPHY: {
    FONT_SIZES: {
      HEADLINE_MEDIUM: 24,
      BODY_LARGE: 16,
      BODY_MEDIUM: 15,
    },
  },
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Formats date string to "Dec 2025" format
 */
const formatPossessionDate = (dateString?: string | null): string => {
  if (!dateString) return 'Not specified';
  try {
    const date = new Date(dateString);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return `${month} ${year}`;
  } catch {
    return 'Not specified';
  }
};

/**
 * Parses amenities JSON string to array
 */
const parseAmenities = (amenitiesJson?: string | string[] | null, amenitiesArray?: string[]): string[] => {
  // First check if amenities array is provided (from backend)
  if (amenitiesArray && Array.isArray(amenitiesArray) && amenitiesArray.length > 0) {
    return amenitiesArray;
  }
  if (!amenitiesJson) return [];
  if (Array.isArray(amenitiesJson)) return amenitiesJson;
  try {
    const parsed = JSON.parse(amenitiesJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/**
 * Checks if amenity exists in amenities list
 */
const hasAmenity = (
  amenitiesJson: string | string[] | null | undefined,
  amenitiesArray: string[] | undefined,
  amenityName: string
): boolean => {
  const amenities = parseAmenities(amenitiesJson, amenitiesArray);
  return amenities.some(a => 
    typeof a === 'string' && a.toLowerCase().includes(amenityName.toLowerCase())
  );
};

/**
 * Gets kitchen type from amenities or property data
 */
const getKitchenType = (property: any): string => {
  if (property.kitchen_type) return property.kitchen_type;
  const amenities = parseAmenities(property.amenities_json, property.amenities);
  const modularKitchen = amenities.find((a: string) => 
    a.toLowerCase().includes('modular') || a.toLowerCase().includes('kitchen')
  );
  return modularKitchen || 'Standard';
};

/**
 * Gets pooja room status
 */
const getPoojaRoom = (property: any): string => {
  if (property.pooja_room === true || property.pooja_room === 'Yes') return 'Yes';
  if (property.pooja_room === false || property.pooja_room === 'No') return 'No';
  const hasPooja = hasAmenity(property.amenities_json, property.amenities, 'pooja');
  return hasPooja ? 'Yes' : 'No';
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PropertyDetailsFullScreen: React.FC = () => {
  const navigation = useNavigation<PropertyDetailsFullNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));

  // Get property ID from route params
  const routeParams = route.params as { propertyId?: string } | undefined;
  const propertyId = routeParams?.propertyId;

  // Fetch property details from backend
  const { property, loading, error } = useProperty(propertyId);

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

  const responsiveValues = useMemo(() => {
    const fontMultiplier = isLandscape ? 1.15 : 1;
    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScale(insets.top + 16)),
      headerIconSize: scale(24),
      titleFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      labelFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      valueFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      paddingHorizontal: scale(20),
      paddingTop: verticalScale(24),
      paddingBottom: verticalScale(32),
      itemPaddingVertical: verticalScale(12),
    };
  }, [insets.top, scale, verticalScale, isLandscape]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const propertyDetails = useMemo(() => {
    if (!property) return [];
    
    const details: Array<{ label: string; value: string }> = [];
    
    // Property type
    const propertyType = property.property_type || 'Flat';
    const bedrooms = property.bedrooms || 0;
    if (bedrooms > 0) {
      details.push({
        label: 'Property type',
        value: `${bedrooms} BHK ${propertyType}`,
      });
    } else {
      details.push({
        label: 'Property type',
        value: propertyType,
      });
    }
    
    // Property Size
    const area = property.area_sqft || property.area || 0;
    if (area > 0) {
      details.push({
        label: 'Property Size',
        value: `${area} sft`,
      });
    }
    
    // Property Facing
    if (property.facing) {
      details.push({
        label: 'Property Facing',
        value: property.facing,
      });
    }
    
    // Rera ID
    if (property.rera_number) {
      details.push({
        label: 'Rera ID',
        value: property.rera_number,
      });
    }
    
    // Floor
    if (property.floor !== undefined && property.floor !== null && property.total_floors) {
      details.push({
        label: 'Floor',
        value: `${property.floor} out of ${property.total_floors}`,
      });
    } else if (property.floor !== undefined && property.floor !== null) {
      details.push({
        label: 'Floor',
        value: `${property.floor}`,
      });
    }
    
    // Bedrooms
    if (property.bedrooms !== undefined && property.bedrooms !== null) {
      details.push({
        label: 'Bedrooms',
        value: `${property.bedrooms}`,
      });
    }
    
    // Furnishing
    if (property.furnishing_status) {
      details.push({
        label: 'Furnishing',
        value: property.furnishing_status,
      });
    }
    
    // Bathrooms
    if (property.bathrooms !== undefined && property.bathrooms !== null) {
      details.push({
        label: 'Bathrooms',
        value: `${property.bathrooms}`,
      });
    }
    
    // Balconies
    if (property.balconies !== undefined && property.balconies !== null) {
      details.push({
        label: 'Balconies',
        value: `${property.balconies}`,
      });
    }
    
    // Kitchen Type
    details.push({
      label: 'Kitchen Type',
      value: getKitchenType(property),
    });
    
    // Pooja Room
    details.push({
      label: 'Pooja Room',
      value: getPoojaRoom(property),
    });
    
    // Possession
    if (property.possession_date) {
      details.push({
        label: 'Possession',
        value: formatPossessionDate(property.possession_date),
      });
    }
    
    return details;
  }, [property]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Surface style={[styles.header, { paddingTop: responsiveValues.headerPaddingTop }]} elevation={0}>
          <IconButton
            icon="chevron-left"
            iconColor="#1A1A1A"
            size={responsiveValues.headerIconSize}
            style={styles.backButton}
            onPress={handleBackPress}
          />
        </Surface>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text variant="bodyMedium" style={[styles.loadingText, { fontSize: responsiveValues.valueFontSize }]}>
            Loading property details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Surface style={[styles.header, { paddingTop: responsiveValues.headerPaddingTop }]} elevation={0}>
          <IconButton
            icon="chevron-left"
            iconColor="#1A1A1A"
            size={responsiveValues.headerIconSize}
            style={styles.backButton}
            onPress={handleBackPress}
          />
        </Surface>
        <View style={styles.errorContainer}>
          <Text variant="titleLarge" style={[styles.errorText, { fontSize: responsiveValues.titleFontSize }]}>
            {error || 'Property not found'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
    >
      {/* Header */}
      <Surface style={[styles.header, { paddingTop: responsiveValues.headerPaddingTop }]} elevation={0}>
        <IconButton
          icon="chevron-left"
          iconColor="#1A1A1A"
          size={responsiveValues.headerIconSize}
          style={styles.backButton}
          onPress={handleBackPress}
        />
      </Surface>

      {/* Content */}
      <View style={[styles.content, {
        paddingTop: responsiveValues.paddingTop,
        paddingHorizontal: responsiveValues.paddingHorizontal,
      }]}>
        <Text
          variant="headlineMedium"
          style={[
            styles.title,
            { fontSize: responsiveValues.titleFontSize },
          ]}
        >
          Property Details
        </Text>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, {
            paddingBottom: responsiveValues.paddingBottom,
          }]}
        >
          {propertyDetails.length > 0 ? (
            propertyDetails.map((detail, index) => (
              <View key={index} style={[styles.detailRow, {
                paddingVertical: responsiveValues.itemPaddingVertical,
              }]}>
                <Text
                  variant="bodyLarge"
                  style={[
                    styles.detailLabel,
                    { fontSize: responsiveValues.labelFontSize },
                  ]}
                >
                  {detail.label}:
                </Text>
                <Text
                  variant="bodyLarge"
                  style={[
                    styles.detailValue,
                    { fontSize: responsiveValues.valueFontSize },
                  ]}
                >
                  {detail.value}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text variant="bodyMedium" style={styles.emptyText}>
                No property details available
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default PropertyDetailsFullScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    margin: 0,
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 24,
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 32,
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM,
    letterSpacing: 0.3,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE,
    flex: 1,
    lineHeight: 24,
  },
  detailValue: {
    fontFamily: FONTS.BUTTON,
    color: '#1A1A1A',
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE,
    flex: 1,
    textAlign: 'right',
    lineHeight: 24,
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
    paddingHorizontal: 32,
  },
  errorText: {
    fontFamily: FONTS.BUTTON,
    color: '#666666',
    textAlign: 'center',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: FONTS.BODY,
    color: '#999999',
  },
});
