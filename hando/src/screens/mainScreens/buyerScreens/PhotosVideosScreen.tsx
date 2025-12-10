/**
 * PhotosVideosScreen - Photos and Videos Gallery View
 * 
 * Displays all photos and videos from the database in separate sections
 * 
 * @module PhotosVideosScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
  Modal,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useProperty } from '../../../hooks/useProperty';
import { FONTS } from '../../../constants/fonts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type PhotosVideosNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FALLBACK_IMAGE: 'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?w=400',
  TYPOGRAPHY: {
    FONT_SIZES: {
      HEADLINE_MEDIUM: 24,
      TITLE_MEDIUM: 18,
      BODY_LARGE: 16,
      BODY_MEDIUM: 15,
      BODY_SMALL: 14,
    },
  },
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PhotosVideosScreen: React.FC = () => {
  const navigation = useNavigation<PhotosVideosNavProp>();
  const route = useRoute();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { propertyId } = route.params as { propertyId: string };
  
  const { property, loading, error } = useProperty(propertyId);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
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

  // Extract images from property
  const allImages = useMemo(() => {
    if (!property?.images || property.images.length === 0) {
      return [CONSTANTS.FALLBACK_IMAGE];
    }
    return property.images;
  }, [property]);

  // For now, videos are empty array - can be extended when backend supports videos
  const videos = useMemo(() => {
    // If backend has a videos field, use it here
    // For now, return empty array
    return [];
  }, [property]);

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
    const numColumns = isLandscape ? 4 : 3;
    const imageSize = (screenWidth - scale(48)) / numColumns;
    
    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScale(insets.top + 16)),
      headerIconSize: scale(24),
      headerTitleFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      sectionTitleFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM) * fontMultiplier,
      bodyFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      paddingHorizontal: scale(16),
      paddingTop: verticalScale(24),
      paddingBottom: verticalScale(32),
      imageSize,
      numColumns,
      modalIconSize: scale(24),
      modalNavIconSize: scale(32),
      modalCounterFontSize: scale(CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_MEDIUM) * fontMultiplier,
      badgeIconSize: scale(12),
      videoPlayIconSize: scale(48),
    };
  }, [insets.top, scale, verticalScale, isLandscape, screenWidth]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleImagePress = useCallback((index: number) => {
    setSelectedImageIndex(index);
    setModalVisible(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    setSelectedImageIndex(null);
  }, []);

  const handlePreviousImage = useCallback(() => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1);
    }
  }, [selectedImageIndex]);

  const handleNextImage = useCallback(() => {
    if (selectedImageIndex !== null && selectedImageIndex < allImages.length - 1) {
      setSelectedImageIndex(selectedImageIndex + 1);
    }
  }, [selectedImageIndex, allImages.length]);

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
          <Text style={[styles.loadingText, { fontSize: responsiveValues.bodyFontSize }]}>Loading photos...</Text>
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
          <Icon name="alert-circle-outline" size={responsiveValues.headerIconSize * 2} color="#999999" />
          <Text style={[styles.errorText, { fontSize: responsiveValues.bodyFontSize }]}>
            {error || 'Failed to load photos and videos'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <Surface style={[styles.header, { paddingTop: responsiveValues.headerPaddingTop }]} elevation={0}>
        <IconButton
          icon="chevron-left"
          iconColor="#1A1A1A"
          size={responsiveValues.headerIconSize}
          style={styles.backButton}
          onPress={handleBackPress}
        />
        <Text
          variant="headlineMedium"
          style={[
            styles.headerTitle,
            { fontSize: responsiveValues.headerTitleFontSize },
          ]}
        >
          Photos & Videos
        </Text>
        <View style={styles.headerSpacer} />
      </Surface>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Photos Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              variant="headlineMedium"
              style={[
                styles.sectionTitle,
                { fontSize: responsiveValues.sectionTitleFontSize },
              ]}
            >
              Photos
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.sectionCount,
                { fontSize: responsiveValues.bodyFontSize },
              ]}
            >
              {allImages.length} {allImages.length === 1 ? 'photo' : 'photos'}
            </Text>
          </View>

          <FlatList
            data={allImages}
            numColumns={responsiveValues.numColumns}
            scrollEnabled={false}
            keyExtractor={(item, index) => `photo-${index}`}
            contentContainerStyle={styles.photosGrid}
            renderItem={({ item, index }) => (
              <Pressable
                style={[styles.photoItem, { width: responsiveValues.imageSize, height: responsiveValues.imageSize }]}
                onPress={() => handleImagePress(index)}
              >
                <Image
                  source={{ uri: item }}
                  style={styles.photoImage}
                  resizeMode="cover"
                />
                {index === 0 && (
                  <View style={styles.photoBadge}>
                    <Icon name="star" size={responsiveValues.badgeIconSize} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            )}
          />
        </View>

        {/* Videos Section - Only show if videos exist */}
        {videos.length > 0 && (
          <View style={[styles.section, styles.firstSection]}>
            <View style={styles.sectionHeader}>
              <Text
                variant="headlineMedium"
                style={[
                  styles.sectionTitle,
                  { fontSize: responsiveValues.sectionTitleFontSize },
                ]}
              >
                Videos
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.sectionCount,
                  { fontSize: responsiveValues.bodyFontSize },
                ]}
              >
                {videos.length} {videos.length === 1 ? 'video' : 'videos'}
              </Text>
            </View>

            <FlatList
              data={videos}
              scrollEnabled={false}
              keyExtractor={(item, index) => `video-${index}`}
              contentContainerStyle={styles.videosList}
              renderItem={({ item, index }) => (
                <Pressable style={styles.videoItem}>
                  <Image
                    source={{ uri: item.thumbnail || CONSTANTS.FALLBACK_IMAGE }}
                    style={styles.videoThumbnail}
                    resizeMode="cover"
                  />
                  <View style={styles.videoOverlay}>
                    <Icon name="play-circle" size={responsiveValues.videoPlayIconSize} color="#FFFFFF" />
                  </View>
                  <View style={styles.videoInfo}>
                    <Text variant="bodyMedium" style={styles.videoTitle}>
                      Video {index + 1}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          </View>
        )}
      </ScrollView>

      {/* Full Screen Image Modal */}
      <Modal
        visible={modalVisible}
        onDismiss={handleCloseModal}
        contentContainerStyle={styles.modalContainer}
      >
        {selectedImageIndex !== null && (
          <>
            <View style={styles.modalHeader}>
              <IconButton
                icon="close"
                iconColor="#FFFFFF"
                size={responsiveValues.modalIconSize}
                onPress={handleCloseModal}
              />
              <Text style={[styles.modalCounter, { fontSize: responsiveValues.modalCounterFontSize }]}>
                {selectedImageIndex + 1} / {allImages.length}
              </Text>
              <View style={styles.modalHeaderSpacer} />
            </View>
            <Image
              source={{ uri: allImages[selectedImageIndex] }}
              style={styles.modalImage}
              resizeMode="contain"
            />
            {selectedImageIndex > 0 && (
              <Pressable style={styles.modalNavButtonLeft} onPress={handlePreviousImage}>
                <Icon name="chevron-left" size={responsiveValues.modalNavIconSize} color="#FFFFFF" />
              </Pressable>
            )}
            {selectedImageIndex < allImages.length - 1 && (
              <Pressable style={styles.modalNavButtonRight} onPress={handleNextImage}>
                <Icon name="chevron-right" size={responsiveValues.modalNavIconSize} color="#FFFFFF" />
              </Pressable>
            )}
          </>
        )}
      </Modal>
    </SafeAreaView>
  );
};

