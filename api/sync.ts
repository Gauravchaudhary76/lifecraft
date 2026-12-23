import { authenticateRequest } from './_lib/auth.js';
import { readPrivateJson, writePrivateJson } from './_lib/blobStore.js';
import { corsPreflight, jsonError, jsonOk } from './_lib/http.js';
import { mergeSyncSnapshots, type SyncSnapshot } from '../src/lib/syncMerge.js';

export async function OPTIONS(): Promise<Response> {
  return corsPreflight();
}

export async function GET(request: Request): Promise<Response> {
  try {
    const user = authenticateRequest(request);
    if (!user) return jsonError('Unauthorized', 401);

    const dataPath = `data/${user.sub}.json`;
    const snapshot = await readPrivateJson<SyncSnapshot>(dataPath);
    return jsonOk({
      snapshot: snapshot ?? {
        habits: [],
        habitLogs: [],
        journalEntries: [],
        focusSessions: [],
        categories: [],
        backgroundPresets: [],
        deletedIds: {},
        syncedAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Sync GET error:', err);
    return jsonError('Failed to load synced data.', 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const user = authenticateRequest(request);
    if (!user) return jsonError('Unauthorized', 401);

    const body = (await request.json()) as { snapshot?: SyncSnapshot };
    if (!body?.snapshot) {
      return jsonError('Missing sync snapshot payload.', 400);
    }

    const dataPath = `data/${user.sub}.json`;
    const remote = await readPrivateJson<SyncSnapshot>(dataPath);
    const merged = remote
      ? mergeSyncSnapshots(body.snapshot, remote)
      : { ...body.snapshot, syncedAt: new Date().toISOString() };

    await writePrivateJson(dataPath, merged);
    return jsonOk({ snapshot: merged, syncedAt: merged.syncedAt });
  } catch (err) {
    console.error('Sync POST error:', err);
    return jsonError('Failed to sync data.', 500);
  }
}
