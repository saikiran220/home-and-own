/**
 * MyBookingsScreen - Buyer Bookings Management Screen
 * 
 * Features:
 * - List of confirmed bookings
 * - Filter tabs (Buy/Rent)
 * - Property cards with booking details
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module MyBookingsScreen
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
import { useRequests } from '../../../hooks/useRequests';
import BottomNavBar from '../../../components/BottomNavBar';
import EmptyState from '../../../components/EmptyState';

type MyBookingsNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const MyBookingsScreen = () => {
  const navigation = useNavigation<MyBookingsNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent'>('buy');

  // Fetch all requests, then filter for confirmed/completed bookings
  const { requests: allRequests, loading, refetch } = useRequests();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Refetch bookings when screen comes into focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('[MyBookingsScreen] Screen focused, refetching bookings...');
      refetch();
    });
    return unsubscribe;
  }, [navigation, refetch]);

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
      imageHeight: verticalScaleValue(120),
      propertyTitleFontSize: scaleValue(16) * fontMultiplier,
      propertyPriceFontSize: scaleValue(18) * fontMultiplier,
      propertyLocationFontSize: scaleValue(12) * fontMultiplier,
      visitLabelFontSize: scaleValue(12) * fontMultiplier,
      visitValueFontSize: scaleValue(14) * fontMultiplier,
      buttonFontSize: scaleValue(14) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const filteredBookings = useMemo(() => {
    if (!allRequests || allRequests.length === 0) return [];
    
    console.log('[MyBookingsScreen] Total requests:', allRequests.length);
    console.log('[MyBookingsScreen] Sample request:', allRequests[0]);
    
    const bookings = allRequests.filter((request) => {
      // Filter by status (confirmed or completed)
      const statusMatch = request.status === 'confirmed' || request.status === 'completed';
      
      if (!statusMatch) {
        console.log('[MyBookingsScreen] Skipping request - wrong status:', request.status);
        return false;
      }
      
      // Filter by listing type based on selected tab
      const listingType = request.property?.listing_type?.toUpperCase();
      const listingTypeMatch = selectedTab === 'buy' 
        ? listingType === 'SALE' 
        : listingType === 'RENT';
      
      if (!listingTypeMatch) {
        console.log('[MyBookingsScreen] Skipping request - wrong listing type:', listingType, 'for tab:', selectedTab);
        return false;
      }
      
      // Check if property data exists (even if minimal)
      const hasProperty = request.property_id && (request.property || request.property_id);
      
      if (!hasProperty) {
        console.log('[MyBookingsScreen] Skipping request - no property:', request.property_id);
        return false;
      }
      
      console.log('[MyBookingsScreen] Including booking:', request.id, 'Property:', request.property?.title || request.property_id);
      return true;
    });
    
    console.log('[MyBookingsScreen] Filtered bookings count:', bookings.length);
    return bookings;
  }, [allRequests, selectedTab]);

  const bookingsCount = filteredBookings.length;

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
              My Bookings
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
              {bookingsCount} Booking{bookingsCount !== 1 ? 's' : ''}
            </Text>
          </View>
          <IconButton
            icon="filter-outline"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={() => {}}
          />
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
        onRefresh={refetch}
        refreshing={loading}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          </View>
        ) : bookingsCount === 0 ? (
          <EmptyState
            icon="calendar-outline"
            iconSize={80}
            title="No bookings yet"
            message="Your confirmed bookings will appear here"
            actionLabel="Browse Properties"
            onAction={() => navigation.navigate('BuyerHome')}
            titleFontSize={responsiveValues.propertyTitleFontSize}
            messageFontSize={responsiveValues.propertyLocationFontSize}
          />
        ) : (
          <View style={styles.bookingsList}>
            {filteredBookings.map((booking) => (
              <Card
                key={booking.id}
                style={[styles.bookingCard, { marginBottom: responsiveValues.cardMarginBottom }]}
                elevation={2}
              >
                <Card.Content>
                  <View style={styles.bookingCardContent}>
                    {booking.property?.images?.[0] ? (
                      <Image
                        source={{ uri: booking.property.images[0] }}
                        style={[
                          styles.propertyImage,
                          {
                            width: responsiveValues.imageHeight,
                            height: responsiveValues.imageHeight,
                          },
                        ]}
                        resizeMode="cover"
                      />
                    ) : (
                      <View
                        style={[
                          styles.propertyImage,
                          {
                            width: responsiveValues.imageHeight,
                            height: responsiveValues.imageHeight,
                            backgroundColor: '#E5E7EB',
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: 8,
                          },
                        ]}
                      >
                        <Icon name="home" size={responsiveValues.imageHeight * 0.4} color="#9CA3AF" />
                      </View>
                    )}
                    <View style={styles.bookingInfo}>
                      <View style={styles.bookingHeader}>
                        <View style={styles.bookingTitleContainer}>
                          <Text
                            variant="titleMedium"
                            style={[
                              styles.bookingPropertyTitle,
                              {
                                fontSize: responsiveValues.propertyTitleFontSize,
                                fontFamily: FONTS.HEADING,
                              },
                            ]}
                          >
                            {booking.property?.title || booking.property_id || 'Property'}
                          </Text>
                          <View style={styles.statusBadge}>
                            <Text
                              style={[
                                styles.statusText,
                                {
                                  fontSize: responsiveValues.visitLabelFontSize,
                                  fontFamily: FONTS.BUTTON,
                                },
                              ]}
                            >
                              Confirmed
                            </Text>
                          </View>
                        </View>
                        <Text
                          variant="titleLarge"
                          style={[
                            styles.bookingPrice,
                            {
                              fontSize: responsiveValues.propertyPriceFontSize,
                              fontFamily: FONTS.NUMBER,
                            },
                          ]}
                        >
                          {(() => {
                            const property = booking.property;
                            if (!property) return 'Price N/A';
                            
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
                              styles.bookingLocation,
                              {
                                fontSize: responsiveValues.propertyLocationFontSize,
                                fontFamily: FONTS.BODY,
                              },
                            ]}
                          >
                            {(() => {
                              const property = booking.property;
                              if (!property) return 'Location N/A';
                              
                              // Build location string from available fields
                              const parts = [];
                              if (property.address) parts.push(property.address);
                              if (property.city) parts.push(property.city);
                              if (property.state) parts.push(property.state);
                              
                              return parts.length > 0 ? parts.join(', ') : (property.location || 'Location N/A');
                            })()}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.visitDetails}>
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.visitDetail,
                            {
                              fontSize: responsiveValues.visitValueFontSize,
                              fontFamily: FONTS.BODY,
                            },
                          ]}
                        >
                          Visit on: {booking.visit_date || 'N/A'}
                        </Text>
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.visitDetail,
                            {
                              fontSize: responsiveValues.visitValueFontSize,
                              fontFamily: FONTS.BODY,
                            },
                          ]}
                        >
                          Time: {booking.start_time || 'N/A'}
                        </Text>
                        {booking.agent && (
                          <Text
                            variant="bodySmall"
                            style={[
                              styles.visitDetail,
                              {
                                fontSize: responsiveValues.visitValueFontSize,
                                fontFamily: FONTS.BODY,
                              },
                            ]}
                          >
                            Agent: {booking.agent.name || 'N/A'}
                          </Text>
                        )}
                      </View>
                      <Pressable
                        style={[styles.viewDetailsButton, { borderColor: '#8EC641' }]}
                        onPress={() => {
                          if (booking.id) {
                            navigation.navigate('RequestDetail', { requestId: booking.id });
                          }
                        }}
                      >
                        <Text
                          style={[
                            styles.viewDetailsText,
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
                    </View>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNavBar activeTab="request" />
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
  bookingsList: {
    paddingTop: 16,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  bookingCardContent: {
    flexDirection: 'row',
  },
  propertyImage: {
    borderRadius: 8,
    marginRight: 12,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingHeader: {
    marginBottom: 8,
  },
  bookingTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bookingPropertyTitle: {
    flex: 1,
    fontWeight: 'bold',
  },
  statusBadge: {
    backgroundColor: '#8EC641',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  bookingPrice: {
    fontWeight: 'bold',
    color: '#22357C',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  bookingLocation: {
    color: '#6B7280',
    marginLeft: 4,
  },
  visitDetails: {
    marginTop: 8,
    marginBottom: 12,
  },
  visitDetail: {
    color: '#6B7280',
    marginTop: 4,
  },
  viewDetailsButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  viewDetailsText: {
    fontWeight: '500',
  },
});

export default MyBookingsScreen;

