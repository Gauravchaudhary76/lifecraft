import { describe, it, expect } from 'vitest';
import { mergeSyncSnapshots, type SyncSnapshot } from '../lib/syncMerge';
import type { Habit, HabitLog } from '../types/lifecraft';

const baseHabit: Habit = {
  id: 'h-1',
  name: 'Reading Books',
  category: 'Mind & Learning',
  type: 'duration',
  target: 10,
  unit: 'minutes',
  weight: 4,
  icon: 'BookOpen',
  color: '#8b5cf6',
  reminderEnabled: false,
  isSensitive: false,
  isArchived: false,
  order: 0,
  createdAt: '2026-12-20T10:00:00.000Z',
  updatedAt: '2026-12-20T10:00:00.000Z',
} as Habit & { updatedAt: string };

describe('Cross-device Sync Merge Engine', () => {
  it('merges newer records from phone and desktop without losing either device changes', () => {
    const phoneSnapshot: SyncSnapshot = {
      habits: [baseHabit],
      habitLogs: [
        {
          id: '2026-12-23__h-1',
          date: '2026-12-23',
          habitId: 'h-1',
          value: 20,
          completed: true,
          updatedAt: '2026-12-23T09:30:00.000Z',
        },
      ],
      journalEntries: [],
      focusSessions: [],
      categories: [],
      backgroundPresets: [],
      deletedIds: {},
      settingsUpdatedAt: '2026-12-23T08:00:00.000Z',
    };

    const desktopSnapshot: SyncSnapshot = {
      habits: [
        { ...baseHabit, target: 15, updatedAt: '2026-12-23T10:00:00.000Z' } as Habit,
      ],
      habitLogs: [
        {
          id: '2026-12-23__h-1',
          date: '2026-12-23',
          habitId: 'h-1',
          value: 10,
          completed: true,
          updatedAt: '2026-12-23T07:00:00.000Z',
        } as HabitLog,
      ],
      journalEntries: [
        {
          id: 'journal-2026-12-23',
          date: '2026-12-23',
          accomplished: 'Synced from desktop',
          better: '',
          lesson: '',
          tomorrowGoal: '',
          feeling: '',
          mood: 'focused',
          gratitude: '',
          updatedAt: '2026-12-23T10:05:00.000Z',
        },
      ],
      focusSessions: [],
      categories: [],
      backgroundPresets: [],
      deletedIds: {},
      settingsUpdatedAt: '2026-12-23T08:00:00.000Z',
    };

    const merged = mergeSyncSnapshots(phoneSnapshot, desktopSnapshot);
    expect(merged.habits[0].target).toBe(15); // Desktop habit edit was newer
    expect(merged.habitLogs[0].value).toBe(20); // Phone log edit was newer
    expect(merged.journalEntries).toHaveLength(1);
    expect(merged.journalEntries[0].accomplished).toBe('Synced from desktop');
  });

  it('respects deletion tombstones newer than the record timestamp', () => {
    const local: SyncSnapshot = {
      habits: [baseHabit],
      habitLogs: [],
      journalEntries: [],
      focusSessions: [],
      categories: [],
      backgroundPresets: [],
      deletedIds: {},
    };
    const remote: SyncSnapshot = {
      habits: [],
      habitLogs: [],
      journalEntries: [],
      focusSessions: [],
      categories: [],
      backgroundPresets: [],
      deletedIds: { 'h-1': '2026-12-23T11:00:00.000Z' },
    };

    const merged = mergeSyncSnapshots(local, remote);
    expect(merged.habits).toHaveLength(0);
    expect(merged.deletedIds['h-1']).toBe('2026-12-23T11:00:00.000Z');
  });
});
