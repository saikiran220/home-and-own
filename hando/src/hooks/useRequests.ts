/**
 * Custom Hook for Fetching Visit Requests
 * Uses the Python FastAPI backend
 */

import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';

export type VisitRequestStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface VisitRequest {
  id: string;
  property_id: string;
  property?: {
    id: string;
    title?: string;
    property_type?: string;
    bedrooms?: number;
    bathrooms?: number;
    area?: number;
    area_sqft?: number;
    price?: number;
    monthly_rent?: number;
    city?: string;
    state?: string;
    district?: string;
    address?: string;
    location?: string;
    images?: string[];
    listing_type?: 'SALE' | 'RENT';
    [key: string]: any;
  };
  visit_date: string;
  start_time: string;
  end_time: string;
  status: VisitRequestStatus;
  note?: string;
  agent?: {
    id: string;
    name: string;
    phone?: string;
    email?: string;
    profile_image?: string;
  } | null;
  rating?: number;
  feedback?: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface UseRequestsResult {
  requests: VisitRequest[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useRequests = (status?: VisitRequestStatus): UseRequestsResult => {
  const [requests, setRequests] = useState<VisitRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log(`[useRequests] 🔄 Fetching requests with status: ${status || 'all'}`);
      const response = await apiService.getVisitRequests(status);

      if (response.success && response.data) {
        console.log('[useRequests] ✅ Successfully fetched requests');
        setRequests(Array.isArray(response.data) ? response.data : []);
      } else {
        const errorMsg = response.error || response.message || 'Failed to fetch requests';
        console.error('[useRequests] ❌ API Error:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err: any) {
      console.error('[useRequests] Error:', err);
      setError(err.message || 'Failed to fetch requests');
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return {
    requests,
    loading,
    error,
    refetch: fetchRequests,
  };
};

export default useRequests;

