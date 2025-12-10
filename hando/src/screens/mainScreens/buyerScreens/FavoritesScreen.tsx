/**
 * FavoritesScreen - Favorites/Bookmarked Properties Screen
 * 
 * Features:
 * - List of favorited properties
 * - Filter tabs (Buy/Rent)
 * - Property cards with favorite status
 * - Remove from favorites functionality
 * - Share property functionality
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module FavoritesScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Image,
  RefreshControl,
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
import { Property } from '../../../hooks/useProperties';
import BottomNavBar from '../../../components/BottomNavBar';
import EmptyState from '../../../components/EmptyState';
import ShareModal from '../../../components/ShareModal';
import ConfirmDialog from '../../../components/ConfirmDialog';
import apiService from '../../../services/api';

type FavoritesNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
  FALLBACK_IMAGE: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?w=400',
};

const FavoritesScreen = () => {
  const navigation = useNavigation<FavoritesNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent'>('buy');
  const [favoriteProperties, setFavoriteProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [propertyToRemove, setPropertyToRemove] = useState<Property | null>(null);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Load favorites from backend API
  const loadFavorites = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      console.log('[FavoritesScreen] Fetching favorites from backend...');
      const response = await apiService.getBuyerFavorites();
      console.log('[FavoritesScreen] Raw API Response:', JSON.stringify(response, null, 2));
      
      if (response.success && response.data) {
        // Backend returns: {success: true, properties: [...], total: X}
        // API service wraps it as: {success: true, data: {success: true, properties: [...], total: X}}
        let properties = [];
        
        // Check if data has properties array (backend response wrapped)
        if (response.data.properties && Array.isArray(response.data.properties)) {
          properties = response.data.properties;
          console.log('[FavoritesScreen] Found properties in response.data.properties');
        } 
        // Check if data is directly an array
        else if (Array.isArray(response.data)) {
          properties = response.data;
          console.log('[FavoritesScreen] Found properties as direct array in response.data');
        }
        // Check if data has a nested data object
        else if (response.data.data && Array.isArray(response.data.data)) {
          properties = response.data.data;
          console.log('[FavoritesScreen] Found properties in response.data.data');
        }
        // Fallback: check if properties key exists anywhere
        else if (response.properties && Array.isArray(response.properties)) {
          properties = response.properties;
          console.log('[FavoritesScreen] Found properties in response.properties');
        }
        
        console.log('[FavoritesScreen] ✅ Loaded', properties.length, 'favorite properties');
        if (properties.length > 0) {
          console.log('[FavoritesScreen] First property:', JSON.stringify(properties[0], null, 2));
        }
        setFavoriteProperties(properties);
      } else {
        console.error('[FavoritesScreen] ❌ Failed to load favorites');
        console.error('[FavoritesScreen] Response success:', response.success);
        console.error('[FavoritesScreen] Response error:', response.error || response.detail);
        console.error('[FavoritesScreen] Full response:', JSON.stringify(response, null, 2));
        setFavoriteProperties([]);
      }
    } catch (error: any) {
      console.error('[FavoritesScreen] Error loading favorites:', error);
      console.error('[FavoritesScreen] Error details:', JSON.stringify(error, null, 2));
      setFavoriteProperties([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);
  
  const onRefresh = useCallback(() => {
    console.log('[FavoritesScreen] Pull to refresh triggered');
    loadFavorites(true);
  }, [loadFavorites]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  // Refetch when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('[FavoritesScreen] Screen focused, refetching favorites...');
      loadFavorites();
    });
    return unsubscribe;
  }, [navigation, loadFavorites]);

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
      headerSubtitleFontSize: scaleValue(14) * fontMultiplier,
      headerIconSize: scaleValue(24),
      tabFontSize: scaleValue(16) * fontMultiplier,
      tabHeight: verticalScaleValue(44),
      cardMarginBottom: verticalScaleValue(16),
      imageHeight: verticalScaleValue(200),
      propertyTitleFontSize: scaleValue(16) * fontMultiplier,
      propertyPriceFontSize: scaleValue(18) * fontMultiplier,
      propertyLocationFontSize: scaleValue(12) * fontMultiplier,
      buttonFontSize: scaleValue(14) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const filteredProperties = useMemo(() => {
    if (!favoriteProperties || favoriteProperties.length === 0) return [];
    return favoriteProperties.filter((p) => {
      const listingType = (p.listing_type || 'SALE').toUpperCase();
      const matchesTab = selectedTab === 'buy' ? listingType === 'SALE' : listingType === 'RENT';
      return matchesTab;
    });
  }, [favoriteProperties, selectedTab]);

  const propertiesCount = filteredProperties.length;

  const handleRemoveFavorite = useCallback(async (property: Property) => {
    setPropertyToRemove(property);
    setShowRemoveDialog(true);
  }, []);

  const confirmRemoveFavorite = useCallback(async () => {
    if (!propertyToRemove) return;

    try {
      console.log('[FavoritesScreen] Removing property from favorites:', propertyToRemove.id);
      const response = await apiService.unsaveProperty(propertyToRemove.id);
      
      if (response.success) {
        // Remove from local state
        setFavoriteProperties((prev) => prev.filter((p) => p.id !== propertyToRemove.id));
        console.log('[FavoritesScreen] Property removed successfully');
      } else {
        console.error('[FavoritesScreen] Failed to remove favorite:', response.error);
        // Still remove from UI even if API call fails
        setFavoriteProperties((prev) => prev.filter((p) => p.id !== propertyToRemove.id));
      }
      
      setShowRemoveDialog(false);
      setPropertyToRemove(null);
    } catch (error: any) {
      console.error('[FavoritesScreen] Error removing favorite:', error);
      // Still remove from UI even if API call fails
      setFavoriteProperties((prev) => prev.filter((p) => p.id !== propertyToRemove.id));
      setShowRemoveDialog(false);
      setPropertyToRemove(null);
    }
  }, [propertyToRemove]);

  const handleShare = useCallback((property: Property) => {
    setSelectedProperty(property);
    setShowShareModal(true);
  }, []);

  const handlePropertyPress = useCallback((property: Property) => {
    navigation.navigate('PropertyDetail', { propertyId: property.id });
  }, [navigation]);

  const handleBookVisit = useCallback((property: Property) => {
    navigation.navigate('ScheduleVisit', { propertyId: property.id });
  }, [navigation]);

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
              Favorites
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
              {propertiesCount} Property{propertiesCount !== 1 ? 'ies' : ''}
            </Text>
          </View>
          <View style={{ width: responsiveValues.headerIconSize + 16 }} />
        </View>
      </Surface>

      <View style={[styles.tabsContainer, { paddingHorizontal: responsiveValues.spacingMd, marginTop: responsiveValues.spacingMd }]}>
        <Pressable
          style={[
            styles.tab,
            selectedTab === 'buy' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
              backgroundColor: selectedTab === 'buy' ? '#22357C' : '#FFFFFF',
            },
          ]}
          onPress={() => setSelectedTab('buy')}
        >
          <Icon name="home" size={responsiveValues.tabFontSize} color={selectedTab === 'buy' ? '#FFFFFF' : '#22357C'} />
          <Text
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
            },
          ]}
          onPress={() => setSelectedTab('rent')}
        >
          <Icon name="key" size={responsiveValues.tabFontSize} color={selectedTab === 'rent' ? '#FFFFFF' : '#22357C'} />
          <Text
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          </View>
        ) : propertiesCount === 0 ? (
          <EmptyState
            icon="heart-outline"
            iconSize={80}
            title="No favorites yet"
            message={`You haven't saved any properties for ${selectedTab === 'buy' ? 'buying' : 'renting'} yet. Start exploring and save properties you like!`}
            actionLabel="Browse Properties"
            onAction={() => navigation.navigate('BuyerHome')}
            titleFontSize={responsiveValues.propertyTitleFontSize}
            messageFontSize={responsiveValues.propertyLocationFontSize}
            actionFontSize={responsiveValues.buttonFontSize}
          />
        ) : (
          <View style={styles.propertiesList}>
            {filteredProperties.map((property) => (
              <Card
                key={property.id}
                style={[styles.propertyCard, { marginBottom: responsiveValues.cardMarginBottom }]}
                elevation={2}
              >
                <Card.Content style={{ padding: 0 }}>
                  <Pressable onPress={() => handlePropertyPress(property)}>
                    <View style={styles.propertyImageContainer}>
                      {property.images?.[0] ? (
                        <Image
                          source={{ uri: property.images[0] }}
                          style={[
                            styles.propertyImage,
                            {
                              height: responsiveValues.imageHeight,
                            },
                          ]}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[
                          styles.propertyImage,
                          {
                            height: responsiveValues.imageHeight,
                            backgroundColor: '#E5E7EB',
                            justifyContent: 'center',
                            alignItems: 'center',
                          },
                        ]}>
                          <Icon name="home" size={responsiveValues.imageHeight * 0.4} color="#9CA3AF" />
                        </View>
                      )}
                      <IconButton
                        icon="heart"
                        iconColor="#FF0000"
                        size={24}
                        style={styles.heartIcon}
                        onPress={() => handleRemoveFavorite(property)}
                      />
                      <IconButton
                        icon="share-variant"
                        iconColor="#6B7280"
                        size={20}
                        style={styles.shareIcon}
                        onPress={() => handleShare(property)}
                      />
                    </View>
                    <View style={styles.propertyInfo}>
                      <Text
                        variant="titleMedium"
                        style={[
                          styles.propertyTitle,
                          {
                            fontSize: responsiveValues.propertyTitleFontSize,
                            fontFamily: FONTS.HEADING,
                          },
                        ]}
                      >
                        {property.title || 'Property'}
                      </Text>
                      <Text
                        variant="titleLarge"
                        style={[
                          styles.propertyPrice,
                          {
                            fontSize: responsiveValues.propertyPriceFontSize,
                            fontFamily: FONTS.NUMBER,
                          },
                        ]}
                      >
                        {(() => {
                          // Handle sale vs rent pricing
                          if (property.listing_type === 'RENT' && property.monthly_rent) {
                            return `₹ ${property.monthly_rent.toLocaleString()}/mo`;
                          } else if (property.price) {
                            return `₹ ${property.price.toLocaleString()}`;
                          }
                          return 'Price N/A';
                        })()}
                      </Text>
                      <View style={styles.locationRow}>
                        <Icon name="map-marker" size={responsiveValues.propertyLocationFontSize} color="#6B7280" />
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.propertyLocation,
                            {
                              fontSize: responsiveValues.propertyLocationFontSize,
                              fontFamily: FONTS.BODY,
                            },
                          ]}
                        >
                          {(() => {
                            // Construct location from address, city, state
                            const locationParts = [];
                            if (property.address) locationParts.push(property.address);
                            if (property.city) locationParts.push(property.city);
                            if (property.state) locationParts.push(property.state);
                            return locationParts.length > 0 
                              ? locationParts.join(', ') 
                              : property.location || 'Location N/A';
                          })()}
                        </Text>
                      </View>
                      <View style={styles.propertyDetails}>
                        {property.bedrooms && (
                          <View style={styles.detailItem}>
                            <Icon name="bed" size={responsiveValues.propertyLocationFontSize} color="#6B7280" />
                            <Text
                              variant="bodySmall"
                              style={[
                                styles.detailText,
                                {
                                  fontSize: responsiveValues.propertyLocationFontSize,
                                  fontFamily: FONTS.BODY,
                                },
                              ]}
                            >
                              {property.bedrooms} BHK
                            </Text>
                          </View>
                        )}
                        {(property.area || property.area_sqft) && (
                          <View style={styles.detailItem}>
                            <Icon name="square-foot" size={responsiveValues.propertyLocationFontSize} color="#6B7280" />
                            <Text
                              variant="bodySmall"
                              style={[
                                styles.detailText,
                                {
                                  fontSize: responsiveValues.propertyLocationFontSize,
                                  fontFamily: FONTS.BODY,
                                },
                              ]}
                            >
                              {property.area || property.area_sqft} sqft
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </Pressable>
                  <View style={styles.buttonRow}>
                    <Pressable
                      style={[styles.actionButton, styles.viewDetailsButton]}
                      onPress={() => handlePropertyPress(property)}
                    >
                      <Text
                        style={[
                          styles.actionButtonText,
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
                    <Pressable
                      style={[styles.actionButton, styles.bookVisitButton]}
                      onPress={() => handleBookVisit(property)}
                    >
                      <Text
                        style={[
                          styles.actionButtonText,
                          {
                            fontSize: responsiveValues.buttonFontSize,
                            color: '#FFFFFF',
                            fontFamily: FONTS.BUTTON,
                          },
                        ]}
                      >
                        Book a Visit
                      </Text>
                    </Pressable>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNavBar activeTab="favorites" />

      <ShareModal
        visible={showShareModal}
        onDismiss={() => setShowShareModal(false)}
        shareUrl={selectedProperty ? `https://homeandown.com/property/${selectedProperty.id}` : ''}
        shareTitle={selectedProperty?.title || 'Property'}
        shareMessage={`Check out this ${selectedProperty?.bedrooms || ''} BHK property in ${selectedProperty?.location || ''}`}
      />

      <ConfirmDialog
        visible={showRemoveDialog}
        title="Remove from Favorites"
        message={`Are you sure you want to remove "${propertyToRemove?.title || 'this property'}" from your favorites?`}
        confirmText="Remove"
        cancelText="Cancel"
        confirmColor="#F44336"
        onConfirm={confirmRemoveFavorite}
        onCancel={() => {
          setShowRemoveDialog(false);
          setPropertyToRemove(null);
        }}
      />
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
    borderColor: '#E0E0E0',
    marginHorizontal: 4,
  },
  tabActive: {
    borderWidth: 2,
    borderColor: '#22357C',
  },
  tabText: {
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  propertiesList: {
    paddingTop: 16,
  },
  propertyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  propertyImageContainer: {
    position: 'relative',
  },
  propertyImage: {
    width: '100%',
  },
  heartIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
  },
  shareIcon: {
    position: 'absolute',
    top: 8,
    right: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
  },
  propertyInfo: {
    padding: 16,
  },
  propertyTitle: {
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  propertyPrice: {
    fontWeight: 'bold',
    color: '#22357C',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  propertyLocation: {
    color: '#6B7280',
    marginLeft: 4,
  },
  propertyDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    color: '#6B7280',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsButton: {
    borderWidth: 1,
    borderColor: '#8EC641',
  },
  bookVisitButton: {
    backgroundColor: '#8EC641',
  },
  actionButtonText: {
    fontWeight: '500',
  },
});

export default FavoritesScreen;

