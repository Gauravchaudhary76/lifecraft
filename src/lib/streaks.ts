import type { Habit, HabitLog } from '../types/lifecraft';
import { addDays, toLocalDateKey } from '../utils/date';
import { isHabitLogCompleted } from './discipline';

export interface StreakInfo {
  current: number;
  longest: number;
}

function computeStreaksFromSortedDates(
  completedDates: Set<string>,
  todayKey: string
): StreakInfo {
  if (completedDates.size === 0) return { current: 0, longest: 0 };

  const sorted = Array.from(completedDates).sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;

  for (const dateKey of sorted) {
    if (prev && addDays(prev, 1) === dateKey) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prev = dateKey;
  }

  // Current streak counts backwards from today if today is completed,
  // or from yesterday if today hasn't been logged yet (non-punitive!).
  let cursor = completedDates.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let current = 0;
  while (completedDates.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}

export function calculateHabitStreak(
  habitId: string,
  logs: HabitLog[],
  todayKey: string = toLocalDateKey(),
  habit?: Habit
): StreakInfo {
  const completedDates = new Set<string>();
  for (const l of logs) {
    if (l.habitId !== habitId) continue;
    const ok = habit ? isHabitLogCompleted(habit, l) : l.completed;
    if (ok) completedDates.add(l.date);
  }
  return computeStreaksFromSortedDates(completedDates, todayKey);
}

export function calculateOverallStreak(
  habits: Habit[],
  logs: HabitLog[],
  todayKey: string = toLocalDateKey()
): StreakInfo {
  const habitMap = new Map(habits.filter((h) => !h.isArchived).map((h) => [h.id, h]));
  const completedDates = new Set<string>();

  for (const l of logs) {
    const habit = habitMap.get(l.habitId);
    if (!habit) continue;
    if (isHabitLogCompleted(habit, l)) {
      completedDates.add(l.date);
    }
  }

  return computeStreaksFromSortedDates(completedDates, todayKey);
}
