import React, { useState, useEffect, useMemo } from "react";
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions, ImageBackground, Platform, Image } from "react-native";
import { Text, Button, Surface, useTheme, Card } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigation/AppNavigator";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from "../../constants/fonts";

// SVG removed - using Image component instead
// import MainLogoWhite from "../assets/onboarding/mainLogo_white.svg";

type WelcomeNavProp = NativeStackNavigationProp<RootStackParamList>;

const WelcomeScreen = () => {
  const navigation = useNavigation<WelcomeNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get("window"));

  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Calculate orientation and screen dimensions
  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;

  // Responsive scaling functions (matching OnboardingScreen)
  const scale = (size: number) => {
    const baseWidth = isLandscape ? 812 : 375;
    const scaleFactor = screenWidth / baseWidth;
    return size * Math.min(scaleFactor, 1.8);
  };

  const verticalScale = (size: number) => {
    const baseHeight = isLandscape ? 375 : 812;
    const scaleFactor = screenHeight / baseHeight;
    return size * Math.min(scaleFactor, 1.8);
  };

  // Device type detection (matching OnboardingScreen)
  const isSmallDevice = screenWidth < 375;
  const isTablet = screenWidth >= 768 || (isLandscape && screenWidth >= 600);
  const isLargeTablet = screenWidth >= 1024;

  // Responsive values using React Native Paper patterns
  const responsiveValues = useMemo(() => {
    // Paper's adaptive spacing (based on screen size)
    const basePadding = isSmallDevice ? 16 : isTablet ? 24 : 20;
    const cardPadding = isSmallDevice ? 16 : isTablet ? 28 : 20;
    const cardPaddingVertical = isSmallDevice ? 20 : isTablet ? 30 : 25;

    // Calculate scale factors inline
    const baseWidth = isLandscape ? 812 : 375;
    const baseHeight = isLandscape ? 375 : 812;
    const scaleFactor = screenWidth / baseWidth;
    const verticalScaleFactor = screenHeight / baseHeight;
    
    const scaleValue = (size: number) => size * Math.min(scaleFactor, 1.8);
    const verticalScaleValue = (size: number) => size * Math.min(verticalScaleFactor, 1.8);

    // Paper's adaptive elevation (higher on tablets) - must be 0-5
    const cardElevation: 0 | 1 | 2 | 3 | 4 | 5 = isTablet ? 5 : isLandscape ? 4 : 5;

    return {
      logoWidth: scaleValue(86),
      logoHeight: verticalScaleValue(32),
      logoTop: Math.max(insets.top + verticalScaleValue(20), verticalScaleValue(52)), // Safe area aware
      logoLeft: scaleValue(20),
      cardPaddingHorizontal: scaleValue(cardPadding),
      cardPaddingTop: verticalScaleValue(cardPaddingVertical),
      cardPaddingBottom: verticalScaleValue(cardPaddingVertical),
      cardBorderRadius: scaleValue(10),
      cardElevation,
      titleMarginBottom: verticalScaleValue(8),
      subtitleMarginBottom: verticalScaleValue(24),
      buttonHeight: verticalScaleValue(52),
      buttonMarginBottom: verticalScaleValue(12),
      buttonBorderRadius: scaleValue(8),
      buttonFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      titleFontSize: isLandscape
        ? scaleValue(20)
        : isSmallDevice
          ? scaleValue(20)
          : isTablet
            ? scaleValue(28)
            : scaleValue(24),
      subtitleFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      overlayOpacity: isSmallDevice ? 0.5 : isTablet ? 0.4 : 0.45,
      // Responsive card actions layout
      cardActionsDirection: isLandscape || isTablet ? "row" : "column",
      cardActionsGap: isLandscape || isTablet ? scaleValue(12) : verticalScaleValue(12),
      // Responsive card max width for tablets
      cardMaxWidth: isTablet ? Math.min(screenWidth * 0.9, 600) : screenWidth,
      cardHorizontalMargin: isTablet ? (screenWidth - Math.min(screenWidth * 0.9, 600)) / 2 : 0,
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet, insets.top, insets.bottom]);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      {/* Background Image */}
      <ImageBackground
        source={require("../assets/onboarding/welcomescreenimg.png")}
        style={[styles.bgImage, { width: screenWidth, height: screenHeight }]}
        resizeMode="cover"
      >
        <View
          style={[
            styles.overlay,
            { backgroundColor: `rgba(0, 0, 0, ${responsiveValues.overlayOpacity})` },
          ]}
        />
      </ImageBackground>

      {/* Logo */}
      <View
        style={[
          styles.logoContainer,
          {
            top: responsiveValues.logoTop,
            left: responsiveValues.logoLeft,
          },
        ]}
      >
        <Image
          source={require("../assets/onboarding/mainlogo.png")}
          style={{
            width: responsiveValues.logoWidth,
            height: responsiveValues.logoHeight,
            resizeMode: "contain",
          }}
        />
      </View>

      {/* Bottom Card - Responsive with Paper */}
      <Card
        style={[
          styles.bottomCard,
          {
            paddingTop: responsiveValues.cardPaddingTop,
            paddingBottom: Math.max(
              responsiveValues.cardPaddingBottom,
              insets.bottom + responsiveValues.cardPaddingBottom
            ),
            paddingHorizontal: responsiveValues.cardPaddingHorizontal,
            borderTopLeftRadius: responsiveValues.cardBorderRadius,
            borderTopRightRadius: responsiveValues.cardBorderRadius,
            maxWidth: responsiveValues.cardMaxWidth,
            marginHorizontal: responsiveValues.cardHorizontalMargin,
          },
        ]}
        elevation={0}
        mode="flat"
      >
        <Card.Content style={styles.cardContent}>
          <Text
            variant={isTablet ? "headlineLarge" : isLandscape ? "headlineSmall" : "headlineMedium"}
            style={[
              styles.title,
              {
                fontSize: responsiveValues.titleFontSize,
                marginBottom: responsiveValues.titleMarginBottom,
                fontFamily: FONTS.HEADING,
                color: theme.colors.onSurface,
                lineHeight: responsiveValues.titleFontSize * 1.2,
              },
            ]}
          >
            Welcome to Homeandown
          </Text>

          <Text
            variant={isTablet ? "titleLarge" : isLandscape ? "bodyMedium" : "bodyLarge"}
            style={[
              styles.subtitle,
              {
                fontSize: responsiveValues.subtitleFontSize,
                marginBottom: responsiveValues.subtitleMarginBottom,
                fontFamily: FONTS.BODY,
                color: theme.colors.onSurfaceVariant,
                lineHeight: responsiveValues.subtitleFontSize * 1.5,
              },
            ]}
          >
            Buy, sell, or rent homes and lands easily in India & Texas.
          </Text>
        </Card.Content>

        <Card.Actions
          style={[
            styles.cardActions,
            {
              flexDirection: responsiveValues.cardActionsDirection as "row" | "column",
              gap: responsiveValues.cardActionsGap,
            },
          ]}
        >
          {/* Create Account */}
          <Button
            mode="contained"
            onPress={() => navigation.navigate("RoleSelection")}
            buttonColor={theme.colors.primary}
            style={[
              styles.primaryBtn,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                marginBottom:
                  responsiveValues.cardActionsDirection === "column"
                    ? responsiveValues.buttonMarginBottom
                    : 0,
                flex: responsiveValues.cardActionsDirection === "row" ? 1 : undefined,
                width: responsiveValues.cardActionsDirection === "row" ? undefined : "100%",
              },
            ]}
            contentStyle={[
              styles.buttonContent,
              {
                paddingVertical: isTablet ? 12 : 8,
              },
            ]}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
            }}
          >
            Create Account
          </Button>

          {/* Login */}
          <Button
            mode="outlined"
            onPress={() => navigation.navigate("Login")}
            textColor={theme.colors.primary}
            style={[
              styles.outlineBtn,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                flex: responsiveValues.cardActionsDirection === "row" ? 1 : undefined,
                width: responsiveValues.cardActionsDirection === "row" ? undefined : "100%",
              },
            ]}
            contentStyle={[
              styles.buttonContent,
              {
                paddingVertical: isTablet ? 12 : 8,
              },
            ]}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
            }}
          >
            Login
          </Button>
        </Card.Actions>
      </Card>
    </SafeAreaView>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  bgImage: {
    position: "absolute",
    top: 0,
    left: 0,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
  },

  logoContainer: {
    position: "absolute",
    zIndex: 2,
  },

  bottomCard: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  cardContent: {
    paddingBottom: 8,
  },
  cardActions: {
    paddingHorizontal: 0,
    paddingBottom: 0,
    paddingTop: 0,
  },

  title: {
    color: "#0d1b2a",
    marginBottom: 8,
  },

  subtitle: {
    color: "#4f4f4f",
    marginBottom: 24,
    lineHeight: 22,
  },

  primaryBtn: {
    width: "100%",
    justifyContent: "center",
  },

  outlineBtn: {
    width: "100%",
    justifyContent: "center",
  },
  buttonContent: {
    paddingVertical: 8,
  },
});
