import React, { useRef, useState, useMemo, useEffect } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, FlatList, Dimensions, StyleSheet, Platform, TouchableOpacity, Text as RNText, Animated, Pressable } from 'react-native';
import { Text, Button, useTheme, Surface, IconButton, Card } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/AppNavigator';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import type { FlatList as RNFlatList } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import LogoWhite from '../../components/LogoWhite';
import OnboardingBackground from '../../components/OnboardingBackground';
import { FONTS } from '../../constants/fonts';

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Debug utility function
const debugLog = (action: string, data?: any) => {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    action,
    screen: 'OnboardingScreen',
    ...data,
  };
  console.log('🔵 [ONBOARDING DEBUG]', JSON.stringify(logData, null, 2));

  // Also log in a more readable format
  if (data) {
    console.log(`\n📱 [${timestamp}] ${action}\n📊 Data:`, data);
  } else {
    console.log(`\n📱 [${timestamp}] ${action}`);
  }
};

// Onboarding slides data
const slides = [
  {
    key: '1',
    title: 'Get professional guidance',
    description: 'Get expert help from real estate agents throughout your buying journey.',
  },
  {
    key: '2',
    title: 'Stay up to date',
    description: 'Stay updated on new listings and changes to the properties you love.',
  },
  {
    key: '3',
    title: 'Find the home for you',
    description: 'Browse homes for sale or rent and explore how they look inside and out.',
  },
];

