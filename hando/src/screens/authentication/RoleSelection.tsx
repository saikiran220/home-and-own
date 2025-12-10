import React, { useState, useEffect, useMemo, useRef } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions, ScrollView, Pressable, Animated } from 'react-native';
import {
  Text,
  Card,
  useTheme,
  Surface,
  Button,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS } from '../../constants/fonts';

// SVG imports removed - using react-native-vector-icons instead
// import BuyerIcon from '../assets/roleSelection/buyer.svg';
// import SellerIcon from '../assets/roleSelection/seller.svg';
// import AgentIcon from '../assets/roleSelection/agent.svg';
// import BackIcon from '../assets/commonIcons/backIcon.svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { IconButton } from 'react-native-paper';

type RoleSelectionNavProp = NativeStackNavigationProp<RootStackParamList>;

interface RoleOption {
  id: string;
  title: string;
  description: string;
  iconName: string; // Changed from icon component to icon name string
  userType: string;
}

const RoleSelection = () => {
  const navigation = useNavigation<RoleSelectionNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [pressedCard, setPressedCard] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  
  // Role options data
  const roles: RoleOption[] = useMemo(() => [
    {
      id: 'buyer',
      title: 'Buyer',
      description: 'Find your dream property and connect with sellers',
      iconName: 'home-search',
      userType: 'buyer',
    },
    {
      id: 'seller',
      title: 'Seller',
      description: 'List your properties and reach potential buyers',
      iconName: 'home-city',
      userType: 'seller',
    },
    {
      id: 'agent',
      title: 'Agent',
      description: 'Help buyers and sellers with professional services',
      iconName: 'account-tie',
      userType: 'agent',
    },
  ], []);
  
  // Animation values for cards
  const cardAnimations = useRef(
    roles.reduce((acc, role) => {
      acc[role.id] = {
        scale: new Animated.Value(1),
        opacity: new Animated.Value(0),
      };
      return acc;
    }, {} as Record<string, { scale: Animated.Value; opacity: Animated.Value }>)
  ).current;

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Animate cards on mount
  useEffect(() => {
    roles.forEach((role, index) => {
      Animated.sequence([
        Animated.delay(index * 150),
        Animated.parallel([
          Animated.timing(cardAnimations[role.id].opacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(cardAnimations[role.id].scale, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });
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
  const isLargeTablet = screenWidth >= 1024;

  // Responsive values using React Native Paper patterns
  const responsiveValues = useMemo(() => {
    const basePadding = isSmallDevice ? 16 : isTablet ? 24 : 20;
    const headerPadding = isSmallDevice ? 24 : isTablet ? 40 : 32;
    const contentPadding = isSmallDevice ? 20 : isTablet ? 30 : 24;

    const baseWidth = isLandscape ? 812 : 375;
    const baseHeight = isLandscape ? 375 : 812;
    const scaleFactor = screenWidth / baseWidth;
    const verticalScaleFactor = screenHeight / baseHeight;

    const scaleValue = (size: number) => size * Math.min(scaleFactor, 1.8);
    const verticalScaleValue = (size: number) => size * Math.min(verticalScaleFactor, 1.8);

    return {
      headerPaddingHorizontal: scaleValue(headerPadding),
      headerPaddingVertical: verticalScaleValue(headerPadding),
      contentPadding: scaleValue(contentPadding),
      titleFontSize: isLandscape
        ? scaleValue(24)
        : isSmallDevice
          ? scaleValue(24)
          : isTablet
            ? scaleValue(32)
            : scaleValue(28),
      subtitleFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      cardMarginBottom: verticalScaleValue(20),
      cardPadding: scaleValue(20),
      cardBorderRadius: scaleValue(12),
      iconSize: isLandscape
        ? scaleValue(50)
        : isSmallDevice
          ? scaleValue(50)
          : isTablet
            ? scaleValue(70)
            : scaleValue(60),
      iconContainerSize: isLandscape
        ? scaleValue(70)
        : isSmallDevice
          ? scaleValue(70)
          : isTablet
            ? scaleValue(100)
            : scaleValue(80),
      roleTitleFontSize: isLandscape
        ? scaleValue(18)
        : isSmallDevice
          ? scaleValue(18)
          : isTablet
            ? scaleValue(24)
            : scaleValue(20),
      roleDescriptionFontSize: isLandscape
        ? scaleValue(12)
        : isSmallDevice
          ? scaleValue(12)
          : isTablet
            ? scaleValue(16)
            : scaleValue(14),
      arrowSize: scaleValue(20),
      footerPadding: scaleValue(24),
      backIconSize: isLandscape
        ? scaleValue(20)
        : isSmallDevice
          ? scaleValue(20)
          : isTablet
            ? scaleValue(28)
            : scaleValue(24),
      backIconTop: Math.max(insets.top + verticalScaleValue(8), verticalScaleValue(16)), // Safe area aware
      backIconLeft: scaleValue(20),
      footerTextFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      loginLinkFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      buttonHeight: verticalScaleValue(52),
      buttonBorderRadius: scaleValue(10),
      buttonFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(17),
      quickButtonSize: scaleValue(40),
      quickButtonFontSize: scaleValue(16),
      quickButtonSpacing: scaleValue(8),
      quickButtonTop: Math.max(insets.top + verticalScaleValue(16), verticalScaleValue(20)),
      quickButtonRight: scaleValue(20),
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet, insets.top]);

  const handleRoleSelection = (userType: string, roleId: string) => {
    // Set selected role
    setSelectedRole(roleId);
    
    // Animate press
    Animated.sequence([
      Animated.timing(cardAnimations[roleId].scale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(cardAnimations[roleId].scale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNext = () => {
    if (selectedRole) {
      const selectedRoleData = roles.find((r) => r.id === selectedRole);
      if (selectedRoleData) {
        // Navigate to Login page with selected role
        navigation.navigate('Login', {
          user_type: selectedRoleData.userType as 'buyer' | 'seller' | 'agent',
        });
      }
    }
  };

  const handleQuickNavigate = (role: 'buyer' | 'seller' | 'agent') => {
    try {
      // Navigate directly to home screen based on role
      if (role === 'buyer') {
        navigation.navigate('BuyerHome' as any);
      } else if (role === 'seller') {
        navigation.navigate('SellerHome' as any);
      } else if (role === 'agent') {
        navigation.navigate('AgentHome' as any);
      }
    } catch (e) {
      console.warn('Navigation failed', e);
      // Fallback to Login screen if home screens don't exist
      navigation.navigate('Login', { user_type: role });
    }
  };

  const handlePressIn = (roleId: string) => {
    setPressedCard(roleId);
    Animated.spring(cardAnimations[roleId].scale, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = (roleId: string) => {
    setPressedCard(null);
    Animated.spring(cardAnimations[roleId].scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const renderRoleCard = (role: RoleOption, index: number) => {
    const isPressed = pressedCard === role.id;
    const isSelected = selectedRole === role.id;
    const cardAnimation = cardAnimations[role.id];

    return (
      <Animated.View
        key={role.id}
        style={{
          opacity: cardAnimation.opacity,
          transform: [{ scale: cardAnimation.scale }],
          marginBottom: responsiveValues.cardMarginBottom,
        }}
      >
        <Card
          style={[
            styles.roleCard,
            {
              padding: responsiveValues.cardPadding,
              borderRadius: responsiveValues.cardBorderRadius,
              borderWidth: isSelected ? 2 : isPressed ? 2 : 1,
              borderColor: isSelected
                ? theme.colors.primary
                : isPressed
                  ? theme.colors.primary
                  : theme.colors.outlineVariant,
              backgroundColor: isSelected
                ? theme.colors.primaryContainer + '20'
                : isPressed
                  ? theme.colors.primaryContainer + '10'
                  : theme.colors.surface,
            },
          ]}
          elevation={0}
          onPress={() => handleRoleSelection(role.userType, role.id)}
          onPressIn={() => handlePressIn(role.id)}
          onPressOut={() => handlePressOut(role.id)}
        >
          <View style={styles.cardContent}>
            {/* Icon Container */}
            <Surface
              style={[
                styles.iconContainer,
                {
                  width: responsiveValues.iconContainerSize,
                  height: responsiveValues.iconContainerSize,
                  borderRadius: responsiveValues.iconContainerSize / 2,
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : isPressed
                      ? theme.colors.primary
                      : theme.colors.primaryContainer,
                },
              ]}
              elevation={isPressed ? 2 : 0}
            >
              <Icon
                name={role.iconName}
                size={responsiveValues.iconSize}
                color={isSelected || isPressed ? '#FFFFFF' : theme.colors.primary}
              />
            </Surface>

            {/* Role Info */}
            <View style={styles.roleInfo}>
              <Text
                variant={isTablet ? 'titleLarge' : 'titleMedium'}
                style={[
                  styles.roleTitle,
                  {
                    fontSize: responsiveValues.roleTitleFontSize,
                    color: theme.colors.primary,
                    marginBottom: verticalScale(5),
                  },
                ]}
              >
                {role.title}
              </Text>
              <Text
                variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                style={[
                  styles.roleDescription,
                  {
                    fontSize: responsiveValues.roleDescriptionFontSize,
                    color: theme.colors.onSurfaceVariant,
                    lineHeight: responsiveValues.roleDescriptionFontSize * 1.4,
                  },
                ]}
              >
                {role.description}
              </Text>
            </View>

            {/* Arrow */}
            <View style={styles.arrowContainer}>
              <Text
                style={[
                  styles.arrow,
                  {
                    fontSize: responsiveValues.arrowSize,
                    color: theme.colors.primary,
                  },
                ]}
              >
                →
              </Text>
            </View>
          </View>
        </Card>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
      edges={['top']}
    >
      {/* Header */}
      <Surface
        style={[
          styles.header,
          {
            paddingVertical: responsiveValues.headerPaddingVertical,
            backgroundColor: theme.colors.primary,
          },
        ]}
        elevation={0}
      >
        <View style={styles.headerContent}>
          {/* Back Icon */}
          <Pressable
            style={[
              styles.backButton,
              {
                marginLeft: scale(10),
              },
            ]}
            onPress={() => navigation.goBack()}
            android_ripple={{ color: 'rgba(255, 255, 255, 0.2)' }}
          >
            <Icon
              name="arrow-left"
              size={responsiveValues.backIconSize}
              color="#FFFFFF"
            />
          </Pressable>

          {/* Title and Subtitle Container - Absolutely centered */}
          <View style={styles.headerTextContainer}>
            <Text
              variant={isTablet ? 'headlineLarge' : isLandscape ? 'headlineSmall' : 'headlineMedium'}
              style={[
                styles.title,
                {
                  fontSize: responsiveValues.titleFontSize,
                  color: theme.colors.onPrimary,
                  marginBottom: verticalScale(8),
                },
              ]}
            >
              Join Home & Own
            </Text>
            <Text
              variant={isTablet ? 'titleLarge' : isLandscape ? 'bodyMedium' : 'bodyLarge'}
              style={[
                styles.subtitle,
                {
                  fontSize: responsiveValues.subtitleFontSize,
                  color: theme.colors.onPrimary,
                  opacity: 0.9,
                },
              ]}
            >
              Choose your role to get started
            </Text>
          </View>
        </View>

        {/* Quick Navigation Buttons (B, S, A) - Outside headerContent */}
        <View
          style={[
            styles.quickButtonsContainer,
            {
              top: responsiveValues.quickButtonTop,
              right: responsiveValues.quickButtonRight,
            },
          ]}
        >
          <Pressable
            style={[
              styles.quickButton,
              {
                width: responsiveValues.quickButtonSize,
                height: responsiveValues.quickButtonSize,
                borderRadius: responsiveValues.quickButtonSize / 2,
                backgroundColor: '#4A90E2', // Blue for Buyer
                borderWidth: 2,
                borderColor: '#FFFFFF',
              },
            ]}
            onPress={() => handleQuickNavigate('buyer')}
            android_ripple={{ color: 'rgba(74, 144, 226, 0.5)' }}
          >
            <Text
              style={[
                styles.quickButtonText,
                {
                  fontSize: responsiveValues.quickButtonFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.HEADING,
                },
              ]}
            >
              B
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.quickButton,
              {
                width: responsiveValues.quickButtonSize,
                height: responsiveValues.quickButtonSize,
                borderRadius: responsiveValues.quickButtonSize / 2,
                backgroundColor: '#8EC641', // Green for Seller
                marginHorizontal: responsiveValues.quickButtonSpacing,
                borderWidth: 2,
                borderColor: '#FFFFFF',
              },
            ]}
            onPress={() => handleQuickNavigate('seller')}
            android_ripple={{ color: 'rgba(142, 198, 65, 0.5)' }}
          >
            <Text
              style={[
                styles.quickButtonText,
                {
                  fontSize: responsiveValues.quickButtonFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.HEADING,
                },
              ]}
            >
              S
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.quickButton,
              {
                width: responsiveValues.quickButtonSize,
                height: responsiveValues.quickButtonSize,
                borderRadius: responsiveValues.quickButtonSize / 2,
                backgroundColor: '#FF6B6B', // Red/Orange for Agent
                borderWidth: 2,
                borderColor: '#FFFFFF',
              },
            ]}
            onPress={() => handleQuickNavigate('agent')}
            android_ripple={{ color: 'rgba(255, 107, 107, 0.5)' }}
          >
            <Text
              style={[
                styles.quickButtonText,
                {
                  fontSize: responsiveValues.quickButtonFontSize,
                  color: '#FFFFFF',
                  fontFamily: FONTS.HEADING,
                },
              ]}
            >
              A
            </Text>
          </Pressable>
        </View>
      </Surface>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            padding: responsiveValues.contentPadding,
            paddingBottom: Math.max(
              responsiveValues.contentPadding,
              insets.bottom + responsiveValues.contentPadding
            ),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {roles.map((role, index) => renderRoleCard(role, index))}
      </ScrollView>

      {/* Footer with Next Button */}
      <Surface
        style={[
          styles.footer,
          {
            padding: responsiveValues.footerPadding,
            paddingBottom: Math.max(responsiveValues.footerPadding, insets.bottom + responsiveValues.footerPadding),
            paddingTop: responsiveValues.footerPadding,
            backgroundColor: theme.colors.surface,
          },
        ]}
        elevation={0}
      >
        {/* Next Button */}
        <Button
          mode="contained"
          onPress={handleNext}
          disabled={!selectedRole}
          buttonColor={theme.colors.primary}
          style={[
            styles.nextButton,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
              marginTop: verticalScale(16),
              marginBottom: verticalScale(20),
              opacity: selectedRole ? 1 : 0.5,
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
          Next
        </Button>
      </Surface>
    </SafeAreaView>
  );
};

export default RoleSelection;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: '100%',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    position: 'relative',
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  headerTextContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  roleCard: {
    width: '100%',
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    overflow: 'hidden',
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },
  roleDescription: {
    lineHeight: 20,
  },
  arrowContainer: {
    width: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrow: {
    fontWeight: 'bold',
    transform: [{ translateX: 0 }],
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  footerText: {
    textAlign: 'center',
  },
  loginLink: {
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  nextButton: {
    width: '100%',
  },
  quickButtonsContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  quickButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  quickButtonText: {
    fontWeight: 'bold',
  },
});

