/**
 * RequestCard - Reusable Component for Displaying Visit Request Cards
 * 
 * Features:
 * - Property image and details
 * - Visit date and time
 * - Status badge
 * - View Details button
 * - Fully responsive
 * - React Native Paper components
 * 
 * @module RequestCard
 */

import React from 'react';
import { View, StyleSheet, Image, Pressable, Dimensions } from 'react-native';
import { Card, Text, Button, useTheme, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FONTS } from '../constants/fonts';
import { VisitRequest } from '../hooks/useRequests';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface RequestCardProps {
  request: VisitRequest;
  onPress: () => void;
  responsiveValues: ResponsiveValues;
}

interface ResponsiveValues {
  cardMarginBottom: number;
  imageHeight: number;
  imageBorderRadius: number;
  tagFontSize: number;
  propertyTitleFontSize: number;
  propertyPriceFontSize: number;
  propertyLocationFontSize: number;
  detailLabelFontSize: number;
  detailValueFontSize: number;
  buttonHeight: number;
  buttonFontSize: number;
  buttonBorderRadius: number;
  spacingXs: number;
  spacingSm: number;
  spacingMd: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
  BASE_WIDTH: 375,
  MAX_SCALE_FACTOR: 1.8,
} as const;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatPrice = (price: number): string => {
  if (price >= 10000000) {
    const crores = price / 10000000;
    return `₹ ${crores.toFixed(2)} Cr onwards`;
  } else if (price >= 100000) {
    const lakhs = price / 100000;
    return `₹ ${lakhs.toFixed(2)} L onwards`;
  } else if (price >= 1000) {
    const thousands = price / 1000;
    return `₹ ${thousands.toFixed(2)} K onwards`;
  }
  return `₹ ${price}`;
};

const formatDateForDisplay = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = dayNames[date.getDay()];
    return `${day}/${month}/${year}, ${dayName}`;
  } catch (error) {
    return dateString;
  }
};

const formatTimeForDisplay = (timeString: string): string => {
  try {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const displayMinutes = minutes ? minutes.substring(0, 2) : '00';
    return `${displayHour}:${displayMinutes} ${ampm}`;
  } catch (error) {
    return timeString;
  }
};

const formatPropertyInfo = (property: any): string => {
  const bedrooms = property?.bedrooms || 0;
  const area = property?.area || property?.area_sqft || 0;
  
  let info = '';
  if (bedrooms > 0) {
    info = `${bedrooms} BHK`;
  }
  
  if (area > 0) {
    info += info ? ` • ${area} Sft` : `${area} Sft`;
  }
  
  return info || 'Property Details';
};

const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#FFC107'; // Yellow
    case 'confirmed':
      return '#8EC641'; // Green
    case 'cancelled':
      return '#F44336'; // Red
    case 'completed':
      return '#8EC641'; // Green
    default:
      return '#757575'; // Gray
  }
};

const getStatusBackgroundColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case 'pending':
      return '#FFF9C4'; // Light Yellow
    case 'confirmed':
      return '#E8F5E9'; // Light Green
    case 'cancelled':
      return '#FFEBEE'; // Light Red
    case 'completed':
      return '#E8F5E9'; // Light Green
    default:
      return '#F5F5F5'; // Light Gray
  }
};

// ============================================================================
// COMPONENT
// ============================================================================

