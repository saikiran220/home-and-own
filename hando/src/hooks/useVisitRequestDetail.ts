/**
 * Custom Hook for Fetching a Single Visit Request Detail
 * Uses the Python FastAPI backend
 */

import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/api';
import { VisitRequest } from './useRequests';

export interface UseVisitRequestDetailResult {
  request: VisitRequest | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useVisitRequestDetail = (requestId: string | undefined): UseVisitRequestDetailResult => {
  const [request, setRequest] = useState<VisitRequest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequestDetail = useCallback(async () => {
    if (!requestId) {
      setLoading(false);
      setError('Request ID is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log(`[useVisitRequestDetail] 🔄 Fetching visit request with ID: ${requestId}`);
      const startTime = Date.now();
      const response = await apiService.getVisitRequestDetail(requestId);
      const duration = Date.now() - startTime;

      console.log(`[useVisitRequestDetail] ⏱️ Request completed in ${duration}ms`);

      if (response.success && response.data) {
        console.log('[useVisitRequestDetail] ✅ Successfully fetched visit request');
        setRequest(response.data as VisitRequest);
      } else {
        const errorMsg = response.error || response.message || 'Failed to fetch visit request';
        console.error('[useVisitRequestDetail] ❌ API Error:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err: any) {
      console.error('[useVisitRequestDetail] Error:', err);
      setError(err.message || 'Failed to fetch visit request');
      setRequest(null);
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    fetchRequestDetail();
  }, [fetchRequestDetail]);

  return {
    request,
    loading,
    error,
    refetch: fetchRequestDetail,
  };
};

export default useVisitRequestDetail;
