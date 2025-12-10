/**
 * Custom Hook for Fetching a Single Property by ID
 * Uses the Python FastAPI backend
 */

import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';
import { Property } from './useProperties';

export interface UsePropertyResult {
  property: Property | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useProperty = (id: string | undefined): UsePropertyResult => {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperty = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError('Property ID is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log(`[useProperty] 🔄 Fetching property with ID: ${id}`);
      const startTime = Date.now();
      const response = await apiService.getProperty(id);
      const duration = Date.now() - startTime;

      console.log(`[useProperty] ⏱️ Request completed in ${duration}ms`);

      if (response.success && response.data) {
        console.log('[useProperty] ✅ Successfully fetched property');
        setProperty(response.data as Property);
      } else {
        const errorMsg = response.error || response.message || 'Failed to fetch property';
        console.error('[useProperty] ❌ API Error:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err: any) {
      console.error('[useProperty] Error:', err);
      setError(err.message || 'Failed to fetch property');
      setProperty(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProperty();
  }, [fetchProperty]);

  return {
    property,
    loading,
    error,
    refetch: fetchProperty,
  };
};

export default useProperty;

