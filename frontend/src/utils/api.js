// frontend/src/utils/api.js

// Base API URL read from Vite env (falls back to localhost for safety)
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Custom error class so components can inspect HTTP status codes (e.g., 401, 400, 409)
export class ApiError extends Error {
  constructor(message, status = 0, errors = [], isNetworkError = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

/**
 * Unified fetch wrapper for SwiftParcel REST API calls.
 * Automatically adds JSON headers, Bearer token, and emits network health events.
 */
export async function apiRequest(endpoint, { method = 'GET', body = null, token = null } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    // Notify the global banner that the backend is reachable
    window.dispatchEvent(new CustomEvent('swiftparcel:network-ok'));
  } catch (_networkErr) {
    // Triggers when backend is offline or DNS/CORS blocks the connection
    window.dispatchEvent(new CustomEvent('swiftparcel:network-error'));
    throw new ApiError(
      'Unable to reach SwiftParcel servers. Please check your connection.',
      0,
      [],
      true
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data?.errors || [],
      false
    );
  }

  return data;
}
