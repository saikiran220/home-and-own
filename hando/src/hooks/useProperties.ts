/**
 * Custom Hook for Fetching Properties
 * Uses the Python FastAPI backend
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import apiService from '../services/api';

export interface Property {
  id: string;
  title: string;
  description?: string;
  price?: number;
  monthly_rent?: number;
  listing_type: 'SALE' | 'RENT';
  property_type: string;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  area?: number;
  area_sqft?: number;
  city?: string;
  state?: string;
  address?: string;
  location?: string;
  images?: string[];
  latitude?: number;
  longitude?: number;
  status?: string;
  created_at?: string;
  updated_at?: string;
  // Additional database fields from SQL schema
  facing?: string;
  rera_number?: string;
  floor?: number;
  total_floors?: number;
  furnishing_status?: string;
  possession_date?: string;
  amenities?: string[]; // Array from backend
  amenities_json?: string | string[]; // JSON string or array
  kitchen_type?: string;
  pooja_room?: boolean | string;
  district?: string;
  mandal?: string;
  zip_code?: string;
  [key: string]: any;
}

export interface UsePropertiesResult {
  properties: Property[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useProperties = (params?: {
  limit?: number;
  offset?: number;
  listing_type?: 'SALE' | 'RENT';
  property_type?: string;
  city?: string;
  state?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
}): UsePropertiesResult => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Memoize params string to prevent infinite loops - only changes when params value changes
  const paramsString = useMemo(() => JSON.stringify(params || {}), [
    params?.limit,
    params?.offset,
    params?.listing_type,
    params?.property_type,
    params?.city,
    params?.state,
    params?.min_price,
    params?.max_price,
    params?.min_area,
    params?.max_area,
    params?.bedrooms,
  ]);
  
  // Use ref to store params and compare by value to avoid infinite loops
  const paramsRef = useRef(params);
  const prevParamsStringRef = useRef<string>('');
  
  // Only update ref if params actually changed (by value, not reference)
  if (paramsString !== prevParamsStringRef.current) {
    paramsRef.current = params;
    prevParamsStringRef.current = paramsString;
  }

  const fetchProperties = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[useProperties] 🔄 Fetching properties with params:', paramsRef.current);

      const startTime = Date.now();
      const response = await apiService.getProperties(paramsRef.current);
      const duration = Date.now() - startTime;

      if (duration > 1000) {
        console.warn(`[useProperties] ⏱️ Slow request: ${duration}ms`);
      }

      if (response.success && response.data !== undefined) {
        // Handle different response formats
        let propertiesList: Property[] = [];

        if (Array.isArray(response.data)) {
          // Backend returns array directly
          propertiesList = response.data as Property[];
        } else if (response.data && typeof response.data === 'object') {
          // Handle nested response formats
          if (Array.isArray(response.data.items)) {
            propertiesList = response.data.items as Property[];
          } else if (Array.isArray(response.data.properties)) {
            propertiesList = response.data.properties as Property[];
          } else if (Array.isArray(response.data.data)) {
            propertiesList = response.data.data as Property[];
          } else if (Array.isArray(response.data.results)) {
            // Some APIs return results array
            propertiesList = response.data.results as Property[];
          } else {
            console.warn('[useProperties] Unexpected response format:', {
              dataType: typeof response.data,
              hasItems: Array.isArray((response.data as any)?.items),
              hasProperties: Array.isArray((response.data as any)?.properties),
              hasData: Array.isArray((response.data as any)?.data),
              keys: Object.keys(response.data || {}),
            });
            propertiesList = [];
          }
        } else {
          console.warn('[useProperties] Response data is not an array or object:', {
            dataType: typeof response.data,
            data: response.data,
          });
          propertiesList = [];
        }

        console.log(`[useProperties] ✅ Successfully fetched ${propertiesList.length} properties`);
        if (propertiesList.length > 0) {
          console.log('[useProperties] Sample property:', {
            id: propertiesList[0].id,
            title: propertiesList[0].title,
            price: propertiesList[0].price,
            listing_type: propertiesList[0].listing_type,
          });
        }
        setProperties(propertiesList);
      } else {
        const errorMsg = response.error || response.message || response.detail || 'Failed to fetch properties';
        console.error('[useProperties] ❌ API Error:', errorMsg);
        // Don't throw error if response exists but success is false - just set empty array
        if (response.data && Array.isArray(response.data) && response.data.length === 0) {
          console.log('[useProperties] Empty properties array returned');
          setProperties([]);
        } else {
          throw new Error(errorMsg);
        }
      }
    } catch (err: any) {
      console.error('[useProperties] Error:', err);
      setError(err.message || 'Failed to fetch properties');
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []); // Empty deps - params are accessed via ref

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsString]); // Only re-fetch when params actually change (by value)

  return {
    properties,
    loading,
    error,
    refetch: fetchProperties,
  };
};

export default useProperties;

