/**
 * Complete Property Upload Screen
 * 
 * - Hybrid Wizard + Jumpable Sections
 * - UI Types: Apartment, Villa, Independent House, Plot, Commercial
 * - Apartment subtype: Standalone | Gated
 * - Pricing: Simple (Expected Price + Negotiable)
 * - Uses react-native-paper
 * - Uses react-native-image-picker
 * - Integrated with backend API and Supabase
 */

import React, { useCallback, useMemo, useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
  FlatList,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import {
  Appbar,
  Text,
  TextInput,
  Button,
  Chip,
  ProgressBar,
  IconButton,
  Portal,
  Provider as PaperProvider,
  Surface,
  Checkbox,
  HelperText,
  Divider,
  useTheme,
} from "react-native-paper";
import { launchCamera, launchImageLibrary, Asset } from "react-native-image-picker";
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../navigation/AppNavigator';
import apiService from '../../../services/api';
import API_BASE_URL, { API_ENDPOINTS } from '../../../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type PropertyUploadNavProp = NativeStackNavigationProp<RootStackParamList>;

// Responsive constants
const CONSTANTS = {
  BASE_WIDTH: 375,
  BASE_HEIGHT: 812,
  MAX_SCALE_FACTOR: 1.8,
  SMALL_DEVICE_THRESHOLD: 375,
  TABLET_THRESHOLD: 768,
};

// Simple UUID generator for React Native
const generateUUID = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

type MediaItem = { 
  id: string; 
  uri: string; 
  type: "image" | "video"; 
  fileName?: string; 
  size?: number;
  uploaded?: boolean;
  url?: string;
};

const PROPERTY_TYPES = [
  "Apartment", 
  "Villa", 
  "Independent House", 
  "Plot", 
  "Commercial",
  "New Property",
  "New Apartment",
  "Lot"
];
const APARTMENT_SUBTYPES = ["Standalone", "Gated"];
const FACING_OPTIONS = ["North", "South", "East", "West", "Northeast", "Northwest", "Southeast", "Southwest"];
const AMENITIES = [
  "Elevator",
  "24/7 Security",
  "Power Backup",
  "Parking",
  "Garden",
  "Swimming Pool",
  "Play Area",
  "Club House",
];
const NEARBY = ["School", "Hospital", "Mall", "Metro", "Bus Stop", "Railway Station"];

export default function PropertyUploadScreen() {
  const navigation = useNavigation<PropertyUploadNavProp>();
  const theme = useTheme();
  
  console.log('[DEBUG] 🔄 PropertyUploadScreen render - Component mounted/re-rendered');
  
  // Responsive dimensions
  const [dimensions, setDimensions] = useState(Dimensions.get('window'));
  
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setDimensions(window);
    });
    return () => subscription?.remove();
  }, []);

  const isLandscape = dimensions.width > dimensions.height;
  const screenWidth = dimensions.width;
  const screenHeight = dimensions.height;
  const isSmallDevice = screenWidth < CONSTANTS.SMALL_DEVICE_THRESHOLD;
  const isTablet = screenWidth >= CONSTANTS.TABLET_THRESHOLD;

  // Memoize scale functions with stable references
  const scale = useCallback((size: number) => {
    const baseWidth = isLandscape ? CONSTANTS.BASE_HEIGHT : CONSTANTS.BASE_WIDTH;
    const scaleFactor = Math.min(screenWidth, screenHeight) / baseWidth;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);

  const verticalScale = useCallback((size: number) => {
    const baseHeight = isLandscape ? CONSTANTS.BASE_WIDTH : CONSTANTS.BASE_HEIGHT;
    const scaleFactor = (isLandscape ? screenWidth : screenHeight) / baseHeight;
    return size * Math.min(scaleFactor, CONSTANTS.MAX_SCALE_FACTOR);
  }, [screenWidth, screenHeight, isLandscape]);
  
  // Pre-calculate common scale values to prevent recalculation
  const scaledValues = useMemo(() => ({
    fontSize14: scale(14),
    fontSize12: scale(12),
    fontSize18: scale(18),
    padding12: scale(12),
    padding16: scale(16),
    margin8: verticalScale(8),
    margin12: verticalScale(12),
    margin40: verticalScale(40),
    borderRadius8: scale(8),
    borderRadius10: scale(10),
    borderRadius12: scale(12),
  }), [scale, verticalScale]);

  const widthPercentage = useCallback((p: number) => (screenWidth * p) / 100, [screenWidth]);

  // Step navigation
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Basic
  const [listingFor, setListingFor] = useState<"SELL" | "RENT">("SELL");
  const [propertyType, setPropertyType] = useState<string>("Apartment");
  const [apartmentSubtype, setApartmentSubtype] = useState<string>(APARTMENT_SUBTYPES[0]);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  // Location
  const [city, setCity] = useState<string>("");
  const [state, setState] = useState<string>("");
  const [district, setDistrict] = useState<string>("");
  const [mandal, setMandal] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [zipCode, setZipCode] = useState<string>("");

  // Property-specific
  const [bedrooms, setBedrooms] = useState<number | null>(1);
  const [bathrooms, setBathrooms] = useState<number | null>(1);
  const [balconies, setBalconies] = useState<number | null>(0);
  const [facing, setFacing] = useState<string | null>(null);

  // Floor & building
  const [floorNumber, setFloorNumber] = useState<string>("");
  const [totalFloorsBuilding, setTotalFloorsBuilding] = useState<string>("");
  const [parkingSlots, setParkingSlots] = useState<string>("");
  const [liftAvailable, setLiftAvailable] = useState<boolean>(false);

  // Areas
  const [carpetAreaSqft, setCarpetAreaSqft] = useState<string>("");
  const [builtUpAreaSqft, setBuiltUpAreaSqft] = useState<string>("");
  const [plotAreaSqft, setPlotAreaSqft] = useState<string>("");

  // Plot specific
  const [landType, setLandType] = useState<string>("residential");
  const [plotDimensions, setPlotDimensions] = useState<string>("");
  const [cornerPlot, setCornerPlot] = useState<boolean>(false);
  const [roadAccess, setRoadAccess] = useState<boolean>(true);
  const [boundaryFencing, setBoundaryFencing] = useState<boolean>(false);

  // Utilities & legal
  const [waterAvailability, setWaterAvailability] = useState<boolean>(true);
  const [electricityAvailability, setElectricityAvailability] = useState<boolean>(true);
  const [reraStatus, setReraStatus] = useState<string>("");
  const [reraNumber, setReraNumber] = useState<string>("");
  const [legalStatus, setLegalStatus] = useState<string>("");

  // Pricing
  const [expectedPrice, setExpectedPrice] = useState<string>("");
  const [priceNegotiable, setPriceNegotiable] = useState<boolean>(false);
  
  // Debug: Log state changes for key fields (after all state declarations)
  useEffect(() => {
    console.log('[DEBUG] 📝 Title state changed:', { title, length: title.length });
  }, [title]);
  
  useEffect(() => {
    console.log('[DEBUG] 🏙️ City state changed:', { city, length: city.length });
  }, [city]);
  
  useEffect(() => {
    console.log('[DEBUG] 📍 Address state changed:', { address, length: address.length });
  }, [address]);
  
  useEffect(() => {
    console.log('[DEBUG] 💰 ExpectedPrice state changed:', { expectedPrice, length: expectedPrice.length });
  }, [expectedPrice]);
  
  useEffect(() => {
    console.log('[DEBUG] 📐 CarpetArea state changed:', { carpetAreaSqft, length: carpetAreaSqft.length });
  }, [carpetAreaSqft]);

  // Media
  const [images, setImages] = useState<MediaItem[]>([]);
  const [videos, setVideos] = useState<MediaItem[]>([]);

  // Amenities & Nearby
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedNearby, setSelectedNearby] = useState<string[]>([]);

  // Confirmation
  const [confirmChecked, setConfirmChecked] = useState<boolean>(false);

  // UI controls
  const [showPickerModal, setShowPickerModal] = useState<boolean>(false);
  const [pickerFor, setPickerFor] = useState<"image" | "video">("image");
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Validation errors map
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Track touched fields - only show errors for touched fields
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Helpers: dynamic required fields based on property type
  const requiredFieldsForType = useCallback(() => {
    switch (propertyType) {
      case "Apartment":
      case "New Apartment":
        return ["title", "city", "address", "bedrooms", "bathrooms", "carpetAreaSqft", "expectedPrice", "images"];
      case "Villa":
      case "Independent House":
        return ["title", "city", "address", "bedrooms", "bathrooms", "plotAreaSqft", "expectedPrice", "images"];
      case "Plot":
        return ["title", "city", "address", "plotAreaSqft", "expectedPrice", "images"];
      case "Commercial":
        return ["title", "city", "address", "builtUpAreaSqft", "expectedPrice", "images"];
      case "New Property":
      case "Lot":
        // Area not required for these types
        return ["title", "city", "address", "expectedPrice", "images"];
      default:
        return ["title", "city", "address", "expectedPrice", "images"];
    }
  }, [propertyType]);

  // Progress calculation
  const progress = useMemo(() => {
    const req = requiredFieldsForType();
    let filled = 0;
    req.forEach((k) => {
      switch (k) {
        case "title":
          if (title.trim().length > 0) filled++;
          break;
        case "city":
          if (city.trim().length > 0) filled++;
          break;
        case "address":
          if (address.trim().length > 0) filled++;
          break;
        case "bedrooms":
          if (!!bedrooms) filled++;
          break;
        case "bathrooms":
          if (!!bathrooms) filled++;
          break;
        case "carpetAreaSqft":
          if (carpetAreaSqft.trim().length > 0) filled++;
          break;
        case "builtUpAreaSqft":
          if (builtUpAreaSqft.trim().length > 0) filled++;
          break;
        case "plotAreaSqft":
          if (plotAreaSqft.trim().length > 0) filled++;
          break;
        case "expectedPrice":
          if (expectedPrice.trim().length > 0) filled++;
          break;
        case "images":
          if (images.length > 0) filled++;
          break;
      }
    });
    return Math.min(1, filled / req.length);
  }, [title, city, address, bedrooms, bathrooms, carpetAreaSqft, builtUpAreaSqft, plotAreaSqft, expectedPrice, images, requiredFieldsForType]);

  // Utility: set validation error - use useCallback to prevent re-renders
  const setError = useCallback((key: string, message: string | null) => {
    setErrors((prev) => {
      const copy = { ...prev };
      if (!message) delete copy[key];
      else copy[key] = message;
      return copy;
    });
  }, []);

  // Mark field as touched
  const markTouched = useCallback((key: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  }, []);

  // Check if error should be shown (only if touched or on submit)
  const shouldShowError = useCallback((key: string, forceShow: boolean = false) => {
    return forceShow || touched[key] || false;
  }, [touched]);

  // Input handlers with debugging - using direct functions for better React Native Paper compatibility
  const handleTitleChange = (text: string) => {
    console.log('[DEBUG] handleTitleChange called:', { text, currentTitle: title, textLength: text.length });
    setTitle(text);
    console.log('[DEBUG] Title state updated to:', text);
  };
  
  const handleDescriptionChange = (text: string) => {
    console.log('[DEBUG] handleDescriptionChange called:', { text, textLength: text.length });
    setDescription(text);
  };
  
  const handleCityChange = (text: string) => {
    console.log('[DEBUG] handleCityChange called:', { text, currentCity: city });
    setCity(text);
  };
  
  const handleStateChange = (text: string) => {
    console.log('[DEBUG] handleStateChange called:', { text });
    setState(text);
  };
  
  const handleDistrictChange = (text: string) => {
    console.log('[DEBUG] handleDistrictChange called:', { text });
    setDistrict(text);
  };
  
  const handleMandalChange = (text: string) => {
    console.log('[DEBUG] handleMandalChange called:', { text });
    setMandal(text);
  };
  
  const handleAddressChange = (text: string) => {
    console.log('[DEBUG] handleAddressChange called:', { text, currentAddress: address });
    setAddress(text);
  };
  
  const handleZipCodeChange = (text: string) => {
    console.log('[DEBUG] handleZipCodeChange called:', { text });
    setZipCode(text);
  };
  
  const handleCarpetAreaChange = (text: string) => {
    console.log('[DEBUG] handleCarpetAreaChange called:', { text, currentCarpetArea: carpetAreaSqft });
    setCarpetAreaSqft(text);
  };
  
  const handleBuiltUpAreaChange = (text: string) => {
    console.log('[DEBUG] handleBuiltUpAreaChange called:', { text, currentBuiltUpArea: builtUpAreaSqft });
    setBuiltUpAreaSqft(text);
  };
  
  const handlePlotAreaChange = (text: string) => {
    console.log('[DEBUG] handlePlotAreaChange called:', { text, currentPlotArea: plotAreaSqft });
    setPlotAreaSqft(text);
  };
  
  const handleExpectedPriceChange = (text: string) => {
    console.log('[DEBUG] handleExpectedPriceChange called:', { text, currentPrice: expectedPrice });
    setExpectedPrice(text);
  };
  
  const handlePlotDimensionsChange = (text: string) => {
    console.log('[DEBUG] handlePlotDimensionsChange called:', { text });
    setPlotDimensions(text);
  };
  
  const handleReraStatusChange = (text: string) => {
    console.log('[DEBUG] handleReraStatusChange called:', { text });
    setReraStatus(text);
  };
  
  const handleReraNumberChange = (text: string) => {
    console.log('[DEBUG] handleReraNumberChange called:', { text });
    setReraNumber(text);
  };
  
  const handleLegalStatusChange = (text: string) => {
    console.log('[DEBUG] handleLegalStatusChange called:', { text });
    setLegalStatus(text);
  };
  
  const handleParkingSlotsChange = (text: string) => {
    console.log('[DEBUG] handleParkingSlotsChange called:', { text, currentParkingSlots: parkingSlots });
    setParkingSlots(text);
  };
  
  const handleFloorNumberChange = (text: string) => {
    console.log('[DEBUG] handleFloorNumberChange called:', { text, currentFloorNumber: floorNumber });
    setFloorNumber(text);
  };
  
  const handleTotalFloorsChange = (text: string) => {
    console.log('[DEBUG] handleTotalFloorsChange called:', { text, currentTotalFloors: totalFloorsBuilding });
    setTotalFloorsBuilding(text);
  };

  // Validation before stepping forward or submission
  const validateStep = (step: number, forceShow: boolean = false) => {
    const newErrors: Record<string, string> = {};
    
    if (step === 1) {
      if (!title || title.trim().length < 3) {
        if (forceShow || touched.title) newErrors.title = "Enter a clear title (min 3 chars)";
      }
      if (!propertyType) {
        if (forceShow || touched.propertyType) newErrors.propertyType = "Select property type";
      }
    }
    if (step === 2) {
      if (!city || city.trim().length === 0) {
        if (forceShow || touched.city) newErrors.city = "City is required";
      }
      if (!address || address.trim().length === 0) {
        if (forceShow || touched.address) newErrors.address = "Property address is required";
      }
    }
    if (step === 3) {
      const areaNotRequired = propertyType === "New Property" || propertyType === "New Apartment" || propertyType === "Lot";
      
      if ((propertyType === "Apartment" || propertyType === "Villa" || propertyType === "Independent House" || propertyType === "New Apartment") && !areaNotRequired) {
        if (!bedrooms || bedrooms === null) {
          if (forceShow || touched.bedrooms) newErrors.bedrooms = "Select bedrooms";
        }
        if (!bathrooms || bathrooms === null) {
          if (forceShow || touched.bathrooms) newErrors.bathrooms = "Select bathrooms";
        }
      }
      if (propertyType === "Plot" && !areaNotRequired) {
        if (!plotAreaSqft || plotAreaSqft.trim().length === 0 || Number(plotAreaSqft) <= 0) {
          if (forceShow || touched.plotAreaSqft) newErrors.plotAreaSqft = "Enter valid plot area in sqft";
        }
      }
      if (propertyType === "Commercial" && !areaNotRequired) {
        if (!builtUpAreaSqft || builtUpAreaSqft.trim().length === 0 || Number(builtUpAreaSqft) <= 0) {
          if (forceShow || touched.builtUpAreaSqft) newErrors.builtUpAreaSqft = "Enter valid built-up area";
        }
      }
    }
    if (step === 4) {
      const areaNotRequired = propertyType === "New Property" || propertyType === "New Apartment" || propertyType === "Lot";
      
      if ((propertyType === "Apartment" || propertyType === "New Apartment") && !areaNotRequired) {
        if (!carpetAreaSqft || carpetAreaSqft.trim().length === 0 || Number(carpetAreaSqft) <= 0) {
          if (forceShow || touched.carpetAreaSqft) newErrors.carpetAreaSqft = "Enter valid carpet area (sqft)";
        }
      }
      if ((propertyType === "Villa" || propertyType === "Independent House") && !areaNotRequired) {
        if (!plotAreaSqft || plotAreaSqft.trim().length === 0 || Number(plotAreaSqft) <= 0) {
          if (forceShow || touched.plotAreaSqft) newErrors.plotAreaSqft = "Enter valid plot area (sqft)";
        }
      }
    }
    if (step === 5) {
      if (!expectedPrice || expectedPrice.trim().length === 0) {
        if (forceShow || touched.expectedPrice) newErrors.expectedPrice = "Enter expected price";
      } else {
        const priceValue = Number(expectedPrice.replace(/[^0-9.]/g, ""));
        if (isNaN(priceValue) || priceValue <= 0) {
          if (forceShow || touched.expectedPrice) newErrors.expectedPrice = "Enter a valid price";
        }
      }
    }
    if (step === 6) {
      if (images.length === 0) {
        if (forceShow || touched.images) newErrors.images = "Upload at least one photo";
      }
    }
    
    setErrors((prev) => ({ ...prev, ...newErrors }));
    // Mark all validated fields as touched
    Object.keys(newErrors).forEach(key => {
      if (newErrors[key]) markTouched(key);
    });
    return Object.keys(newErrors).length === 0;
  };

  // Navigation helpers
  const goNext = () => {
    // Force show errors when trying to proceed
    if (!validateStep(currentStep, true)) {
      Alert.alert("Fix required fields", "Please fix errors highlighted in blue.");
      return;
    }
    setCurrentStep((s) => Math.min(s + 1, 9));
  };

  const goBack = () => setCurrentStep((s) => Math.max(s - 1, 1));
  const jumpTo = (step: number) => setCurrentStep(step);

  // Upload images to backend
  const uploadImages = useCallback(async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      if (image.uploaded && image.url) {
        uploadedUrls.push(image.url);
        continue;
      }

      try {
        const formData = new FormData();
        formData.append('file', {
          uri: image.uri,
          type: 'image/jpeg',
          name: `property-image-${i}.jpg`,
        } as any);
        formData.append('entity_type', 'property');
        formData.append('entity_id', '');
        formData.append('document_category', 'property_image');

        const token = await AsyncStorage.getItem('auth_token');
        const headers: any = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        console.log(`[PropertyUpload] Uploading image ${i + 1}/${images.length}...`);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);

        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.UPLOADS.UPLOAD}/upload`, {
          method: 'POST',
          body: formData,
          headers,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`[PropertyUpload] Upload failed for image ${i + 1}:`, response.status, errorText);
          throw new Error(`Upload failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        console.log(`[PropertyUpload] Image ${i + 1} upload response:`, data);

        if (data.success && data.url) {
          uploadedUrls.push(data.url);
          setImages((prev) =>
            prev.map((img) =>
              img.id === image.id ? { ...img, uploaded: true, url: data.url } : img
            )
          );
        } else {
          throw new Error(`Upload failed: ${data.error || 'Unknown error'}`);
        }
      } catch (error: any) {
        console.error(`[PropertyUpload] Failed to upload image ${i + 1}:`, error);
        if (error.name === 'AbortError') {
          throw new Error(`Image upload timed out after 30 seconds`);
        }
        throw new Error(`Failed to upload image ${i + 1}: ${error.message || 'Unknown error'}`);
      }
    }

    if (uploadedUrls.length === 0) {
      throw new Error('No images were uploaded successfully');
    }

    console.log(`[PropertyUpload] Successfully uploaded ${uploadedUrls.length} images`);
    return uploadedUrls;
  }, [images]);

  // Media picker
  const openPicker = async (mode: "camera" | "library", forType: "image" | "video") => {
    try {
      const opts: any = {
        mediaType: forType === "image" ? "photo" : "video",
        quality: 0.8 as const,
        selectionLimit: forType === "image" ? 12 : 2,
      };

      let res;
      if (mode === "camera") res = await launchCamera(opts);
      else res = await launchImageLibrary(opts);

      const assets: Asset[] | undefined = (res as any)?.assets;
      if (assets && assets.length > 0) {
        const mapped = assets.map((a) => ({
          id: generateUUID(),
          uri: a.uri || "",
          type: forType,
          fileName: a.fileName,
          size: a.fileSize,
        }));
        if (forType === "image") setImages((p) => [...p, ...mapped].slice(0, 12));
        else setVideos((p) => [...p, ...mapped].slice(0, 3));
      }
    } catch (e) {
      console.warn("Picker error", e);
      Alert.alert("Picker error", "Unable to open camera/gallery.");
    } finally {
      setShowPickerModal(false);
    }
  };

  const removeMedia = (id: string, type: "image" | "video") => {
    if (type === "image") setImages((p) => p.filter((x) => x.id !== id));
    else setVideos((p) => p.filter((x) => x.id !== id));
  };

  // toggle amenity/nearby
  const toggleAmenity = (a: string) => {
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  };

  const toggleNearby = (n: string) => {
    setSelectedNearby((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  };

  // auto-calc rate_per_sqft
  const ratePerSqft = useMemo(() => {
    const price = Number(expectedPrice.replace(/[^0-9.]/g, ""));
    let area = 0;
    if (propertyType === "Apartment") area = Number(carpetAreaSqft || builtUpAreaSqft || 0);
    else if (propertyType === "Plot") area = Number(plotAreaSqft || 0);
    else area = Number(builtUpAreaSqft || carpetAreaSqft || plotAreaSqft || 0);
    if (!price || !area) return undefined;
    return Math.round((price / area) * 100) / 100;
  }, [expectedPrice, carpetAreaSqft, builtUpAreaSqft, plotAreaSqft, propertyType]);

  // Map UI type to DB property_type
  function mapUITypeToDB(uiType: string) {
    switch (uiType) {
      case "Apartment":
        return apartmentSubtype === "Gated" ? "gated_apartment" : "standalone_apartment";
      case "New Apartment":
        return "new_apartment";
      case "Villa":
        return "villa";
      case "Independent House":
        return "independent_house";
      case "Plot":
        return "plot";
      case "Commercial":
        return "commercial";
      case "New Property":
        return "new_property";
      case "Lot":
        return "lot";
      default:
        return "standalone_apartment";
    }
  }

  // Build backend payload
  const buildPayload = () => {
    const payload: any = {
      title: title.trim(),
      description: description.trim() || title.trim(),
      price: listingFor === "SELL" ? (expectedPrice ? Number(expectedPrice.replace(/[^0-9.]/g, "")) : null) : null,
      monthly_rent: listingFor === "RENT" ? (expectedPrice ? Number(expectedPrice.replace(/[^0-9.]/g, "")) : null) : null,
      property_type: mapUITypeToDB(propertyType),
      listing_type: listingFor === "SELL" ? "SALE" : "RENT",
      bedrooms: bedrooms ?? null,
      bathrooms: bathrooms ?? null,
      balconies: balconies ?? null,
      area_sqft: (() => {
        if (propertyType === "Plot") {
          const area = Number(plotAreaSqft || 0);
          return area > 0 ? area : null;
        }
        if (propertyType === "Commercial") {
          const area = Number(builtUpAreaSqft || 0);
          return area > 0 ? area : null;
        }
        // For Apartment, Villa, Independent House
        const area = Number(carpetAreaSqft || builtUpAreaSqft || 0);
        return area > 0 ? area : null;
      })(),
      address: address,
      city,
      state: state || null,
      district: district || null,
      mandal: mandal || null,
      zip_code: zipCode || null,
      latitude: null,
      longitude: null,
      images: [], // Will be populated after upload
      amenities: selectedAmenities,
      facing: facing || null,
      floor_number: floorNumber.trim() ? Number(floorNumber) : null,
      total_floors: totalFloorsBuilding.trim() ? Number(totalFloorsBuilding) : null,
      parking_spaces: parkingSlots.trim() ? Number(parkingSlots) : null,
      rate_per_sqft: ratePerSqft ?? null,
      carpet_area_sqft: carpetAreaSqft ? Number(carpetAreaSqft) : null,
      built_up_area_sqft: builtUpAreaSqft ? Number(builtUpAreaSqft) : null,
      plot_area_sqft: plotAreaSqft ? Number(plotAreaSqft) : null,
      plot_dimensions: plotDimensions || null,
      land_type: propertyType === "Plot" ? landType : null,
      corner_plot: cornerPlot,
      road_access: roadAccess,
      boundary_fencing: boundaryFencing,
      water_availability: waterAvailability,
      electricity_availability: electricityAvailability,
      rera_status: reraStatus || null,
      rera_number: reraNumber || null,
      legal_status: legalStatus || null,
      nearby_transport: selectedNearby.join(", ") || null,
      status: "pending",
      verified: false,
    };

    return payload;
  };

  // Final submission
  const submitListing = async () => {
    // Mark all fields as touched and validate
    const allFields = ['title', 'city', 'address', 'bedrooms', 'bathrooms', 'carpetAreaSqft', 'builtUpAreaSqft', 'plotAreaSqft', 'expectedPrice', 'images'];
    allFields.forEach(field => markTouched(field));
    
    let ok = true;
    for (let s = 1; s <= 6; s++) {
      if (!validateStep(s, true)) {
        ok = false;
        setCurrentStep(s);
        break;
      }
    }

    if (!ok) {
      Alert.alert("Fix errors", "Please complete required fields before submitting.");
      return;
    }

    if (!confirmChecked) {
      Alert.alert("Confirm details", "Please confirm that all details are correct.");
      return;
    }

    setSubmitting(true);

    try {
      console.log('[PropertyUpload] Step 1: Uploading images...');
      const imageUrls = await uploadImages();
      console.log('[PropertyUpload] Images uploaded successfully:', imageUrls.length);

      console.log('[PropertyUpload] Step 2: Preparing property data...');
      const payload = buildPayload();
      payload.images = imageUrls;

      console.log('[PropertyUpload] Step 3: Creating property...', payload);

      const response = await apiService.createProperty(payload);
      console.log('[PropertyUpload] Property creation response:', response);

      if (response.success) {
        console.log('[PropertyUpload] Property created successfully!');
        Alert.alert(
          'Success',
          'Property uploaded successfully! It will be reviewed by admin.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        throw new Error(response.error || 'Failed to create property');
      }
    } catch (error: any) {
      console.error('[PropertyUpload] Property upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload property. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Memoize contentStyle with stable reference - CRITICAL for TextInput stability
  // scaledValues is already defined above (line 137)
  const inputContentStyle = useMemo(() => ({ fontSize: scaledValues.fontSize14 }), [scaledValues.fontSize14]);
  
  // Memoize outline colors to prevent TextInput re-renders
  const defaultOutlineColor = useMemo(() => theme.colors.outlineVariant, [theme.colors.outlineVariant]);
  const defaultActiveOutlineColor = useMemo(() => theme.colors.primary, [theme.colors.primary]);
  const errorOutlineColor = useMemo(() => theme.colors.error, [theme.colors.error]);
  
  // Memoize title input outline colors to prevent re-renders
  const titleHasError = useMemo(() => errors.title && shouldShowError("title"), [errors.title, touched.title]);
  const titleOutlineColor = useMemo(() => titleHasError ? errorOutlineColor : defaultOutlineColor, [titleHasError, errorOutlineColor, defaultOutlineColor]);
  const titleActiveOutlineColor = useMemo(() => titleHasError ? errorOutlineColor : defaultActiveOutlineColor, [titleHasError, errorOutlineColor, defaultActiveOutlineColor]);
  
  // Create responsive styles dynamically - use StyleSheet.create for stable references
  const responsiveStyles = useMemo(() => {
    return StyleSheet.create({
      container: { ...styles.container },
      header: { ...styles.header },
      headerTitle: { ...styles.headerTitle, fontSize: scaledValues.fontSize18 },
      scroll: { ...styles.scroll, paddingBottom: scaledValues.margin40 },
      progressBar: { ...styles.progressBar, height: scaledValues.margin8, borderRadius: scaledValues.borderRadius8 },
      topRow: { ...styles.topRow, marginTop: scaledValues.margin8, paddingHorizontal: scale(4) },
      progressLabel: { ...styles.progressLabel, fontSize: scaledValues.fontSize12 },
      stepNav: { ...styles.stepNav, gap: scale(6) },
      stepNavText: { ...styles.stepNavText, marginHorizontal: scale(4), fontSize: scaledValues.fontSize12 },
      stepHeader: { ...styles.stepHeader, marginBottom: scaledValues.margin12 },
      stepTitle: { ...styles.stepTitle, fontSize: scaledValues.fontSize18 },
      stepProgressText: { ...styles.stepProgressText, fontSize: scaledValues.fontSize12 },
      sectionCard: { ...styles.sectionCard, padding: scaledValues.padding12, borderRadius: scaledValues.borderRadius10, marginVertical: scaledValues.margin8 },
      label: { ...styles.label, marginBottom: verticalScale(6), fontSize: scaledValues.fontSize14 },
      row: { ...styles.row, marginBottom: scaledValues.margin8, gap: scale(8) },
      chip: { ...styles.chip, marginRight: scale(8), marginBottom: scaledValues.margin8, paddingHorizontal: scale(8), paddingVertical: verticalScale(4) },
      chipActive: { ...styles.chipActive },
      input: { ...styles.input, marginTop: scaledValues.margin8, fontSize: scaledValues.fontSize14 },
      navRow: { ...styles.navRow, marginTop: scaledValues.margin12, gap: scale(8) },
      uploadBox: { ...styles.uploadBox, borderRadius: scaledValues.borderRadius8, padding: scaledValues.padding12, minHeight: verticalScale(100) },
      thumbWrap: { ...styles.thumbWrap, marginRight: scale(8) },
      thumb: { ...styles.thumb, width: scale(90), height: verticalScale(70), borderRadius: scale(6) },
      thumbRemove: { ...styles.thumbRemove, right: scale(-6), top: verticalScale(-6), height: scale(22), width: scale(22), borderRadius: scale(11) },
      pickerBackdrop: { ...styles.pickerBackdrop },
      pickerSheet: { ...styles.pickerSheet, padding: scale(18), borderTopLeftRadius: scaledValues.borderRadius12, borderTopRightRadius: scaledValues.borderRadius12 },
      pickerOption: { ...styles.pickerOption, paddingVertical: scaledValues.margin12 },
      validationText: { ...styles.validationText, marginTop: verticalScale(6), fontSize: scaledValues.fontSize12 },
    });
  }, [scaledValues, scale, verticalScale]);

  // UI components
  const StepHeader = ({ title: stepTitle }: { title: string }) => (
    <View style={responsiveStyles.stepHeader}>
      <Text style={responsiveStyles.stepTitle}>{stepTitle}</Text>
      <Text style={responsiveStyles.stepProgressText}>{Math.round(progress * 100)}%</Text>
    </View>
  );

  const SectionCard = ({ children }: { children: React.ReactNode }) => (
    <Surface style={responsiveStyles.sectionCard}>{children}</Surface>
  );

  const renderImageThumb = ({ item }: { item: MediaItem }) => (
    <View key={item.id} style={responsiveStyles.thumbWrap}>
      <Image source={{ uri: item.uri }} style={responsiveStyles.thumb} />
      <TouchableOpacity style={responsiveStyles.thumbRemove} onPress={() => removeMedia(item.id, item.type)}>
        <Text style={{ color: "#fff", fontSize: scale(12) }}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <PaperProvider>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={responsiveStyles.container}>
        <Appbar.Header style={[responsiveStyles.header, { backgroundColor: theme.colors.primary }]}>
          <Appbar.BackAction onPress={() => navigation.goBack()} color="#fff" />
          <Appbar.Content title="Add Listing" titleStyle={responsiveStyles.headerTitle} />
          <Appbar.Action icon="check" onPress={() => submitListing()} disabled={submitting} />
        </Appbar.Header>

        <ScrollView contentContainerStyle={responsiveStyles.scroll} keyboardShouldPersistTaps="handled">
          {/* Top progress */}
          <View style={{ paddingHorizontal: scale(16), paddingTop: verticalScale(12) }}>
            <ProgressBar progress={progress} color={theme.colors.primary} style={responsiveStyles.progressBar} />
            <View style={responsiveStyles.topRow}>
              <Text variant="bodySmall" style={responsiveStyles.progressLabel}>
                {Math.round(progress * 100)}% completed
              </Text>
              <View style={responsiveStyles.stepNav}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                  <TouchableOpacity key={step} onPress={() => jumpTo(step)}>
                    <Text style={responsiveStyles.stepNavText}>{step}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Step content */}
          <View style={{ padding: scale(16) }}>
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <>
                <StepHeader title="Basic Info" />
                <SectionCard>
                  <Text style={responsiveStyles.label}>For</Text>
                  <View style={responsiveStyles.row}>
                    <Chip mode="outlined" selected={listingFor === "SELL"} onPress={() => setListingFor("SELL")} style={[responsiveStyles.chip, listingFor === "SELL" && responsiveStyles.chipActive]}>Sell</Chip>
                    <Chip mode="outlined" selected={listingFor === "RENT"} onPress={() => setListingFor("RENT")} style={[responsiveStyles.chip, listingFor === "RENT" && responsiveStyles.chipActive]}>Rent</Chip>
                  </View>
                  <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Property Type</Text>
                  <View style={[responsiveStyles.row, { flexWrap: "wrap" }]}>
                    {PROPERTY_TYPES.map((t) => (
                      <View key={t}>
                        <Chip
                          mode="outlined"
                          selected={propertyType === t}
                          onPress={() => {
                            setPropertyType(t);
                            setBedrooms(null);
                            setBathrooms(null);
                            setCarpetAreaSqft("");
                            setBuiltUpAreaSqft("");
                            setPlotAreaSqft("");
                          }}
                          style={[responsiveStyles.chip, propertyType === t && responsiveStyles.chipActive]}
                        >
                          {t}
                        </Chip>
                      </View>
                    ))}
                  </View>
                  {propertyType === "Apartment" && (
                    <>
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Apartment Subtype</Text>
                      <View style={responsiveStyles.row}>
                        {APARTMENT_SUBTYPES.map((s) => (
                          <View key={s}>
                            <Chip mode="outlined" selected={apartmentSubtype === s} onPress={() => setApartmentSubtype(s)} style={[responsiveStyles.chip, apartmentSubtype === s && responsiveStyles.chipActive]}>
                              {s}
                            </Chip>
                          </View>
                        ))}
                      </View>
                    </>
                  )}
                  <TextInput
                    key="title-input"
                    mode="outlined"
                    label="Listing Title"
                    placeholder="3 BHK Apartment in XYZ"
                    value={title}
                    onChangeText={(text) => {
                      console.log('[DEBUG] ✏️ Title TextInput onChangeText:', { 
                        newText: text, 
                        currentValue: title, 
                        areEqual: text === title,
                        newLength: text.length,
                        currentLength: title.length,
                        timestamp: Date.now()
                      });
                      // Direct state update - no functional update needed
                      setTitle(text);
                    }}
                    onFocus={() => {
                      console.log('[DEBUG] 👁️ Title TextInput onFocus - current value:', title);
                    }}
                    onBlur={() => {
                      console.log('[DEBUG] 👋 Title TextInput onBlur - final value:', title);
                      markTouched("title");
                      if (errors.title && title.trim().length >= 3) {
                        setError("title", null);
                      }
                    }}
                    style={responsiveStyles.input}
                    autoCapitalize="words"
                    autoCorrect={false}
                    contentStyle={inputContentStyle}
                    outlineColor={titleOutlineColor}
                    activeOutlineColor={titleActiveOutlineColor}
                    editable={true}
                    textContentType="none"
                    returnKeyType="next"
                  />
                  {shouldShowError("title") && errors.title ? <HelperText type="error" visible>{errors.title}</HelperText> : null}
                  <TextInput
                    mode="outlined"
                    label="Short Description (optional)"
                    placeholder="Describe highlights"
                    value={description}
                    onChangeText={(text) => setDescription(text)}
                    style={[responsiveStyles.input, { minHeight: verticalScale(80) }]}
                    multiline
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 2: Location */}
            {currentStep === 2 && (
              <>
                <StepHeader title="Location" />
                <SectionCard>
                  <TextInput 
                    label="City" 
                    mode="outlined" 
                    value={city} 
                    onChangeText={handleCityChange} 
                    onBlur={() => {
                      markTouched("city");
                      if (errors.city && city.trim().length > 0) {
                        setError("city", null);
                      }
                    }} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={errors.city && shouldShowError("city") ? theme.colors.error : theme.colors.outlineVariant}
                    activeOutlineColor={errors.city && shouldShowError("city") ? theme.colors.error : theme.colors.primary}
                  />
                  {shouldShowError("city") && errors.city && <Text style={responsiveStyles.validationText}>{errors.city}</Text>}
                  <TextInput 
                    label="State" 
                    mode="outlined" 
                    value={state} 
                    onChangeText={(text) => setState(text)} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                  <TextInput 
                    label="District" 
                    mode="outlined" 
                    value={district} 
                    onChangeText={(text) => setDistrict(text)} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                  <TextInput 
                    label="Mandal" 
                    mode="outlined" 
                    value={mandal} 
                    onChangeText={(text) => setMandal(text)} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                  <TextInput 
                    label="Address" 
                    mode="outlined" 
                    value={address} 
                    onChangeText={(text) => setAddress(text)} 
                    onBlur={() => {
                      markTouched("address");
                      if (errors.address && address.trim().length > 0) {
                        setError("address", null);
                      }
                    }} 
                    style={[responsiveStyles.input, { minHeight: verticalScale(80) }]} 
                    multiline 
                    contentStyle={inputContentStyle}
                    outlineColor={errors.address && shouldShowError("address") ? theme.colors.error : theme.colors.outlineVariant}
                    activeOutlineColor={errors.address && shouldShowError("address") ? theme.colors.error : theme.colors.primary}
                  />
                  {shouldShowError("address") && errors.address && <Text style={responsiveStyles.validationText}>{errors.address}</Text>}
                  <TextInput 
                    label="Pincode/Zip" 
                    mode="outlined" 
                    keyboardType="numeric" 
                    value={zipCode} 
                    onChangeText={(text) => setZipCode(text)} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 3: Property Details */}
            {currentStep === 3 && (
              <>
                <StepHeader title="Property Details" />
                <SectionCard>
                  {(propertyType === "Apartment" || propertyType === "Villa" || propertyType === "Independent House") && (
                    <>
                      <Text style={responsiveStyles.label}>Bedrooms</Text>
                      <View style={responsiveStyles.row}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <View key={n}>
                            <Chip mode="outlined" onPress={() => { setBedrooms(n); setError("bedrooms", null); markTouched("bedrooms"); }} style={[responsiveStyles.chip, bedrooms === n && responsiveStyles.chipActive]}>{n} BHK</Chip>
                          </View>
                        ))}
                      </View>
                      {shouldShowError("bedrooms") && errors.bedrooms && <Text style={responsiveStyles.validationText}>{errors.bedrooms}</Text>}
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Bathrooms</Text>
                      <View style={responsiveStyles.row}>
                        {[1, 2, 3, 4].map((n) => (
                          <View key={n}>
                            <Chip mode="outlined" onPress={() => { setBathrooms(n); setError("bathrooms", null); markTouched("bathrooms"); }} style={[responsiveStyles.chip, bathrooms === n && responsiveStyles.chipActive]}>{n}</Chip>
                          </View>
                        ))}
                      </View>
                      {shouldShowError("bathrooms") && errors.bathrooms && <Text style={responsiveStyles.validationText}>{errors.bathrooms}</Text>}
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Balconies</Text>
                      <View style={responsiveStyles.row}>
                        {[0, 1, 2, 3].map((n) => (
                          <View key={n}>
                            <Chip mode="outlined" onPress={() => setBalconies(n)} style={[responsiveStyles.chip, balconies === n && responsiveStyles.chipActive]}>{n}</Chip>
                          </View>
                        ))}
                      </View>
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Facing</Text>
                      <View style={responsiveStyles.row}>
                        {FACING_OPTIONS.slice(0, 4).map((f) => (
                          <View key={f}>
                            <Chip mode="outlined" onPress={() => setFacing(f)} style={[responsiveStyles.chip, facing === f && responsiveStyles.chipActive]}>{f}</Chip>
                          </View>
                        ))}
                      </View>
                    </>
                  )}
                  {propertyType === "Plot" && (
                    <>
                      <Text style={responsiveStyles.label}>Land Type</Text>
                      <View style={responsiveStyles.row}>
                        {["residential", "agricultural", "commercial", "industrial"].map((lt) => (
                          <View key={lt}>
                            <Chip mode="outlined" onPress={() => setLandType(lt)} style={[responsiveStyles.chip, landType === lt && responsiveStyles.chipActive]}>{lt}</Chip>
                          </View>
                        ))}
                      </View>
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Plot Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={plotAreaSqft} 
                        onChangeText={(text) => setPlotAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("plotAreaSqft");
                          if (errors.plotAreaSqft && plotAreaSqft.trim().length > 0 && Number(plotAreaSqft) > 0) {
                            setError("plotAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                      {shouldShowError("plotAreaSqft") && errors.plotAreaSqft && <Text style={responsiveStyles.validationText}>{errors.plotAreaSqft}</Text>}
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Plot Dimensions</Text>
                      <TextInput 
                        mode="outlined" 
                        value={plotDimensions} 
                        onChangeText={(text) => setPlotDimensions(text)} 
                        style={responsiveStyles.input} 
                        placeholder="e.g. 40x60" 
                        contentStyle={inputContentStyle}
                        outlineColor={theme.colors.outlineVariant}
                        activeOutlineColor={theme.colors.primary}
                      />
                      <View style={responsiveStyles.row}>
                        <Chip mode="outlined" onPress={() => setCornerPlot(!cornerPlot)} style={[responsiveStyles.chip, cornerPlot && responsiveStyles.chipActive]}>{cornerPlot ? "Corner Plot" : "Mark Corner"}</Chip>
                        <Chip mode="outlined" onPress={() => setRoadAccess(!roadAccess)} style={[responsiveStyles.chip, roadAccess && responsiveStyles.chipActive]}>{roadAccess ? "Road Access" : "No Road"}</Chip>
                        <Chip mode="outlined" onPress={() => setBoundaryFencing(!boundaryFencing)} style={[responsiveStyles.chip, boundaryFencing && responsiveStyles.chipActive]}>{boundaryFencing ? "Boundary Fenced" : "No Fence"}</Chip>
                      </View>
                    </>
                  )}
                  {propertyType === "Commercial" && (
                    <>
                      <Text style={responsiveStyles.label}>Built-up Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={builtUpAreaSqft} 
                        onChangeText={(text) => setBuiltUpAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("builtUpAreaSqft");
                          if (errors.builtUpAreaSqft && builtUpAreaSqft.trim().length > 0 && Number(builtUpAreaSqft) > 0) {
                            setError("builtUpAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                      {shouldShowError("builtUpAreaSqft") && errors.builtUpAreaSqft && <Text style={responsiveStyles.validationText}>{errors.builtUpAreaSqft}</Text>}
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Parking Slots</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={parkingSlots} 
                        onChangeText={(text) => setParkingSlots(text)} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={theme.colors.outlineVariant}
                        activeOutlineColor={theme.colors.primary}
                      />
                    </>
                  )}
                  {(propertyType === "Apartment" || propertyType === "Villa" || propertyType === "Independent House" || propertyType === "Commercial") && (
                    <>
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Floor Details</Text>
                      <View style={responsiveStyles.row}>
                        <TextInput 
                          mode="outlined" 
                          label="Floor No." 
                          keyboardType="numeric" 
                          value={floorNumber} 
                          onChangeText={(text) => setFloorNumber(text)} 
                          style={[responsiveStyles.input, { flex: 1 }]} 
                          contentStyle={inputContentStyle}
                          outlineColor={theme.colors.outlineVariant}
                          activeOutlineColor={theme.colors.primary}
                        />
                        <TextInput 
                          mode="outlined" 
                          label="Total Floors" 
                          keyboardType="numeric" 
                          value={totalFloorsBuilding} 
                          onChangeText={(text) => setTotalFloorsBuilding(text)} 
                          style={[responsiveStyles.input, { flex: 1, marginLeft: scale(8) }]} 
                          contentStyle={inputContentStyle}
                          outlineColor={theme.colors.outlineVariant}
                          activeOutlineColor={theme.colors.primary}
                        />
                      </View>
                      <View style={[responsiveStyles.row, { marginTop: verticalScale(8) }]}>
                        <Chip mode="outlined" onPress={() => setLiftAvailable(!liftAvailable)} style={[responsiveStyles.chip, liftAvailable && responsiveStyles.chipActive]}>{liftAvailable ? "Lift Available" : "Mark Lift"}</Chip>
                        <TextInput 
                          mode="outlined" 
                          label="Parking slots" 
                          keyboardType="numeric" 
                          value={parkingSlots} 
                          onChangeText={(text) => setParkingSlots(text)} 
                          style={[responsiveStyles.input, { flex: 1 }]} 
                          contentStyle={inputContentStyle}
                          outlineColor={theme.colors.outlineVariant}
                          activeOutlineColor={theme.colors.primary}
                        />
                      </View>
                    </>
                  )}
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 4: Area / Measurements */}
            {currentStep === 4 && (
              <>
                <StepHeader title="Area & Measurements" />
                <SectionCard>
                  {propertyType === "Apartment" && (
                    <>
                      <Text style={responsiveStyles.label}>Carpet Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={carpetAreaSqft} 
                        onChangeText={(text) => {
                          console.log('[DEBUG] ✏️ CarpetArea TextInput onChangeText:', { newText: text, currentValue: carpetAreaSqft });
                          setCarpetAreaSqft(text);
                        }}
                        onFocus={() => console.log('[DEBUG] 👁️ CarpetArea TextInput onFocus - current value:', carpetAreaSqft)}
                        onBlur={() => {
                          console.log('[DEBUG] 👋 CarpetArea TextInput onBlur - final value:', carpetAreaSqft);
                          markTouched("carpetAreaSqft");
                          if (errors.carpetAreaSqft && carpetAreaSqft.trim().length > 0 && Number(carpetAreaSqft) > 0) {
                            setError("carpetAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.carpetAreaSqft && shouldShowError("carpetAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.carpetAreaSqft && shouldShowError("carpetAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                      {shouldShowError("carpetAreaSqft") && errors.carpetAreaSqft && <Text style={responsiveStyles.validationText}>{errors.carpetAreaSqft}</Text>}
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Built-up Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={builtUpAreaSqft} 
                        onChangeText={(text) => setBuiltUpAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("builtUpAreaSqft");
                          if (errors.builtUpAreaSqft && builtUpAreaSqft.trim().length > 0 && Number(builtUpAreaSqft) > 0) {
                            setError("builtUpAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                    </>
                  )}
                  {(propertyType === "Villa" || propertyType === "Independent House") && (
                    <>
                      <Text style={responsiveStyles.label}>Plot Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={plotAreaSqft} 
                        onChangeText={(text) => setPlotAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("plotAreaSqft");
                          if (errors.plotAreaSqft && plotAreaSqft.trim().length > 0 && Number(plotAreaSqft) > 0) {
                            setError("plotAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                      <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Built-up Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={builtUpAreaSqft} 
                        onChangeText={(text) => setBuiltUpAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("builtUpAreaSqft");
                          if (errors.builtUpAreaSqft && builtUpAreaSqft.trim().length > 0 && Number(builtUpAreaSqft) > 0) {
                            setError("builtUpAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                    </>
                  )}
                  {propertyType === "Plot" && (
                    <>
                      <Text style={responsiveStyles.label}>Plot Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={plotAreaSqft} 
                        onChangeText={(text) => setPlotAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("plotAreaSqft");
                          if (errors.plotAreaSqft && plotAreaSqft.trim().length > 0 && Number(plotAreaSqft) > 0) {
                            setError("plotAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.plotAreaSqft && shouldShowError("plotAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                    </>
                  )}
                  {propertyType === "Commercial" && (
                    <>
                      <Text style={responsiveStyles.label}>Built-up Area (sqft)</Text>
                      <TextInput 
                        mode="outlined" 
                        keyboardType="numeric" 
                        value={builtUpAreaSqft} 
                        onChangeText={(text) => setBuiltUpAreaSqft(text)} 
                        onBlur={() => {
                          markTouched("builtUpAreaSqft");
                          if (errors.builtUpAreaSqft && builtUpAreaSqft.trim().length > 0 && Number(builtUpAreaSqft) > 0) {
                            setError("builtUpAreaSqft", null);
                          }
                        }} 
                        style={responsiveStyles.input} 
                        contentStyle={inputContentStyle}
                        outlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.outlineVariant}
                        activeOutlineColor={errors.builtUpAreaSqft && shouldShowError("builtUpAreaSqft") ? theme.colors.error : theme.colors.primary}
                      />
                    </>
                  )}
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 5: Pricing */}
            {currentStep === 5 && (
              <>
                <StepHeader title="Pricing" />
                <SectionCard>
                  <TextInput 
                    mode="outlined" 
                    label="Expected Price (₹)" 
                    keyboardType="numeric" 
                    value={expectedPrice} 
                    onChangeText={(text) => setExpectedPrice(text)} 
                    onBlur={() => {
                      markTouched("expectedPrice");
                      const priceValue = Number(expectedPrice.replace(/[^0-9.]/g, ""));
                      if (errors.expectedPrice && expectedPrice.trim().length > 0 && !isNaN(priceValue) && priceValue > 0) {
                        setError("expectedPrice", null);
                      }
                    }} 
                    style={responsiveStyles.input} 
                    contentStyle={inputContentStyle}
                    outlineColor={errors.expectedPrice && shouldShowError("expectedPrice") ? theme.colors.error : theme.colors.outlineVariant}
                    activeOutlineColor={errors.expectedPrice && shouldShowError("expectedPrice") ? theme.colors.error : theme.colors.primary}
                  />
                  {shouldShowError("expectedPrice") && errors.expectedPrice && <Text style={responsiveStyles.validationText}>{errors.expectedPrice}</Text>}
                  <View style={[responsiveStyles.row, { alignItems: "center", marginTop: verticalScale(12) }]}>
                    <Checkbox status={priceNegotiable ? "checked" : "unchecked"} onPress={() => setPriceNegotiable(!priceNegotiable)} />
                    <Text style={{ fontSize: scale(14) }}>Price Negotiable</Text>
                  </View>
                  <Divider style={{ marginVertical: 12 }} />
                  <Text>Calculated rate per sqft (approx.)</Text>
                  <Text style={{ fontWeight: "700", marginTop: 6 }}>{ratePerSqft ? `₹ ${ratePerSqft} / sqft` : "Enter price and area to calculate"}</Text>
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 6: Photos & Videos */}
            {currentStep === 6 && (
              <>
                <StepHeader title="Photos & Videos" />
                <SectionCard>
                  <Text style={responsiveStyles.label}>Property Photos</Text>
                  <TouchableOpacity style={responsiveStyles.uploadBox} onPress={() => { setPickerFor("image"); setShowPickerModal(true); markTouched("images"); }}>
                    <View style={{ alignItems: "center" }}>
                      <IconButton icon="image" />
                      <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: scale(14) }}>Upload photos (jpg, png). Max 12</Text>
                    </View>
                  </TouchableOpacity>
                  {shouldShowError("images") && errors.images && <Text style={responsiveStyles.validationText}>{errors.images}</Text>}
                  {images.length > 0 && <FlatList horizontal data={images} keyExtractor={(i) => i.id} renderItem={renderImageThumb} style={{ marginTop: verticalScale(8) }} />}
                  <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Property Videos</Text>
                  <TouchableOpacity style={responsiveStyles.uploadBox} onPress={() => { setPickerFor("video"); setShowPickerModal(true); }}>
                    <View style={{ alignItems: "center" }}>
                      <IconButton icon="video" />
                      <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: scale(14) }}>Upload short video (optional)</Text>
                    </View>
                  </TouchableOpacity>
                  {videos.length > 0 && <FlatList horizontal data={videos} keyExtractor={(i) => i.id} renderItem={renderImageThumb} style={{ marginTop: verticalScale(8) }} />}
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 7: Amenities & Nearby */}
            {currentStep === 7 && (
              <>
                <StepHeader title="Amenities & Nearby" />
                <SectionCard>
                  <Text style={responsiveStyles.label}>Amenities</Text>
                  <View style={[responsiveStyles.row, { flexWrap: "wrap" }]}>
                    {AMENITIES.map((a) => (
                      <View key={a}>
                        <Chip mode="outlined" onPress={() => toggleAmenity(a)} style={[responsiveStyles.chip, selectedAmenities.includes(a) && responsiveStyles.chipActive]}>{selectedAmenities.includes(a) ? `✓ ${a}` : a}</Chip>
                      </View>
                    ))}
                  </View>
                  <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Nearby Places</Text>
                  <View style={[responsiveStyles.row, { flexWrap: "wrap" }]}>
                    {NEARBY.map((n) => (
                      <View key={n}>
                        <Chip mode="outlined" onPress={() => toggleNearby(n)} style={[responsiveStyles.chip, selectedNearby.includes(n) && responsiveStyles.chipActive]}>{selectedNearby.includes(n) ? `✓ ${n}` : n}</Chip>
                      </View>
                    ))}
                  </View>
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 8: Legal & Utilities */}
            {currentStep === 8 && (
              <>
                <StepHeader title="Legal & Utilities" />
                <SectionCard>
                  <Text style={responsiveStyles.label}>Utilities</Text>
                  <View style={responsiveStyles.row}>
                    <Chip onPress={() => setWaterAvailability(!waterAvailability)} style={[responsiveStyles.chip, waterAvailability && responsiveStyles.chipActive]}>{waterAvailability ? "Water Available" : "No Water"}</Chip>
                    <Chip onPress={() => setElectricityAvailability(!electricityAvailability)} style={[responsiveStyles.chip, electricityAvailability && responsiveStyles.chipActive]}>{electricityAvailability ? "Electricity" : "No Elec"}</Chip>
                    <Chip onPress={() => setBoundaryFencing(!boundaryFencing)} style={[responsiveStyles.chip, boundaryFencing && responsiveStyles.chipActive]}>{boundaryFencing ? "Boundary Fenced" : "No Fence"}</Chip>
                  </View>
                  <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>RERA Status</Text>
                  <TextInput 
                    mode="outlined" 
                    value={reraStatus} 
                    onChangeText={(text) => setReraStatus(text)} 
                    style={responsiveStyles.input} 
                    placeholder="(optional)" 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                  <TextInput 
                    mode="outlined" 
                    value={reraNumber} 
                    onChangeText={(text) => setReraNumber(text)} 
                    style={responsiveStyles.input} 
                    placeholder="RERA Number (optional)" 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                  <Text style={[responsiveStyles.label, { marginTop: verticalScale(12) }]}>Legal Status</Text>
                  <TextInput 
                    mode="outlined" 
                    value={legalStatus} 
                    onChangeText={(text) => setLegalStatus(text)} 
                    style={responsiveStyles.input} 
                    placeholder="e.g. Clear Title" 
                    contentStyle={inputContentStyle}
                    outlineColor={theme.colors.outlineVariant}
                    activeOutlineColor={theme.colors.primary}
                  />
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button onPress={() => goNext()} mode="contained">Next</Button>
                </View>
              </>
            )}

            {/* Step 9: Summary & Submit */}
            {currentStep === 9 && (
              <>
                <StepHeader title="Summary & Submit" />
                <SectionCard>
                  <Text style={{ fontWeight: "700", marginBottom: 8 }}>Review your listing</Text>
                  <Text style={{ marginBottom: 6 }}>{title || "(No title)"}</Text>
                  <Text style={{ color: "#555", marginBottom: 6 }}>{description || "(No description)"}</Text>
                  <Text style={{ marginBottom: 6 }}>Type: {propertyType} {propertyType === "Apartment" ? `- ${apartmentSubtype}` : ""}</Text>
                  <Text style={{ marginBottom: 6 }}>Location: {city} {district ? `, ${district}` : ""}</Text>
                  <Text style={{ marginBottom: 6 }}>Price: {expectedPrice ? `₹ ${expectedPrice}` : "Not set"} {priceNegotiable ? "(Negotiable)" : ""}</Text>
                  <Text style={{ marginTop: 8, fontWeight: "700" }}>Images</Text>
                  {images.length > 0 ? <FlatList horizontal data={images} keyExtractor={(i) => i.id} renderItem={renderImageThumb} style={{ marginTop: 8 }} /> : <Text style={{ color: "#666", marginTop: 6 }}>No photos uploaded</Text>}
                  <Divider style={{ marginVertical: 12 }} />
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Checkbox status={confirmChecked ? "checked" : "unchecked"} onPress={() => setConfirmChecked(!confirmChecked)} />
                    <Text>I confirm that details are correct</Text>
                  </View>
                </SectionCard>
                <View style={responsiveStyles.navRow}>
                  <Button onPress={() => goBack()}>Back</Button>
                  <Button mode="contained" onPress={() => submitListing()} loading={submitting} disabled={submitting || !confirmChecked}>Submit Listing</Button>
                </View>
              </>
            )}
          </View>
        </ScrollView>

        {/* Picker Modal */}
        <Portal>
          <Modal visible={showPickerModal} animationType="slide" transparent onRequestClose={() => setShowPickerModal(false)}>
            <View style={responsiveStyles.pickerBackdrop}>
              <View style={responsiveStyles.pickerSheet}>
                <TouchableOpacity style={responsiveStyles.pickerOption} onPress={() => openPicker("library", pickerFor)}>
                  <IconButton icon="folder-upload" />
                  <Text style={{ fontSize: scale(14) }}>Upload from Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity style={responsiveStyles.pickerOption} onPress={() => openPicker("camera", pickerFor)}>
                  <IconButton icon="camera" />
                  <Text style={{ fontSize: scale(14) }}>Open Camera</Text>
                </TouchableOpacity>
                <Button onPress={() => setShowPickerModal(false)}>Cancel</Button>
              </View>
            </View>
          </Modal>
        </Portal>
      </KeyboardAvoidingView>
    </PaperProvider>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
  header: { backgroundColor: "#233d8a" },
  headerTitle: { color: "#fff", fontWeight: "700", fontSize: 18 },
  scroll: { paddingBottom: 40 },
  progressBar: { height: 8, borderRadius: 8 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  progressLabel: { color: "#6b7280" },
  stepNav: { flexDirection: "row", gap: 6 },
  stepNavText: { marginHorizontal: 6, color: "#6b7280", fontWeight: "600" },
  stepHeader: { marginBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  stepTitle: { fontSize: 18, fontWeight: "700" },
  stepProgressText: { color: "#6b7280" },
  sectionCard: { padding: 12, borderRadius: 10, marginVertical: 8, backgroundColor: "#ffffff", elevation: 2 },
  label: { fontWeight: "700", marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8, flexWrap: "wrap" },
  chip: { marginRight: 8, marginBottom: 8, borderColor: "#d7dbe2", borderWidth: 1 },
  chipActive: { backgroundColor: "#233d8a", borderColor: "#233d8a" },
  input: { marginTop: 8, backgroundColor: "#fff" },
  navRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  uploadBox: { borderWidth: 1, borderStyle: "dashed", borderColor: "#E6E9EE", borderRadius: 8, padding: 12, alignItems: "center", justifyContent: "center" },
  thumbWrap: { marginRight: 8, position: "relative" as const },
  thumb: { width: 90, height: 70, borderRadius: 6 },
  thumbRemove: { position: "absolute" as const, right: -6, top: -6, backgroundColor: "#222", height: 22, width: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  pickerBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.4)" },
  pickerSheet: { backgroundColor: "#fff", padding: 18, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  pickerOption: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  validationText: { color: "#2563eb", marginTop: 6 },
});
