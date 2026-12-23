import { emailKey, signAuthToken, verifyPassword } from '../_lib/auth.js';
import { readPrivateJson, type StoredUserRecord } from '../_lib/blobStore.js';
import { corsPreflight, jsonError, jsonOk } from '../_lib/http.js';

export async function OPTIONS(): Promise<Response> {
  return corsPreflight();
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return jsonError('Email and password are required.', 400);
    }

    const userPath = `users/${emailKey(email)}.json`;
    const user = await readPrivateJson<StoredUserRecord>(userPath);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError('Invalid email or password.', 401);
    }

    const token = signAuthToken({ id: user.id, email: user.email, name: user.name });
    return jsonOk({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Login error:', err);
    return jsonError('Could not sign in. Please try again.', 500);
  }
}
