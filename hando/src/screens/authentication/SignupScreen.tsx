import React, { useState, useEffect, useMemo } from 'react';
// @ts-ignore - React Native types exist but TypeScript language server cache issue
import { View, StyleSheet, Dimensions, ScrollView, Pressable, Alert, Platform } from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Checkbox,
  useTheme,
  Surface,
  IconButton,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as yup from 'yup';
import { FONTS } from '../../constants/fonts';

// Type declaration for setTimeout (available in React Native runtime)
declare const setTimeout: (callback: () => void, delay: number) => number;

// SVG imports removed - using react-native-vector-icons instead
// import EyeIcon from '../assets/commonIcons/eyeIcon.svg';
// import EyeOffIcon from '../assets/commonIcons/eyeOffIcon.svg';
// import ChevronDownIcon from '../assets/commonIcons/chevronDownIcon.svg';
import Icon from 'react-native-vector-icons/Feather';

type SignupNavProp = NativeStackNavigationProp<RootStackParamList>;

// Validation schema using Yup
const signupSchema = yup.object().shape({
  firstName: yup.string().required('First name is required').min(2, 'First name must be at least 2 characters'),
  lastName: yup.string().required('Last name is required').min(2, 'Last name must be at least 2 characters'),
  email: yup.string().required('Email is required').email('Please enter a valid email'),
  phone: yup.string().matches(/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number').nullable(),
  city: yup.string().nullable(),
  state: yup.string().nullable(),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
});

const SignupScreen = () => {
  const navigation = useNavigation<SignupNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // Get role from navigation params (if coming from RoleSelection)
  const routeParams = route.params as { user_type?: 'buyer' | 'seller' | 'agent' } | undefined;
  const selectedRole = routeParams?.user_type || 'buyer';

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [idProof, setIdProof] = useState<string | null>(null);
  const [addressProof, setAddressProof] = useState<string | null>(null);
  const [businessIdProof, setBusinessIdProof] = useState<string | null>(null);
  const [businessProof, setBusinessProof] = useState<string | null>(null);
  const [businessAddressProof, setBusinessAddressProof] = useState<string | null>(null);
  const [agentIdProof, setAgentIdProof] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    password: '',
    confirmPassword: '',
  });

  const [businessData, setBusinessData] = useState({
    businessName: '',
    businessType: '',
    businessPhone: '',
    businessCity: '',
    businessState: '',
  });

  const [agentData, setAgentData] = useState({
    experienceLevel: '',
    specialization: '',
    phone: '',
    zipcode: '',
    state: '',
    district: '',
    mandal: '',
    city: '',
    address: '',
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }: { window: { width: number; height: number; scale: number; fontScale: number } }) => {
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
    const formPadding = isSmallDevice ? 20 : isTablet ? 30 : 22;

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
            : scaleValue(15),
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
            : scaleValue(15),
      sectionTitleFontSize: isLandscape
        ? scaleValue(15)
        : isSmallDevice
          ? scaleValue(15)
          : isTablet
            ? scaleValue(20)
            : scaleValue(17),
      inputMarginBottom: verticalScaleValue(15),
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
    };
  }, [screenWidth, screenHeight, isLandscape, isSmallDevice, isTablet]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleBusinessChange = (field: string, value: string) => {
    setBusinessData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleAgentChange = (field: string, value: string) => {
    setAgentData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleZipcodeChange = (value: string) => {
    // Only allow 6 digits
    const numericValue = value.replace(/[^0-9]/g, '').slice(0, 6);
    handleAgentChange('zipcode', numericValue);
    
    // TODO: Implement zipcode lookup API to auto-fill location details
    // For now, this is a placeholder
    if (numericValue.length === 6) {
      // Simulate auto-fill (replace with actual API call)
      setAgentData((prev) => ({
        ...prev,
        zipcode: numericValue,
        state: 'Auto-filled from zipcode',
        district: 'Auto-filled from zipcode',
        mandal: 'Auto-filled from zipcode',
        city: 'Auto-filled from zipcode',
      }));
    } else {
      // Clear location fields if zipcode is incomplete
      setAgentData((prev) => ({
        ...prev,
        zipcode: numericValue,
        state: '',
        district: '',
        mandal: '',
        city: '',
      }));
    }
  };

  const validateForm = async () => {
    try {
      await signupSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (err: any) {
      if (err.inner) {
        const validationErrors: Record<string, string> = {};
        err.inner.forEach((error: yup.ValidationError) => {
          if (error.path) {
            validationErrors[error.path] = error.message;
          }
        });
        setErrors(validationErrors);
      }
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!agreeTerms) {
      Alert.alert('Error', 'Please agree to the Terms of Service and Privacy Policy');
      return;
    }

    const isValid = await validateForm();
    if (!isValid) {
      Alert.alert('Validation Error', 'Please fix the errors in the form');
      return;
    }

    setLoading(true);
    try {
      // TODO: Replace with your actual signup logic
      // await signupUser({ ...formData, role: selectedRole });
      
      // Placeholder - remove this when implementing actual signup
      await new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));
      
      // Navigate to success screen with role
      navigation.navigate('Success', {
        role: selectedRole,
        action: 'signup',
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = ['buyer', 'seller', 'agent'];
  const roleTitle = `Join as ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`;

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
              marginBottom: verticalScale(6),
              fontFamily: FONTS.HEADING,
            },
          ]}
        >
          {roleTitle}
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
          Create your account to get started.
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
            paddingTop: verticalScale(20),
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Personal Information Section */}
        <Surface
          style={[
            styles.sectionHeader,
            {
              backgroundColor: theme.colors.primaryContainer,
              paddingHorizontal: scale(12),
              paddingVertical: verticalScale(10),
              borderRadius: scale(8),
              marginTop: verticalScale(20),
              marginBottom: verticalScale(15),
            },
          ]}
          elevation={0}
        >
          <Text
            variant={isTablet ? 'titleMedium' : 'bodyLarge'}
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.primary,
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            Personal Information
          </Text>
        </Surface>

        {/* First Name */}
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
          First Name *
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your first name"
          value={formData.firstName}
          onChangeText={(v: string) => handleChange('firstName', v)}
          error={!!errors.firstName}
          style={[
            styles.input,
            {
              fontSize: responsiveValues.inputFontSize,
              marginBottom: responsiveValues.inputMarginBottom,
              fontFamily: FONTS.BODY,
            },
          ]}
          outlineColor={errors.firstName ? theme.colors.error : theme.colors.outlineVariant}
          activeOutlineColor={errors.firstName ? theme.colors.error : theme.colors.primary}
          contentStyle={{
            fontFamily: FONTS.BODY,
          }}
        />
        {errors.firstName && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.firstName}
          </Text>
        )}

        {/* Last Name */}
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
          Last Name *
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your last name"
          value={formData.lastName}
          onChangeText={(v: string) => handleChange('lastName', v)}
          error={!!errors.lastName}
          style={[
            styles.input,
            {
              fontSize: responsiveValues.inputFontSize,
              marginBottom: responsiveValues.inputMarginBottom,
              fontFamily: FONTS.BODY,
            },
          ]}
          outlineColor={errors.lastName ? theme.colors.error : theme.colors.outlineVariant}
          activeOutlineColor={errors.lastName ? theme.colors.error : theme.colors.primary}
          contentStyle={{
            fontFamily: FONTS.BODY,
          }}
        />
        {errors.lastName && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.lastName}
          </Text>
        )}

        {/* Email */}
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
          Email Address *
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          value={formData.email}
          onChangeText={(v: string) => handleChange('email', v)}
          error={!!errors.email}
          style={[
            styles.input,
            {
              fontSize: responsiveValues.inputFontSize,
              marginBottom: responsiveValues.inputMarginBottom,
              fontFamily: FONTS.BODY,
            },
          ]}
          outlineColor={errors.email ? theme.colors.error : theme.colors.outlineVariant}
          activeOutlineColor={errors.email ? theme.colors.error : theme.colors.primary}
          contentStyle={{
            fontFamily: FONTS.BODY,
          }}
        />
        {errors.email && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.email}
          </Text>
        )}

        {/* Password */}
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
          Password *
        </Text>
        <View style={styles.passwordContainer}>
          <TextInput
            mode="outlined"
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            value={formData.password}
            onChangeText={(v: string) => handleChange('password', v)}
            error={!!errors.password}
            style={[
              styles.passwordInput,
              {
                fontSize: responsiveValues.inputFontSize,
                marginBottom: responsiveValues.inputMarginBottom,
                fontFamily: FONTS.BODY,
              },
            ]}
            outlineColor={errors.password ? theme.colors.error : theme.colors.outlineVariant}
            activeOutlineColor={errors.password ? theme.colors.error : theme.colors.primary}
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
        {errors.password && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.password}
          </Text>
        )}

        {/* Confirm Password */}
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
          Confirm Password *
        </Text>
        <View style={styles.passwordContainer}>
          <TextInput
            mode="outlined"
            placeholder="Confirm your password"
            secureTextEntry={!showConfirmPassword}
            value={formData.confirmPassword}
            onChangeText={(v: string) => handleChange('confirmPassword', v)}
            error={!!errors.confirmPassword}
            style={[
              styles.passwordInput,
              {
                fontSize: responsiveValues.inputFontSize,
                marginBottom: responsiveValues.inputMarginBottom,
                fontFamily: FONTS.BODY,
              },
            ]}
            outlineColor={errors.confirmPassword ? theme.colors.error : theme.colors.outlineVariant}
            activeOutlineColor={errors.confirmPassword ? theme.colors.error : theme.colors.primary}
            contentStyle={{
              fontFamily: FONTS.BODY,
            }}
          />
          <IconButton
            icon={showConfirmPassword ? 'eye-off' : 'eye'}
            iconColor={theme.colors.onSurfaceVariant}
            size={scale(22)}
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          />
        </View>
        {errors.confirmPassword && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.confirmPassword}
          </Text>
        )}

        {/* Professional Information Section - Only for Agent */}
        {selectedRole === 'agent' && (
          <>
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Professional Information
              </Text>
            </Surface>

            {/* Agent License Info */}
            <Surface
              style={[
                styles.infoBox,
                {
                  backgroundColor: theme.colors.primaryContainer + '15',
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(12),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(15),
                  borderWidth: 1,
                  borderColor: theme.colors.primaryContainer,
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                style={[
                  styles.infoText,
                  {
                    fontSize: responsiveValues.labelFontSize,
                    color: theme.colors.onSurface,
                    fontFamily: FONTS.LABEL,
                    marginBottom: verticalScale(4),
                  },
                ]}
              >
                Agent License:
              </Text>
              <Text
                variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                style={[
                  styles.infoText,
                  {
                    fontSize: scale(13),
                    color: theme.colors.onSurfaceVariant,
                    fontFamily: FONTS.BODY,
                    lineHeight: responsiveValues.labelFontSize * 1.4,
                  },
                ]}
              >
                Your professional license number (format: H&O001, H&O002, etc.) will be automatically generated and assigned after admin approval. No existing license required for Indian agents.
              </Text>
            </Surface>

            {/* Experience Level */}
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
              Experience Level *
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Select Experience Level"
              value={agentData.experienceLevel}
              onChangeText={(v: string) => handleAgentChange('experienceLevel', v)}
              right={
                <View style={styles.chevronIcon}>
                  <Icon name="chevron-down" size={scale(20)} color={theme.colors.onSurfaceVariant} />
                </View>
              }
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

            {/* Specialization */}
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
              Specialization *
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Select Specialization"
              value={agentData.specialization}
              onChangeText={(v: string) => handleAgentChange('specialization', v)}
              right={
                <View style={styles.chevronIcon}>
                  <Icon name="chevron-down" size={scale(20)} color={theme.colors.onSurfaceVariant} />
                </View>
              }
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

            {/* Phone Number */}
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
              Phone Number *
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              value={agentData.phone}
              onChangeText={(v: string) => handleAgentChange('phone', v)}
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

            {/* Location Information Section */}
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Location Information
              </Text>
            </Surface>

            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.helperText,
                {
                  fontSize: scale(13),
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: verticalScale(12),
                  fontFamily: FONTS.BODY,
                  lineHeight: responsiveValues.labelFontSize * 1.4,
                },
              ]}
            >
              Enter your zipcode (6 digits) to automatically fill all location details. This is required for property assignment matching.
            </Text>

            {/* Zipcode */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.primary,
                  marginBottom: verticalScale(6),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              Zipcode * (Enter zipcode to auto-fill all location fields)
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter 6-digit zipcode"
              keyboardType="number-pad"
              value={agentData.zipcode}
              onChangeText={handleZipcodeChange}
              maxLength={6}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: verticalScale(8),
                  fontFamily: FONTS.BODY,
                },
              ]}
              outlineColor={theme.colors.primary}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />
            <View style={styles.zipcodeHint}>
              <Icon name="zap" size={scale(16)} color={theme.colors.primary} />
              <Text
                variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                style={[
                  styles.helperText,
                  {
                    fontSize: scale(12),
                    color: theme.colors.primary,
                    marginLeft: scale(6),
                    fontFamily: FONTS.LABEL,
                  },
                ]}
              >
                Enter zipcode first to automatically populate state, district, mandal, and city
              </Text>
            </View>

            {/* Location Details Header */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginTop: verticalScale(15),
                  marginBottom: verticalScale(8),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              Location Details
            </Text>
            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.helperText,
                {
                  fontSize: scale(12),
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: verticalScale(12),
                  fontFamily: FONTS.BODY,
                  fontStyle: 'italic',
                },
              ]}
            >
              (Auto-populated from zipcode)
            </Text>

            {/* State */}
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
              State
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter zipcode first"
              value={agentData.state}
              editable={false}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: responsiveValues.inputMarginBottom,
                  fontFamily: FONTS.BODY,
                  backgroundColor: agentData.zipcode ? theme.colors.surface : theme.colors.surfaceVariant,
                },
              ]}
              outlineColor={theme.colors.outlineVariant}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />

            {/* District */}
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
              District
            </Text>
            <TextInput
              mode="outlined"
              placeholder={agentData.state ? "Select state first" : "Enter zipcode first"}
              value={agentData.district}
              editable={false}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: responsiveValues.inputMarginBottom,
                  fontFamily: FONTS.BODY,
                  backgroundColor: agentData.state ? theme.colors.surface : theme.colors.surfaceVariant,
                },
              ]}
              outlineColor={theme.colors.outlineVariant}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />

            {/* Mandal */}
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
              Mandal
            </Text>
            <TextInput
              mode="outlined"
              placeholder={agentData.district ? "Enter district first" : "Enter zipcode first"}
              value={agentData.mandal}
              editable={false}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: responsiveValues.inputMarginBottom,
                  fontFamily: FONTS.BODY,
                  backgroundColor: agentData.district ? theme.colors.surface : theme.colors.surfaceVariant,
                },
              ]}
              outlineColor={theme.colors.outlineVariant}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />

            {/* City */}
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
              City
            </Text>
            <TextInput
              mode="outlined"
              placeholder={agentData.mandal ? "Enter mandal first" : "Enter zipcode first"}
              value={agentData.city}
              editable={false}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: responsiveValues.inputMarginBottom,
                  fontFamily: FONTS.BODY,
                  backgroundColor: agentData.mandal ? theme.colors.surface : theme.colors.surfaceVariant,
                },
              ]}
              outlineColor={theme.colors.outlineVariant}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />

            {/* Address */}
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
              Address
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter full address"
              value={agentData.address}
              onChangeText={(v: string) => handleAgentChange('address', v)}
              multiline
              numberOfLines={3}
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

            {/* Document Verification */}
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Document Verification
              </Text>
            </Surface>

            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.helperText,
                {
                  fontSize: scale(13),
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: verticalScale(15),
                  fontFamily: FONTS.BODY,
                  lineHeight: responsiveValues.labelFontSize * 1.4,
                },
              ]}
            >
              Please upload a valid ID proof. Accepted types: PNG, JPG, JPEG, PDF. Max size: 5MB.
            </Text>

            {/* ID Proof Upload */}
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
              Upload ID Proof *
            </Text>
            <Pressable
              onPress={() => {
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: agentIdProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: agentIdProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: agentIdProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={agentIdProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={agentIdProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: agentIdProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: agentIdProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {agentIdProof ? 'ID Proof uploaded' : 'No file chosen'}
                </Text>
              </View>
            </Pressable>

            {/* Agent Benefits */}
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Agent Benefits
              </Text>
            </Surface>

            <View
              style={[
                styles.benefitsContainer,
                {
                  marginBottom: verticalScale(20),
                },
              ]}
            >
              {[
                'Access to qualified leads and inquiries',
                'Professional agent dashboard and tools',
                'Commission tracking and reporting',
                'Marketing support and resources',
                'Training and certification programs',
              ].map((benefit, index) => (
                <View
                  key={index}
                  style={[
                    styles.benefitItem,
                    {
                      marginBottom: verticalScale(10),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bulletPoint,
                      {
                        fontSize: scale(16),
                        color: theme.colors.primary,
                        marginRight: scale(8),
                        lineHeight: responsiveValues.labelFontSize * 1.4,
                      },
                    ]}
                  >
                    •
                  </Text>
                  <Text
                    variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                    style={[
                      styles.benefitText,
                      {
                        fontSize: responsiveValues.labelFontSize,
                        color: theme.colors.onSurface,
                        flex: 1,
                        fontFamily: FONTS.BODY,
                        lineHeight: responsiveValues.labelFontSize * 1.4,
                      },
                    ]}
                  >
                    {benefit}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Business Information Section - Only for Seller */}
        {selectedRole === 'seller' && (
          <>
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Business Information
              </Text>
            </Surface>

            {/* Business/Property Owner Name */}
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
              Business/Property Owner Name
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter business name or your name as property owner"
              value={businessData.businessName}
              onChangeText={(v: string) => handleBusinessChange('businessName', v)}
              style={[
                styles.input,
                {
                  fontSize: responsiveValues.inputFontSize,
                  marginBottom: verticalScale(8),
                  fontFamily: FONTS.BODY,
                },
              ]}
              outlineColor={theme.colors.outlineVariant}
              activeOutlineColor={theme.colors.primary}
              contentStyle={{
                fontFamily: FONTS.BODY,
              }}
            />
            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.helperText,
                {
                  fontSize: scale(12),
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: responsiveValues.inputMarginBottom,
                  fontFamily: FONTS.BODY,
                },
              ]}
            >
              This will be displayed on your property listings
            </Text>

            {/* Business Type */}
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
              Business Type *
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Select Business Type"
              value={businessData.businessType}
              onChangeText={(v: string) => handleBusinessChange('businessType', v)}
              right={
                <View style={styles.chevronIcon}>
                  <Icon name="chevron-down" size={scale(20)} color={theme.colors.onSurfaceVariant} />
                </View>
              }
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

            {/* Business Phone Number */}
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
              Phone Number
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              value={businessData.businessPhone}
              onChangeText={(v: string) => handleBusinessChange('businessPhone', v)}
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

            {/* Business City */}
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
              City
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Enter your city"
              value={businessData.businessCity}
              onChangeText={(v: string) => handleBusinessChange('businessCity', v)}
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

            {/* Business State */}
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
              State
            </Text>
            <TextInput
              mode="outlined"
              placeholder="Select State"
              value={businessData.businessState}
              onChangeText={(v: string) => handleBusinessChange('businessState', v)}
              right={
                <View style={styles.chevronIcon}>
                  <Icon name="chevron-down" size={scale(20)} color={theme.colors.onSurfaceVariant} />
                </View>
              }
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

            {/* Business Verification Documents */}
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Business Verification Documents
              </Text>
            </Surface>

            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.documentDescription,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: verticalScale(15),
                  fontFamily: FONTS.BODY,
                },
              ]}
            >
              Please upload the following documents for verification:
            </Text>

            {/* ID Proof Upload */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginBottom: verticalScale(6),
                  marginTop: verticalScale(10),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              ID Proof (Aadhar/PAN/Passport)
            </Text>
            <Pressable
              onPress={() => {
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: businessIdProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: businessIdProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: businessIdProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={businessIdProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={businessIdProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: businessIdProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: businessIdProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {businessIdProof ? 'ID Proof uploaded' : 'Click to upload ID proof (PNG, JPG, PDF)'}
                </Text>
              </View>
            </Pressable>

            {/* Business Proof Upload */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginBottom: verticalScale(6),
                  marginTop: verticalScale(10),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              Business Proof (Registration/GST Certificate)
            </Text>
            <Pressable
              onPress={() => {
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: businessProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: businessProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: businessProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={businessProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={businessProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: businessProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: businessProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {businessProof ? 'Business Proof uploaded' : 'Click to upload business proof (PNG, JPG, PDF)'}
                </Text>
              </View>
            </Pressable>

            {/* Address Proof Upload */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginBottom: verticalScale(6),
                  marginTop: verticalScale(10),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              Address Proof
            </Text>
            <Pressable
              onPress={() => {
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: businessAddressProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: businessAddressProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: businessAddressProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={businessAddressProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={businessAddressProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: businessAddressProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: businessAddressProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {businessAddressProof ? 'Address Proof uploaded' : 'Click to upload address proof (PNG, JPG, PDF)'}
                </Text>
              </View>
            </Pressable>

            {/* Seller Benefits */}
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Seller Benefits
              </Text>
            </Surface>

            <View
              style={[
                styles.benefitsContainer,
                {
                  marginBottom: verticalScale(20),
                },
              ]}
            >
              {[
                'List unlimited properties for free',
                'Access to verified buyers and tenants',
                'Professional property management tools',
                'Market insights and pricing analytics',
                'Dedicated seller support',
              ].map((benefit, index) => (
                <View
                  key={index}
                  style={[
                    styles.benefitItem,
                    {
                      marginBottom: verticalScale(10),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bulletPoint,
                      {
                        fontSize: scale(16),
                        color: theme.colors.primary,
                        marginRight: scale(8),
                        lineHeight: responsiveValues.labelFontSize * 1.4,
                      },
                    ]}
                  >
                    •
                  </Text>
                  <Text
                    variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                    style={[
                      styles.benefitText,
                      {
                        fontSize: responsiveValues.labelFontSize,
                        color: theme.colors.onSurface,
                        flex: 1,
                        fontFamily: FONTS.BODY,
                        lineHeight: responsiveValues.labelFontSize * 1.4,
                      },
                    ]}
                  >
                    {benefit}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Additional Information Section - Only for Buyer */}
        {selectedRole === 'buyer' && (
          <>
        <Surface
          style={[
            styles.sectionHeader,
            {
              backgroundColor: theme.colors.primaryContainer,
              paddingHorizontal: scale(12),
              paddingVertical: verticalScale(10),
              borderRadius: scale(8),
              marginTop: verticalScale(20),
              marginBottom: verticalScale(15),
            },
          ]}
          elevation={0}
        >
          <Text
            variant={isTablet ? 'titleMedium' : 'bodyLarge'}
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.primary,
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            Additional Information
          </Text>
        </Surface>

        {/* Phone */}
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
          Phone Number
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
          value={formData.phone}
          onChangeText={(v: string) => handleChange('phone', v)}
          error={!!errors.phone}
          style={[
            styles.input,
            {
              fontSize: responsiveValues.inputFontSize,
              marginBottom: responsiveValues.inputMarginBottom,
              fontFamily: FONTS.BODY,
            },
          ]}
          outlineColor={errors.phone ? theme.colors.error : theme.colors.outlineVariant}
          activeOutlineColor={errors.phone ? theme.colors.error : theme.colors.primary}
          contentStyle={{
            fontFamily: FONTS.BODY,
          }}
        />
        {errors.phone && (
          <Text style={[styles.errorText, { color: theme.colors.error, fontSize: scale(12) }]}>
            {errors.phone}
          </Text>
        )}

        {/* City */}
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
          City
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Enter your city"
          value={formData.city}
          onChangeText={(v: string) => handleChange('city', v)}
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

        {/* State */}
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
          State
        </Text>
        <TextInput
          mode="outlined"
          placeholder="Select State"
          value={formData.state}
          onChangeText={(v: string) => handleChange('state', v)}
          right={
            <View style={styles.chevronIcon}>
              <Icon name="chevron-down" size={scale(20)} color={theme.colors.onSurfaceVariant} />
            </View>
          }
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
          </>
        )}

        {/* Identity Verification Documents - Only for Buyer */}
        {selectedRole === 'buyer' && (
          <>
            <Surface
              style={[
                styles.sectionHeader,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  paddingHorizontal: scale(12),
                  paddingVertical: verticalScale(10),
                  borderRadius: scale(8),
                  marginTop: verticalScale(20),
                  marginBottom: verticalScale(15),
                },
              ]}
              elevation={0}
            >
              <Text
                variant={isTablet ? 'titleMedium' : 'bodyLarge'}
                style={[
                  styles.sectionTitle,
                  {
                    fontSize: responsiveValues.sectionTitleFontSize,
                    color: theme.colors.primary,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Identity Verification Documents
              </Text>
            </Surface>

            <Text
              variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
              style={[
                styles.documentDescription,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurfaceVariant,
                  marginBottom: verticalScale(15),
                  fontFamily: FONTS.BODY,
                },
              ]}
            >
              Please upload the following documents for verification:
            </Text>

            {/* ID Proof Upload */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginBottom: verticalScale(6),
                  marginTop: verticalScale(10),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              ID Proof (Aadhar/PAN/Passport)
            </Text>
            <Pressable
              onPress={() => {
                // TODO: Implement document picker
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: idProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: idProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: idProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={idProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={idProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: idProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: idProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {idProof ? 'ID Proof uploaded' : 'Click to upload ID proof (PNG, JPG, PDF)'}
                </Text>
              </View>
            </Pressable>

            {/* Address Proof Upload */}
            <Text
              variant={isTablet ? 'titleMedium' : 'bodyLarge'}
              style={[
                styles.label,
                {
                  fontSize: responsiveValues.labelFontSize,
                  color: theme.colors.onSurface,
                  marginBottom: verticalScale(6),
                  marginTop: verticalScale(10),
                  fontFamily: FONTS.LABEL,
                },
              ]}
            >
              Address Proof (Utility Bill/Rental Agreement)
            </Text>
            <Pressable
              onPress={() => {
                // TODO: Implement document picker
                Alert.alert('Upload Document', 'Document picker will be implemented here');
              }}
              style={[
                styles.uploadButton,
                {
                  borderColor: addressProof ? theme.colors.primary : theme.colors.outlineVariant,
                  backgroundColor: addressProof ? theme.colors.primaryContainer + '20' : theme.colors.surface,
                  borderWidth: addressProof ? 1.5 : 1,
                  paddingVertical: verticalScale(14),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(8),
                  marginBottom: verticalScale(12),
                },
              ]}
            >
              <View style={styles.uploadContent}>
                <Icon
                  name={addressProof ? 'check-circle' : 'upload'}
                  size={scale(20)}
                  color={addressProof ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
                  style={[
                    styles.uploadText,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      color: addressProof ? theme.colors.primary : theme.colors.onSurfaceVariant,
                      marginLeft: scale(10),
                      fontFamily: addressProof ? FONTS.BUTTON : FONTS.BODY,
                    },
                  ]}
                >
                  {addressProof ? 'Address Proof uploaded' : 'Click to upload address proof (PNG, JPG, PDF)'}
                </Text>
              </View>
            </Pressable>
          </>
        )}

        {/* Terms & Conditions */}
        <Pressable
          style={[
            styles.termsRow,
            {
              backgroundColor: agreeTerms
                ? theme.colors.primaryContainer + '20'
                : 'transparent',
              padding: scale(12),
              borderRadius: scale(8),
              borderWidth: agreeTerms ? 1.5 : 1,
              borderColor: agreeTerms
                ? theme.colors.primary
                : theme.colors.outlineVariant,
            },
          ]}
          onPress={() => setAgreeTerms(!agreeTerms)}
          android_ripple={{ color: theme.colors.primaryContainer }}
        >
          <Checkbox
            status={agreeTerms ? 'checked' : 'unchecked'}
            onPress={() => setAgreeTerms(!agreeTerms)}
            color={theme.colors.primary}
            uncheckedColor={theme.colors.outlineVariant}
          />
          <Text
            variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
            style={[
              styles.termsText,
              {
                fontSize: responsiveValues.linkFontSize,
                color: agreeTerms
                  ? theme.colors.primary
                  : theme.colors.onSurfaceVariant,
                fontFamily: agreeTerms ? FONTS.BUTTON : FONTS.BODY,
                flex: 1,
                marginLeft: scale(8),
              },
            ]}
          >
            I agree to the Terms of Service and Privacy Policy.
          </Text>
        </Pressable>

        {/* Buttons Container */}
        <View
          style={[
            styles.buttonContainer,
            {
              marginTop: verticalScale(20),
              marginBottom: verticalScale(20),
            },
          ]}
        >
          {/* Back Button */}
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            textColor={theme.colors.primary}
            style={[
              styles.backBtn,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                marginBottom: verticalScale(12),
                borderColor: theme.colors.primary,
                borderWidth: 1.5,
                shadowColor: theme.colors.primary,
                shadowOffset: {
                  width: 0,
                  height: 2,
                },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
              },
            ]}
            contentStyle={{
              paddingVertical: isTablet ? 12 : 8,
            }}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
              letterSpacing: 0.5,
            }}
          >
            Back
          </Button>

          {/* Submit Button */}
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading || !agreeTerms}
            buttonColor={theme.colors.primary}
            style={[
              styles.submitBtn,
              {
                height: responsiveValues.buttonHeight,
                borderRadius: responsiveValues.buttonBorderRadius,
                marginBottom: verticalScale(12),
                opacity: !agreeTerms ? 0.6 : 1,
                shadowColor: theme.colors.primary,
                shadowOffset: {
                  width: 0,
                  height: 4,
                },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              },
            ]}
            contentStyle={{
              paddingVertical: isTablet ? 12 : 8,
            }}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
              letterSpacing: 0.5,
            }}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </Button>
        </View>

        {/* Sign In Link */}
        <Pressable
          style={styles.signInLink}
          onPress={() => navigation.navigate('Login', { user_type: selectedRole })}
        >
          <Text
            variant={isTablet ? 'bodyLarge' : 'bodyMedium'}
            style={[
              styles.signInText,
              {
                fontSize: responsiveValues.linkFontSize,
                color: theme.colors.primary,
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            Already have an account? Sign In
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignupScreen;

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
  sectionTitle: {
    fontWeight: '600',
  },
  sectionHeader: {
    width: '100%',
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
  errorText: {
    marginTop: -10,
    marginBottom: 10,
  },
  chevronIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 8,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 15,
  },
  termsText: {
    flex: 1,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
  },
  backBtn: {
    width: '100%',
  },
  submitBtn: {
    width: '100%',
  },
  signInLink: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  signInText: {
    textDecorationLine: 'underline',
  },
  documentDescription: {
    lineHeight: 20,
  },
  uploadButton: {
    width: '100%',
  },
  uploadContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadText: {
    flex: 1,
  },
  helperText: {
    lineHeight: 16,
  },
  benefitsContainer: {
    width: '100%',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bulletPoint: {
    lineHeight: 20,
  },
  benefitText: {
    lineHeight: 20,
  },
  infoBox: {
    width: '100%',
  },
  infoText: {
    lineHeight: 18,
  },
  zipcodeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
});

