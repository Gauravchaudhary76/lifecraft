import Dexie, { type Table } from 'dexie';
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

export class LifeCraftDB extends Dexie {
  habits!: Table<Habit, string>;
  habitLogs!: Table<HabitLog, string>;
  journalEntries!: Table<JournalEntry, string>;
  focusSessions!: Table<FocusSession, string>;
  categories!: Table<Category, string>;
  backgrounds!: Table<BackgroundItem, string>;
  backgroundPresets!: Table<BackgroundPreset, string>;
  settings!: Table<AppSettings, string>;

  constructor(name = 'lifecraft_db') {
    super(name);
    this.version(1).stores({
      habits: 'id, category, type, isSensitive, isArchived, order',
      habitLogs: 'id, date, habitId, [date+habitId]',
      journalEntries: 'id, &date, mood, updatedAt',
      focusSessions: 'id, date, habitId, mode, completed, startedAt',
      categories: 'id, name',
      backgrounds: 'id, kind, category, createdAt',
      backgroundPresets: 'id, name, createdAt',
      settings: 'id',
    });
  }
}

export const db = new LifeCraftDB();
