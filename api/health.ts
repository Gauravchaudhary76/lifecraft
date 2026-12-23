import { corsPreflight, jsonOk } from './_lib/http.js';

export async function OPTIONS(): Promise<Response> {
  return corsPreflight();
}

export async function GET(): Promise<Response> {
  return jsonOk({ ok: true, service: 'lifecraft-sync', timestamp: new Date().toISOString() });
}
