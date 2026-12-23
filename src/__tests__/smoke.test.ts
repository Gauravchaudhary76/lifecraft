import { describe, it, expect } from 'vitest';
import Dexie from 'dexie';

describe('Environment smoke check', () => {
  it('supports IndexedDB via fake-indexeddb and Dexie', async () => {
    const db = new Dexie('smoke_test_db');
    db.version(1).stores({ items: 'id' });
    await db.table('items').put({ id: 'ok', value: 42 });
    const row = await db.table('items').get('ok');
    expect(row).toEqual({ id: 'ok', value: 42 });
    await db.delete();
  });
});
