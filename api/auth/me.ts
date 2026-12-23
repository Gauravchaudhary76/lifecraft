import { authenticateRequest } from '../_lib/auth.js';
import { corsPreflight, jsonError, jsonOk } from '../_lib/http.js';

export async function OPTIONS(): Promise<Response> {
  return corsPreflight();
}

export async function GET(request: Request): Promise<Response> {
  try {
    const payload = authenticateRequest(request);
    if (!payload) {
      return jsonError('Unauthorized', 401);
    }
    return jsonOk({
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
      },
    });
  } catch (err) {
    console.error('Auth me error:', err);
    return jsonError('Failed to verify session.', 500);
  }
}
