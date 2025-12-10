/**
 * ScheduleVisitScreen - Schedule a Property Visit
 * 
 * Features:
 * - Date selection calendar
 * - Time slot selection
 * - Note input
 * - Email integration with backend
 * - Responsive design
 * - React Native Paper components
 * 
 * @module ScheduleVisitScreen
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  Pressable,
  Alert,
  Modal,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Surface,
  useTheme,
  IconButton,
  Portal,
} from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../../../constants/fonts';
import apiService from '../../../services/api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type ScheduleVisitNavProp = NativeStackNavigationProp<RootStackParamList>;

interface DateCard {
  day: string;
  date: number;
  month: string;
  fullDate: Date;
}

interface TimeSlot {
  id: string;
  start: string;
  end: string;
  label: string;
}

interface ResponsiveValues {
  headerPaddingTop: number;
  headerTitleFontSize: number;
  headerIconSize: number;
  sectionTitleFontSize: number;
  calendarIconSize: number;
  dateCardWidth: number;
  dateCardHeight: number;
  dateCardBorderRadius: number;
  dayFontSize: number;
  dateFontSize: number;
  monthFontSize: number;
  timeSlotWidth: number;
  timeSlotHeight: number;
  timeSlotBorderRadius: number;
  timeSlotFontSize: number;
  noteInputHeight: number;
  noteInputFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  buttonBorderRadius: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
  spacingLg: number;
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
  TIME_SLOTS: [
    { id: '1', start: '10:00', end: '11:00', label: '10:00 AM - 11:00 AM' },
    { id: '2', start: '11:00', end: '12:00', label: '11:00 AM - 12:00 PM' },
    { id: '3', start: '12:00', end: '13:00', label: '12:00 PM - 01:00 PM' },
    { id: '4', start: '13:00', end: '14:00', label: '01:00 PM - 02:00 PM' },
    { id: '5', start: '14:00', end: '15:00', label: '02:00 PM - 03:00 PM' },
    { id: '6', start: '15:00', end: '16:00', label: '03:00 PM - 04:00 PM' },
  ] as TimeSlot[],
  DAYS_SHORT: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  DAYS_FULL: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  MONTHS_SHORT: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  MONTHS_FULL: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generate date cards for the next 7 days plus "Next Week" button
 */
const generateDateCards = (offset: number = 0): DateCard[] => {
  const cards: DateCard[] = [];
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() + (offset * 7));
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    
    cards.push({
      day: CONSTANTS.DAYS_SHORT[date.getDay()],
      date: date.getDate(),
      month: CONSTANTS.MONTHS_SHORT[date.getMonth()],
      fullDate: date,
    });
  }
  
  return cards;
};

/**
 * Check if date is today
 */
const isTodayDate = (date: Date): boolean => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

/**
 * Format date for API
 */
const formatDateForAPI = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format time for API
 */