export default PhotosVideosScreen;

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
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    margin: 0,
  },
  headerTitle: {
    flex: 1,
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM,
    marginLeft: 8,
  },
  headerSpacer: {
    width: 48,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  firstSection: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.HEADLINE_MEDIUM,
    letterSpacing: 0.3,
  },
  sectionCount: {
    fontFamily: FONTS.LABEL,
    color: '#999999',
    fontSize: CONSTANTS.TYPOGRAPHY.FONT_SIZES.BODY_SMALL,
  },
  photosGrid: {
    gap: 12,
  },
  photoItem: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  photoBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  videosList: {
    gap: 16,
  },
  videoItem: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
    marginBottom: 16,
  },
  videoThumbnail: {
    width: '100%',
    height: 200,
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    padding: 16,
  },
  videoTitle: {
    fontFamily: FONTS.BUTTON,
    color: '#1A1A1A',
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  modalHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
    zIndex: 10,
  },
  modalCounter: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONTS.BUTTON,
    color: '#FFFFFF',
    fontSize: 16,
  },
  modalHeaderSpacer: {
    width: 48,
  },
  modalImage: {
    width: '100%',
    height: '100%',
  },
  modalNavButtonLeft: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -24 }],
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 24,
    padding: 8,
  },
  modalNavButtonRight: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -24 }],
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 24,
    padding: 8,
  },
});

