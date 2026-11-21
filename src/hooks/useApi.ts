import { useState, useEffect, useCallback } from 'react';
import { apiClient, ApiError } from '../lib/apiClient';

/** Fetches `endpoint` on mount and whenever it changes. Pass null to skip. */
export function useApi<T>(endpoint: string | null, options?: RequestInit) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!!endpoint);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(async () => {
    if (!endpoint) { setIsLoading(false); return; }
    setIsLoading(true);
    setError(null);
    try {
      const responseData = await apiClient<T>(endpoint, options);
      setData(responseData);
    } catch (err) {
      setError(err as ApiError);
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, options]);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, isLoading, error, refetch: execute };
}

export function useMutation<T, D = any>(endpoint: string, method: string = 'POST') {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<ApiError | null>(null);

  const mutate = async (data?: D): Promise<T> => {
    setIsLoading(true);
    setError(null);
    try {
      const responseData = await apiClient<T>(endpoint, { method, data });
      setIsLoading(false);
      return responseData;
    } catch (err) {
      setError(err as ApiError);
      setIsLoading(false);
      throw err;
    }
  };

  return { mutate, isLoading, error };
}
