export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions extends RequestInit {
  data?: any;
}

// ── Session helpers ───────────────────────────────────────────────────────────

export type SessionUser = { id: string; email: string | null; username: string | null; role: string; name: string };

/** "Keep me signed in" keeps the session in localStorage; otherwise it lives in sessionStorage and ends with the browser */
const store = () => (sessionStorage.getItem('token') ? sessionStorage : localStorage);

export function getToken() {
  return store().getItem('token');
}

export function getSessionUser(): SessionUser | null {
  try { return JSON.parse(store().getItem('user') || 'null'); } catch { return null; }
}

/** `remember` defaults to wherever the current session already lives */
export function saveSession(token: string, user: SessionUser, remember?: boolean) {
  const target = remember === undefined ? store() : remember ? localStorage : sessionStorage;
  if (remember !== undefined) clearSession();
  target.setItem('token', token);
  target.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  for (const s of [localStorage, sessionStorage]) {
    s.removeItem('token');
    s.removeItem('user');
  }
}

export const dashboardPath = (role?: string | null) =>
  ({ teacher: '/teacher-dashboard', parent: '/parent-dashboard', student: '/student-dashboard', admin: '/admin-dashboard' } as Record<string, string>)[(role || '').toLowerCase()] ?? '/';

/** Nest validation errors come back as an array of messages */
function errorMessage(data: any) {
  const m = data?.message;
  return Array.isArray(m) ? m[0] : m || 'Something went wrong. Please try again.';
}

export async function apiClient<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { data, headers: customHeaders, ...restOptions } = options;

  const token = getToken();

  const headers = new Headers(customHeaders);
  if (!headers.has('Content-Type') && !(data instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const config: RequestInit = {
    ...restOptions,
    headers,
  };

  if (data !== undefined) {
    config.body = data instanceof FormData ? data : JSON.stringify(data);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the API running?');
  }

  let responseData;
  try {
    responseData = await response.json();
  } catch (error) {
    responseData = null;
  }

  if (!response.ok) {
    // Expired or invalid session: send the user back to sign in
    if (response.status === 401 && token) {
      clearSession();
      if (!window.location.hash.startsWith('#/login')) window.location.hash = '#/login';
    }
    throw new ApiError(response.status, errorMessage(responseData), responseData);
  }

  return responseData as T;
}

export const api = {
  get: <T = any>(url: string) => apiClient<T>(url),
  post: <T = any>(url: string, data?: any) => apiClient<T>(url, { method: 'POST', data: data ?? {} }),
  put: <T = any>(url: string, data?: any) => apiClient<T>(url, { method: 'PUT', data }),
  patch: <T = any>(url: string, data?: any) => apiClient<T>(url, { method: 'PATCH', data }),
  delete: <T = any>(url: string) => apiClient<T>(url, { method: 'DELETE' }),
  upload: <T = any>(url: string, file: File, fields: Record<string, string> = {}) => {
    const form = new FormData();
    form.append('file', file);
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));
    return apiClient<T>(url, { method: 'POST', data: form });
  },
};

/** Opens a protected file (e.g. a verification document) in a new tab using the bearer token */
export async function openProtectedFile(url: string) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new ApiError(res.status, 'Unable to open this file');
  const blob = await res.blob();
  window.open(URL.createObjectURL(blob), '_blank');
}

/**
 * Completes a checkout started by the API: Paystack checkouts redirect to Paystack (the return is handled by
 * the Paystack callback in Layout); free enrolments are already complete.
 */
export async function completeCheckout(checkout: { reference: string; mode: string; authorizationUrl: string | null }, returnTo: string) {
  if (checkout.mode === 'free') return { status: 'successful' };
  if (checkout.mode === 'paystack' && checkout.authorizationUrl) {
    sessionStorage.setItem('paystack:returnTo', returnTo);
    window.location.href = checkout.authorizationUrl;
    return new Promise<never>(() => {});
  }
  throw new ApiError(0, 'Could not start the payment. Please try again.');
}