const formatTimeForAPI = (timeSlot: TimeSlot): { start_time: string; end_time: string } => {
  return {
    start_time: `${timeSlot.start}:00`,
    end_time: `${timeSlot.end}:00`,
  };
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ScheduleVisitScreen: React.FC = () => {
  const navigation = useNavigation<ScheduleVisitNavProp>();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  // State Management
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());

  // Get route params
  const routeParams = route.params as { propertyId: string } | undefined;
  const propertyId = routeParams?.propertyId || '';

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  // Initialize with today's date
  useEffect(() => {
    const today = new Date();
    setSelectedDate(today);
  }, []);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const isSmallDevice = screenWidth < CONSTANTS.SMALL_DEVICE_THRESHOLD;
  const isTablet = screenWidth >= CONSTANTS.TABLET_THRESHOLD ||
    (isLandscape && screenWidth >= 600);

  const scale = useCallback((size: number) => {
    const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
    const scaleFactor = screenWidth / baseWidth;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, isLandscape]);

  const verticalScale = useCallback((size: number) => {
    const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
    const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);

  const responsiveValues = useMemo((): ResponsiveValues => {
    const scaleValue = (size: number) => scale(size);
    const verticalScaleValue = (size: number) => verticalScale(size);
    const fontMultiplier = isLandscape ? 1.15 : 1;
    const horizontalPadding = scaleValue(16);
    const dateCardGap = scaleValue(8);
    const timeSlotGap = scaleValue(8);
    
    // Calculate date card width: 4 cards per row
    // Total items: 7 date cards + 1 next week button = 8 items
    // Layout: 4 in first row, 4 in second row
    // With gap property, React Native adds gaps automatically, so we need to account for 3 gaps between 4 items
    const availableWidthForDates = screenWidth - (horizontalPadding * 2);
    // For 4 cards with gap: (availableWidth - 3 gaps) / 4
    // The gap property will add spacing automatically, so we subtract it from available width
    const dateCardWidth = (availableWidthForDates - (dateCardGap * 3)) / 4;
    
    // Calculate time slot width for 2 columns with 1 gap between them
    const availableWidthForTimeSlots = screenWidth - (horizontalPadding * 2);
    const timeSlotWidth = (availableWidthForTimeSlots - timeSlotGap) / 2;

    return {
      headerPaddingTop: Math.max(insets.top + 8, verticalScaleValue(insets.top + 16)),
      headerTitleFontSize: scaleValue(20) * fontMultiplier,
      headerIconSize: scaleValue(24),
      sectionTitleFontSize: scaleValue(18) * fontMultiplier,
      calendarIconSize: scaleValue(20),
      dateCardWidth: dateCardWidth,
      dateCardHeight: verticalScaleValue(isLandscape ? 70 : 80),
      dateCardBorderRadius: scaleValue(12),
      dayFontSize: scaleValue(11) * fontMultiplier,
      dateFontSize: scaleValue(18) * fontMultiplier,
      monthFontSize: scaleValue(11) * fontMultiplier,
      timeSlotWidth: timeSlotWidth,
      timeSlotHeight: Math.max(44, Math.min(verticalScaleValue(48), isLandscape ? 52 : 48)),
      timeSlotBorderRadius: scaleValue(8),
      timeSlotFontSize: scaleValue(14) * fontMultiplier,
      noteInputHeight: verticalScaleValue(isLandscape ? 80 : 100),
      noteInputFontSize: scaleValue(14) * fontMultiplier,
      buttonHeight: Math.max(48, Math.min(verticalScaleValue(52), isLandscape ? 56 : 52)),
      buttonFontSize: scaleValue(16) * fontMultiplier,
      buttonBorderRadius: scaleValue(10),
      spacingXs: scaleValue(4),
      spacingSm: scaleValue(8),
      spacingMd: scaleValue(16),
      spacingLg: scaleValue(24),
    };
  }, [screenWidth, screenHeight, insets.top, scale, verticalScale, isLandscape]);

  const dateCards = useMemo(() => {
    return generateDateCards(currentWeekOffset);
  }, [currentWeekOffset]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleBackPress = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleDateSelect = useCallback((date: Date) => {
    setSelectedDate(date);
  }, []);

  const handleTimeSlotSelect = useCallback((slot: TimeSlot) => {
    setSelectedTimeSlot(slot);
  }, []);

  const handleNextWeek = useCallback(() => {
    setCurrentWeekOffset(prev => prev + 1);
  }, []);

  const handleCalendarIconPress = useCallback(() => {
    setCalendarModalVisible(true);
    const today = selectedDate || new Date();
    setCalendarMonth(today.getMonth());
    setCalendarYear(today.getFullYear());
  }, [selectedDate]);

  const handleCalendarDateSelect = useCallback((date: Date) => {
    setSelectedDate(date);
    setCalendarModalVisible(false);
    // Update week offset to show the selected date's week
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setCurrentWeekOffset(Math.floor(diffDays / 7));
  }, []);

  const handleCalendarPrevMonth = useCallback(() => {
    setCalendarMonth(prev => {
      if (prev === 0) {
        setCalendarYear(prevYear => prevYear - 1);
        return 11;
      }
      return prev - 1;
    });
  }, []);

  const handleCalendarNextMonth = useCallback(() => {
    setCalendarMonth(prev => {
      if (prev === 11) {
        setCalendarYear(prevYear => prevYear + 1);
        return 0;
      }
      return prev + 1;
    });
  }, []);

  // Generate calendar days for the current month
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const lastDay = new Date(calendarYear, calendarMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(calendarYear, calendarMonth, day));
    }
    
    return days;
  }, [calendarMonth, calendarYear]);

  const handleScheduleVisit = useCallback(async () => {
    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date');
      return;
    }

    if (!selectedTimeSlot) {
      Alert.alert('Error', 'Please select a time slot');
      return;
    }

    if (!propertyId) {
      Alert.alert('Error', 'Property information is missing');
      return;
    }

    setLoading(true);
    try {
      // Ensure we have all required values
      if (!selectedDate || !selectedTimeSlot || !propertyId) {
        Alert.alert('Error', 'Please ensure all fields are filled');
        setLoading(false);
        return;
      }

      const visitDateStr = formatDateForAPI(selectedDate);
      const visitTimeStr = selectedTimeSlot.start;

      // Navigate to Schedule Summary screen immediately
      // API call will be made in ScheduleSummaryScreen when user confirms
      navigation.navigate('ScheduleSummary', {
        propertyId: propertyId,
        visitDate: visitDateStr,
        visitTime: visitTimeStr,
        note: note.trim() || undefined,
      });
    } catch (error: any) {
      console.error('[ScheduleVisit] Navigation Error:', error);
      Alert.alert('Error', 'Failed to navigate. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTimeSlot, note, propertyId, navigation]);

  // ============================================================================
  // MAIN RENDER
  // ============================================================================

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={['top']}
    >
      {/* Header Section */}
      <Surface
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.primary,
            paddingTop: responsiveValues.headerPaddingTop,
          },
        ]}
        elevation={2}
      >
        <View style={styles.headerContent}>
          <IconButton
            icon="arrow-left"
            iconColor="#FFFFFF"
            size={responsiveValues.headerIconSize}
            onPress={handleBackPress}
          />
          <Text
            variant="headlineSmall"
            style={[
              styles.headerTitle,
              { fontSize: responsiveValues.headerTitleFontSize },
            ]}
          >
            Schedule Visit
          </Text>
          <View style={{ width: responsiveValues.headerIconSize }} />
        </View>
      </Surface>

      {/* Content Section */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingHorizontal: responsiveValues.spacingMd },
        ]}
      >
        {/* Select Date Section */}
        <View style={[styles.section, { marginTop: responsiveValues.spacingLg }]}>
          <View style={styles.sectionHeader}>
            <Text
              variant="titleLarge"
              style={[
                styles.sectionTitle,
                { fontSize: responsiveValues.sectionTitleFontSize },
              ]}
            >
              Select Date
            </Text>
            <Pressable onPress={handleCalendarIconPress}>
              <Icon
                name="calendar-outline"
                size={responsiveValues.calendarIconSize}
                color={theme.colors.primary}
              />
            </Pressable>
          </View>

          {/* Date Cards Grid */}
          <View style={styles.dateGrid}>
            {dateCards.map((card, index) => {
              const isSelected = selectedDate &&
                card.fullDate.toDateString() === selectedDate.toDateString();
              const isToday = isTodayDate(card.fullDate);
              
              return (
                <Pressable
                  key={`${card.date}-${card.month}-${index}`}
                  style={[
                    styles.dateCard,
                    {
                      width: responsiveValues.dateCardWidth,
                      height: responsiveValues.dateCardHeight,
                      borderRadius: responsiveValues.dateCardBorderRadius,
                      marginBottom: responsiveValues.spacingSm,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.outlineVariant,
                      backgroundColor: isSelected
                        ? theme.colors.primaryContainer + '20'
                        : theme.colors.surface,
                    },
                  ]}
                  onPress={() => handleDateSelect(card.fullDate)}
                  android_ripple={{ color: theme.colors.primaryContainer }}
                >
                  <View
                    style={[
                      styles.dayContainer,
                      {
                        backgroundColor: isSelected
                          ? theme.colors.primary
                          : theme.colors.surfaceVariant,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          fontSize: responsiveValues.dayFontSize,
                          color: isSelected ? '#FFFFFF' : theme.colors.onSurfaceVariant,
                          fontFamily: FONTS.LABEL,
                        },
                      ]}
                    >
                      {card.day}
                    </Text>
                    {isToday && !isSelected && (
                      <View style={styles.todayBadge} />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.dateText,
                      {
                        fontSize: responsiveValues.dateFontSize,
                        color: theme.colors.onSurface,
                        fontFamily: FONTS.NUMBER,
                      },
                    ]}
                  >
                    {card.date}
                  </Text>
                  <Text
                    style={[
                      styles.monthText,
                      {
                        fontSize: responsiveValues.monthFontSize,
                        color: theme.colors.onSurfaceVariant,
                        fontFamily: FONTS.LABEL,
                      },
                    ]}
                  >
                    {card.month}
                  </Text>
                </Pressable>
              );
            })}
            
            {/* Next Week Button */}
            <Pressable
              style={[
                styles.nextWeekButton,
                {
                  width: responsiveValues.dateCardWidth,
                  height: responsiveValues.dateCardHeight,
                  borderRadius: responsiveValues.dateCardBorderRadius,
                  marginBottom: responsiveValues.spacingSm,
                  borderWidth: 1,
                  borderColor: theme.colors.outlineVariant,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              onPress={handleNextWeek}
              android_ripple={{ color: theme.colors.primaryContainer }}
            >
              <Text
                style={[
                  styles.nextWeekText,
                  {
                    fontSize: responsiveValues.dateFontSize,
                    color: theme.colors.onSurface,
                    fontFamily: FONTS.BUTTON,
                  },
                ]}
              >
                Next Week
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Available Time Slots Section */}
        <View style={[styles.section, { marginTop: responsiveValues.spacingLg }]}>
          <Text
            variant="titleLarge"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Available Time Slots
          </Text>

          {/* Time Slots Grid */}
          <View style={styles.timeSlotGrid}>
            {CONSTANTS.TIME_SLOTS.map((slot, index) => {
              const isSelected = selectedTimeSlot?.id === slot.id;
              
              return (
                <Pressable
                  key={slot.id}
                  style={[
                    styles.timeSlotButton,
                    {
                      width: responsiveValues.timeSlotWidth,
                      height: responsiveValues.timeSlotHeight,
                      borderRadius: responsiveValues.timeSlotBorderRadius,
                      marginRight: index % 2 === 0 ? responsiveValues.spacingSm : 0,
                      marginBottom: responsiveValues.spacingSm,
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected
                        ? theme.colors.primary
                        : theme.colors.outlineVariant,
                      backgroundColor: isSelected
                        ? theme.colors.primaryContainer + '20'
                        : theme.colors.surface,
                    },
                  ]}
                  onPress={() => handleTimeSlotSelect(slot)}
                  android_ripple={{ color: theme.colors.primaryContainer }}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      {
                        fontSize: responsiveValues.timeSlotFontSize,
                        color: isSelected
                          ? theme.colors.primary
                          : theme.colors.onSurface,
                        fontFamily: isSelected ? FONTS.BUTTON : FONTS.BODY,
                      },
                    ]}
                  >
                    {slot.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Note Section */}
        <View style={[styles.section, { marginTop: responsiveValues.spacingLg }]}>
          <Text
            variant="titleLarge"
            style={[
              styles.sectionTitle,
              { fontSize: responsiveValues.sectionTitleFontSize },
            ]}
          >
            Note:
          </Text>
          <TextInput
            mode="outlined"
            placeholder="Write note..."
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={4}
            style={[
              styles.noteInput,
              {
                height: responsiveValues.noteInputHeight,
                fontSize: responsiveValues.noteInputFontSize,
                fontFamily: FONTS.BODY,
              },
            ]}
            outlineColor={theme.colors.outlineVariant}
            activeOutlineColor={theme.colors.primary}
            contentStyle={{
              fontFamily: FONTS.BODY,
            }}
          />
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: responsiveValues.spacingLg }} />
      </ScrollView>

      {/* Schedule Button */}
      <Surface
        style={[
          styles.buttonContainer,
          {
            paddingBottom: Math.max(insets.bottom, responsiveValues.spacingMd),
            paddingHorizontal: responsiveValues.spacingMd,
            paddingTop: responsiveValues.spacingMd,
          },
        ]}
        elevation={4}
      >
        <Button
          mode="contained"
          onPress={handleScheduleVisit}
          loading={loading}
          disabled={loading || !selectedDate || !selectedTimeSlot}
          buttonColor="#8EC641"
          style={[
            styles.scheduleButton,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
            },
          ]}
          contentStyle={{
            height: responsiveValues.buttonHeight,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 0,
            paddingVertical: 0,
          }}
          labelStyle={{
            fontSize: responsiveValues.buttonFontSize,
            fontFamily: FONTS.BUTTON,
            textAlign: 'center',
            width: '100%',
          }}
        >
          Schedule & Proceed
        </Button>
      </Surface>

      {/* Calendar Modal */}
      <Portal>
        <Modal
          visible={calendarModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setCalendarModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setCalendarModalVisible(false)}
            />
            <Surface style={styles.calendarModal}>
              {/* Calendar Header */}
              <View style={styles.calendarHeader}>
                <IconButton
                  icon="chevron-left"
                  iconColor={theme.colors.onSurface}
                  size={24}
                  onPress={handleCalendarPrevMonth}
                />
                <Text
                  variant="titleLarge"
                  style={[
                    styles.calendarHeaderTitle,
                    { fontSize: responsiveValues.sectionTitleFontSize },
                  ]}
                >
                  {CONSTANTS.MONTHS_FULL[calendarMonth]} {calendarYear}
                </Text>
                <IconButton
                  icon="chevron-right"
                  iconColor={theme.colors.onSurface}
                  size={24}
                  onPress={handleCalendarNextMonth}
                />
              </View>

              {/* Day Labels */}
              <View style={styles.calendarDayLabels}>
                {CONSTANTS.DAYS_SHORT.map((day) => (
                  <View key={day} style={styles.calendarDayLabel}>
                    <Text
                      style={[
                        styles.calendarDayLabelText,
                        {
                          fontSize: responsiveValues.spacingSm,
                          fontFamily: FONTS.LABEL,
                          color: theme.colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Calendar Days Grid */}
              <View style={styles.calendarDaysGrid}>
                {calendarDays.map((date, index) => {
                  if (!date) {
                    return <View key={`empty-${index}`} style={styles.calendarDayCell} />;
                  }

                  const isSelected = selectedDate &&
                    date.toDateString() === selectedDate.toDateString();
                  const isToday = isTodayDate(date);
                  const isPast = date < new Date() && !isToday;

                  return (
                    <Pressable
                      key={`${date.getTime()}`}
                      style={[
                        styles.calendarDayCell,
                        {
                          backgroundColor: isSelected
                            ? theme.colors.primaryContainer + '40'
                            : 'transparent',
                          borderRadius: responsiveValues.dateCardBorderRadius,
                        },
                      ]}
                      onPress={() => handleCalendarDateSelect(date)}
                      disabled={isPast}
                    >
                      <View
                        style={[
                          styles.calendarDayContent,
                          {
                            backgroundColor: isSelected
                              ? theme.colors.primary
                              : isToday
                              ? theme.colors.surfaceVariant
                              : 'transparent',
                            borderRadius: responsiveValues.dateCardBorderRadius * 1.5,
                            width: responsiveValues.dateCardHeight * 0.5,
                            height: responsiveValues.dateCardHeight * 0.5,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.calendarDayText,
                            {
                              fontSize: responsiveValues.dateFontSize * 0.8,
                              fontFamily: isSelected ? FONTS.BUTTON : FONTS.NUMBER,
                              color: isSelected
                                ? '#FFFFFF'
                                : isPast
                                ? theme.colors.onSurfaceVariant + '60'
                                : theme.colors.onSurface,
                            },
                          ]}
                        >
                          {date.getDate()}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {/* Calendar Footer */}
              <View style={styles.calendarFooter}>
                <Button
                  mode="contained"
                  onPress={() => {
                    const today = new Date();
                    handleCalendarDateSelect(today);
                  }}
                  buttonColor={theme.colors.primary}
                  style={styles.calendarTodayButton}
                  contentStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  labelStyle={{
                    fontSize: responsiveValues.buttonFontSize * 0.875,
                    fontFamily: FONTS.BUTTON,
                    textAlign: 'center',
                  }}
                >
                  Today
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => setCalendarModalVisible(false)}
                  style={styles.calendarCancelButton}
                  contentStyle={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  labelStyle={{
                    fontSize: responsiveValues.buttonFontSize * 0.875,
                    fontFamily: FONTS.BUTTON,
                    textAlign: 'center',
                  }}
                >
                  Cancel
                </Button>
              </View>
            </Surface>
          </View>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

export default ScheduleVisitScreen;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 16,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontFamily: FONTS.HEADING,
    letterSpacing: 0.5,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
    letterSpacing: 0.3,
  },
  dateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 8,
  },
  dateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dayContainer: {
    width: '100%',
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    letterSpacing: 0.2,
  },
  dateText: {
    marginTop: 4,
    marginBottom: 2,
    letterSpacing: 0.3,
  },
  monthText: {
    letterSpacing: 0.2,
  },
  nextWeekButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  nextWeekText: {
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  timeSlotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginTop: 12,
    width: '100%',
  },
  timeSlotButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  timeSlotText: {
    letterSpacing: 0.2,
  },
  noteInput: {
    marginTop: 12,
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  scheduleButton: {
    width: '100%',
  },
  todayBadge: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8EC641',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  calendarModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  calendarHeaderTitle: {
    fontFamily: FONTS.HEADING,
    color: '#1A1A1A',
  },
  calendarDayLabels: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  calendarDayLabel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayLabelText: {
    textAlign: 'center',
  },
  calendarDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  calendarDayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  calendarDayContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayText: {
    textAlign: 'center',
  },
  calendarFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  calendarTodayButton: {
    flex: 1,
  },
  calendarCancelButton: {
    flex: 1,
  },
});
