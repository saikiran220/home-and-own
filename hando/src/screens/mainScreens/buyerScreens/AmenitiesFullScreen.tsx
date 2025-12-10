/**
 * AmenitiesFullScreen - Full Amenities List View
 * 
 * Displays all amenities in a clean white-themed text list format
 * 
 * @module AmenitiesFullScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
  ActivityIndicator,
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

type AmenitiesFullNavProp = NativeStackNavigationProp<RootStackParamList>;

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
  DEFAULT_AMENITIES: [
    'Elevator Access',
    '24/7 Security & CCTV',
    'Parking',
    'Power Backup',
    "Children's Play Area",
    'Fire Fighting Equipment',
    'Multipurpose Hall',
    'Garden View',
    'Library',
    'Swimming Pool',
    'Pet Free',
  ],
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AmenitiesFullScreen: React.FC = () => {
  const navigation = useNavigation<AmenitiesFullNavProp>();
  const route = useRoute();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  // Get property ID from route params
  const routeParams = route.params as { propertyId?: string } | undefined;
  const propertyId = routeParams?.propertyId;

  // Fetch property data to get amenities
  const { property, loading: propertyLoading } = useProperty(propertyId);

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
      bodyFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_LARGE) * fontMultiplier,
      paddingHorizontal: scale(20),
      paddingTop: verticalScale(24),
      paddingBottom: verticalScale(32),
      itemPaddingVertical: verticalScale(12),
    };
  }, [insets.top, scale, verticalScale, isLandscape]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // Extract amenities from property data
  const amenities = useMemo(() => {
    if (!property) return CONSTANTS.DEFAULT_AMENITIES;
    
    // Check if property has amenities array
    if (property.amenities && Array.isArray(property.amenities) && property.amenities.length > 0) {
      return property.amenities;
    }
    
    // Check if property has amenities_json (string or array)
    if (property.amenities_json) {
      if (Array.isArray(property.amenities_json)) {
        return property.amenities_json.length > 0 ? property.amenities_json : CONSTANTS.DEFAULT_AMENITIES;
      }
      if (typeof property.amenities_json === 'string') {
        try {
          const parsed = JSON.parse(property.amenities_json);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch {
          // If parsing fails, use default
        }
      }
    }
    
    return CONSTANTS.DEFAULT_AMENITIES;
  }, [property]);

  // ============================================================================
  // RENDER
  // ============================================================================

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
          Amenities
        </Text>

        {propertyLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text variant="bodyMedium" style={styles.loadingText}>
              Loading amenities...
            </Text>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, {
              paddingBottom: responsiveValues.paddingBottom,
            }]}
          >
            {amenities.length > 0 ? (
              amenities.map((amenity: string, index: number) => (
                <Text
                  key={index}
                  variant="bodyLarge"
                  style={[
                    styles.amenityItem,
                    {
                      fontSize: responsiveValues.bodyFontSize,
                      paddingVertical: responsiveValues.itemPaddingVertical,
                    },
                  ]}
                >
                  {amenity}
                </Text>
              ))
            ) : (
              <Text
                variant="bodyMedium"
                style={[
                  styles.emptyText,
                  { fontSize: responsiveValues.bodyFontSize },
                ]}
              >
                No amenities available
              </Text>
            )}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

export default AmenitiesFullScreen;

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
  },
  title: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    marginBottom: 32,
    letterSpacing: 0.3,
  },
  scrollContent: {
    // Padding handled inline
  },
  amenityItem: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    lineHeight: 28,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontFamily: FONTS.BODY,
    color: '#666666',
    marginTop: 16,
  },
  emptyText: {
    fontFamily: FONTS.BODY,
    color: '#999999',
    textAlign: 'center',
    paddingVertical: 40,
  },
});
