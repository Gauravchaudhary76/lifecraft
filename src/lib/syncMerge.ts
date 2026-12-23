import type {
  AppSettings,
  BackgroundPreset,
  Category,
  FocusSession,
  Habit,
  HabitLog,
  JournalEntry,
} from '../types/lifecraft.js';

export interface SyncSnapshot {
  habits: Habit[];
  habitLogs: HabitLog[];
  journalEntries: JournalEntry[];
  focusSessions: FocusSession[];
  categories: Category[];
  backgroundPresets: BackgroundPreset[];
  settings?: AppSettings;
  settingsUpdatedAt?: string;
  deletedIds: Record<string, string>;
  syncedAt?: string;
}

function recordTime(rec: { updatedAt?: string; createdAt?: string; endedAt?: string }): number {
  const iso = rec.updatedAt || rec.endedAt || rec.createdAt || '';
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

function mergeById<T extends { id: string; updatedAt?: string; createdAt?: string; endedAt?: string }>(
  localItems: T[],
  remoteItems: T[],
  deletedIds: Record<string, string>
): T[] {
  const map = new Map<string, T>();

  const consider = (item: T) => {
    const delAt = deletedIds[item.id];
    const itemMs = recordTime(item);
    if (delAt) {
      const delMs = Date.parse(delAt);
      if (!Number.isNaN(delMs) && delMs >= itemMs) {
        return;
      }
    }
    const existing = map.get(item.id);
    if (!existing || itemMs >= recordTime(existing)) {
      map.set(item.id, item);
    }
  };

  for (const item of localItems) consider(item);
  for (const item of remoteItems) consider(item);

  return Array.from(map.values());
}

export function mergeSyncSnapshots(local: SyncSnapshot, remote: SyncSnapshot): SyncSnapshot {
  const deletedIds: Record<string, string> = { ...(local.deletedIds || {}) };
  for (const [id, ts] of Object.entries(remote.deletedIds || {})) {
    if (!deletedIds[id] || Date.parse(ts) > Date.parse(deletedIds[id])) {
      deletedIds[id] = ts;
    }
  }

  const localSettingsMs = Date.parse(local.settingsUpdatedAt || local.settings?.updatedAt || '') || 0;
  const remoteSettingsMs = Date.parse(remote.settingsUpdatedAt || remote.settings?.updatedAt || '') || 0;
  const chosenSettings =
    remote.settings && remoteSettingsMs >= localSettingsMs ? remote.settings : local.settings;
  const chosenSettingsAt =
    remoteSettingsMs >= localSettingsMs
      ? remote.settingsUpdatedAt || remote.settings?.updatedAt
      : local.settingsUpdatedAt || local.settings?.updatedAt;

  return {
    habits: mergeById(local.habits || [], remote.habits || [], deletedIds).sort(
      (a, b) => a.order - b.order
    ),
    habitLogs: mergeById(local.habitLogs || [], remote.habitLogs || [], deletedIds),
    journalEntries: mergeById(local.journalEntries || [], remote.journalEntries || [], deletedIds),
    focusSessions: mergeById(local.focusSessions || [], remote.focusSessions || [], deletedIds),
    categories: mergeById(local.categories || [], remote.categories || [], deletedIds),
    backgroundPresets: mergeById(
      local.backgroundPresets || [],
      remote.backgroundPresets || [],
      deletedIds
    ),
    settings: chosenSettings,
    settingsUpdatedAt: chosenSettingsAt,
    deletedIds,
    syncedAt: new Date().toISOString(),
  };
}
