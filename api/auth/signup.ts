import crypto from 'node:crypto';
import { emailKey, hashPassword, signAuthToken } from '../_lib/auth.js';
import { readPrivateJson, writePrivateJson, type StoredUserRecord } from '../_lib/blobStore.js';
import { corsPreflight, jsonError, jsonOk } from '../_lib/http.js';
import type { SyncSnapshot } from '../../src/lib/syncMerge.js';

export async function OPTIONS(): Promise<Response> {
  return corsPreflight();
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = (body.name || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!name || name.length < 2) {
      return jsonError('Please enter your name (at least 2 characters).', 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError('Please enter a valid email address.', 400);
    }
    if (password.length < 6) {
      return jsonError('Password must be at least 6 characters.', 400);
    }

    const userPath = `users/${emailKey(email)}.json`;
    const existing = await readPrivateJson<StoredUserRecord>(userPath);
    if (existing) {
      return jsonError('An account with this email already exists. Please sign in.', 409);
    }

    const userId = `usr_${crypto.randomUUID().replace(/-/g, '')}`;
    const newUser: StoredUserRecord = {
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    const emptySnapshot: SyncSnapshot = {
      habits: [],
      habitLogs: [],
      journalEntries: [],
      focusSessions: [],
      categories: [],
      backgroundPresets: [],
      deletedIds: {},
      syncedAt: new Date().toISOString(),
    };

    await writePrivateJson(userPath, newUser);
    await writePrivateJson(`data/${userId}.json`, emptySnapshot);

    const token = signAuthToken({ id: userId, email, name });
    return jsonOk({ token, user: { id: userId, name, email } }, 201);
  } catch (err) {
    console.error('Signup error:', err);
    return jsonError('Could not create account. Please try again.', 500);
  }
}