const OnboardingScreen = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const flatListRef = useRef<RNFlatList<any>>(null);
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  
  // Animation values for smooth transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Listen to orientation changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      const isLandscape = window.width > window.height;
      debugLog('ORIENTATION_CHANGED', {
        previousDimensions: dimensions,
        newDimensions: window,
        orientation: isLandscape ? 'landscape' : 'portrait',
        currentIndex,
      });

      setDimensions(window);
      // Reset FlatList scroll position on orientation change
      if (flatListRef.current) {
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: currentIndex,
            animated: false,
          });
          debugLog('FLATLIST_RESET_AFTER_ROTATION', { index: currentIndex });
        }, 100);
      }
    });

    return () => subscription?.remove();
  }, [currentIndex, dimensions]);

  // Debug initial mount
  useEffect(() => {
    debugLog('SCREEN_MOUNTED', {
      initialDimensions: dimensions,
      orientation: dimensions.width > dimensions.height ? 'landscape' : 'portrait',
      currentIndex,
      totalSlides: slides.length,
    });
  }, []);

  // Calculate orientation
  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;

  // Responsive scaling functions - matching SplashScreen pattern
  const scale = (size: number) => {
    const baseWidth = 375; // Base width for portrait
    const scaleFactor = screenWidth / baseWidth;
    return size * Math.min(scaleFactor, 1.8);
  };

  const verticalScale = (size: number) => {
    const baseHeight = 812; // Base height for portrait
    const scaleFactor = screenHeight / baseHeight;
    return size * Math.min(scaleFactor, 1.8);
  };

  // Device type detection
  const isSmallDevice = screenWidth < 375;
  const isTablet = screenWidth >= 768 || (isLandscape && screenWidth >= 600);
  const isLargeTablet = screenWidth >= 1024;

  // Responsive values based on orientation and screen size
  const responsiveValues = useMemo(() => {
    const basePadding = isSmallDevice ? 16 : isTablet ? 24 : 20;
    const landscapePadding = isLandscape ? basePadding * 0.7 : basePadding;

    // Calculate button width first for use in buttonLeft calculation
    const calculatedButtonWidth = isLandscape ? scale(85) : scale(90);

    return {
      // Logo - responsive sizing
      logoWidth: scale(125.62), // Responsive width
      logoHeight: verticalScale(62), // Responsive height
      logoTop: Math.max(insets.top + verticalScale(20), verticalScale(52)), // Safe area aware
      logoLeft: scale(20), // Responsive left position

      // Buttons - positioned more to the right (only Skip button now)
      buttonTop: Math.max(insets.top + verticalScale(20), verticalScale(52)), // Safe area aware, same top as logo
      buttonLeft: screenWidth - calculatedButtonWidth - scale(20), // Right side alignment
      buttonWidth: calculatedButtonWidth, // Larger width - responsive
      actionButtonHeight: isLandscape ? scale(36) : scale(38), // Larger height - responsive
      buttonPaddingTop: isLandscape ? scale(8) : 10,
      buttonPaddingBottom: isLandscape ? scale(8) : 10,
      buttonPaddingLeft: isLandscape ? scale(14) : 16,
      buttonPaddingRight: isLandscape ? scale(14) : 16,
      buttonFontSize: isLandscape ? scale(12) : scale(13),

      // Text container - improved positioning
      textContainerBottom: isLandscape
        ? screenHeight * 0.18
        : isTablet
          ? screenHeight * 0.32
          : screenHeight * 0.28,
      textMaxWidth: isLandscape ? screenWidth * 0.65 : screenWidth * 0.92,
      horizontalPadding: landscapePadding,
      textContainerPadding: isLandscape ? verticalScale(16) : verticalScale(24),

      // Typography
      titleSize: isLandscape
        ? scale(20)
        : isTablet
          ? scale(32)
          : scale(24),
      descriptionSize: isLandscape
        ? scale(14)
        : isTablet
          ? scale(18)
          : scale(16),
      titleLineHeight: isLandscape ? 1.2 : 1.3,
      descriptionLineHeight: isLandscape ? 1.4 : 1.5,

      // Dots - oval/pill shape (increased size)
      dotsBottom: isLandscape
        ? screenHeight * 0.1
        : isTablet
          ? screenHeight * 0.2
          : screenHeight * 0.15,
      dotSize: isLandscape
        ? { width: scale(26), height: scale(8) } // Increased size for better visibility
        : isTablet
          ? { width: scale(28), height: scale(8) }
          : { width: scale(22), height: scale(8) },
      dotMargin: scale(8), // Increased spacing

      // Button container
      buttonContainerPadding: isLandscape
        ? verticalScale(12)
        : isTablet
          ? 24
          : 20,
      buttonHeight: isLandscape
        ? verticalScale(44)
        : isTablet
          ? verticalScale(56)
          : verticalScale(50),
      buttonBorderRadius: scale(10),
    };
  }, [
    screenWidth,
    screenHeight,
    isLandscape,
    isSmallDevice,
    isTablet,
    insets.top,
    insets.bottom,
    currentIndex, // Add currentIndex to dependencies to update button position
    slides.length, // Add slides.length for button calculation
  ]);

  const handleNext = () => {
    debugLog('GET_STARTED_BUTTON_CLICKED', {
      currentIndex,
      isLastSlide: currentIndex === slides.length - 1,
      slideTitle: slides[currentIndex]?.title,
    });

    if (currentIndex === slides.length - 1) {
      debugLog('NAVIGATE_TO_NEXT_SCREEN', {
        action: 'navigate',
        target: 'Welcome',
        fromSlide: currentIndex + 1,
      });
      // Navigate to Welcome screen
      navigation.navigate('Welcome');
    } else {
      const nextIndex = currentIndex + 1;
      debugLog('SCROLLING_TO_NEXT_SLIDE', {
        fromIndex: currentIndex,
        toIndex: nextIndex,
        slideTitle: slides[nextIndex]?.title,
      });
      // Use scrollToOffset instead of scrollToIndex for smoother scrolling
      flatListRef.current?.scrollToOffset({
        offset: nextIndex * screenWidth,
        animated: true,
      });
    }
  };

  const handleSkip = () => {
    debugLog('SKIP_BUTTON_CLICKED', {
      currentIndex,
      slideTitle: slides[currentIndex]?.title,
      totalSlides: slides.length,
      skippedSlides: slides.length - currentIndex - 1,
    });

    // On first 2 slides, navigate to last slide
    if (currentIndex < slides.length - 1) {
      const lastIndex = slides.length - 1;
      debugLog('SCROLLING_TO_LAST_SLIDE', {
        fromIndex: currentIndex,
        toIndex: lastIndex,
        slideTitle: slides[lastIndex]?.title,
      });
      // Scroll to last slide
      flatListRef.current?.scrollToOffset({
        offset: lastIndex * screenWidth,
        animated: true,
      });
      setCurrentIndex(lastIndex);
    }
  };


  const onScroll = (e: any) => {
    const scrollX = e.nativeEvent.contentOffset.x;
    const index = Math.round(scrollX / screenWidth);

    // Ensure index is within valid range
    const validIndex = Math.max(0, Math.min(index, slides.length - 1));

    if (validIndex !== currentIndex && validIndex >= 0 && validIndex < slides.length) {
      debugLog('SLIDE_CHANGED', {
        previousIndex: currentIndex,
        newIndex: validIndex,
        scrollX,
        screenWidth,
        slideTitle: slides[validIndex]?.title,
        progress: ((scrollX % screenWidth) / screenWidth) * 100,
      });
      setCurrentIndex(validIndex);
    }
  };

  // Debug when currentIndex changes
  useEffect(() => {
    if (currentIndex !== undefined) {
      debugLog('CURRENT_INDEX_UPDATED', {
        index: currentIndex,
        slideTitle: slides[currentIndex]?.title,
        isFirstSlide: currentIndex === 0,
        isLastSlide: currentIndex === slides.length - 1,
      });
      
      // Animate slide transition
      Animated.parallel([
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 0.7,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 0.95,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  }, [currentIndex]);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      {/* Background SVG */}
      <OnboardingBackground />

      {/* Dark overlay with gradient effect */}
      <View style={styles.overlay} />

      {/* Logo */}
      <View
        style={[
          styles.logoContainer,
          {
            top: responsiveValues.logoTop,
            left: responsiveValues.logoLeft,
            opacity: 1, // Exact specification
          },
        ]}
      >
        <LogoWhite
          width={responsiveValues.logoWidth}
          height={responsiveValues.logoHeight}
        />
      </View>

      {/* Buttons Container - React Native Paper */}
      <View
        style={[
          styles.topButtonsContainer,
          {
            top: responsiveValues.buttonTop,
            left: responsiveValues.buttonLeft,
          },
        ]}
      >
        {/* Skip button - shows on all slides except last */}
        {currentIndex !== slides.length - 1 && (
          <Surface
            style={[
              styles.actionButtonPaper,
              {
                width: responsiveValues.buttonWidth,
                height: responsiveValues.actionButtonHeight,
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                borderWidth: 1.5,
                borderColor: 'rgba(255, 255, 255, 0.3)',
              },
            ]}
            elevation={0}
          >
            <Pressable
              onPress={() => {
                debugLog('SKIP_BUTTON_PRESS_START');
                handleSkip();
              }}
              style={styles.actionButtonPressable}
              android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
            >
              <Text
                style={[
                  styles.actionButtonLabel,
                  {
                    fontSize: responsiveValues.buttonFontSize,
                    color: '#fff',
                  },
                ]}
              >
                Skip
              </Text>
            </Pressable>
          </Surface>
        )}
      </View>

      {/* FlatList for slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={true} // Ensure scrolling is enabled
        decelerationRate="fast" // Better scroll feel
        snapToInterval={screenWidth} // Snap to each slide
        snapToAlignment="start"
        bounces={false} // Disable bounce for better control
        scrollEventThrottle={16}
        nestedScrollEnabled={true} // Enable nested scrolling
        directionalLockEnabled={false} // Allow scrolling in both directions
        onScroll={onScroll}
        onScrollBeginDrag={(e) => {
          debugLog('SCROLL_BEGIN_DRAG', {
            contentOffset: e.nativeEvent.contentOffset,
            currentIndex,
          });
        }}
        onScrollEndDrag={(e) => {
          const scrollX = e.nativeEvent.contentOffset.x;
          const index = Math.round(scrollX / screenWidth);
          const validIndex = Math.max(0, Math.min(index, slides.length - 1));

          debugLog('SCROLL_END_DRAG', {
            contentOffset: e.nativeEvent.contentOffset,
            velocity: e.nativeEvent.velocity,
            calculatedIndex: validIndex,
          });

          // Update index on scroll end
          if (validIndex !== currentIndex && validIndex >= 0 && validIndex < slides.length) {
            setCurrentIndex(validIndex);
          }
        }}
        onMomentumScrollBegin={(e) => {
          debugLog('MOMENTUM_SCROLL_BEGIN', {
            contentOffset: e.nativeEvent.contentOffset,
          });
        }}
        onMomentumScrollEnd={(e) => {
          const scrollX = e.nativeEvent.contentOffset.x;
          const index = Math.round(scrollX / screenWidth);
          const validIndex = Math.max(0, Math.min(index, slides.length - 1));

          debugLog('MOMENTUM_SCROLL_END', {
            contentOffset: e.nativeEvent.contentOffset,
            finalIndex: validIndex,
          });

          // Ensure we're on the correct slide after momentum ends
          if (validIndex !== currentIndex && validIndex >= 0 && validIndex < slides.length) {
            setCurrentIndex(validIndex);
          }
        }}
        keyExtractor={(item) => item.key}
        getItemLayout={(data, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        initialScrollIndex={0}
        removeClippedSubviews={false} // Ensure all slides are accessible
        renderItem={({ item, index }) => (
          <View
            style={[styles.slide, { width: screenWidth }]}
            onTouchStart={() => {
              debugLog('SLIDE_TOUCH_START', {
                slideIndex: index,
                slideTitle: item.title,
              });
            }}
          >
            <Animated.View
              style={[
                styles.textContainer,
                {
                  bottom: responsiveValues.textContainerBottom,
                  paddingHorizontal: responsiveValues.horizontalPadding,
                  maxWidth: responsiveValues.textMaxWidth,
                  paddingVertical: responsiveValues.textContainerPadding,
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <Card
                style={styles.textCard}
                elevation={3}
                mode="elevated"
              >
                <Card.Content>
                  <Text
                    variant={
                      isLandscape
                        ? 'headlineSmall'
                        : isTablet
                          ? 'headlineLarge'
                          : 'headlineMedium'
                    }
                    style={[
                      styles.title,
                      {
                        fontSize: responsiveValues.titleSize,
                        lineHeight:
                          responsiveValues.titleSize *
                          responsiveValues.titleLineHeight,
                        marginBottom: verticalScale(16),
                        color: '#fff',
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    variant={
                      isLandscape
                        ? 'bodyMedium'
                        : isTablet
                          ? 'titleLarge'
                          : 'bodyLarge'
                    }
                    style={[
                      styles.description,
                      {
                        fontSize: responsiveValues.descriptionSize,
                        lineHeight:
                          responsiveValues.descriptionSize *
                          responsiveValues.descriptionLineHeight,
                        color: '#fff',
                      },
                    ]}
                  >
                    {item.description}
                  </Text>
                </Card.Content>
              </Card>
            </Animated.View>
          </View>
        )}
      />

      {/* Indicators */}
      <View
        style={[
          styles.dots,
          {
            bottom: responsiveValues.dotsBottom,
          },
        ]}
      >
        {slides.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => {
              debugLog('DOT_CLICKED', {
                dotIndex: i,
                currentIndex,
                slideTitle: slides[i]?.title,
              });
              // Scroll to the selected slide
              flatListRef.current?.scrollToOffset({
                offset: i * screenWidth,
                animated: true,
              });
              // Update current index immediately for better UX
              setCurrentIndex(i);
            }}
            activeOpacity={0.7}
            style={{
              marginHorizontal: responsiveValues.dotMargin,
            }}
          >
            <View
              style={[
                styles.dot,
                responsiveValues.dotSize,
                {
                  backgroundColor:
                    currentIndex === i ? '#fff' : 'rgba(255,255,255,0.3)', // White for active, semi-transparent for inactive
                },
              ]}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Get Started Button - Enhanced with Paper */}
      <View
        style={[
          styles.buttonContainer,
          {
            paddingBottom: Math.max(insets.bottom + responsiveValues.buttonContainerPadding, responsiveValues.buttonContainerPadding),
            paddingHorizontal: responsiveValues.horizontalPadding,
          },
        ]}
      >
        <Button
          mode="contained"
          onPress={() => {
            debugLog('GET_STARTED_BUTTON_PRESS_START');
            handleNext();
          }}
          onPressIn={() => {
            debugLog('GET_STARTED_BUTTON_PRESS_IN', {
              buttonHeight: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
            });
          }}
          onPressOut={() => {
            debugLog('GET_STARTED_BUTTON_PRESS_OUT');
          }}
          style={[
            styles.button,
            {
              borderRadius: responsiveValues.buttonBorderRadius,
              minHeight: responsiveValues.buttonHeight,
            },
          ]}
          contentStyle={[
            styles.buttonContent,
            {
              paddingVertical: isLandscape ? verticalScale(6) : isTablet ? verticalScale(10) : verticalScale(8),
            },
          ]}
          buttonColor={theme.colors.primary || "#8EC641"}
          labelStyle={[
            styles.buttonText,
            {
              fontSize: isLandscape
                ? scale(14)
                : isTablet
                  ? scale(18)
                  : scale(16),
              fontWeight: 'bold',
              letterSpacing: 0.5,
            },
          ]}
        >
          Get Started
        </Button>
      </View>

      {/* Bottom Overlay with gradient */}
      <View
        style={[
          styles.bottomOverlay,
          {
            height: isLandscape ? verticalScale(80) : verticalScale(150),
            paddingBottom: insets.bottom,
          },
        ]}
      />
    </SafeAreaView>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    zIndex: 1,
  },
  logoContainer: {
    position: 'absolute',
    zIndex: 3,
  },
  topButtonsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 4,
    gap: 10,
  },
  actionButton: {
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
    overflow: 'hidden',
  },
  actionButtonPaper: {
    borderRadius: 50,
    borderWidth: 1.5,
    overflow: 'hidden',
    minWidth: 0,
    minHeight: 0,
  },
  actionButtonPressable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionButtonContent: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  actionButtonLabel: {
    fontFamily: FONTS.BUTTON,
    fontWeight: '600',
    letterSpacing: 0.3,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  actionButtonText: {
    fontFamily: FONTS.BUTTON,
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 0.3,
    color: '#fff',
    textAlign: 'center',
    includeFontPadding: false,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  slide: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    position: 'absolute',
    width: '100%',
    zIndex: 2,
    alignSelf: 'center',
  },
  textSurface: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 16,
    padding: 20,
  },
  textCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 16,
  },
  title: {
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
    letterSpacing: 0.3,
  },
  description: {
    fontWeight: '400',
    opacity: 0.98,
    textShadowColor: 'rgba(0, 0, 0, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 0.1,
  },
  dots: {
    flexDirection: 'row',
    alignSelf: 'center',
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
  },
  dot: {
    borderRadius: 20,
    // Smooth transition animation
    shadowColor: '#fff',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  button: {
    width: '100%',
    shadowColor: '#8EC641',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 0,
  },
  buttonContent: {
    paddingHorizontal: 16,
  },
  buttonText: {
    color: '#fff',
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1,
  },
});
