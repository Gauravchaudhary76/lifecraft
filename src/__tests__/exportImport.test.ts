import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../db/database';
import { seedInitialData } from '../db/seed';
import { exportAllAsJson, exportLogsAsCsv, importBackupJson, resetAllData } from '../lib/exportImport';

describe('Export, Import & Reset Engine', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedInitialData();
  });

  it('exports full JSON backup and restores cleanly after reset', async () => {
    await db.habitLogs.put({
      id: '2026-12-23__habit-reading',
      date: '2026-12-23',
      habitId: 'habit-reading',
      value: 15,
      completed: true,
      note: 'Read Atomic Habits, chapter 2',
      updatedAt: '2026-12-23T09:00:00.000Z',
    });

    const json = await exportAllAsJson();
    const parsed = JSON.parse(json);
    expect(parsed.version).toBe(1);
    expect(parsed.habits).toHaveLength(8);
    expect(parsed.habitLogs).toHaveLength(1);

    await resetAllData();
    expect(await db.habitLogs.count()).toBe(0);

    await importBackupJson(json);
    const restoredLogs = await db.habitLogs.toArray();
    expect(restoredLogs).toHaveLength(1);
    expect(restoredLogs[0].note).toBe('Read Atomic Habits, chapter 2');
  });

  it('exports CSV with proper quoting for commas and quotes', async () => {
    await db.habitLogs.put({
      id: '2026-12-23__habit-reading',
      date: '2026-12-23',
      habitId: 'habit-reading',
      value: 20,
      completed: true,
      note: 'Read "Deep Work", 20 mins',
      updatedAt: '2026-12-23T09:00:00.000Z',
    });

    const csv = await exportLogsAsCsv();
    expect(csv).toContain('Date,Habit,Category,Type,Value,Target,Unit,Completed,Note');
    expect(csv).toContain('"Read ""Deep Work"", 20 mins"');
  });
});
