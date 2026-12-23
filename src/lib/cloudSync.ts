import { db } from '../db/database';
import type { AuthUser } from '../types/lifecraft';
import type { SyncSnapshot } from './syncMerge';

const AUTH_TOKEN_KEY = 'lifecraft_auth_token';
const AUTH_USER_KEY = 'lifecraft_auth_user';
const DELETED_IDS_KEY = 'lifecraft_deleted_ids';
const PRODUCTION_API_ORIGIN = 'https://lifecraft-eight.vercel.app';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (configured) return configured.replace(/\/$/, '');

  if (typeof window === 'undefined') return '';
  const { protocol, hostname } = window.location;
  // Electron (file://) or Capacitor (capacitor:// / localhost) or local Vite dev
  if (protocol === 'file:' || protocol === 'capacitor:' || hostname === 'localhost' || hostname === '127.0.0.1') {
    return PRODUCTION_API_ORIGIN;
  }
  return '';
}

export function getStoredAuth(): { token: string; user: AuthUser } | null {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const rawUser = localStorage.getItem(AUTH_USER_KEY);
    if (!token || !rawUser) return null;
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch {
    return null;
  }
}

export function saveStoredAuth(token: string, user: AuthUser): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export function clearStoredAuth(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

export function getDeletedIds(): Record<string, string> {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function recordDeletedId(id: string): void {
  const map = getDeletedIds();
  map[id] = new Date().toISOString();
  localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(map));
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const base = getApiBaseUrl();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function signUpAccount(
  name: string,
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const result = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  saveStoredAuth(result.token, result.user);
  return result;
}

export async function loginAccount(
  email: string,
  password: string
): Promise<{ token: string; user: AuthUser }> {
  const result = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  saveStoredAuth(result.token, result.user);
  return result;
}

export async function buildLocalSnapshot(): Promise<SyncSnapshot> {
  const [habits, habitLogs, journalEntries, focusSessions, categories, backgroundPresets, settings] =
    await Promise.all([
      db.habits.toArray(),
      db.habitLogs.toArray(),
      db.journalEntries.toArray(),
      db.focusSessions.toArray(),
      db.categories.toArray(),
      db.backgroundPresets.toArray(),
      db.settings.get('app'),
    ]);

  return {
    habits,
    habitLogs,
    journalEntries,
    focusSessions,
    categories,
    backgroundPresets,
    settings,
    settingsUpdatedAt: settings?.updatedAt,
    deletedIds: getDeletedIds(),
  };
}

export async function applyMergedSnapshotToDexie(merged: SyncSnapshot): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.habits,
      db.habitLogs,
      db.journalEntries,
      db.focusSessions,
      db.categories,
      db.backgroundPresets,
      db.settings,
    ],
    async () => {
      if (merged.habits.length > 0 || Object.keys(merged.deletedIds || {}).length > 0) {
        await db.habits.clear();
        if (merged.habits.length) await db.habits.bulkPut(merged.habits);
      }

      if (merged.habitLogs.length > 0) {
        await db.habitLogs.bulkPut(merged.habitLogs);
      }
      if (merged.journalEntries.length > 0) {
        await db.journalEntries.bulkPut(merged.journalEntries);
      }
      if (merged.focusSessions.length > 0) {
        await db.focusSessions.bulkPut(merged.focusSessions);
      }
      if (merged.categories.length > 0) {
        await db.categories.clear();
        await db.categories.bulkPut(merged.categories);
      }
      if (merged.backgroundPresets.length > 0) {
        await db.backgroundPresets.clear();
        await db.backgroundPresets.bulkPut(merged.backgroundPresets);
      }
      if (merged.settings) {
        await db.settings.put({ ...merged.settings, id: 'app' });
      }
    }
  );

  if (merged.deletedIds) {
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(merged.deletedIds));
  }
}

export async function syncWithCloud(token: string): Promise<{ syncedAt: string }> {
  const localSnapshot = await buildLocalSnapshot();
  const response = await apiRequest<{ snapshot: SyncSnapshot; syncedAt: string }>(
    '/api/sync',
    {
      method: 'POST',
      body: JSON.stringify({ snapshot: localSnapshot }),
    },
    token
  );
  await applyMergedSnapshotToDexie(response.snapshot);
  return { syncedAt: response.syncedAt || new Date().toISOString() };
}
