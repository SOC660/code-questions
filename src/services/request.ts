import { ApiResponse } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Generic HTTP request wrapper using native fetch.
 * Handles response parsing, error handling, and type safety.
 */
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`HTTP Error: ${response.status} - ${errorBody}`);
  }

  const result: ApiResponse<T> = await response.json();
  
  if (result.code !== 200) {
    throw new Error(`API Error: ${result.message}`);
  }

  return result.data;
}

export const httpClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
};
