import React, { useState, useEffect, useMemo } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions, ScrollView, Pressable, Alert, Platform } from 'react-native';
import {
  Text,
  TextInput,
  Button,
  useTheme,
  Surface,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS } from '../../constants/fonts';
import apiService from '../../services/api';

// Import your existing logic (adjust paths as needed)
// import { API_ENDPOINTS, API_BASE_URL, FALLBACK_URLS } from '../../config/api';
// import { storeAuthData, TokenData, getUserData, clearAuthData } from '../../utils/tokenStorage';
// import { supabase } from '../../lib/supabase';
// import { useAuth } from '../../contexts/AuthContext';

type LoginNavProp = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen = () => {
  const navigation = useNavigation<LoginNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // Get role from navigation params
  const routeParams = route.params as { user_type?: 'buyer' | 'seller' | 'agent' } | undefined;
  const selectedRole = routeParams?.user_type || 'buyer';

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });

  // Uncomment when you have the AuthContext
  // const { login: setAuthenticatedUser, user: currentUser, checkAuth } = useAuth();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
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
    const formPadding = isSmallDevice ? 20 : isTablet ? 30 : 24;

    const baseWidth = isLandscape ? 812 : 375;
    const baseHeight = isLandscape ? 375 : 812;
    const scaleFactor = screenWidth / baseWidth;
    const verticalScaleFactor = screenHeight / baseHeight;

    const scaleValue = (size: number) => size * Math.min(scaleFactor, 1.8);
    const verticalScaleValue = (size: number) => size * Math.min(verticalScaleFactor, 1.8);

    return {
      headerPaddingHorizontal: scaleValue(headerPadding),
      headerPaddingVertical: verticalScaleValue(headerPadding),
      formPaddingHorizontal: scaleValue(formPadding),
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
      labelFontSize: isLandscape
        ? scaleValue(13)
        : isSmallDevice
          ? scaleValue(13)
          : isTablet
            ? scaleValue(17)
            : scaleValue(14),
      inputFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(16),
      inputMarginBottom: verticalScaleValue(18),
      buttonHeight: verticalScaleValue(52),
      buttonBorderRadius: scaleValue(10),
      buttonFontSize: isLandscape
        ? scaleValue(14)
        : isSmallDevice
          ? scaleValue(14)
          : isTablet
            ? scaleValue(18)
            : scaleValue(17),
      linkFontSize: isLandscape
        ? scaleValue(13)
        : isSmallDevice
          ? scaleValue(13)
          : isTablet
            ? scaleValue(17)
            : scaleValue(14),
      dividerMargin: verticalScaleValue(20),
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Placeholder for your login logic - replace with your actual implementation
  const validateForm = () => {
    if (!formData.email || !formData.email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email');
      return false;
    }
    if (!formData.password || formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      console.log(`[LoginScreen] 🔐 Attempting login for: ${formData.email}`);
      
      // Call the API login endpoint - backend will determine user type from email
      const response = await apiService.login(formData.email, formData.password);
      
      console.log(`[LoginScreen] 📥 Login response received:`, {
        success: response.success,
        error: response.error,
        message: response.message,
        detail: response.detail,
      });
      
      if (response.success) {
        // Token is automatically stored by apiService.login()
        console.log('[LoginScreen] ✅ Login successful');
        
        // Get user_type from backend response (this is the actual user type from database)
        const userTypeRaw = response.data?.user?.user_type || response.data?.user_type || selectedRole;
        const userType = userTypeRaw?.toLowerCase() || 'buyer'; // Normalize to lowercase
        console.log(`[LoginScreen] 👤 User type from backend: ${userTypeRaw} (normalized: ${userType})`);
        
        // Navigate directly to home screen based on ACTUAL user type from database
        if (userType === 'buyer') {
          console.log('[LoginScreen] 🏠 Navigating to BuyerHome');
          navigation.navigate('BuyerHome');
        } else if (userType === 'seller') {
          console.log('[LoginScreen] 🏠 Navigating to PropertyUpload');
          navigation.navigate('PropertyUpload');
        } else if (userType === 'agent') {
          console.log('[LoginScreen] 🏠 Navigating to AgentHome');
          navigation.navigate('AgentHome');
        } else {
          // Fallback to Success screen for other cases
          console.log(`[LoginScreen] ⚠️ Unknown user type: ${userTypeRaw}, defaulting to BuyerHome`);
          navigation.navigate('BuyerHome');
        }
      } else {
        // Extract error message from response
        const errorMsg = response.detail || response.error || response.message || 'Login failed. Please try again.';
        console.error('[LoginScreen] ❌ Login failed:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      // Extract error message - could be from API response or thrown error
      const errorMsg = error.detail || error.message || error.error || 'Login failed. Please try again.';
      console.error('[LoginScreen] Login error:', error);
      console.error('[LoginScreen] Full error object:', JSON.stringify(error, null, 2));
      Alert.alert('Login Failed', errorMsg);
    } finally {
      setLoading(false);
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
      edges={['top']}
    >
      {/* Header */}
      <Surface
        style={[
          styles.header,
          {
            paddingHorizontal: responsiveValues.headerPaddingHorizontal,
            paddingVertical: responsiveValues.headerPaddingVertical,
            backgroundColor: theme.colors.primary,
          },
        ]}
        elevation={0}
      >
        <Text
          variant={isTablet ? 'headlineLarge' : isLandscape ? 'headlineSmall' : 'headlineMedium'}
          style={[
            styles.title,
            {
              fontSize: responsiveValues.titleFontSize,
              color: theme.colors.onPrimary,
              marginBottom: verticalScale(5),
              fontFamily: FONTS.HEADING,
            },
          ]}
        >
          Login
        </Text>
        <Text
          variant={isTablet ? 'titleLarge' : isLandscape ? 'bodyMedium' : 'bodyLarge'}
          style={[
            styles.subtitle,
            {
              fontSize: responsiveValues.subtitleFontSize,
              color: theme.colors.onPrimary,
              opacity: 0.9,
              fontFamily: FONTS.BODY,
            },
          ]}
        >
          Welcome back to Home & Own
        </Text>
      </Surface>

      {/* Form Section */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.formContainer,
          {
            paddingHorizontal: responsiveValues.formPaddingHorizontal,
            paddingBottom: Math.max(
              responsiveValues.formPaddingHorizontal + insets.bottom,
              responsiveValues.formPaddingHorizontal + 20
            ),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Email Input */}
        <Text
          variant={isTablet ? 'titleMedium' : 'bodyLarge'}
          style={[
            styles.label,
            {
              fontSize: responsiveValues.labelFontSize,
              color: theme.colors.onSurface,
              marginBottom: verticalScale(6),
              marginTop: verticalScale(20),
              fontFamily: FONTS.LABEL,
            },
          ]}
        >
          Email
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your email"
          value={formData.email}
          onChangeText={(v) => handleInputChange('email', v)}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            {
              fontSize: responsiveValues.inputFontSize,
              marginBottom: responsiveValues.inputMarginBottom,
              fontFamily: FONTS.BODY,
            },
          ]}
          outlineColor={theme.colors.outlineVariant}
          activeOutlineColor={theme.colors.primary}
          contentStyle={{
            fontFamily: FONTS.BODY,
          }}
        />

        {/* Password Input */}
        <Text
          variant={isTablet ? 'titleMedium' : 'bodyLarge'}
          style={[
            styles.label,
            {
              fontSize: responsiveValues.labelFontSize,
              color: theme.colors.onSurface,
              marginBottom: verticalScale(6),
              fontFamily: FONTS.LABEL,
            },
          ]}
        >
          Password
        </Text>
        <View style={styles.passwordContainer}>
          <TextInput
            mode="outlined"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            value={formData.password}
            onChangeText={(v) => handleInputChange('password', v)}
            style={[
              styles.passwordInput,
              {
                fontSize: responsiveValues.inputFontSize,
                marginBottom: responsiveValues.inputMarginBottom,
                fontFamily: FONTS.BODY,
              },
            ]}
            outlineColor={theme.colors.outlineVariant}
            activeOutlineColor={theme.colors.primary}
            contentStyle={{
              fontFamily: FONTS.BODY,
            }}
          />
          <IconButton
            icon={showPassword ? 'eye-off' : 'eye'}
            iconColor={theme.colors.onSurfaceVariant}
            size={scale(22)}
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          />
        </View>

        {/* Login Button */}
        <Button
          mode="contained"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          buttonColor={theme.colors.primary}
          style={[
            styles.loginBtn,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
              marginTop: verticalScale(10),
              marginBottom: verticalScale(20),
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
          {loading ? 'Logging in...' : 'Login'}
        </Button>

        {/* Forgot Password */}
        <Pressable
          style={styles.forgotContainer}
          onPress={() => {
            // navigation.navigate('ForgotPasswordScreen');
            Alert.alert('Info', 'Forgot password feature coming soon');
          }}
        >
          <Text
            variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
            style={[
              styles.forgotText,
              {
                fontSize: responsiveValues.linkFontSize,
                color: theme.colors.primary,
                fontFamily: FONTS.LABEL,
              },
            ]}
          >
            Forgot Password?
          </Text>
        </Pressable>

        {/* Divider */}
        <View
          style={[
            styles.divider,
            {
              marginVertical: responsiveValues.dividerMargin,
            },
          ]}
        >
          <View
            style={[
              styles.line,
              {
                backgroundColor: theme.colors.outlineVariant,
                flex: 1,
                height: 1,
              },
            ]}
          />
          <Text
            variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
            style={[
              styles.orText,
              {
                fontSize: responsiveValues.linkFontSize,
                color: theme.colors.onSurfaceVariant,
                marginHorizontal: scale(10),
                fontFamily: FONTS.LABEL,
              },
            ]}
          >
            OR
          </Text>
          <View
            style={[
              styles.line,
              {
                backgroundColor: theme.colors.outlineVariant,
                flex: 1,
                height: 1,
              },
            ]}
          />
        </View>

        {/* Sign-up Link */}
        <Pressable
          style={styles.signupLink}
          onPress={() => {
            // Navigate to Signup with current role
            navigation.navigate('Signup', { user_type: selectedRole });
          }}
        >
          <Text
            variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
            style={[
              styles.signupText,
              {
                fontSize: responsiveValues.linkFontSize,
                color: theme.colors.primary,
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            Don't have an account? Sign up here
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
  formContainer: {
    flexGrow: 1,
  },
  label: {
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'transparent',
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 0,
  },
  passwordInput: {
    backgroundColor: 'transparent',
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 5,
    top: Platform.OS === 'ios' ? 10 : 12,
    zIndex: 1,
    margin: 0,
  },
  loginBtn: {
    width: '100%',
  },
  forgotContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  forgotText: {
    textDecorationLine: 'underline',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    height: 1,
  },
  orText: {
    fontWeight: '500',
  },
  signupLink: {
    alignItems: 'center',
    marginBottom: 20,
  },
  signupText: {
    textDecorationLine: 'underline',
  },
});

