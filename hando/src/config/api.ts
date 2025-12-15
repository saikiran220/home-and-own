/**
 * API Configuration
 * Configure your Python FastAPI backend URL here
 */

import { Platform } from 'react-native';

// Get your machine's IP address: Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
// Look for IPv4 Address under your active network adapter
// Example: 192.168.1.120

// Your machine's local IP address (update this with your actual IP)
const LOCAL_IP = '192.168.1.120'; // Change this to your machine's IP address

// Development URLs based on platform
const getDevelopmentURL = () => {
  if (__DEV__) {
    // Android - Use actual IP address (works for both emulator and physical device)
    // Note: 10.0.2.2 sometimes doesn't work reliably on Windows, so using IP is more reliable
    if (Platform.OS === 'android') {
      // Use actual IP address (works for both emulator and physical device)
      return `http://${LOCAL_IP}:8000`;
      // Alternative: If 10.0.2.2 works better for your setup, uncomment below:
      // return 'http://10.0.2.2:8000';
    }
    // iOS Simulator can use localhost
    if (Platform.OS === 'ios') {
      return 'http://localhost:8000';
      // For iOS Physical Device, uncomment and use your IP:
      // return `http://${LOCAL_IP}:8000`;
    }
  }
  // Fallback
  return `http://${LOCAL_IP}:8000`;
};

// Development - Local backend
const API_BASE_URL = getDevelopmentURL();

// Production - Deployed backend (Render.com, etc.)
// const API_BASE_URL = 'https://your-backend-url.onrender.com';

console.log(`[API Config] Platform: ${Platform.OS}, API URL: ${API_BASE_URL}`);

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SIGNUP: '/api/auth/signup',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    ME: '/api/auth/me',
    REFRESH: '/api/auth/refresh',
    SEND_OTP: '/api/auth/send-otp',
    VERIFY_OTP: '/api/auth/verify-otp',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
  },
  // Properties
  PROPERTIES: {
    LIST: '/api/properties',
    GET: (id: string) => `/api/properties/${id}`,
    CREATE: '/api/properties',
    UPDATE: (id: string) => `/api/properties/${id}`,
    DELETE: (id: string) => `/api/properties/${id}`,
    SEARCH: '/api/properties/search',
  },
  // Users
  USERS: {
    LIST: '/api/users',
    GET: (id: string) => `/api/users/${id}`,
    UPDATE: (id: string) => `/api/users/${id}`,
    PROFILE: '/api/users/me',
  },
  // Buyer
  BUYER: {
    DASHBOARD: '/api/buyer/dashboard',
    FAVORITES: '/api/buyer/saved-properties',
    SAVE_PROPERTY: '/api/buyer/save-property',
    UNSAVE_PROPERTY: (id: string) => `/api/buyer/unsave-property/${id}`,
    INQUIRIES: '/api/buyer/inquiries',
    BOOKINGS: '/api/buyer/bookings',
    SCHEDULE_VISIT: '/api/buyer/visits/schedule',
    VISIT_REQUESTS: '/api/buyer/visits',
    VISIT_REQUEST_DETAIL: (id: string) => `/api/buyer/visits/${id}`,
    CANCEL_VISIT: (id: string) => `/api/buyer/visits/${id}/cancel`,
    RESCHEDULE_VISIT: (id: string) => `/api/buyer/visits/${id}/reschedule`,
    RATE_VISIT: (id: string) => `/api/buyer/visits/${id}/rate`,
    CHECK_BUYERS: '/api/buyer/check-buyers',
  },
  // Seller
  SELLER: {
    DASHBOARD: '/api/seller/dashboard',
    PROPERTIES: '/api/seller/properties',
    INQUIRIES: '/api/seller/inquiries',
    BOOKINGS: '/api/seller/bookings',
  },
  // Agent
  AGENT: {
    DASHBOARD: '/api/agent/dashboard',
    ASSIGNMENTS: '/api/agent-assignments',
    PROPERTIES: '/api/agent/properties',
    INQUIRIES: '/api/agent/inquiries',
  },
  // Locations
  LOCATIONS: {
    STATES: '/api/locations/states',
    DISTRICTS: (state: string) => `/api/locations/districts?state=${state}`,
    MANDALS: (district: string) => `/api/locations/mandals?district=${district}`,
    CITIES: (mandal: string) => `/api/locations/cities?mandal=${mandal}`,
    PINCODE: (pincode: string) => `/api/locations/pincode/${pincode}`,
  },
  // Uploads
  UPLOADS: {
    UPLOAD: '/api/uploads',
    DELETE: (id: string) => `/api/uploads/${id}`,
  },
  // Admin
  ADMIN: {
    DASHBOARD: '/api/admin/dashboard',
    USERS: '/api/admin/users',
    STATS: '/api/admin/stats',
  },
};

export default API_BASE_URL;

