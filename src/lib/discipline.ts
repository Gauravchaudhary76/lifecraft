import type { Habit, HabitLog } from '../types/lifecraft';

export type DayTrackingStatus = 'completed' | 'partial' | 'missed' | 'untracked';

export function calculateHabitProgressRatio(habit: Habit, log?: HabitLog): number {
  if (!log) return 0;
  if (habit.type === 'boolean') {
    return log.completed || log.value >= 1 ? 1 : 0;
  }
  const target = habit.target > 0 ? habit.target : 1;
  return Math.max(0, Math.min(1, log.value / target));
}

export function isHabitLogCompleted(habit: Habit, log?: HabitLog): boolean {
  if (!log) return false;
  if (habit.type === 'boolean') return Boolean(log.completed || log.value >= 1);
  return log.completed || log.value >= habit.target;
}

export function calculateDayDisciplineScore(
  dateKey: string,
  habits: Habit[],
  logs: HabitLog[]
): number | null {
  const activeHabits = habits.filter((h) => !h.isArchived);
  if (activeHabits.length === 0) return null;

  const dayLogs = logs.filter((l) => l.date === dateKey);
  if (dayLogs.length === 0) {
    // Untracked day is handled separately rather than forced to 0
    return null;
  }

  const logByHabit = new Map<string, HabitLog>();
  for (const l of dayLogs) logByHabit.set(l.habitId, l);

  let totalWeight = 0;
  let weightedRatioSum = 0;

  for (const habit of activeHabits) {
    const weight = Math.max(1, habit.weight || 1);
    const ratio = calculateHabitProgressRatio(habit, logByHabit.get(habit.id));
    totalWeight += weight;
    weightedRatioSum += ratio * weight;
  }

  if (totalWeight === 0) return null;
  return Math.round((weightedRatioSum / totalWeight) * 100);
}

export function calculateDayCompletionSummary(
  dateKey: string,
  habits: Habit[],
  logs: HabitLog[]
): {
  completedCount: number;
  inProgressCount: number;
  totalCount: number;
  percent: number;
  hasAnyLogs: boolean;
} {
  const activeHabits = habits.filter((h) => !h.isArchived);
  const dayLogs = logs.filter((l) => l.date === dateKey);
  const logByHabit = new Map<string, HabitLog>();
  for (const l of dayLogs) logByHabit.set(l.habitId, l);

  let completedCount = 0;
  let inProgressCount = 0;
  let ratioSum = 0;

  for (const h of activeHabits) {
    const log = logByHabit.get(h.id);
    const ratio = calculateHabitProgressRatio(h, log);
    ratioSum += ratio;
    if (isHabitLogCompleted(h, log)) {
      completedCount += 1;
    } else if (log && log.value > 0) {
      inProgressCount += 1;
    }
  }

  const totalCount = activeHabits.length;
  const percent = totalCount > 0 ? Math.round((ratioSum / totalCount) * 100) : 0;

  return {
    completedCount,
    inProgressCount,
    totalCount,
    percent,
    hasAnyLogs: dayLogs.length > 0,
  };
}

export function getDayStatus(
  dateKey: string,
  habits: Habit[],
  logs: HabitLog[]
): DayTrackingStatus {
  const summary = calculateDayCompletionSummary(dateKey, habits, logs);
  if (!summary.hasAnyLogs) return 'untracked';
  if (summary.totalCount > 0 && summary.completedCount >= summary.totalCount) return 'completed';
  if (summary.percent >= 85) return 'completed';
  if (summary.completedCount > 0 || summary.inProgressCount > 0 || summary.percent > 0) {
    return 'partial';
  }
  return 'missed';
}
