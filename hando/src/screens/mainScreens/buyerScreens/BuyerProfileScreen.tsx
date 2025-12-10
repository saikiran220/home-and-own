/**
 * BuyerProfileScreen - Buyer Profile Management Screen
 * 
 * Features:
 * - User profile display with edit option
 * - My Visits and My Requests quick access
 * - Notification preferences
 * - App preferences
 * - Account settings
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module BuyerProfileScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Image,
  Alert,
  Pressable,
  Linking,
  Platform,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  ActivityIndicator,
  IconButton,
  Switch,
  Card,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FONTS } from '../../../constants/fonts';
import apiService from '../../../services/api';
import BottomNavBar from '../../../components/BottomNavBar';
import { useRequests } from '../../../hooks/useRequests';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type BuyerProfileNavProp = NativeStackNavigationProp<RootStackParamList>;

interface UserData {
  id?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  profile_image?: string;
}

interface ResponsiveValues {
  headerPaddingTop: number;
  headerPaddingBottom: number;
  headerPaddingHorizontal: number;
  profileImageSize: number;
  profileBadgeSize: number;
  profileNameFontSize: number;
  profileEmailFontSize: number;
  profilePhoneFontSize: number;
  notificationIconSize: number;
  cardHeight: number;
  cardIconSize: number;
  cardTitleFontSize: number;
  cardSubtitleFontSize: number;
  sectionTitleFontSize: number;
  menuItemHeight: number;
  menuIconSize: number;
  menuLabelFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
}

interface MenuItemProps {
  icon: string;
  label: string;
  onPress?: () => void;
  showArrow?: boolean;
}

interface MenuSwitchProps {
  icon: string;
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  SMALL_DEVICE_THRESHOLD: 375,
  TABLET_THRESHOLD: 768,
  TABLET_LANDSCAPE_THRESHOLD: 600,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
  TYPOGRAPHY: {
    FONT_SIZES: {
      HEADLINE_LARGE: 28,
      HEADLINE_MEDIUM: 24,
      HEADLINE_SMALL: 20,
      TITLE_LARGE: 22,
      TITLE_MEDIUM: 18,
      TITLE_SMALL: 16,
      BODY_LARGE: 16,
      BODY_MEDIUM: 15,
      BODY_SMALL: 14,
      LABEL_LARGE: 14,
      LABEL_MEDIUM: 12,
      LABEL_SMALL: 11,
    },
  },
};

// ============================================================================
// COMPONENTS
// ============================================================================

const MenuItem: React.FC<MenuItemProps & { iconSize?: number; labelFontSize?: number }> = ({ 
  icon, 
  label, 
  onPress, 
  showArrow = true,
  iconSize = 22,
  labelFontSize,
}) => {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        pressed && { backgroundColor: theme.colors.surfaceVariant },
      ]}
    >
      <Icon name={icon} size={iconSize} color={theme.colors.primary} style={styles.menuIcon} />
      <Text
        variant="bodyMedium"
        style={[
          styles.menuLabel,
          {
            color: theme.colors.onSurface,
            fontFamily: FONTS.BODY,
            fontSize: labelFontSize,
          },
        ]}
      >
        {label}
      </Text>
      {showArrow && (
        <Icon name="chevron-right" size={iconSize + 2} color={theme.colors.onSurfaceVariant} />
      )}
    </Pressable>
  );
};

const MenuSwitch: React.FC<MenuSwitchProps & { iconSize?: number; labelFontSize?: number }> = ({ 
  icon, 
  label, 
  value, 
  onValueChange,
  iconSize = 22,
  labelFontSize,
}) => {
  const theme = useTheme();
  return (
    <View style={styles.menuItem}>
      <Icon name={icon} size={iconSize} color={theme.colors.primary} style={styles.menuIcon} />
      <Text
        variant="bodyMedium"
        style={[
          styles.menuLabel,
          {
            color: theme.colors.onSurface,
            fontFamily: FONTS.BODY,
            fontSize: labelFontSize,
          },
        ]}
      >
        {label}
      </Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        thumbColor={value ? '#8EC641' : '#ccc'}
        trackColor={{ true: '#D6F5C9', false: '#eee' }}
      />
    </View>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BuyerProfileScreen = () => {
  const navigation = useNavigation<BuyerProfileNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [language, setLanguage] = useState<string>('en');
  const [visitsCount, setVisitsCount] = useState<number>(0);
  const [requestsCount, setRequestsCount] = useState<number>(0);

  const { requests } = useRequests();

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    initializeProfile();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      initializeProfile();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (requests) {
      setRequestsCount(requests.length);
      const visits = requests.filter((r) => r.status === 'completed' || r.status === 'confirmed');
      setVisitsCount(visits.length);
    }
  }, [requests]);

  // Calculate orientation and screen dimensions
  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;

  // Responsive scaling functions - matching BuyerHomeScreen pattern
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

  // Responsive values
  const responsiveValues = useMemo<ResponsiveValues>(() => {
    return {
      headerPaddingTop: verticalScale(36) + insets.top,
      headerPaddingBottom: verticalScale(24),
      headerPaddingHorizontal: scale(20),
      profileImageSize: scale(80),
      profileBadgeSize: scale(32),
      profileNameFontSize: scale(20) * fontMultiplier,
      profileEmailFontSize: scale(13) * fontMultiplier,
      profilePhoneFontSize: scale(13) * fontMultiplier,
      notificationIconSize: scale(24),
      cardHeight: verticalScale(100),
      cardIconSize: scale(32),
      cardTitleFontSize: scale(16) * fontMultiplier,
      cardSubtitleFontSize: scale(12) * fontMultiplier,
      sectionTitleFontSize: scale(15) * fontMultiplier,
      menuItemHeight: verticalScale(50),
      menuIconSize: scale(22),
      menuLabelFontSize: scale(15) * fontMultiplier,
      buttonHeight: verticalScale(50),
      buttonFontSize: scale(16) * fontMultiplier,
      spacingXs: scale(4),
      spacingSm: scale(8),
      spacingMd: scale(16),
      spacingLg: scale(24),
    };
  }, [scale, verticalScale, fontMultiplier, insets.top]);

  const initializeProfile = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadUserData(),
        loadProfileImage(),
        loadPreferences(),
        loadLanguage(),
      ]);
    } catch (error) {
      console.error('[BuyerProfile] Error initializing profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = async () => {
    try {
      const response = await apiService.getCurrentUser();
      if (response.success && response.data) {
        setUserData(response.data as UserData);
      } else {
        // If API fails, try to get user data from token or use defaults
        console.warn('[BuyerProfile] getCurrentUser API returned success=false, using fallback');
        // Try to get user info from AsyncStorage if available
        try {
          const storedUser = await AsyncStorage.getItem('user_data');
          if (storedUser) {
            setUserData(JSON.parse(storedUser) as UserData);
          }
        } catch (storageError) {
          console.error('[BuyerProfile] Error loading user from storage:', storageError);
        }
      }
    } catch (error: any) {
      console.error('[BuyerProfile] Error loading user data:', error);
      // Handle 404 specifically - endpoint might not exist yet
      if (error.status === 404) {
        console.warn('[BuyerProfile] /api/auth/me endpoint not found (404). Using fallback data.');
        // Try to get user info from AsyncStorage if available
        try {
          const storedUser = await AsyncStorage.getItem('user_data');
          if (storedUser) {
            setUserData(JSON.parse(storedUser) as UserData);
          }
        } catch (storageError) {
          console.error('[BuyerProfile] Error loading user from storage:', storageError);
        }
      }
    }
  };

  const loadProfileImage = async () => {
    try {
      const savedImage = await AsyncStorage.getItem('profileImage');
      if (savedImage) {
        setProfileImage(savedImage);
      } else if (userData?.profile_image) {
        setProfileImage(userData.profile_image);
      } else {
        setProfileImage(null);
      }
    } catch (error) {
      console.error('[BuyerProfile] Error loading profile image:', error);
      // Fallback to user data profile image if available
      if (userData?.profile_image) {
        setProfileImage(userData.profile_image);
      } else {
        setProfileImage(null);
      }
    }
  };

  const prefKey = (name: string) => `pref_${name}_${userData?.id || 'guest'}`;

  const loadPreferences = async () => {
    try {
      const [p, e, s] = await Promise.all([
        AsyncStorage.getItem(prefKey('push')),
        AsyncStorage.getItem(prefKey('email')),
        AsyncStorage.getItem(prefKey('sms')),
      ]);
      if (p !== null) setPushEnabled(p === 'true');
      if (e !== null) setEmailEnabled(e === 'true');
      if (s !== null) setSmsEnabled(s === 'true');
    } catch (error) {
      console.error('[BuyerProfile] Error loading preferences:', error);
      // Keep default values (all enabled) if storage fails
    }
  };

  const savePreference = async (name: 'push' | 'email' | 'sms', value: boolean) => {
    try {
      await AsyncStorage.setItem(prefKey(name), String(value));
    } catch (error) {
      console.error('[BuyerProfile] Error saving preference:', error);
      // Preference change is still applied to state even if storage fails
    }
  };

  const loadLanguage = async () => {
    try {
      const lang = await AsyncStorage.getItem('app_language');
      if (lang) setLanguage(lang);
    } catch (error) {
      console.error('[BuyerProfile] Error loading language:', error);
      // Keep default language ('en') if storage fails
    }
  };

  // ================= SYSTEM SETTINGS HANDLERS ===================
  
  // Open App Settings (permissions, notifications, storage, etc.)
  const openAppSettings = () => {
    Linking.openSettings();
  };

  // Open App Notification Settings
  const openNotificationSettings = () => {
    if (Platform.OS === 'android') {
      // Android deep link to notification settings
      Linking.openURL('android.settings.APP_NOTIFICATION_SETTINGS').catch(() => {
        // Fallback to general settings if deep link fails
        Linking.openSettings();
      });
    } else {
      Linking.openSettings(); // iOS only allows full settings
    }
  };

  // Open Location / GPS settings
  const openLocationSettings = () => {
    if (Platform.OS === 'android') {
      Linking.openURL('android.settings.LOCATION_SOURCE_SETTINGS').catch(() => {
        Linking.openSettings();
      });
    } else {
      Linking.openURL('App-Prefs:root=Privacy&path=LOCATION').catch(() => {
        Linking.openSettings();
      });
    }
  };

  // Open Wi-Fi settings
  const openWifiSettings = () => {
    if (Platform.OS === 'android') {
      Linking.openURL('android.settings.WIFI_SETTINGS').catch(() => {
        Linking.openSettings();
      });
    } else {
      Linking.openURL('App-Prefs:root=WIFI').catch(() => {
        Linking.openSettings();
      });
    }
  };

  // Open Mobile Data settings
  const openMobileDataSettings = () => {
    if (Platform.OS === 'android') {
      Linking.openURL('android.settings.DATA_ROAMING_SETTINGS').catch(() => {
        Linking.openSettings();
      });
    } else {
      Linking.openURL('App-Prefs:root=MOBILE_DATA_SETTINGS_ID').catch(() => {
        Linking.openSettings();
      });
    }
  };

  // Open Battery Optimization settings
  const openBatterySettings = () => {
    if (Platform.OS === 'android') {
      Linking.openURL('android.settings.IGNORE_BATTERY_OPTIMIZATION_SETTINGS').catch(() => {
        Linking.openSettings();
      });
    } else {
      Linking.openSettings();
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.removeAuthToken();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Splash' }],
              });
            } catch (error) {
              console.error('[BuyerProfile] Error during logout:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const displayName =
    userData?.first_name && userData?.last_name
      ? `${userData.first_name} ${userData.last_name}`
      : userData?.first_name || 'Guest User';
  const displayEmail = userData?.email || 'guest@example.com';
  const displayPhone = userData?.phone_number || '+91 00000 00000';

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator animating={true} color={theme.colors.primary} size="large" />
          <Text
            variant="bodyLarge"
            style={[styles.loadingText, { color: theme.colors.onSurface, fontFamily: FONTS.BODY }]}
          >
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#22357C' }]} edges={['top']}>
      {/* Header */}
      <Surface
          style={[
            styles.header,
            {
              paddingTop: responsiveValues.headerPaddingTop,
              paddingBottom: responsiveValues.headerPaddingBottom,
              paddingHorizontal: responsiveValues.headerPaddingHorizontal,
              backgroundColor: '#22357C',
            },
          ]}
        >
          <View style={styles.headerRow}>
            {/* Profile Image */}
            <View style={styles.profileImageWrapper}>
              <Image
                source={
                  profileImage
                    ? { uri: profileImage }
                    : {
                        uri: 'https://via.placeholder.com/80/22357C/FFFFFF?text=BU',
                      }
                }
                style={[
                  styles.profilePic,
                  {
                    width: responsiveValues.profileImageSize,
                    height: responsiveValues.profileImageSize,
                    borderRadius: responsiveValues.profileImageSize / 2,
                  },
                ]}
              />
              <Pressable
                style={[
                  styles.profileBadgeIcon,
                  {
                    width: responsiveValues.profileBadgeSize,
                    height: responsiveValues.profileBadgeSize,
                    borderRadius: responsiveValues.profileBadgeSize / 2,
                  },
                ]}
                onPress={() => {
                  // TODO: Navigate to edit profile
                  Alert.alert('Coming Soon', 'Edit Profile will be available soon!');
                }}
              >
                <Icon name="pencil" size={responsiveValues.profileBadgeSize * 0.6} color="#22357C" />
              </Pressable>
            </View>

            {/* Profile Info */}
            <View style={styles.profileInfoCol}>
              <Text
                variant="titleLarge"
                style={[
                  styles.profileName,
                  {
                    fontSize: responsiveValues.profileNameFontSize,
                    color: '#8EC641',
                    fontFamily: FONTS.HEADING,
                  },
                ]}
              >
                {displayName}
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.profileEmail,
                  {
                    fontSize: responsiveValues.profileEmailFontSize,
                    color: '#FFFFFF',
                    fontFamily: FONTS.BODY,
                  },
                ]}
              >
                {displayEmail}
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.profilePhone,
                  {
                    fontSize: responsiveValues.profilePhoneFontSize,
                    color: '#FFFFFF',
                    fontFamily: FONTS.BODY,
                  },
                ]}
              >
                {displayPhone}
              </Text>
            </View>

            {/* Notification Icon */}
            <IconButton
              icon="bell-outline"
              iconColor="#FFFFFF"
              size={responsiveValues.notificationIconSize}
              onPress={() => {
                // TODO: Navigate to notifications
                Alert.alert('Coming Soon', 'Notifications will be available soon!');
              }}
              style={styles.notificationIcon}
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
          {/* Quick Access Cards */}
          <View style={[styles.quickAccessRow, { marginTop: responsiveValues.spacingLg }]}>
            <Pressable
              style={[
                styles.quickAccessCard,
                {
                  height: responsiveValues.cardHeight,
                  marginRight: responsiveValues.spacingSm,
                },
              ]}
              onPress={() => navigation.navigate('MyVisits' as any)}
            >
              <Icon name="map-marker" size={responsiveValues.cardIconSize} color="#1F3C88" />
              <Text
                variant="titleMedium"
                style={[
                  styles.cardTitle,
                  {
                    fontSize: responsiveValues.cardTitleFontSize,
                    color: '#1F3C88',
                    fontFamily: FONTS.BUTTON,
                    marginTop: responsiveValues.spacingSm,
                  },
                ]}
              >
                My Visits
              </Text>
              <Text
                variant="bodySmall"
                style={[
                  styles.cardSubtitle,
                  {
                    fontSize: responsiveValues.cardSubtitleFontSize,
                    color: '#6B7280',
                    fontFamily: FONTS.BODY,
                    marginTop: responsiveValues.spacingXs,
                  },
                ]}
              >
                {visitsCount} total
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.quickAccessCard,
                {
                  height: responsiveValues.cardHeight,
                  marginLeft: responsiveValues.spacingSm,
                },
              ]}
              onPress={() => navigation.navigate('MyBookings' as any)}
            >
              <Icon name="calendar" size={responsiveValues.cardIconSize} color="#1F3C88" />
              <Text
                variant="titleMedium"
                style={[
                  styles.cardTitle,
                  {
                    fontSize: responsiveValues.cardTitleFontSize,
                    color: '#1F3C88',
                    fontFamily: FONTS.BUTTON,
                    marginTop: responsiveValues.spacingSm,
                  },
                ]}
              >
                My Bookings
              </Text>
              <Text
                variant="bodySmall"
                style={[
                  styles.cardSubtitle,
                  {
                    fontSize: responsiveValues.cardSubtitleFontSize,
                    color: '#6B7280',
                    fontFamily: FONTS.BODY,
                    marginTop: responsiveValues.spacingXs,
                  },
                ]}
              >
                {requestsCount} total
              </Text>
            </Pressable>
          </View>

          {/* General Options */}
          <Card style={styles.menuSection} elevation={1}>
            <MenuItem
              icon="message-question-outline"
              label="My Enquiries"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('MyEnquiries' as any);
              }}
            />
            <MenuItem
              icon="bookmark-outline"
              label="Saved Properties"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('SavedProperties' as any);
              }}
            />
            <MenuItem
              icon="key-outline"
              label="Sell/Rent Property"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                Alert.alert('Coming Soon', 'Sell/Rent Property will be available soon!');
              }}
            />
            <MenuItem
              icon="account-tie"
              label="Join as Agent"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('JoinAsAgent' as any);
              }}
            />
            <MenuItem
              icon="filter-outline"
              label="Preferences"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('Preferences' as any);
              }}
            />
          </Card>

          {/* Notifications */}
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.onSurface,
                fontFamily: FONTS.BUTTON,
                marginTop: responsiveValues.spacingLg,
                marginBottom: responsiveValues.spacingSm,
              },
            ]}
          >
            Notifications
          </Text>
          <Card style={styles.menuSection} elevation={1}>
            <MenuSwitch
              icon="bell-outline"
              label="Push Notifications"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              value={pushEnabled}
              onValueChange={(v) => {
                setPushEnabled(v);
                savePreference('push', v);
              }}
            />
            <MenuSwitch
              icon="email-outline"
              label="Email Alerts"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              value={emailEnabled}
              onValueChange={(v) => {
                setEmailEnabled(v);
                savePreference('email', v);
              }}
            />
            <MenuSwitch
              icon="message-text-outline"
              label="SMS Notifications"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              value={smsEnabled}
              onValueChange={(v) => {
                setSmsEnabled(v);
                savePreference('sms', v);
              }}
            />
          </Card>

          {/* App Preferences */}
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.onSurface,
                fontFamily: FONTS.BUTTON,
                marginTop: responsiveValues.spacingLg,
                marginBottom: responsiveValues.spacingSm,
              },
            ]}
          >
            App Preferences
          </Text>
          <Card style={styles.menuSection} elevation={1}>
            <MenuItem
              icon="translate"
              label={`Language (${language === 'en' ? 'English' : language === 'hi' ? 'Hindi' : language})`}
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                Alert.alert(
                  'Select Language',
                  'Choose your preferred language',
                  [
                    {
                      text: 'English',
                      onPress: async () => {
                        try {
                          await AsyncStorage.setItem('app_language', 'en');
                          setLanguage('en');
                        } catch (error) {
                          console.error('[BuyerProfile] Error saving language:', error);
                          setLanguage('en');
                        }
                      },
                    },
                    {
                      text: 'Hindi',
                      onPress: async () => {
                        try {
                          await AsyncStorage.setItem('app_language', 'hi');
                          setLanguage('hi');
                        } catch (error) {
                          console.error('[BuyerProfile] Error saving language:', error);
                          // Still update UI even if storage fails
                          setLanguage('hi');
                        }
                      },
                    },
                    { text: 'Cancel', style: 'cancel' },
                  ],
                  { cancelable: true }
                );
              }}
            />
            <MenuItem
              icon="history"
              label="Search History"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('SearchHistory' as any);
              }}
            />
          </Card>

          {/* Account Settings */}
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.onSurface,
                fontFamily: FONTS.BUTTON,
                marginTop: responsiveValues.spacingLg,
                marginBottom: responsiveValues.spacingSm,
              },
            ]}
          >
            Account Settings
          </Text>
          <Card style={styles.menuSection} elevation={1}>
            <MenuItem
              icon="account-edit-outline"
              label="Edit Profile"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('EditProfile' as any);
              }}
            />
            <MenuItem
              icon="file-document-outline"
              label="My Documents"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('MyDocuments' as any);
              }}
            />
            <MenuItem
              icon="lock-outline"
              label="Change Password"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('ChangePassword' as any);
              }}
            />
          </Card>

          {/* Policies */}
          <Card style={styles.menuSection} elevation={1}>
            <MenuItem
              icon="shield-check-outline"
              label="Privacy Policy"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('PrivacyPolicy' as any);
              }}
            />
            <MenuItem
              icon="file-document-outline"
              label="Terms & Conditions"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('TermsConditions' as any);
              }}
            />
            <MenuItem
              icon="help-circle-outline"
              label="Help & Support"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={() => {
                navigation.navigate('HelpSupport' as any);
              }}
            />
          </Card>

          {/* System Settings */}
          <Text
            variant="titleMedium"
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: theme.colors.onSurface,
                fontFamily: FONTS.BUTTON,
                marginTop: responsiveValues.spacingLg,
                marginBottom: responsiveValues.spacingSm,
              },
            ]}
          >
            System Settings
          </Text>
          <Card style={styles.menuSection} elevation={1}>
            <MenuItem
              icon="bell-ring-outline"
              label="Notification Settings"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openNotificationSettings}
            />
            <MenuItem
              icon="map-marker-radius-outline"
              label="Location Services"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openLocationSettings}
            />
            <MenuItem
              icon="wifi"
              label="Wi-Fi Settings"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openWifiSettings}
            />
            <MenuItem
              icon="signal"
              label="Mobile Data Settings"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openMobileDataSettings}
            />
            <MenuItem
              icon="battery-charging-70"
              label="Battery Optimization"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openBatterySettings}
            />
            <MenuItem
              icon="cog-outline"
              label="App System Settings"
              iconSize={responsiveValues.menuIconSize}
              labelFontSize={responsiveValues.menuLabelFontSize}
              onPress={openAppSettings}
            />
          </Card>

          {/* Logout Button */}
          <Pressable
            style={[
              styles.logoutBtn,
              {
                height: responsiveValues.buttonHeight,
                marginTop: responsiveValues.spacingLg,
                marginBottom: Math.max(insets.bottom, responsiveValues.spacingLg),
              },
            ]}
            onPress={handleLogout}
          >
            <Icon name="power" size={responsiveValues.menuIconSize} color="#FF3B30" style={{ marginRight: responsiveValues.spacingSm }} />
            <Text
              variant="titleMedium"
              style={[
                styles.logoutText,
                {
                  fontSize: responsiveValues.buttonFontSize,
                  color: '#FF3B30',
                  fontFamily: FONTS.BUTTON,
                },
              ]}
            >
              Log Out
            </Text>
          </Pressable>
        </ScrollView>

      {/* Bottom Navigation Bar */}
      <BottomNavBar activeTab="profile" />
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
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  header: {
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 20,
  },
  profileImageWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  profilePic: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  profileBadgeIcon: {
    position: 'absolute',
    bottom: 0,
    right: -8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  profileName: {
    fontWeight: 'bold',
  },
  profileEmail: {
    marginTop: 4,
  },
  profilePhone: {
    marginTop: 4,
  },
  notificationIcon: {
    marginLeft: 'auto',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
  },
  quickAccessRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickAccessCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    backgroundColor: '#FFFFFF',
  },
  cardTitle: {
    fontWeight: '500',
  },
  cardSubtitle: {
    fontWeight: '400',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
    minHeight: 50,
  },
  menuIcon: {
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontWeight: '500',
  },
  logoutBtn: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#FF3B30',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  logoutText: {
    fontWeight: 'bold',
  },
});

export default BuyerProfileScreen;

