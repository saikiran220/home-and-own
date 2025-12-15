/**
 * API Service for React Native
 * Handles all API calls to Python FastAPI backend
 */

import API_BASE_URL, { API_ENDPOINTS } from '../config/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  detail?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  detail?: string;
}

class ApiService {
  private baseURL: string;
  private defaultHeaders: HeadersInit;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    console.log(`[ApiService] ✅ Initialized with baseURL: ${this.baseURL}`);
  }

  /**
   * Get authentication token from storage
   */
  private async getAuthToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      return token;
    } catch (error) {
      console.error('[ApiService] Error getting auth token:', error);
      return null;
    }
  }

  /**
   * Set authentication token in storage
   */
  async setAuthToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem('auth_token', token);
      console.log('[ApiService] ✅ Auth token stored');
    } catch (error) {
      console.error('[ApiService] Error storing auth token:', error);
    }
  }

  /**
   * Remove authentication token from storage
   */
  async removeAuthToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem('auth_token');
      console.log('[ApiService] ✅ Auth token removed');
    } catch (error) {
      console.error('[ApiService] Error removing auth token:', error);
    }
  }

  /**
   * Get API key from storage
   */
  private async getApiKey(): Promise<string | null> {
    // TODO: Replace with actual API key storage
    // Example: return await AsyncStorage.getItem('api_key');
    return null;
  }

  /**
   * Build request headers with authentication
   */
  private async buildHeaders(customHeaders?: HeadersInit): Promise<HeadersInit> {
    const token = await this.getAuthToken();
    const apiKey = await this.getApiKey();

    const headers: HeadersInit = {
      ...this.defaultHeaders,
      ...customHeaders,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }

    return headers;
  }

  /**
   * Make API request
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const headers = await this.buildHeaders(options.headers);

      console.log(`[API] 🌐 ${options.method || 'GET'} ${url}`);
      console.log(`[API] 📋 Headers:`, headers);

      // Create abort controller for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.warn(`[API] ⏰ Request timeout after 30s for ${url}`);
        controller.abort();
      }, 30000); // 30 second timeout (increased to handle slow backend responses)

      let response: Response;
      const startTime = Date.now();
      try {
        console.log(`[API] 🚀 Starting fetch request...`);
        response = await fetch(url, {
          ...options,
          headers,
          signal: controller.signal,
        });
        const duration = Date.now() - startTime;
        console.log(`[API] ✅ Fetch completed in ${duration}ms, Status: ${response.status}`);
        clearTimeout(timeoutId);
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        const duration = Date.now() - startTime;
        console.error(`[API] ❌ Fetch failed after ${duration}ms:`, fetchError);
        
        // Check if it's an abort error
        if (fetchError.name === 'AbortError' || controller.signal.aborted) {
          throw {
            message: `Request timeout after ${duration}ms. Backend may not be accessible at ${url}.\n\nTroubleshooting:\n1. Check if backend is running: Run check-backend.ps1\n2. For Android Emulator: Use 10.0.2.2 instead of IP\n3. For Physical Device: Ensure device and computer are on same network\n4. Check Windows Firewall allows port 8000`,
            name: 'TimeoutError',
          } as ApiError;
        }
        // Re-throw other fetch errors
        throw fetchError;
      }

      let data;
      try {
        const text = await response.text();
        if (!text || text.trim() === '') {
          // Empty response - return empty array for properties endpoint
          if (endpoint.includes('/properties')) {
            return {
              success: true,
              data: [],
            };
          }
          throw {
            message: 'Empty response from server',
            status: response.status,
          } as ApiError;
        }
        data = JSON.parse(text);
      } catch (jsonError) {
        // If response is not JSON, try to get text
        const text = await response.text();
        console.error(`[API] ❌ Invalid JSON response: ${text.substring(0, 200)}`);
        throw {
          message: `Invalid JSON response: ${text.substring(0, 100)}`,
          status: response.status,
        } as ApiError;
      }

      if (!response.ok) {
        const errorMessage = data?.detail || data?.error || data?.message || 'Request failed';
        console.error(`[API] ❌ Request failed: ${errorMessage} (Status: ${response.status})`);
        throw {
          message: errorMessage,
          status: response.status,
          detail: data?.detail,
        } as ApiError;
      }

      // Check if backend returns success field (some endpoints return {success: false})
      if (data && typeof data === 'object' && data.success === false) {
        const errorMessage = data.detail || data.error || data.message || 'Request failed';
        console.error(`[API] ❌ Backend returned success=false: ${errorMessage}`);
        return {
          success: false,
          error: errorMessage,
          message: errorMessage,
          data: data,
        };
      }

      // Backend returns array directly for properties endpoint or object for auth endpoints
      // Handle both cases: array directly or wrapped in object
      return {
        success: true,
        data: data,
      };
    } catch (error: any) {
      console.error('[API Error]', error);
      
      // Provide helpful error messages
      let errorMessage = error.message || 'Network error occurred';
      
      if (error.name === 'AbortError' || error.name === 'TimeoutError' || error.message?.includes('timeout') || error.message?.includes('aborted')) {
        errorMessage = `Request timeout connecting to ${this.baseURL}.\n\nQuick Fix:\n1. Backend is running ✓ (confirmed)\n2. Try switching to IP address: Update LOCAL_IP in src/config/api.ts\n3. Check Windows Firewall: Allow Python/uvicorn\n4. Restart backend with: uvicorn server:app --reload --host 0.0.0.0 --port 8000`;
      } else if (error.message?.includes('Network request failed') || error.message?.includes('Failed to fetch')) {
        errorMessage = `Cannot connect to backend at ${this.baseURL}.\n\nMake sure:\n1. Backend server is running: uvicorn server:app --reload --host 0.0.0.0 --port 8000\n2. Windows Firewall allows connections on port 8000\n3. Device and computer are on same network\n4. Try using IP address instead of 10.0.2.2`;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // ==================== AUTHENTICATION ====================

  /**
   * User Signup
   */
  async signup(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    phone_number?: string;
    role: 'buyer' | 'seller' | 'agent';
    city?: string;
    state?: string;
    [key: string]: any;
  }): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.SIGNUP, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  /**
   * User Login
   */
  async login(email: string, password: string, role?: string): Promise<ApiResponse> {
    const loginData: any = { email, password };
    if (role) {
      loginData.role = role;
    }
    
    console.log(`[ApiService] 🔐 Attempting login for: ${email}${role ? ` (role: ${role})` : ''}`);
    
    const response = await this.request(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(loginData),
    });
    
    console.log(`[ApiService] 📥 Login response:`, {
      success: response.success,
      hasData: !!response.data,
      hasToken: !!(response.data?.token || response.data?.access_token),
      userType: response.data?.user?.user_type || response.data?.user_type,
    });
    
    // Store token if login is successful
    if (response.success && response.data) {
      // Backend returns token in response.data.token or response.data.access_token
      const token = response.data.token || response.data.access_token;
      if (token) {
        await this.setAuthToken(token);
        console.log('[ApiService] ✅ Login successful, token stored');
      } else {
        console.warn('[ApiService] ⚠️ Login successful but no token in response');
        console.warn('[ApiService] Response data:', JSON.stringify(response.data, null, 2));
      }
    } else {
      console.error('[ApiService] ❌ Login failed:', response.error || response.message);
    }
    
    return response;
  }

  /**
   * Get Current User
   */
  async getCurrentUser(): Promise<ApiResponse> {
    try {
      return await this.request(API_ENDPOINTS.AUTH.ME, {
        method: 'GET',
      });
    } catch (error: any) {
      // If /api/auth/me doesn't exist, try /api/users/me as fallback
      if (error.status === 404) {
        console.log('[ApiService] /api/auth/me returned 404, trying /api/users/me as fallback');
        try {
          return await this.request(API_ENDPOINTS.USERS.PROFILE, {
            method: 'GET',
          });
        } catch (fallbackError) {
          // Return the original error if fallback also fails
          throw error;
        }
      }
      throw error;
    }
  }

  /**
   * Send OTP
   */
  async sendOTP(email: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.SEND_OTP, {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  /**
   * Verify OTP
   */
  async verifyOTP(email: string, otp: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }

  // ==================== PROPERTIES ====================

  /**
   * Get All Properties
   * Tries buyer-specific endpoint first, falls back to general properties endpoint
   */
  async getProperties(params?: {
    limit?: number;
    offset?: number;
    listing_type?: 'SALE' | 'RENT';
    property_type?: string;
    city?: string;
    state?: string;
    min_price?: number;
    max_price?: number;
    min_area?: number;
    max_area?: number;
    bedrooms?: number;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
    }

    const queryString = queryParams.toString();
    const baseEndpoint = queryString
      ? `${API_ENDPOINTS.PROPERTIES.LIST}?${queryString}`
      : API_ENDPOINTS.PROPERTIES.LIST;

    // Use the general properties endpoint (doesn't require auth for listing)
    return this.request(baseEndpoint, {
      method: 'GET',
    });
  }

  /**
   * Get Property by ID
   */
  async getProperty(id: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.PROPERTIES.GET(id), {
      method: 'GET',
    });
  }

  /**
   * Create Property
   */
  async createProperty(propertyData: any): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.PROPERTIES.CREATE, {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });
  }

  /**
   * Update Property
   */
  async updateProperty(id: string, propertyData: any): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.PROPERTIES.UPDATE(id), {
      method: 'PUT',
      body: JSON.stringify(propertyData),
    });
  }

  /**
   * Delete Property
   */
  async deleteProperty(id: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.PROPERTIES.DELETE(id), {
      method: 'DELETE',
    });
  }

  // ==================== LOCATIONS ====================

  /**
   * Get States
   */
  async getStates(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.LOCATIONS.STATES, {
      method: 'GET',
    });
  }

  /**
   * Get Districts by State
   */
  async getDistricts(state: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.LOCATIONS.DISTRICTS(state), {
      method: 'GET',
    });
  }

  /**
   * Get Mandals by District
   */
  async getMandals(district: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.LOCATIONS.MANDALS(district), {
      method: 'GET',
    });
  }

  /**
   * Get Cities by Mandal
   */
  async getCities(mandal: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.LOCATIONS.CITIES(mandal), {
      method: 'GET',
    });
  }

  /**
   * Get Location by Pincode
   */
  async getLocationByPincode(pincode: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.LOCATIONS.PINCODE(pincode), {
      method: 'GET',
    });
  }

  // ==================== BUYER ====================

  /**
   * Get Buyer Dashboard
   */
  async getBuyerDashboard(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.DASHBOARD, {
      method: 'GET',
    });
  }

  /**
   * Get Buyer Favorites (Saved Properties)
   */
  async getBuyerFavorites(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.FAVORITES, {
      method: 'GET',
    });
  }

  /**
   * Save Property to Favorites
   */
  async saveProperty(propertyId: string, notes?: string): Promise<ApiResponse> {
    const body: any = { property_id: propertyId };
    if (notes) {
      body.notes = notes;
    }
    return this.request(API_ENDPOINTS.BUYER.SAVE_PROPERTY, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  /**
   * Remove Property from Favorites
   */
  async unsaveProperty(propertyId: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.UNSAVE_PROPERTY(propertyId), {
      method: 'DELETE',
    });
  }

  /**
   * Schedule a Property Visit
   */
  async scheduleVisit(visitData: {
    property_id: string;
    visit_date: string;
    start_time: string;
    end_time: string;
    note?: string;
  }): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.SCHEDULE_VISIT, {
      method: 'POST',
      body: JSON.stringify(visitData),
    });
  }

  /**
   * Get Visit Requests
   */
  async getVisitRequests(status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (status) {
      queryParams.append('status', status);
    }
    const queryString = queryParams.toString();
    const endpoint = `${API_ENDPOINTS.BUYER.VISIT_REQUESTS}${queryString ? `?${queryString}` : ''}`;
    return this.request(endpoint, {
      method: 'GET',
    });
  }

  /**
   * Get Visit Request Detail
   */
  async getVisitRequestDetail(requestId: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.VISIT_REQUEST_DETAIL(requestId), {
      method: 'GET',
    });
  }

  /**
   * Cancel Visit Request
   */
  async cancelVisitRequest(requestId: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.CANCEL_VISIT(requestId), {
      method: 'POST',
    });
  }

  /**
   * Reschedule Visit Request
   */
  async rescheduleVisitRequest(requestId: string, visitData: {
    visit_date: string;
    start_time: string;
    end_time: string;
    note?: string;
  }): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.RESCHEDULE_VISIT(requestId), {
      method: 'POST',
      body: JSON.stringify(visitData),
    });
  }

  /**
   * Rate Visit
   */
  async rateVisit(requestId: string, rating: number, feedback?: string): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.RATE_VISIT(requestId), {
      method: 'POST',
      body: JSON.stringify({ rating, feedback }),
    });
  }

  /**
   * Check Buyers (for debugging - see what buyers exist)
   */
  async checkBuyers(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.BUYER.CHECK_BUYERS, {
      method: 'GET',
    });
  }

  // ==================== SELLER ====================

  /**
   * Get Seller Dashboard
   */
  async getSellerDashboard(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.SELLER.DASHBOARD, {
      method: 'GET',
    });
  }

  /**
   * Get Seller Properties
   */
  async getSellerProperties(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.SELLER.PROPERTIES, {
      method: 'GET',
    });
  }

  // ==================== AGENT ====================

  /**
   * Get Agent Dashboard
   */
  async getAgentDashboard(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AGENT.DASHBOARD, {
      method: 'GET',
    });
  }

  /**
   * Get Agent Assignments
   */
  async getAgentAssignments(): Promise<ApiResponse> {
    return this.request(API_ENDPOINTS.AGENT.ASSIGNMENTS, {
      method: 'GET',
    });
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;

