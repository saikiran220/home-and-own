/**
 * MyDocumentsScreen - Document Management Screen
 * 
 * Features:
 * - List of uploaded documents
 * - Upload/replace/view documents
 * - Document verification status
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module MyDocumentsScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Alert,
} from 'react-native';
import {
  Text,
  Surface,
  useTheme,
  IconButton,
  Card,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import ConfirmDialog from '../../../components/ConfirmDialog';
import ImagePickerModal from '../../../components/ImagePickerModal';

type MyDocumentsNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

interface Document {
  id: string;
  name: string;
  type: string;
  submittedDate: string;
  status: 'verified' | 'pending' | 'rejected';
}

const MyDocumentsScreen = () => {
  const navigation = useNavigation<MyDocumentsNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [showReplaceDialog, setShowReplaceDialog] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [documents] = useState<Document[]>([
    {
      id: '1',
      name: 'My_aadhar_Pdf',
      type: 'Aadhar Card',
      submittedDate: '07 July 2025',
      status: 'verified',
    },
  ]);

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
      sectionTitleFontSize: scaleValue(18) * fontMultiplier,
      docNameFontSize: scaleValue(14) * fontMultiplier,
      docTypeFontSize: scaleValue(12) * fontMultiplier,
      docDateFontSize: scaleValue(12) * fontMultiplier,
      infoTextFontSize: scaleValue(12) * fontMultiplier,
      buttonFontSize: scaleValue(14) * fontMultiplier,
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, isLandscape, insets.top, fontMultiplier]);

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
            My Documents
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
          <Text
            variant="headlineSmall"
            style={[
              styles.sectionTitle,
              {
                fontSize: responsiveValues.sectionTitleFontSize,
                color: '#22357C',
                fontFamily: FONTS.HEADING,
                marginBottom: responsiveValues.spacingMd,
              },
            ]}
          >
            Uploaded Documents
          </Text>

          {documents.map((doc) => (
            <Card
              key={doc.id}
              style={[styles.documentCard, { marginBottom: responsiveValues.spacingMd }]}
              elevation={2}
            >
              <Card.Content>
                <View style={styles.documentHeader}>
                  <View style={styles.documentIconContainer}>
                    <Icon name="file-pdf-box" size={40} color="#FF0000" />
                  </View>
                  <View style={styles.documentInfo}>
                    <Text
                      variant="titleMedium"
                      style={[
                        styles.documentName,
                        {
                          fontSize: responsiveValues.docNameFontSize,
                          fontFamily: FONTS.HEADING,
                        },
                      ]}
                    >
                      {doc.name}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={[
                        styles.documentType,
                        {
                          fontSize: responsiveValues.docTypeFontSize,
                          fontFamily: FONTS.BODY,
                          marginTop: responsiveValues.spacingXs,
                        },
                      ]}
                    >
                      Document: {doc.type}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={[
                        styles.documentDate,
                        {
                          fontSize: responsiveValues.docDateFontSize,
                          fontFamily: FONTS.BODY,
                          marginTop: responsiveValues.spacingXs,
                        },
                      ]}
                    >
                      Submitted: {doc.submittedDate}
                    </Text>
                  </View>
                  {doc.status === 'verified' && (
                    <Icon name="check-circle" size={24} color="#8EC641" />
                  )}
                </View>
                <View style={styles.buttonRow}>
                  <Pressable
                    style={[styles.actionButton, styles.replaceButton]}
                    onPress={() => {
                      setSelectedDocument(doc);
                      setShowReplaceDialog(true);
                    }}
                  >
                    <Text
                      style={[
                        styles.actionButtonText,
                        {
                          fontSize: responsiveValues.buttonFontSize,
                          color: '#8EC641',
                          fontFamily: FONTS.BUTTON,
                        },
                      ]}
                    >
                      Replace
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[styles.actionButton, styles.viewButton]}
                    onPress={() => {
                      Alert.alert('View Document', 'Document viewer coming soon');
                    }}
                  >
                    <Text
                      style={[
                        styles.actionButtonText,
                        {
                          fontSize: responsiveValues.buttonFontSize,
                          color: '#FFFFFF',
                          fontFamily: FONTS.BUTTON,
                        },
                      ]}
                    >
                      View
                    </Text>
                  </Pressable>
                </View>
              </Card.Content>
            </Card>
          ))}

          <Card style={styles.infoCard} elevation={0}>
            <Card.Content>
              <Text
                variant="bodySmall"
                style={[
                  styles.infoText,
                  {
                    fontSize: responsiveValues.infoTextFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#22357C',
                  },
                ]}
              >
                Your identity document is securely stored and used only for verification and visit-related purposes. We do not share your information publicly.
              </Text>
            </Card.Content>
          </Card>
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
    paddingTop: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
  },
  documentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  documentIconContainer: {
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontWeight: 'bold',
  },
  documentType: {
    color: '#6B7280',
  },
  documentDate: {
    color: '#6B7280',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replaceButton: {
    borderWidth: 1,
    borderColor: '#8EC641',
  },
  viewButton: {
    backgroundColor: '#8EC641',
  },
  actionButtonText: {
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#90CAF9',
    borderStyle: 'dashed',
    borderRadius: 8,
    marginTop: 16,
  },
  infoText: {
    fontWeight: '400',
  },
});

export default MyDocumentsScreen;

