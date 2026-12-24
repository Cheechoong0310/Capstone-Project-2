import 'server-only';

import { cookies } from 'next/headers';

const SESSION_COOKIE = 'steermaster_admin_session';

type SupabaseSession = {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  token_type?: string;
  user_email: string;
};

function getSupabaseUrl() {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getSupabaseAnonKey() {
  return process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
}

function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

function getAllowedAdminEmails() {
  return (process.env.STEERMASTER_ADMIN_EMAILS || 'steeringmasterautomotive@gmail.com')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

function hasRequiredConfig() {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey() && getSupabaseServiceRoleKey());
}

function decodeSession(value: string): SupabaseSession | null {
  try {
    return JSON.parse(decodeURIComponent(value)) as SupabaseSession;
  } catch {
    return null;
  }
}

function encodeSession(session: SupabaseSession) {
  return encodeURIComponent(JSON.stringify(session));
}

async function supabaseAuthFetch(path: string, init: RequestInit = {}) {
  const response = await fetch(`${getSupabaseUrl().replace(/\/$/, '')}/auth/v1${path}`, {
    ...init,
    headers: {
      apikey: getSupabaseAnonKey(),
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  return response;
}

export function isCmsConfigured() {
  return hasRequiredConfig();
}

export async function loginCmsWithSupabase(email: string, password: string) {
  if (!hasRequiredConfig()) {
    throw new Error('Supabase auth is not configured.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!getAllowedAdminEmails().includes(normalizedEmail)) {
    throw new Error('Unauthorized admin email.');
  }

  const response = await supabaseAuthFetch('/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({
      email: normalizedEmail,
      password,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.msg || 'Invalid email or password.');
  }

  if (!payload?.user?.email || !getAllowedAdminEmails().includes(String(payload.user.email).toLowerCase())) {
    throw new Error('Unauthorized admin email.');
  }

  const expiresIn = Number(payload.expires_in || 3600);
  const session: SupabaseSession = {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_at: Date.now() + expiresIn * 1000,
    token_type: payload.token_type || 'bearer',
    user_email: String(payload.user.email),
  };

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin-steermaster',
    maxAge: expiresIn,
  });

  return session;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  return decodeSession(raw);
}

export async function isCmsAuthenticated() {
  if (!hasRequiredConfig()) return false;

  const session = await getAdminSession();
  if (!session?.access_token || !session.user_email) return false;

  const response = await supabaseAuthFetch('/user', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.access_token}`,
    },
  });

  if (!response.ok) return false;

  const user = await response.json().catch(() => null);
  const email = String(user?.email || '').toLowerCase();

  return Boolean(email && getAllowedAdminEmails().includes(email));
}

export async function clearCmsAuthenticated() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin-steermaster',
    maxAge: 0,
  });
}

export function getAdminEmails() {
  return getAllowedAdminEmails();
}
