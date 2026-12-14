import { createAuthClient } from '@neon/auth';

/**
 * Neon Auth (Managed Better Auth): sign-up, sign-in, sessions, password reset and change.
 * The API trusts the short-lived JWT from getAccessToken(); roles and profiles stay in the API.
 */
const AUTH_URL = import.meta.env.VITE_NEON_AUTH_URL as string | undefined;
if (!AUTH_URL) console.error('VITE_NEON_AUTH_URL is not set: sign-in will not work');

export const authClient = createAuthClient(AUTH_URL ?? '');

/** Students sign in with a username; Neon Auth knows them as <username>@students.naijateachers.ng (must match the API) */
export const STUDENT_EMAIL_DOMAIN = 'students.naijateachers.ng';
export const signInEmail = (identifier: string) => {
  const id = identifier.trim().toLowerCase();
  return id.includes('@') ? id : `${id}@${STUDENT_EMAIL_DOMAIN}`;
};

/** The current session's JWT (15 minutes; the client refreshes and caches it), or null when signed out */
export async function getAccessToken(): Promise<string | null> {
  const { data } = await authClient.getSession();
  return data?.session?.token ?? null;
}

/** Turns a Neon Auth error into a message for the user */
export function authErrorMessage(error: { message?: string; code?: string; status?: number } | null | undefined, fallback: string) {
  const code = error?.code ?? '';
  if (code === 'INVALID_EMAIL_OR_PASSWORD' || error?.status === 401) return 'Invalid email/username or password';
  if (code === 'USER_ALREADY_EXISTS' || code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL') return 'An account with this email already exists. Sign in instead.';
  if (code === 'PASSWORD_TOO_SHORT') return 'Password must be at least 8 characters';
  if (error?.status === 429) return 'Too many attempts. Wait a minute and try again.';
  return error?.message || fallback;
}
