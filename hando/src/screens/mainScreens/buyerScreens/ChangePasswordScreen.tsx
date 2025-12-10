/**
 * ChangePasswordScreen - Change Password Screen
 * 
 * Features:
 * - Change password form
 * - Current password, new password, confirm password
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module ChangePasswordScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import {
  Text,
  TextInput,
  Surface,
  useTheme,
  IconButton,
  Button,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS } from '../../../constants/fonts';
import apiService from '../../../services/api';
import ConfirmDialog from '../../../components/ConfirmDialog';

type ChangePasswordNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

const ChangePasswordScreen = () => {
  const navigation = useNavigation<ChangePasswordNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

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

  const responsiveValues = useMemo(() => {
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
      labelFontSize: scaleValue(14) * fontMultiplier,
      inputFontSize: scaleValue(16) * fontMultiplier,
      inputHeight: verticalScaleValue(50),
      buttonHeight: verticalScaleValue(50),
      buttonFontSize: scaleValue(16) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New password and confirm password do not match');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmChangePassword = async () => {
    try {
      setLoading(true);
      setShowConfirmDialog(false);
      // TODO: Implement API call to change password
      Alert.alert('Success', 'Password changed successfully');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#22357C' }]} edges={['top']}>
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
            Change Password
          </Text>
          <View style={{ width: responsiveValues.headerIconSize + 16 }} />
        </View>
      </Surface>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, responsiveValues.spacingLg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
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
              Current Password*
            </Text>
            <TextInput
              mode="outlined"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry={!showCurrentPassword}
              right={
                <TextInput.Icon
                  icon={showCurrentPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                />
              }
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
              New Password*
            </Text>
            <TextInput
              mode="outlined"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNewPassword}
              right={
                <TextInput.Icon
                  icon={showNewPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                />
              }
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
              Confirm New Password*
            </Text>
            <TextInput
              mode="outlined"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              right={
                <TextInput.Icon
                  icon={showConfirmPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              }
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

          <Button
            mode="contained"
            onPress={handleChangePassword}
            loading={loading}
            disabled={loading}
            style={[
              styles.submitButton,
              {
                height: responsiveValues.buttonHeight,
                marginTop: responsiveValues.spacingLg,
              },
            ]}
            contentStyle={{
              height: responsiveValues.buttonHeight,
            }}
            labelStyle={{
              fontSize: responsiveValues.buttonFontSize,
              fontFamily: FONTS.BUTTON,
            }}
          >
            Change Password
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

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
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#8EC641',
  },
});

export default ChangePasswordScreen;

