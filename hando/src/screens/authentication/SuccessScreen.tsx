import React, { useState, useEffect, useMemo } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions, Animated } from 'react-native';
import { Text, Button, useTheme, Surface, Card } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../constants/fonts';

type SuccessNavProp = NativeStackNavigationProp<RootStackParamList>;

interface SuccessScreenParams {
  role?: 'buyer' | 'seller' | 'agent';
  action?: 'login' | 'signup';
}

const SuccessScreen = () => {
  const navigation = useNavigation<SuccessNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const routeParams = route.params as SuccessScreenParams | undefined;
  const role = routeParams?.role || 'buyer';
  const action = routeParams?.action || 'signup';

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    // Animate success icon
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Calculate orientation and screen dimensions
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

  // Responsive values using React Native Paper patterns
  const responsiveValues = useMemo(() => {
    const baseWidth = isLandscape ? 812 : 375;
    const baseHeight = isLandscape ? 375 : 812;
    const scaleFactor = screenWidth / baseWidth;
    const verticalScaleFactor = screenHeight / baseHeight;

    const scaleValue = (size: number) => size * Math.min(scaleFactor, 1.8);
    const verticalScaleValue = (size: number) => size * Math.min(verticalScaleFactor, 1.8);

    return {
      iconSize: isLandscape
        ? scaleValue(80)
        : isSmallDevice
          ? scaleValue(80)
          : isTablet
            ? scaleValue(120)
            : scaleValue(100),
      titleFontSize: isLandscape
        ? scaleValue(24)
        : isSmallDevice
          ? scaleValue(24)
          : isTablet
            ? scaleValue(36)
            : scaleValue(28),
      subtitleFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(20)
            : scaleValue(16),
      descriptionFontSize: isLandscape
        ? scaleValue(13)
        : isSmallDevice
          ? scaleValue(13)
          : isTablet
            ? scaleValue(18)
            : scaleValue(15),
      cardPadding: scaleValue(isTablet ? 32 : 24),
      cardBorderRadius: scaleValue(16),
      buttonHeight: verticalScaleValue(52),
      buttonBorderRadius: scaleValue(10),
      buttonFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      iconContainerSize: isLandscape
        ? scaleValue(140)
        : isSmallDevice
          ? scaleValue(140)
          : isTablet
            ? scaleValue(200)
            : scaleValue(180),
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet]);

  // Role-specific content
  const getRoleContent = () => {
    switch (role) {
      case 'buyer':
        return {
          title: action === 'signup' ? 'Welcome to Home & Own!' : 'Welcome Back!',
          subtitle: action === 'signup' ? 'Your account has been created successfully' : 'You have successfully logged in',
          description: 'Start exploring properties and find your dream home. Browse listings, save favorites, and connect with verified sellers.',
          icon: 'home-check',
          benefits: [
            'Browse unlimited property listings',
            'Save your favorite properties',
            'Connect with verified sellers',
            'Get property recommendations',
            'Schedule property viewings',
          ],
        };
      case 'seller':
        return {
          title: action === 'signup' ? 'Welcome, Seller!' : 'Welcome Back, Seller!',
          subtitle: action === 'signup' ? 'Your seller account is ready' : 'You have successfully logged in',
          description: 'Start listing your properties and reach potential buyers. Manage your listings, track inquiries, and grow your business.',
          icon: 'home-city',
          benefits: [
            'List unlimited properties for free',
            'Access to verified buyers',
            'Professional property management tools',
            'Market insights and analytics',
            'Dedicated seller support',
          ],
        };
      case 'agent':
        return {
          title: action === 'signup' ? 'Welcome, Agent!' : 'Welcome Back, Agent!',
          subtitle: action === 'signup' ? 'Your agent account is ready' : 'You have successfully logged in',
          description: 'Start connecting buyers and sellers. Access qualified leads, manage your clients, and grow your real estate business.',
          icon: 'account-tie',
          benefits: [
            'Access to qualified leads',
            'Professional agent dashboard',
            'Commission tracking',
            'Marketing support',
            'Training programs',
          ],
        };
      default:
        return {
          title: 'Success!',
          subtitle: 'Your account is ready',
          description: 'Welcome to Home & Own',
          icon: 'check-circle',
          benefits: [],
        };
    }
  };

  const content = getRoleContent();

  const handleContinue = () => {
    // Navigate to appropriate home screen based on role (normalize case)
    const normalizedRole = role?.toLowerCase();
    if (normalizedRole === 'buyer') {
      navigation.navigate('BuyerHome');
    } else if (normalizedRole === 'seller') {
      navigation.navigate('PropertyUpload');
    } else if (normalizedRole === 'agent') {
      navigation.navigate('AgentHome');
    } else {
      // Fallback to buyer home for default case
      console.warn(`[SuccessScreen] Unknown role: ${role}, defaulting to BuyerHome`);
      navigation.navigate('BuyerHome');
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
      edges={['top', 'bottom']}
    >
      <View style={styles.content}>
        {/* Success Icon */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              width: responsiveValues.iconContainerSize,
              height: responsiveValues.iconContainerSize,
              borderRadius: responsiveValues.iconContainerSize / 2,
              backgroundColor: theme.colors.primaryContainer,
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <Icon
            name={content.icon}
            size={responsiveValues.iconSize}
            color={theme.colors.primary}
          />
        </Animated.View>

        {/* Success Check Icon Overlay */}
        <Animated.View
          style={[
            styles.checkIconContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: fadeAnim,
            },
          ]}
        >
          <View
            style={[
              styles.checkIconCircle,
              {
                backgroundColor: theme.colors.primary,
                width: scale(40),
                height: scale(40),
                borderRadius: scale(20),
              },
            ]}
          >
            <Icon name="check" size={scale(24)} color="#FFFFFF" />
          </View>
        </Animated.View>

        {/* Title */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          <Text
            variant={isTablet ? 'headlineLarge' : isLandscape ? 'headlineSmall' : 'headlineMedium'}
            style={[
              styles.title,
              {
                fontSize: responsiveValues.titleFontSize,
                color: theme.colors.onSurface,
                marginTop: verticalScale(24),
                marginBottom: verticalScale(8),
                fontFamily: FONTS.HEADING,
                textAlign: 'center',
              },
            ]}
          >
            {content.title}
          </Text>

          {/* Subtitle */}
          <Text
            variant={isTablet ? 'titleLarge' : isLandscape ? 'bodyMedium' : 'bodyLarge'}
            style={[
              styles.subtitle,
              {
                fontSize: responsiveValues.subtitleFontSize,
                color: theme.colors.onSurfaceVariant,
                marginBottom: verticalScale(16),
                fontFamily: FONTS.LABEL,
                textAlign: 'center',
              },
            ]}
          >
            {content.subtitle}
          </Text>

          {/* Description */}
          <Text
            variant={isTablet ? 'bodyLarge' : isLandscape ? 'bodyMedium' : 'bodyMedium'}
            style={[
              styles.description,
              {
                fontSize: responsiveValues.descriptionFontSize,
                color: theme.colors.onSurfaceVariant,
                marginBottom: verticalScale(24),
                fontFamily: FONTS.BODY,
                textAlign: 'center',
                lineHeight: responsiveValues.descriptionFontSize * 1.5,
              },
            ]}
          >
            {content.description}
          </Text>
        </Animated.View>

        {/* Benefits Card */}
        {content.benefits.length > 0 && (
          <Animated.View
            style={[
              styles.cardContainer,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <Card
              style={[
                styles.benefitsCard,
                {
                  padding: responsiveValues.cardPadding,
                  borderRadius: responsiveValues.cardBorderRadius,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              elevation={2}
            >
              <Text
                variant={isTablet ? 'titleLarge' : isLandscape ? 'bodyLarge' : 'titleMedium'}
                style={[
                  styles.benefitsTitle,
                  {
                    fontSize: responsiveValues.subtitleFontSize,
                    color: theme.colors.primary,
                    marginBottom: verticalScale(16),
                    fontFamily: FONTS.BUTTON,
                    textAlign: 'center',
                  },
                ]}
              >
                What you can do:
              </Text>
              {content.benefits.map((benefit, index) => (
                <View key={index} style={styles.benefitItem}>
                  <Icon
                    name="check-circle"
                    size={scale(20)}
                    color={theme.colors.primary}
                    style={styles.benefitIcon}
                  />
                  <Text
                    variant={isTablet ? 'bodyLarge' : isLandscape ? 'bodyMedium' : 'bodyMedium'}
                    style={[
                      styles.benefitText,
                      {
                        fontSize: responsiveValues.descriptionFontSize,
                        color: theme.colors.onSurface,
                        flex: 1,
                        fontFamily: FONTS.BODY,
                        lineHeight: responsiveValues.descriptionFontSize * 1.4,
                      },
                    ]}
                  >
                    {benefit}
                  </Text>
                </View>
              ))}
            </Card>
          </Animated.View>
        )}

        {/* Continue Button */}
        <Animated.View
          style={[
            styles.buttonContainer,
            {
              opacity: fadeAnim,
              paddingBottom: Math.max(insets.bottom, verticalScale(20)),
            },
          ]}
        >
          <Button
            mode="contained"
            onPress={handleContinue}
            buttonColor={theme.colors.primary}
            style={[
              styles.continueButton,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
              },
            ]}
            contentStyle={{
              paddingVertical: isTablet ? 12 : 8,
            }}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
            }}
          >
            Continue
          </Button>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default SuccessScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkIconContainer: {
    position: 'absolute',
    bottom: -20,
    right: '50%',
    marginRight: -20,
  },
  checkIconCircle: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  textContainer: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
  },
  subtitle: {
    fontWeight: '500',
  },
  description: {
    paddingHorizontal: 20,
  },
  cardContainer: {
    width: '100%',
    marginTop: 8,
    marginBottom: 24,
  },
  benefitsCard: {
    width: '100%',
  },
  benefitsTitle: {
    fontWeight: '600',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  benefitIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  benefitText: {
    flex: 1,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 24,
  },
  continueButton: {
    width: '100%',
  },
});

