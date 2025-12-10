/**
 * SavedPropertiesScreen - Saved Properties Management Screen
 * 
 * Features:
 * - List of saved/favorited properties
 * - Filter tabs (Buy/Rent)
 * - Property cards with save status
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module SavedPropertiesScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Image,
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
import { useProperties } from '../../../hooks/useProperties';
import BottomNavBar from '../../../components/BottomNavBar';
import EmptyState from '../../../components/EmptyState';

type SavedPropertiesNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const SavedPropertiesScreen = () => {
  const navigation = useNavigation<SavedPropertiesNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent'>('buy');
  const { properties, loading } = useProperties();
  const [savedProperties] = useState<string[]>([]); // TODO: Fetch from API/AsyncStorage

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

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
    if (!properties) return [];
    return properties.filter((p) => savedProperties.includes(p.id));
  }, [properties, savedProperties, selectedTab]);

  const propertiesCount = filteredProperties.length;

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
              Saved Properties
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
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          </View>
        ) : propertiesCount === 0 ? (
          <EmptyState
            icon="bookmark-outline"
            iconSize={80}
            title="No saved properties yet"
            message="Start saving properties you like to view them here"
            actionLabel="Browse Properties"
            onAction={() => navigation.navigate('BuyerHome')}
            titleFontSize={responsiveValues.propertyTitleFontSize}
            messageFontSize={responsiveValues.propertyLocationFontSize}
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
                  <View style={styles.propertyImageContainer}>
                    {property.images?.[0] && (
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
                    )}
                    <IconButton
                      icon="heart"
                      iconColor="#FF0000"
                      size={24}
                      style={styles.heartIcon}
                      onPress={() => {
                        // TODO: Toggle save
                      }}
                    />
                    <IconButton
                      icon="share-variant"
                      iconColor="#6B7280"
                      size={20}
                      style={styles.shareIcon}
                      onPress={() => {
                        // TODO: Share property
                      }}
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
                      {property.title}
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
                      {property.price ? `₹ ${property.price}` : 'Price N/A'}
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
                        {property.location || 'Location N/A'}
                      </Text>
                    </View>
                    <View style={styles.buttonRow}>
                      <Pressable
                        style={[styles.actionButton, styles.viewPriceButton]}
                        onPress={() => {
                          // TODO: Show price info
                        }}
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
                          View Price Info
                        </Text>
                      </Pressable>
                      <Pressable
                        style={[styles.actionButton, styles.bookVisitButton]}
                        onPress={() => {
                          navigation.navigate('ScheduleVisit', { propertyId: property.id });
                        }}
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
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNavBar activeTab="profile" />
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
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
  },
  propertyPrice: {
    fontWeight: 'bold',
    color: '#22357C',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  propertyLocation: {
    color: '#6B7280',
    marginLeft: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewPriceButton: {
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

export default SavedPropertiesScreen;

