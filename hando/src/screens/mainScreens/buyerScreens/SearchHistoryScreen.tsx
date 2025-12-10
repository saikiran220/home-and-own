/**
 * SearchHistoryScreen - Search History Management Screen
 * 
 * Features:
 * - List of previous searches
 * - Grouped by date (Today, Previous Searches)
 * - Clear history functionality
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module SearchHistoryScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Alert,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
  Card,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ConfirmDialog from '../../../components/ConfirmDialog';
import EmptyState from '../../../components/EmptyState';

type SearchHistoryNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

interface SearchItem {
  id: string;
  query: string;
  location: string;
  priceRange: string;
  filters: string;
  timestamp: string;
}

const SearchHistoryScreen = () => {
  const navigation = useNavigation<SearchHistoryNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [searchHistory, setSearchHistory] = useState<SearchItem[]>([]);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  const loadSearchHistory = async () => {
    try {
      const historyJson = await AsyncStorage.getItem('search_history');
      if (historyJson) {
        const history = JSON.parse(historyJson);
        setSearchHistory(history);
      }
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const handleClearHistory = () => {
    setShowClearDialog(true);
  };

  const confirmClearHistory = async () => {
    try {
      await AsyncStorage.removeItem('search_history');
      setSearchHistory([]);
      setShowClearDialog(false);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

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
      sectionTitleFontSize: scaleValue(16) * fontMultiplier,
      itemTitleFontSize: scaleValue(14) * fontMultiplier,
      itemSubtitleFontSize: scaleValue(12) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const today = new Date().toDateString();
  const todaySearches = searchHistory.filter((item) => {
    const itemDate = new Date(item.timestamp).toDateString();
    return itemDate === today;
  });
  const previousSearches = searchHistory.filter((item) => {
    const itemDate = new Date(item.timestamp).toDateString();
    return itemDate !== today;
  });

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
            Search History
          </Text>
          <IconButton
            icon="delete-outline"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleClearHistory}
          />
        </View>
      </Surface>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, responsiveValues.spacingLg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {todaySearches.length > 0 && (
            <View style={styles.section}>
              <Text
                variant="titleMedium"
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: '#22357C',
                    fontFamily: FONTS.BUTTON,
                    marginBottom: responsiveValues.spacingSm,
                  },
                ]}
              >
                Today
              </Text>
              {todaySearches.map((item) => (
                <Card
                  key={item.id}
                  style={[styles.searchCard, { marginBottom: responsiveValues.spacingSm }]}
                  elevation={1}
                >
                  <Card.Content>
                    <Text
                      variant="titleMedium"
                      style={[
                        styles.searchTitle,
                        {
                          fontSize: responsiveValues.itemTitleFontSize,
                          fontFamily: FONTS.HEADING,
                        },
                      ]}
                    >
                      {item.query}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={[
                        styles.searchSubtitle,
                        {
                          fontSize: responsiveValues.itemSubtitleFontSize,
                          fontFamily: FONTS.BODY,
                          marginTop: responsiveValues.spacingXs,
                        },
                      ]}
                    >
                      {item.location} - {item.priceRange} - {item.filters}
                    </Text>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}

          {previousSearches.length > 0 && (
            <View style={styles.section}>
              <Text
                variant="titleMedium"
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: '#22357C',
                    fontFamily: FONTS.BUTTON,
                    marginTop: responsiveValues.spacingLg,
                    marginBottom: responsiveValues.spacingSm,
                  },
                ]}
              >
                Previous Searches
              </Text>
              {previousSearches.map((item) => (
                <Card
                  key={item.id}
                  style={[styles.searchCard, { marginBottom: responsiveValues.spacingSm }]}
                  elevation={1}
                >
                  <Card.Content>
                    <Text
                      variant="titleMedium"
                      style={[
                        styles.searchTitle,
                        {
                          fontSize: responsiveValues.itemTitleFontSize,
                          fontFamily: FONTS.HEADING,
                        },
                      ]}
                    >
                      {item.query}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={[
                        styles.searchSubtitle,
                        {
                          fontSize: responsiveValues.itemSubtitleFontSize,
                          fontFamily: FONTS.BODY,
                          marginTop: responsiveValues.spacingXs,
                        },
                      ]}
                    >
                      {item.location} - {item.priceRange} - {item.filters}
                    </Text>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}

          {searchHistory.length === 0 && (
            <EmptyState
              icon="history"
              iconSize={80}
              title="No search history"
              message="Your recent searches will appear here"
              titleFontSize={responsiveValues.sectionTitleFontSize}
              messageFontSize={responsiveValues.itemSubtitleFontSize}
            />
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showClearDialog}
        title="Clear History"
        message="Are you sure you want to clear all search history? This action cannot be undone."
        confirmText="Clear"
        cancelText="Cancel"
        confirmColor="#FF0000"
        onConfirm={confirmClearHistory}
        onCancel={() => setShowClearDialog(false)}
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
  headerTitle: {
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    marginTop: -18,
    paddingTop: 18,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
  },
  searchCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  searchTitle: {
    fontWeight: 'bold',
  },
  searchSubtitle: {
    color: '#6B7280',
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
});

export default SearchHistoryScreen;

