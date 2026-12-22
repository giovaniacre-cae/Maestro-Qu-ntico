/**
 * Centralized API Client Service for Maestro Quântico
 * Handles secure authenticated requests to Supabase or backend proxy routes.
 * Ensures no secret keys (like ASAAS_API_KEY) are exposed on the frontend.
 */

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || '/api';
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

export interface ApiRequestOptions extends RequestInit {
  token?: string | null;
}

export async function apiClient<T = any>(endpoint: string, options: ApiRequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  } else if (SUPABASE_ANON_KEY && !headers.has('apikey')) {
    headers.set('apikey', SUPABASE_ANON_KEY);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorDetail = `HTTP error! status: ${response.status}`;
      try {
        const errJson = await response.json();
        if (errJson?.message || errJson?.error) {
          errorDetail = errJson.message || errJson.error;
        }
      } catch {}
      throw new Error(errorDetail);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return (await response.json()) as T;
    }
    return (await response.text()) as unknown as T;
  } catch (error: any) {
    console.error('[ApiClient Error]:', error?.message || error);
    throw new Error(error?.message || 'Erro de comunicação com o servidor seguro.');
  }
}

export function isProductionBackendConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
