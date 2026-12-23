import type {
  AchievementBadge,
  FocusSession,
  Habit,
  HabitLog,
  JournalEntry,
} from '../types/lifecraft';
import { toLocalDateKey } from '../utils/date';
import { isHabitLogCompleted } from './discipline';
import { calculateOverallStreak } from './streaks';

export function computeAchievements(
  habits: Habit[],
  logs: HabitLog[],
  focusSessions: FocusSession[],
  journalEntries: JournalEntry[],
  todayKey: string = toLocalDateKey()
): AchievementBadge[] {
  const streak = calculateOverallStreak(habits, logs, todayKey);
  const bestStreak = Math.max(streak.current, streak.longest);

  const habitMap = new Map(habits.map((h) => [h.id, h]));
  const totalCompleted = logs.filter((l) => {
    const h = habitMap.get(l.habitId);
    return h ? isHabitLogCompleted(h, l) : l.completed;
  }).length;

  const totalFocusSessions = focusSessions.filter((s) => s.mode === 'focus' && s.completed).length;
  const totalFocusMinutes = focusSessions
    .filter((s) => s.mode === 'focus')
    .reduce((acc, s) => acc + s.actualMinutes, 0);
  const totalJournals = journalEntries.length;

  const streakMilestones: Array<{ days: number; title: string; tier: AchievementBadge['tier'] }> = [
    { days: 3, title: '3-Day Spark', tier: 'bronze' },
    { days: 7, title: '7-Day Momentum', tier: 'silver' },
    { days: 14, title: '14-Day Fortnight', tier: 'gold' },
    { days: 30, title: '30-Day Habit Forge', tier: 'platinum' },
    { days: 100, title: '100-Day Mastery', tier: 'diamond' },
  ];

  const badges: AchievementBadge[] = streakMilestones.map((m) => ({
    id: `streak-${m.days}`,
    title: m.title,
    description: `Maintain a ${m.days}-day active habit streak.`,
    icon: 'Flame',
    tier: m.tier,
    target: m.days,
    progress: Math.min(m.days, bestStreak),
    unlocked: bestStreak >= m.days,
    category: 'streak',
  }));

  badges.push(
    {
      id: 'completions-25',
      title: 'Action Taker',
      description: 'Complete 25 total habit check-ins.',
      icon: 'CheckCircle2',
      tier: 'bronze',
      target: 25,
      progress: Math.min(25, totalCompleted),
      unlocked: totalCompleted >= 25,
      category: 'completion',
    },
    {
      id: 'completions-100',
      title: 'Century Builder',
      description: 'Complete 100 total habit check-ins.',
      icon: 'Trophy',
      tier: 'gold',
      target: 100,
      progress: Math.min(100, totalCompleted),
      unlocked: totalCompleted >= 100,
      category: 'completion',
    },
    {
      id: 'focus-5',
      title: 'Deep Focus Apprentice',
      description: 'Complete 5 Focus Mode sessions.',
      icon: 'Timer',
      tier: 'silver',
      target: 5,
      progress: Math.min(5, totalFocusSessions),
      unlocked: totalFocusSessions >= 5,
      category: 'focus',
    },
    {
      id: 'focus-300m',
      title: 'Monk Mode (5 Hours)',
      description: 'Accumulate 300 minutes in Focus Mode.',
      icon: 'Brain',
      tier: 'platinum',
      target: 300,
      progress: Math.min(300, Math.round(totalFocusMinutes)),
      unlocked: totalFocusMinutes >= 300,
      category: 'focus',
    },
    {
      id: 'journal-7',
      title: 'Self-Awareness Keeper',
      description: 'Write 7 Daily Journal reflections.',
      icon: 'BookHeart',
      tier: 'silver',
      target: 7,
      progress: Math.min(7, totalJournals),
      unlocked: totalJournals >= 7,
      category: 'journal',
    }
  );

  return badges;
}
