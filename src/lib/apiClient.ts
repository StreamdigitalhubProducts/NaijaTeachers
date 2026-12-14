import { authClient, getAccessToken } from './auth';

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

/**
 * The signed-in app user (role, name) is kept in localStorage for routing. The session itself is Neon Auth's: requests carry its
 * short-lived JWT from getAccessToken(), never a stored token.
 */
export function getSessionUser(): SessionUser | null {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}

export function saveSession(user: SessionUser) {
  localStorage.setItem('user', JSON.stringify(user));
}

export function clearSession() {
  for (const s of [localStorage, sessionStorage]) {
    s.removeItem('user');
    s.removeItem('token'); // from the old sign-in
  }
}

/** Ends the Neon Auth session and forgets the app user */
export async function signOut() {
  clearSession();
  await authClient.signOut().catch(() => undefined);
}

/** Bearer header for the signed-in user (for fetches outside apiClient, such as protected files) */
export async function authHeader(): Promise<Record<string, string>> {
  const token = getSessionUser() ? await getAccessToken() : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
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

  const headers = new Headers(customHeaders);
  // Only signed-in users carry a session; public pages don't ask Neon Auth for one
  const token = headers.has('Authorization') || !getSessionUser() ? null : await getAccessToken();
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
    if (response.status === 401 && (token || headers.has('Authorization')) && getSessionUser()) {
      await signOut();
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

type DirectTicket = { direct: true; uploadUrl: string; fields: Record<string, string>; maxBytes: number } | { direct: false };

/**
 * Uploads a lesson video. With Cloudinary the API hands out a signed ticket and the browser sends the file straight to Cloudinary,
 * so large videos never pass through the API; otherwise it falls back to uploading through the API.
 */
export async function uploadVideo(file: File): Promise<{ url: string; size: string }> {
  const ticket = await api.post<DirectTicket>('/uploads/video/direct');
  if (!ticket.direct) return api.upload('/uploads/video', file);
  const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;
  if (file.size > ticket.maxBytes) throw new ApiError(413, `Videos can be at most ${mb(ticket.maxBytes)} (this one is ${mb(file.size)})`);
  const form = new FormData();
  Object.entries(ticket.fields).forEach(([k, v]) => form.append(k, v));
  form.append('file', file);
  const res = await fetch(ticket.uploadUrl, { method: 'POST', body: form });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.secure_url) throw new ApiError(res.status, body?.error?.message ? `Video upload failed: ${body.error.message}` : 'Video upload failed. Please try again.');
  return { url: body.secure_url, size: mb(body.bytes ?? file.size) };
}

/** Opens a protected file (e.g. a verification document) in a new tab using the bearer token */
export async function openProtectedFile(url: string) {
  const res = await fetch(url, { headers: await authHeader() });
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
