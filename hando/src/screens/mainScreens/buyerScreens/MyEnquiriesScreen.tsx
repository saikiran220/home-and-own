/**
 * MyEnquiriesScreen - Buyer Enquiries Management Screen
 * 
 * Features:
 * - List of property enquiries
 * - Filter tabs (Buy/Rent)
 * - Property cards with enquiry details
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module MyEnquiriesScreen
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
import BottomNavBar from '../../../components/BottomNavBar';
import EmptyState from '../../../components/EmptyState';

type MyEnquiriesNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const MyEnquiriesScreen = () => {
  const navigation = useNavigation<MyEnquiriesNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent'>('buy');
  const [enquiries] = useState<any[]>([]); // TODO: Fetch from API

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
      imageHeight: verticalScaleValue(120),
      propertyTitleFontSize: scaleValue(16) * fontMultiplier,
      propertyPriceFontSize: scaleValue(18) * fontMultiplier,
      propertyLocationFontSize: scaleValue(12) * fontMultiplier,
      enquiryLabelFontSize: scaleValue(12) * fontMultiplier,
      enquiryValueFontSize: scaleValue(14) * fontMultiplier,
      buttonFontSize: scaleValue(14) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const enquiriesCount = enquiries.length;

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
              My Enquiries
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
              {enquiriesCount} Enquiry{enquiriesCount !== 1 ? 'ies' : ''}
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
      >
        {enquiriesCount === 0 ? (
          <EmptyState
            icon="message-question-outline"
            iconSize={responsiveValues.emptyIconSize || 80}
            title="No enquiries yet"
            message="Your property enquiries will appear here"
            titleFontSize={responsiveValues.propertyTitleFontSize}
            messageFontSize={responsiveValues.propertyLocationFontSize}
          />
        ) : (
          <View style={styles.enquiriesList}>
            {enquiries.map((enquiry) => (
              <Card
                key={enquiry.id}
                style={[styles.enquiryCard, { marginBottom: responsiveValues.cardMarginBottom }]}
                elevation={2}
              >
                <Card.Content>
                  <View style={styles.enquiryCardContent}>
                    {enquiry.property?.images?.[0] && (
                      <Image
                        source={{ uri: enquiry.property.images[0] }}
                        style={[
                          styles.propertyImage,
                          {
                            width: responsiveValues.imageHeight,
                            height: responsiveValues.imageHeight,
                          },
                        ]}
                        resizeMode="cover"
                      />
                    )}
                    <View style={styles.enquiryInfo}>
                      <View style={styles.enquiryHeader}>
                        <Text
                          variant="titleMedium"
                          style={[
                            styles.enquiryPropertyTitle,
                            {
                              fontSize: responsiveValues.propertyTitleFontSize,
                              fontFamily: FONTS.HEADING,
                            },
                          ]}
                        >
                          {enquiry.property?.title || 'Property'}
                        </Text>
                        <View style={styles.statusBadge}>
                          <Text
                            style={[
                              styles.statusText,
                              {
                                fontSize: responsiveValues.enquiryLabelFontSize,
                                fontFamily: FONTS.BUTTON,
                              },
                            ]}
                          >
                            Responded
                          </Text>
                        </View>
                      </View>
                      <Text
                        variant="titleLarge"
                        style={[
                          styles.enquiryPrice,
                          {
                            fontSize: responsiveValues.propertyPriceFontSize,
                            fontFamily: FONTS.NUMBER,
                          },
                        ]}
                      >
                        {enquiry.property?.price ? `₹ ${enquiry.property.price}` : 'Price N/A'}
                      </Text>
                      <View style={styles.locationRow}>
                        <Icon name="map-marker" size={responsiveValues.propertyLocationFontSize} color="#6B7280" />
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.enquiryLocation,
                            {
                              fontSize: responsiveValues.propertyLocationFontSize,
                              fontFamily: FONTS.BODY,
                            },
                          ]}
                        >
                          {enquiry.property?.location || 'Location N/A'}
                        </Text>
                      </View>
                      <View style={styles.enquiryDetails}>
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.enquiryDetail,
                            {
                              fontSize: responsiveValues.enquiryValueFontSize,
                              fontFamily: FONTS.BODY,
                            },
                          ]}
                        >
                          Enquiry on: {enquiry.created_at || 'N/A'}
                        </Text>
                        {enquiry.agent && (
                          <Text
                            variant="bodySmall"
                            style={[
                              styles.enquiryDetail,
                              {
                                fontSize: responsiveValues.enquiryValueFontSize,
                                fontFamily: FONTS.BODY,
                              },
                            ]}
                          >
                            Agent: {enquiry.agent.name || 'N/A'}
                          </Text>
                        )}
                      </View>
                      <Pressable
                        style={[styles.viewDetailsButton, { borderColor: '#8EC641' }]}
                        onPress={() => {
                          // TODO: Navigate to enquiry detail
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
  enquiriesList: {
    paddingTop: 16,
  },
  enquiryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  enquiryCardContent: {
    flexDirection: 'row',
  },
  propertyImage: {
    borderRadius: 8,
    marginRight: 12,
  },
  enquiryInfo: {
    flex: 1,
  },
  enquiryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  enquiryPropertyTitle: {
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
  enquiryPrice: {
    fontWeight: 'bold',
    color: '#22357C',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  enquiryLocation: {
    color: '#6B7280',
    marginLeft: 4,
  },
  enquiryDetails: {
    marginTop: 8,
    marginBottom: 12,
  },
  enquiryDetail: {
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

export default MyEnquiriesScreen;

