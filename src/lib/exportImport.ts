import { db } from '../db/database';
import { seedInitialData } from '../db/seed';
import type {
  AppSettings,
  BackgroundItem,
  BackgroundPreset,
  Category,
  FocusSession,
  Habit,
  HabitLog,
  JournalEntry,
} from '../types/lifecraft';

export interface LifeCraftBackup {
  version: number;
  exportedAt: string;
  habits: Habit[];
  habitLogs: HabitLog[];
  journalEntries: JournalEntry[];
  focusSessions: FocusSession[];
  categories: Category[];
  backgrounds: BackgroundItem[];
  backgroundPresets: BackgroundPreset[];
  settings?: AppSettings;
}

export async function exportAllAsJson(): Promise<string> {
  const [
    habits,
    habitLogs,
    journalEntries,
    focusSessions,
    categories,
    backgrounds,
    backgroundPresets,
    settings,
  ] = await Promise.all([
    db.habits.toArray(),
    db.habitLogs.toArray(),
    db.journalEntries.toArray(),
    db.focusSessions.toArray(),
    db.categories.toArray(),
    db.backgrounds.toArray(),
    db.backgroundPresets.toArray(),
    db.settings.get('app'),
  ]);

  const payload: LifeCraftBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits,
    habitLogs,
    journalEntries,
    focusSessions,
    categories,
    backgrounds,
    backgroundPresets,
    settings,
  };

  return JSON.stringify(payload, null, 2);
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportLogsAsCsv(): Promise<string> {
  const [habits, logs] = await Promise.all([
    db.habits.toArray(),
    db.habitLogs.orderBy('date').toArray(),
  ]);
  const habitMap = new Map(habits.map((h) => [h.id, h]));

  const header = 'Date,Habit,Category,Type,Value,Target,Unit,Completed,Note';
  const rows = logs.map((l) => {
    const h = habitMap.get(l.habitId);
    return [
      escapeCsvCell(l.date),
      escapeCsvCell(h?.name ?? l.habitId),
      escapeCsvCell(h?.category ?? ''),
      escapeCsvCell(h?.type ?? ''),
      escapeCsvCell(l.value),
      escapeCsvCell(h?.target ?? ''),
      escapeCsvCell(h?.unit ?? ''),
      escapeCsvCell(l.completed ? 'Yes' : 'No'),
      escapeCsvCell(l.note ?? ''),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}

export async function importBackupJson(jsonText: string): Promise<void> {
  const parsed = JSON.parse(jsonText) as Partial<LifeCraftBackup>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) {
    throw new Error('Invalid LifeCraft backup file.');
  }

  await db.transaction(
    'rw',
    [
      db.habits,
      db.habitLogs,
      db.journalEntries,
      db.focusSessions,
      db.categories,
      db.backgrounds,
      db.backgroundPresets,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.habits.clear(),
        db.habitLogs.clear(),
        db.journalEntries.clear(),
        db.focusSessions.clear(),
        db.categories.clear(),
        db.backgrounds.clear(),
        db.backgroundPresets.clear(),
        db.settings.clear(),
      ]);

      if (parsed.habits?.length) await db.habits.bulkPut(parsed.habits);
      if (parsed.habitLogs?.length) await db.habitLogs.bulkPut(parsed.habitLogs);
      if (parsed.journalEntries?.length) await db.journalEntries.bulkPut(parsed.journalEntries);
      if (parsed.focusSessions?.length) await db.focusSessions.bulkPut(parsed.focusSessions);
      if (parsed.categories?.length) await db.categories.bulkPut(parsed.categories);
      if (parsed.backgrounds?.length) await db.backgrounds.bulkPut(parsed.backgrounds);
      if (parsed.backgroundPresets?.length) await db.backgroundPresets.bulkPut(parsed.backgroundPresets);
      if (parsed.settings) await db.settings.put(parsed.settings);
    }
  );

  await seedInitialData();
}

export async function resetAllData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.habits,
      db.habitLogs,
      db.journalEntries,
      db.focusSessions,
      db.categories,
      db.backgrounds,
      db.backgroundPresets,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.habits.clear(),
        db.habitLogs.clear(),
        db.journalEntries.clear(),
        db.focusSessions.clear(),
        db.categories.clear(),
        db.backgrounds.clear(),
        db.backgroundPresets.clear(),
        db.settings.clear(),
      ]);
    }
  );
  await seedInitialData();
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
