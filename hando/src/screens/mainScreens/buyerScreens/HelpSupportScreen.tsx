/**
 * HelpSupportScreen - Help & Support Screen
 * 
 * Features:
 * - FAQ tab with expandable questions
 * - Contact tab with contact options
 * - Fully responsive design
 * - React Native Paper components
 * 
 * @module HelpSupportScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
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

type HelpSupportNavProp = NativeStackNavigationProp<RootStackParamList>;

const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  FONT_MULTIPLIER_LANDSCAPE: 1.15,
};

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

const faqs: FAQ[] = [
  {
    id: '1',
    question: 'How to book a property visit?',
    answer: 'Go to the property details and tap "Book Visit".',
  },
  {
    id: '2',
    question: 'What if the agent doesn\'t respond?',
    answer: 'You can contact our support team for assistance.',
  },
  {
    id: '3',
    question: 'Can I edit my scheduled visit?',
    answer: 'Yes, you can reschedule your visit from the Requests screen.',
  },
  {
    id: '4',
    question: 'Is there any fee for booking visits?',
    answer: 'No, booking property visits is completely free.',
  },
  {
    id: '5',
    question: 'How do I switch to seller or agent?',
    answer: 'You can switch your account type from the Profile settings.',
  },
];

const HelpSupportScreen = () => {
  const navigation = useNavigation<HelpSupportNavProp>();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [activeTab, setActiveTab] = useState<'faq' | 'contact'>('faq');
  const [expandedFaq, setExpandedFaq] = useState<string | null>('1');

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
      tabFontSize: scaleValue(16) * fontMultiplier,
      tabHeight: verticalScaleValue(44),
      faqQuestionFontSize: scaleValue(14) * fontMultiplier,
      faqAnswerFontSize: scaleValue(12) * fontMultiplier,
      contactTitleFontSize: scaleValue(14) * fontMultiplier,
      contactValueFontSize: scaleValue(12) * fontMultiplier,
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
            Help & Support
          </Text>
          <View style={{ width: responsiveValues.headerIconSize + 16 }} />
        </View>
      </Surface>

      <View style={styles.tabsContainer}>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'faq' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
            },
          ]}
          onPress={() => setActiveTab('faq')}
        >
          <Text
            style={[
              styles.tabText,
              {
                fontSize: responsiveValues.tabFontSize,
                color: activeTab === 'faq' ? '#FFFFFF' : '#22357C',
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            FAQ
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'contact' && styles.tabActive,
            {
              height: responsiveValues.tabHeight,
            },
          ]}
          onPress={() => setActiveTab('contact')}
        >
          <Text
            style={[
              styles.tabText,
              {
                fontSize: responsiveValues.tabFontSize,
                color: activeTab === 'contact' ? '#FFFFFF' : '#22357C',
                fontFamily: FONTS.BUTTON,
              },
            ]}
          >
            Contact
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, responsiveValues.spacingLg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'faq' ? (
          <View style={styles.faqContainer}>
            {faqs.map((faq) => (
              <Card
                key={faq.id}
                style={[styles.faqCard, { marginBottom: responsiveValues.spacingSm }]}
                elevation={1}
              >
                <Pressable
                  onPress={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                >
                  <Card.Content>
                    <View style={styles.faqHeader}>
                      <Text
                        variant="titleMedium"
                        style={[
                          styles.faqQuestion,
                          {
                            fontSize: responsiveValues.faqQuestionFontSize,
                            fontFamily: FONTS.HEADING,
                            flex: 1,
                          },
                        ]}
                      >
                        {faq.question}
                      </Text>
                      <Icon
                        name={expandedFaq === faq.id ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="#22357C"
                      />
                    </View>
                    {expandedFaq === faq.id && (
                      <Text
                        variant="bodySmall"
                        style={[
                          styles.faqAnswer,
                          {
                            fontSize: responsiveValues.faqAnswerFontSize,
                            fontFamily: FONTS.BODY,
                            marginTop: responsiveValues.spacingSm,
                            color: '#6B7280',
                          },
                        ]}
                      >
                        {faq.answer}
                      </Text>
                    )}
                  </Card.Content>
                </Pressable>
              </Card>
            ))}
          </View>
        ) : (
          <View style={styles.contactContainer}>
            <Card style={[styles.contactCard, { marginBottom: responsiveValues.spacingMd }]} elevation={1}>
              <Card.Content>
                <View style={styles.contactItem}>
                  <Icon name="headset" size={24} color="#22357C" />
                  <View style={styles.contactInfo}>
                    <Text
                      variant="titleMedium"
                      style={[
                        styles.contactTitle,
                        {
                          fontSize: responsiveValues.contactTitleFontSize,
                          fontFamily: FONTS.HEADING,
                        },
                      ]}
                    >
                      Customer Service
                    </Text>
                    <View style={styles.contactDivider} />
                    <Text
                      variant="bodySmall"
                      style={[
                        styles.contactValue,
                        {
                          fontSize: responsiveValues.contactValueFontSize,
                          fontFamily: FONTS.BODY,
                          color: '#22357C',
                        },
                      ]}
                    >
                      +91 00000 00000
                    </Text>
                  </View>
                  <Icon name="chevron-down" size={20} color="#6B7280" />
                </View>
              </Card.Content>
            </Card>

            <Card style={[styles.contactCard, { marginBottom: responsiveValues.spacingMd }]} elevation={1}>
              <Card.Content>
                <View style={styles.contactItem}>
                  <Icon name="whatsapp" size={24} color="#22357C" />
                  <Text
                    variant="titleMedium"
                    style={[
                      styles.contactTitle,
                      {
                        fontSize: responsiveValues.contactTitleFontSize,
                        fontFamily: FONTS.HEADING,
                        flex: 1,
                        marginLeft: 12,
                      },
                    ]}
                  >
                    WhatsApp
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6B7280" />
                </View>
              </Card.Content>
            </Card>

            <Card style={[styles.contactCard, { marginBottom: responsiveValues.spacingMd }]} elevation={1}>
              <Card.Content>
                <View style={styles.contactItem}>
                  <Icon name="web" size={24} color="#22357C" />
                  <Text
                    variant="titleMedium"
                    style={[
                      styles.contactTitle,
                      {
                        fontSize: responsiveValues.contactTitleFontSize,
                        fontFamily: FONTS.HEADING,
                        flex: 1,
                        marginLeft: 12,
                      },
                    ]}
                  >
                    Website
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6B7280" />
                </View>
              </Card.Content>
            </Card>

            <Card style={[styles.contactCard, { marginBottom: responsiveValues.spacingMd }]} elevation={1}>
              <Card.Content>
                <View style={styles.contactItem}>
                  <Icon name="linkedin" size={24} color="#22357C" />
                  <Text
                    variant="titleMedium"
                    style={[
                      styles.contactTitle,
                      {
                        fontSize: responsiveValues.contactTitleFontSize,
                        fontFamily: FONTS.HEADING,
                        flex: 1,
                        marginLeft: 12,
                      },
                    ]}
                  >
                    LinkedIn
                  </Text>
                  <Icon name="chevron-down" size={20} color="#6B7280" />
                </View>
              </Card.Content>
            </Card>
          </View>
        )}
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
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#22357C',
  },
  tabActive: {
    backgroundColor: '#22357C',
  },
  tabText: {
    fontWeight: '500',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  faqContainer: {
    paddingTop: 16,
  },
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  faqQuestion: {
    fontWeight: '500',
  },
  faqAnswer: {
    fontWeight: '400',
  },
  contactContainer: {
    paddingTop: 16,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactTitle: {
    fontWeight: '500',
  },
  contactDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 8,
  },
  contactValue: {
    fontWeight: '400',
  },
});

export default HelpSupportScreen;

