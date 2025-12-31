import { useState, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface ShortenedUrl {
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
  clicks?: number;
  createdAt?: string;
}

interface ApiError {
  success: false;
  error: string;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

type ApiResponse<T> = ApiSuccess<T> | ApiError;

export function useUrlShortener() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shortenUrl = useCallback(async (
    url: string,
    customCode?: string
  ): Promise<ShortenedUrl | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/urls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, customCode: customCode || undefined }),
      });

      const data: ApiResponse<ShortenedUrl> = await response.json();

      if (!data.success) {
        setError(data.error);
        return null;
      }

      return data.data;
    } catch (err) {
      setError('Failed to connect to server');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getStats = useCallback(async (shortCode: string): Promise<ShortenedUrl | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/urls/${shortCode}/stats`);
      const data: ApiResponse<ShortenedUrl> = await response.json();

      if (!data.success) {
        setError(data.error);
        return null;
      }

      return data.data;
    } catch (err) {
      setError('Failed to connect to server');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAllUrls = useCallback(async (): Promise<ShortenedUrl[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/urls`);
      const data: ApiResponse<ShortenedUrl[]> = await response.json();

      if (!data.success) {
        setError(data.error);
        return [];
      }

      return data.data;
    } catch (err) {
      setError('Failed to connect to server');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { shortenUrl, getStats, getAllUrls, loading, error };
}
