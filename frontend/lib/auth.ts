'use client';

// ─── Cookie helpers ────────────────────────────────────────────────────────────
// access_token is readable by JS (not httpOnly) so client components can attach it.
// refresh_token is set httpOnly by the Next.js login route handler.

function getCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; path=/; SameSite=Strict`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; Max-Age=0; path=/`;
}

// ─── Token accessors ───────────────────────────────────────────────────────────

export function getAccessToken(): string | undefined {
  return getCookie('access_token');
}

export function getUsername(): string | undefined {
  return getCookie('username');
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export function isAdmin(): boolean {
  return getCookie('is_admin') === 'true';
}

// ─── Token lifecycle ───────────────────────────────────────────────────────────

// Called after a successful login response from the backend.
export function saveTokens(access: string, username: string, adminFlag: boolean) {
  // 30 minutes for access token
  setCookie('access_token', access, 60 * 30);
  setCookie('username', username, 60 * 60 * 24 * 7);
  setCookie('is_admin', String(adminFlag), 60 * 60 * 24 * 7);
}

export function clearTokens() {
  deleteCookie('access_token');
  deleteCookie('username');
  deleteCookie('is_admin');
}

// ─── Countdown helpers ─────────────────────────────────────────────────────────

// Returns seconds remaining until the given ISO timestamp, or 0 if expired.
export function secondsUntil(isoTimestamp: string): number {
  const diff = Math.floor((new Date(isoTimestamp).getTime() - Date.now()) / 1000);
  return Math.max(0, diff);
}

export function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