const RequestCard: React.FC<RequestCardProps> = ({ request, onPress, responsiveValues }) => {
  const theme = useTheme();
  const property = request.property || {};
  
  const propertyImage = property?.images && Array.isArray(property.images) && property.images.length > 0
    ? property.images[0]
    : property?.images && typeof property.images === 'string'
    ? property.images
    : 'https://via.placeholder.com/400x300?text=Property+Image';

  const propertyInfo = formatPropertyInfo(property);
  const propertyPrice = property?.price 
    ? formatPrice(property.price) 
    : property?.monthly_rent 
    ? `₹ ${(property.monthly_rent / 1000).toFixed(0)}K/month`
    : 'Price on request';
  
  const locationParts: string[] = [];
  if (property?.city) locationParts.push(property.city);
  if (property?.district) locationParts.push(property.district);
  if (property?.state) locationParts.push(property.state);
  const propertyLocation = locationParts.length > 0
    ? locationParts.join(', ')
    : property?.location || property?.address || 'Location not available';

  const statusColor = getStatusColor(request.status);
  const statusBgColor = getStatusBackgroundColor(request.status);
  const statusLabel = request.status.charAt(0).toUpperCase() + request.status.slice(1);

  return (
    <Card
      style={[
        styles.card,
        { marginBottom: responsiveValues.cardMarginBottom },
      ]}
      onPress={onPress}
    >
      <Card.Content style={styles.cardContent}>
        {/* Status Badge */}
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: statusBgColor,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                fontSize: responsiveValues.tagFontSize,
                fontFamily: FONTS.BUTTON,
                color: statusColor,
              },
            ]}
          >
            {statusLabel}
          </Text>
        </View>

        {/* Property Image and Details */}
        <View style={styles.propertyRow}>
          <Image
            source={{ uri: propertyImage }}
            style={[
              styles.propertyImage,
              {
                width: responsiveValues.imageHeight,
                height: responsiveValues.imageHeight,
                borderRadius: responsiveValues.imageBorderRadius,
              },
            ]}
            resizeMode="cover"
          />
          
          <View style={styles.propertyDetails}>
            <Text
              style={[
                styles.propertyTitle,
                {
                  fontSize: responsiveValues.propertyTitleFontSize,
                  fontFamily: FONTS.HEADING,
                  color: '#1A1A1A',
                  marginBottom: responsiveValues.spacingXs,
                },
              ]}
            >
              {propertyInfo}
            </Text>
            
            <Text
              style={[
                styles.propertyPrice,
                {
                  fontSize: responsiveValues.propertyPriceFontSize,
                  fontFamily: FONTS.NUMBER,
                  color: '#0288D1',
                  marginBottom: responsiveValues.spacingXs,
                },
              ]}
            >
              {propertyPrice}
            </Text>
            
            <View style={styles.locationRow}>
              <Icon
                name="map-marker-outline"
                size={responsiveValues.propertyLocationFontSize}
                color="#757575"
              />
              <Text
                style={[
                  styles.propertyLocation,
                  {
                    fontSize: responsiveValues.propertyLocationFontSize,
                    fontFamily: FONTS.BODY,
                    color: '#424242',
                    marginLeft: responsiveValues.spacingXs,
                    flex: 1,
                  },
                ]}
                numberOfLines={1}
              >
                {propertyLocation}
              </Text>
            </View>
          </View>
        </View>

        {/* Visit Details */}
        <View style={styles.visitDetails}>
          <Text
            style={[
              styles.visitDetailText,
              {
                fontSize: responsiveValues.detailValueFontSize,
                fontFamily: FONTS.BODY,
                color: '#1A1A1A',
                marginBottom: responsiveValues.spacingXs,
              },
            ]}
          >
            Visit on: {formatDateForDisplay(request.visit_date)}
          </Text>
          <Text
            style={[
              styles.visitDetailText,
              {
                fontSize: responsiveValues.detailValueFontSize,
                fontFamily: FONTS.BODY,
                color: '#1A1A1A',
              },
            ]}
          >
            Time: {formatTimeForDisplay(request.start_time)}
          </Text>
        </View>

        {/* View Details Button */}
        <Button
          mode="outlined"
          onPress={onPress}
          style={[
            styles.viewDetailsButton,
            {
              height: responsiveValues.buttonHeight,
              borderRadius: responsiveValues.buttonBorderRadius,
              borderColor: '#8EC641',
              marginTop: responsiveValues.spacingMd,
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
            color: '#8EC641',
            textAlign: 'center',
            width: '100%',
          }}
        >
          View Details
        </Button>
      </Card.Content>
    </Card>
  );
};

export default RequestCard;

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  cardContent: {
    padding: 16,
  },
  statusBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 1,
  },
  statusText: {
    letterSpacing: 0.3,
  },
  propertyRow: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 12,
  },
  propertyImage: {
    marginRight: 12,
  },
  propertyDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  propertyTitle: {
    letterSpacing: 0.3,
  },
  propertyPrice: {
    letterSpacing: 0.3,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  propertyLocation: {
    letterSpacing: 0.2,
  },
  visitDetails: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  visitDetailText: {
    letterSpacing: 0.2,
  },
  viewDetailsButton: {
    width: '100%',
    borderWidth: 1.5,
  },
});

