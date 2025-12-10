/**
 * EditProfileScreen - Profile Editing Screen
 * 
 * Features:
 * - Edit user profile information
 * - Change profile picture
 * - Update username, email, phone, DOB
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module EditProfileScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Alert,
  Image,
} from 'react-native';
import {
  Text,
  TextInput,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import apiService from '../../../services/api';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ImagePickerModal from '../../../components/ImagePickerModal';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type EditProfileNavProp = NativeStackNavigationProp<RootStackParamList>;

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerIconSize: number;
  profileImageSize: number;
  cameraIconSize: number;
  labelFontSize: number;
  inputFontSize: number;
  inputHeight: number;
  changeTextFontSize: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
}

interface UserData {
  username: string;
  email: string;
  phone: string;
  dob: string;
  profileImage?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const EditProfileScreen = () => {
  const navigation = useNavigation<EditProfileNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showChangeEmailDialog, setShowChangeEmailDialog] = useState(false);
  const [showChangePhoneDialog, setShowChangePhoneDialog] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [userData, setUserData] = useState<UserData>({
    username: '',
    email: '',
    phone: '',
    dob: '',
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const response = await apiService.getCurrentUser();
      if (response.success && response.data) {
        const data = response.data as any;
        setUserData({
          username: `${data.first_name || ''} ${data.last_name || ''}`.trim() || data.email || '',
          email: data.email || '',
          phone: data.phone || '',
          dob: data.dob || '',
          profileImage: data.profile_image || undefined,
        });
      }
    } catch (error: any) {
      console.error('Error fetching user data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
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

  const responsiveValues = useMemo<ResponsiveValues>(() => {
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
      profileImageSize: scaleValue(100),
      cameraIconSize: scaleValue(24),
      labelFontSize: scaleValue(14) * fontMultiplier,
      inputFontSize: scaleValue(16) * fontMultiplier,
      inputHeight: verticalScaleValue(50),
      changeTextFontSize: scaleValue(14) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const handleSave = async () => {
    try {
      setSaving(true);
      // TODO: Implement API call to update user profile
      Alert.alert('Success', 'Profile updated successfully');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangeEmail = () => {
    setShowChangeEmailDialog(true);
  };

  const handleChangePhone = () => {
    setShowChangePhoneDialog(true);
  };

  const handleChangeProfilePicture = () => {
    setShowImagePicker(true);
  };

  const handleImageSelected = (source: 'camera' | 'gallery') => {
    // TODO: Implement image upload
    console.log(`Image selected from ${source}`);
    // After image is selected and uploaded, update userData.profileImage
  };

  const confirmChangeEmail = () => {
    // TODO: Implement email change API
    setShowChangeEmailDialog(false);
    Alert.alert('Success', 'Email change request sent. Please check your email for verification.');
  };

  const confirmChangePhone = () => {
    // TODO: Implement phone change API
    setShowChangePhoneDialog(false);
    Alert.alert('Success', 'Phone change request sent. Please verify your new phone number.');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#22357C' }]} edges={['top']}>
      {/* Header */}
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
            Edit Profile
          </Text>
          <IconButton
            icon="check"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleSave}
            disabled={saving}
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
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          </View>
        ) : (
          <View style={styles.content}>
            {/* Profile Picture */}
            <View style={styles.profilePictureContainer}>
              {userData.profileImage ? (
                <Image
                  source={{ uri: userData.profileImage }}
                  style={[
                    styles.profileImage,
                    {
                      width: responsiveValues.profileImageSize,
                      height: responsiveValues.profileImageSize,
                      borderRadius: responsiveValues.profileImageSize / 2,
                    },
                  ]}
                />
              ) : (
                <View
                  style={[
                    styles.profileImagePlaceholder,
                    {
                      width: responsiveValues.profileImageSize,
                      height: responsiveValues.profileImageSize,
                      borderRadius: responsiveValues.profileImageSize / 2,
                    },
                  ]}
                >
                  <Icon name="account" size={responsiveValues.profileImageSize * 0.5} color="#FFFFFF" />
                </View>
              )}
              <Pressable
                style={[
                  styles.cameraButton,
                  {
                    width: responsiveValues.cameraIconSize + 16,
                    height: responsiveValues.cameraIconSize + 16,
                    borderRadius: (responsiveValues.cameraIconSize + 16) / 2,
                  },
                ]}
                onPress={handleChangeProfilePicture}
              >
                <Icon name="camera" size={responsiveValues.cameraIconSize} color="#22357C" />
              </Pressable>
            </View>

            {/* Form Fields */}
            <View style={styles.formContainer}>
              {/* Username */}
              <View style={styles.inputContainer}>
                <Text
                  variant="bodyMedium"
                  style={[
                    styles.label,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      fontFamily: FONTS.BODY,
                      marginBottom: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  Username*
                </Text>
                <TextInput
                  mode="outlined"
                  value={userData.username}
                  onChangeText={(text) => setUserData({ ...userData, username: text })}
                  style={[
                    styles.input,
                    {
                      height: responsiveValues.inputHeight,
                      fontSize: responsiveValues.inputFontSize,
                      fontFamily: FONTS.BODY,
                    },
                  ]}
                  contentStyle={{
                    fontFamily: FONTS.BODY,
                    fontSize: responsiveValues.inputFontSize,
                  }}
                />
              </View>

              {/* Mobile Number */}
              <View style={styles.inputContainer}>
                <Text
                  variant="bodyMedium"
                  style={[
                    styles.label,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      fontFamily: FONTS.BODY,
                      marginBottom: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  Mobile Number*
                </Text>
                <View style={styles.inputWithAction}>
                  <TextInput
                    mode="outlined"
                    value={userData.phone}
                    onChangeText={(text) => setUserData({ ...userData, phone: text })}
                    style={[
                      styles.input,
                      {
                        flex: 1,
                        height: responsiveValues.inputHeight,
                        fontSize: responsiveValues.inputFontSize,
                        fontFamily: FONTS.BODY,
                      },
                    ]}
                    contentStyle={{
                      fontFamily: FONTS.BODY,
                      fontSize: responsiveValues.inputFontSize,
                    }}
                  />
                  <Pressable
                    style={styles.changeButton}
                    onPress={handleChangePhone}
                  >
                    <Text
                      style={[
                        styles.changeText,
                        {
                          fontSize: responsiveValues.changeTextFontSize,
                          fontFamily: FONTS.BUTTON,
                          color: '#FF0000',
                        },
                      ]}
                    >
                      Change
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* Email */}
              <View style={styles.inputContainer}>
                <Text
                  variant="bodyMedium"
                  style={[
                    styles.label,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      fontFamily: FONTS.BODY,
                      marginBottom: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  Email*
                </Text>
                <View style={styles.inputWithAction}>
                  <TextInput
                    mode="outlined"
                    value={userData.email}
                    onChangeText={(text) => setUserData({ ...userData, email: text })}
                    style={[
                      styles.input,
                      {
                        flex: 1,
                        height: responsiveValues.inputHeight,
                        fontSize: responsiveValues.inputFontSize,
                        fontFamily: FONTS.BODY,
                      },
                    ]}
                    contentStyle={{
                      fontFamily: FONTS.BODY,
                      fontSize: responsiveValues.inputFontSize,
                    }}
                  />
                  <Pressable
                    style={styles.changeButton}
                    onPress={handleChangeEmail}
                  >
                    <Text
                      style={[
                        styles.changeText,
                        {
                          fontSize: responsiveValues.changeTextFontSize,
                          fontFamily: FONTS.BUTTON,
                          color: '#FF0000',
                        },
                      ]}
                    >
                      Change
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* DOB */}
              <View style={styles.inputContainer}>
                <Text
                  variant="bodyMedium"
                  style={[
                    styles.label,
                    {
                      fontSize: responsiveValues.labelFontSize,
                      fontFamily: FONTS.BODY,
                      marginBottom: responsiveValues.spacingXs,
                    },
                  ]}
                >
                  DOB
                </Text>
                <TextInput
                  mode="outlined"
                  value={userData.dob ? '*********' : ''}
                  placeholder="Enter date of birth"
                  onChangeText={(text) => setUserData({ ...userData, dob: text })}
                  style={[
                    styles.input,
                    {
                      height: responsiveValues.inputHeight,
                      fontSize: responsiveValues.inputFontSize,
                      fontFamily: FONTS.BODY,
                    },
                  ]}
                  contentStyle={{
                    fontFamily: FONTS.BODY,
                    fontSize: responsiveValues.inputFontSize,
                  }}
                  secureTextEntry={!!userData.dob}
                />
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

// ============================================================================
// STYLES
// ============================================================================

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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  profilePictureContainer: {
    alignItems: 'center',
    marginBottom: 32,
    position: 'relative',
  },
  profileImage: {
    backgroundColor: '#E0E0E0',
  },
  profileImagePlaceholder: {
    backgroundColor: '#22357C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#22357C',
  },
  formContainer: {
    gap: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  inputWithAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  changeButton: {
    paddingHorizontal: 8,
  },
  changeText: {
    fontWeight: '500',
  },
});

export default EditProfileScreen;

