import { db } from './database';
import { DEFAULT_ACTIVE_BACKGROUND, PRELOADED_BACKGROUNDS } from '../data/presets';
import type { AppSettings, Category, Habit } from '../types/lifecraft';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-mind', name: 'Mind & Learning', color: '#8b5cf6', isDefault: true },
  { id: 'cat-discipline', name: 'Self-Control', color: '#06b6d4', isDefault: true },
  { id: 'cat-fitness', name: 'Fitness & Health', color: '#10b981', isDefault: true },
  { id: 'cat-routine', name: 'Daily Routine', color: '#f59e0b', isDefault: true },
];

export const DEFAULT_HABITS: Habit[] = [
  {
    id: 'habit-reading',
    name: 'Reading Books',
    description: 'Read non-fiction or literature for mental clarity and growth.',
    category: 'Mind & Learning',
    type: 'duration',
    target: 10,
    unit: 'minutes',
    weight: 4,
    icon: 'BookOpen',
    color: '#8b5cf6',
    reminderTime: '21:00',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-porn-free',
    name: 'Porn-Free Day',
    discreetAlias: 'Digital Focus & Impulse Control',
    description: 'Stay away from pornography and protect dopamine discipline.',
    category: 'Self-Control',
    type: 'boolean',
    target: 1,
    unit: '',
    weight: 5,
    icon: 'ShieldCheck',
    color: '#06b6d4',
    reminderEnabled: false,
    isSensitive: true,
    isArchived: false,
    order: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-exercise',
    name: 'Exercise',
    description: 'Strength, cardio, or mobility training for at least 1 hour.',
    category: 'Fitness & Health',
    type: 'duration',
    target: 60,
    unit: 'minutes',
    weight: 5,
    icon: 'Dumbbell',
    color: '#10b981',
    reminderTime: '08:00',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 2,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-healthy-food',
    name: 'Healthy Food',
    description: 'Eat clean, whole, nutritious meals without junk food.',
    category: 'Fitness & Health',
    type: 'boolean',
    target: 1,
    unit: '',
    weight: 4,
    icon: 'Apple',
    color: '#22c55e',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 3,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-wake-early',
    name: 'Wake Up Early',
    description: 'Start the morning intentionally on schedule.',
    category: 'Daily Routine',
    type: 'boolean',
    target: 1,
    unit: '',
    weight: 4,
    icon: 'Sunrise',
    color: '#f59e0b',
    reminderTime: '07:00',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 4,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-study',
    name: 'Study / Learn Something New',
    description: 'Dedicated skill practice, coding, or deep study session.',
    category: 'Mind & Learning',
    type: 'duration',
    target: 30,
    unit: 'minutes',
    weight: 4,
    icon: 'GraduationCap',
    color: '#6366f1',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 5,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-water',
    name: 'Drink Enough Water',
    description: 'Stay hydrated throughout the day.',
    category: 'Fitness & Health',
    type: 'quantity',
    target: 3,
    unit: 'litres',
    weight: 3,
    icon: 'Droplets',
    color: '#38bdf8',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 6,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'habit-sleep',
    name: 'Sleep On Time',
    description: 'Wind down screens and be in bed on schedule.',
    category: 'Daily Routine',
    type: 'boolean',
    target: 1,
    unit: '',
    weight: 4,
    icon: 'Moon',
    color: '#a855f7',
    reminderTime: '22:30',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 7,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'app',
  theme: 'auto',
  animationIntensity: 'full',
  discreetMode: false,
  hideSensitiveFromDashboard: false,
  notificationsEnabled: false,
  dailyReminderTime: '20:30',
  activeBackground: DEFAULT_ACTIVE_BACKGROUND,
  userName: '',
};

let seedingPromise: Promise<void> | null = null;

export async function seedInitialData(): Promise<void> {
  if (seedingPromise) return seedingPromise;
  seedingPromise = (async () => {
    const existingSettings = await db.settings.get('app');
    if (!existingSettings) {
      await db.settings.put(DEFAULT_SETTINGS);
    }

    const catCount = await db.categories.count();
    if (catCount === 0) {
      await db.categories.bulkPut(DEFAULT_CATEGORIES);
    }

    const habitCount = await db.habits.count();
    if (habitCount === 0) {
      await db.habits.bulkPut(DEFAULT_HABITS);
    }

    const bgCount = await db.backgrounds.count();
    if (bgCount === 0) {
      await db.backgrounds.bulkPut(PRELOADED_BACKGROUNDS);
    }
  })();

  try {
    await seedingPromise;
  } finally {
    seedingPromise = null;
  }
}
