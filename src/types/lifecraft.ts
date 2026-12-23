export type HabitType = 'boolean' | 'duration' | 'quantity';

export type NavSection =
  | 'dashboard'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'journal'
  | 'focus'
  | 'achievements'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'auto';
export type AnimationIntensity = 'full' | 'subtle' | 'reduced';
export type BackgroundKind = 'preset' | 'upload' | 'gradient' | 'animated' | 'solid';

export interface Habit {
  id: string;
  name: string;
  discreetAlias?: string;
  description?: string;
  category: string;
  type: HabitType;
  target: number; // 1 for boolean, minutes for duration, numeric for quantity
  unit: string; // '' | 'minutes' | 'hours' | 'litres' | 'pages' | etc.
  weight: number; // 1..5 importance weight for Discipline Score
  icon: string; // Lucide icon name
  color: string; // Hex accent color
  reminderTime?: string; // HH:mm
  reminderEnabled: boolean;
  isSensitive: boolean;
  isArchived: boolean;
  order: number;
  createdAt: string;
  updatedAt?: string;
}

export interface HabitLog {
  id: string;
  date: string; // YYYY-MM-DD (local date)
  habitId: string;
  value: number; // 0/1 for boolean, minutes for duration, amount for quantity
  completed: boolean;
  note?: string;
  updatedAt: string;
}

export type MoodOption = 'energized' | 'calm' | 'focused' | 'grateful' | 'tired' | 'stressed';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  accomplished: string;
  better: string;
  lesson: string;
  tomorrowGoal: string;
  feeling: string;
  mood: MoodOption;
  gratitude: string;
  updatedAt: string;
}

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  habitId?: string;
  habitNameSnapshot?: string;
  mode: 'focus' | 'break';
  plannedMinutes: number;
  actualMinutes: number;
  completed: boolean;
  startedAt: string;
  endedAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
  updatedAt?: string;
}

export interface BackgroundItem {
  id: string;
  name: string;
  category: 'landscape' | 'mountains' | 'space' | 'nature' | 'minimalist' | 'gradient' | 'animated' | 'custom';
  kind: BackgroundKind;
  value: string; // dataUrl, CSS gradient, solid hex, or animated preset key
  createdAt: string;
}

export interface ActiveBackgroundConfig {
  id: string;
  kind: BackgroundKind;
  value: string;
  blur: number; // 0..32 px
  brightness: number; // 30..150 %
  overlayOpacity: number; // 0..85 %
  overlayColor: string; // hex
}

export interface BackgroundPreset {
  id: string;
  name: string;
  config: ActiveBackgroundConfig;
  createdAt: string;
}

export interface AppSettings {
  id: 'app';
  theme: ThemeMode;
  animationIntensity: AnimationIntensity;
  discreetMode: boolean;
  hideSensitiveFromDashboard: boolean;
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  activeBackground: ActiveBackgroundConfig;
  userName?: string;
  updatedAt?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  target: number;
  progress: number;
  unlocked: boolean;
  category: 'streak' | 'completion' | 'focus' | 'journal' | 'discipline';
}
