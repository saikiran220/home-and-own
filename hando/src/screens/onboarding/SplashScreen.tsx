import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Animated,
  Image,
  Dimensions,
} from "react-native";
import { Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../navigation/AppNavigator";
import { SafeAreaView } from "react-native-safe-area-context";
import { FONTS } from "../../constants/fonts";

// ---------------------------
// 📌 Responsive Helpers
// ---------------------------
const { width, height } = Dimensions.get("window");

const scale = (size: number) => (width / 375) * size;
const vScale = (size: number) => (height / 812) * size;

// ---------------------------
// 📌 Animation Hook
// ---------------------------
function useSplashAnimation() {
  const fade = useRef(new Animated.Value(0)).current;
  const zoom = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(zoom, {
        toValue: 1,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return { fade, zoom };
}

// ---------------------------
// 📌 Main Component
// ---------------------------
type SplashNavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SplashScreen() {
  const { fade, zoom } = useSplashAnimation();
  const navigation = useNavigation<SplashNavProp>();
  const theme = useTheme();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("Onboarding");
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.colors.primary },
      ]}
    >
      <Animated.View
        style={{
          opacity: fade,
          transform: [{ scale: zoom }],
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          source={require("../assets/onboarding/mainlogo.png")}
          style={{
            width: scale(180),
            height: scale(180),
            resizeMode: "contain",
          }}
        />

        <Text
          variant="headlineSmall"
          style={[
            styles.tagline,
            { fontSize: scale(18), marginTop: vScale(20) },
          ]}
        >
          Your Dream Home Starts Here
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

// ---------------------------
// 📌 Styles
// ---------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  tagline: {
    color: "white",
    fontFamily: FONTS.HEADING,
    textAlign: "center",
    letterSpacing: 0.6,
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
});
