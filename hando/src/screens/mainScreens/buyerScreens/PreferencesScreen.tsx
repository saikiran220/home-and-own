/**
 * PreferencesScreen - Preferences/Filters Screen
 * 
 * Features:
 * - Property search preferences
 * - Location, property type, budget, size filters
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module PreferencesScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
  Card,
  TextInput,
  Button,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';

type PreferencesNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const PreferencesScreen = () => {
  const navigation = useNavigation<PreferencesNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedTab, setSelectedTab] = useState<'buy' | 'rent' | 'new'>('buy');
  const [selectedPropertyType, setSelectedPropertyType] = useState<'apartment' | 'flat' | 'house'>('apartment');
  const [selectedBedrooms, setSelectedBedrooms] = useState<number>(2);
  const [location, setLocation] = useState('Hyderabad');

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
      headerIconSize: scaleValue(24),
      tabFontSize: scaleValue(14) * fontMultiplier,
      tabHeight: verticalScaleValue(44),
      cardTitleFontSize: scaleValue(16) * fontMultiplier,
      labelFontSize: scaleValue(14) * fontMultiplier,
      buttonFontSize: scaleValue(14) * fontMultiplier,
      buttonHeight: verticalScaleValue(44),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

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
          <Text
            variant="titleLarge"
            style={[
              styles.headerTitle,
              {
                fontSize: responsiveValues.headerTitleFontSize,
                color: '#FFFFFF',
                fontFamily: FONTS.HEADING,
              },
            ]}
          >
            Preferences
          </Text>
          <IconButton
            icon="pencil"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={() => {}}
          />
        </View>
      </Surface>

      <View style={styles.tabsContainer}>
        <Pressable
          style={[
            styles.tab,
            selectedTab === 'buy' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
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
        <Pressable
          style={[
            styles.tab,
            selectedTab === 'new' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
            },
          ]}
          onPress={() => setSelectedTab('new')}
        >
          <Icon name="office-building" size={responsiveValues.tabFontSize} color={selectedTab === 'new' ? '#FFFFFF' : '#22357C'} />
          <Text
            style={[
              styles.tabText,
              {
                fontSize: responsiveValues.tabFontSize,
                color: selectedTab === 'new' ? '#FFFFFF' : '#22357C',
                fontFamily: FONTS.BUTTON,
                marginLeft: responsiveValues.spacingXs,
              },
            ]}
          >
            New Projects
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
        <View style={styles.content}>
          <Card style={styles.filterCard} elevation={1}>
            <Card.Content>
              <Text
                variant="titleMedium"
                style={[
                  styles.cardTitle,
                  {
                    fontSize: responsiveValues.cardTitleFontSize,
                    fontFamily: FONTS.HEADING,
                    marginBottom: responsiveValues.spacingMd,
                  },
                ]}
              >
                You are searching in {location}.
              </Text>
              <View style={styles.locationTag}>
                <Text style={styles.locationTagText}>{location}</Text>
                <Icon name="close" size={16} color="#22357C" />
              </View>
              <Pressable style={styles.addLocalityButton}>
                <Icon name="plus" size={16} color="#22357C" />
                <Text style={styles.addLocalityText}>Add locality</Text>
              </Pressable>
              <Pressable style={styles.currentLocationButton}>
                <Icon name="crosshairs-gps" size={16} color="#22357C" />
                <Text style={styles.currentLocationText}>Use my current location</Text>
              </Pressable>
            </Card.Content>
          </Card>

          <Card style={styles.filterCard} elevation={1}>
            <Card.Content>
              <Text
                variant="titleMedium"
                style={[
                  styles.cardTitle,
                  {
                    fontSize: responsiveValues.cardTitleFontSize,
                    fontFamily: FONTS.HEADING,
                    marginBottom: responsiveValues.spacingMd,
                  },
                ]}
              >
                Property Type
              </Text>
              <View style={styles.propertyTypeRow}>
                {(['apartment', 'flat', 'house'] as const).map((type) => (
                  <Pressable
                    key={type}
                    style={[
                      styles.propertyTypeButton,
                      selectedPropertyType === type && styles.propertyTypeButtonActive,
                    ]}
                    onPress={() => setSelectedPropertyType(type)}
                  >
                    <Icon
                      name={type === 'house' ? 'home' : 'office-building'}
                      size={20}
                      color={selectedPropertyType === type ? '#FFFFFF' : '#22357C'}
                    />
                    <Text
                      style={[
                        styles.propertyTypeText,
                        {
                          fontSize: responsiveValues.buttonFontSize,
                          color: selectedPropertyType === type ? '#FFFFFF' : '#22357C',
                          fontFamily: FONTS.BUTTON,
                        },
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.filterCard} elevation={1}>
            <Card.Content>
              <Text
                variant="titleMedium"
                style={[
                  styles.cardTitle,
                  {
                    fontSize: responsiveValues.cardTitleFontSize,
                    fontFamily: FONTS.HEADING,
                    marginBottom: responsiveValues.spacingMd,
                  },
                ]}
              >
                No of Bedrooms
              </Text>
              <View style={styles.bedroomRow}>
                {[1, 2, 3, 4].map((num) => (
                  <Pressable
                    key={num}
                    style={[
                      styles.bedroomButton,
                      selectedBedrooms === num && styles.bedroomButtonActive,
                    ]}
                    onPress={() => setSelectedBedrooms(num)}
                  >
                    <Text
                      style={[
                        styles.bedroomText,
                        {
                          fontSize: responsiveValues.buttonFontSize,
                          color: selectedBedrooms === num ? '#22357C' : '#6B7280',
                          fontFamily: FONTS.BUTTON,
                        },
                      ]}
                    >
                      + {num} BHK
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Card.Content>
          </Card>

          <Button
            mode="contained"
            onPress={() => {
              // TODO: Save preferences
              navigation.goBack();
            }}
            style={[
              styles.saveButton,
              {
                height: responsiveValues.buttonHeight,
                marginTop: responsiveValues.spacingLg,
              },
            ]}
            contentStyle={{
              height: responsiveValues.buttonHeight,
            }}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
            }}
          >
            Save
          </Button>
        </View>
      </ScrollView>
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
  headerTitle: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#22357C',
  },
  tabActive: {
    backgroundColor: '#22357C',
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
  content: {
    paddingBottom: 16,
  },
  filterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontWeight: 'bold',
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  locationTagText: {
    color: '#22357C',
    marginRight: 8,
    fontWeight: '500',
  },
  addLocalityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  addLocalityText: {
    color: '#22357C',
    marginLeft: 8,
    fontWeight: '500',
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  currentLocationText: {
    color: '#22357C',
    marginLeft: 8,
    fontWeight: '500',
  },
  propertyTypeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  propertyTypeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  propertyTypeButtonActive: {
    backgroundColor: '#22357C',
    borderColor: '#22357C',
  },
  propertyTypeText: {
    marginLeft: 4,
    fontWeight: '500',
  },
  bedroomRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bedroomButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  bedroomButtonActive: {
    borderColor: '#22357C',
    borderWidth: 2,
  },
  bedroomText: {
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#8EC641',
  },
});

export default PreferencesScreen;

