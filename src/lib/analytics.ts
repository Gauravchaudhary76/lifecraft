import type { Habit, HabitLog } from '../types/lifecraft';
import { addDays, formatShortDate, getRecentDateKeys, toLocalDateKey } from '../utils/date';
import {
  calculateDayCompletionSummary,
  calculateDayDisciplineScore,
  calculateHabitProgressRatio,
  isHabitLogCompleted,
} from './discipline';

export interface DailySeriesPoint {
  date: string;
  label: string;
  completionRate: number | null;
  disciplineScore: number | null;
  completedCount: number;
}

export interface HabitPerformanceItem {
  habit: Habit;
  completionRate: number; // 0..100 over tracked days
  completedDays: number;
  trackedDays: number;
  totalValue: number;
}

export interface AnalyticsReport {
  weeklySeries: DailySeriesPoint[];
  monthlySeries: DailySeriesPoint[];
  habitPerformance: HabitPerformanceItem[];
  strongestHabit: HabitPerformanceItem | null;
  needsImprovementHabit: HabitPerformanceItem | null;
  totalCompletedActivities: number;
  totalReadingMinutes: number;
  totalExerciseMinutes: number;
  consistencyScore: number;
  currentWeekAvg: number | null;
  previousWeekAvg: number | null;
  weekOverWeekDelta: number | null;
}

export function buildAnalyticsReport(
  habits: Habit[],
  logs: HabitLog[],
  todayKey: string = toLocalDateKey()
): AnalyticsReport {
  const activeHabits = habits.filter((h) => !h.isArchived);
  const weeklyKeys = getRecentDateKeys(7, todayKey);
  const prevWeekKeys = getRecentDateKeys(7, addDays(todayKey, -7));
  const monthlyKeys = getRecentDateKeys(30, todayKey);

  const toSeries = (keys: string[]): DailySeriesPoint[] =>
    keys.map((date) => {
      const summary = calculateDayCompletionSummary(date, activeHabits, logs);
      const disciplineScore = calculateDayDisciplineScore(date, activeHabits, logs);
      return {
        date,
        label: formatShortDate(date),
        completionRate: summary.hasAnyLogs ? summary.percent : null,
        disciplineScore,
        completedCount: summary.completedCount,
      };
    });

  const weeklySeries = toSeries(weeklyKeys);
  const prevWeekSeries = toSeries(prevWeekKeys);
  const monthlySeries = toSeries(monthlyKeys);

  const avgScores = (series: DailySeriesPoint[]): number | null => {
    const valid = series
      .map((s) => s.disciplineScore)
      .filter((v): v is number => v !== null);
    if (valid.length === 0) return null;
    return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
  };

  const currentWeekAvg = avgScores(weeklySeries);
  const previousWeekAvg = avgScores(prevWeekSeries);
  const weekOverWeekDelta =
    currentWeekAvg !== null && previousWeekAvg !== null
      ? currentWeekAvg - previousWeekAvg
      : null;

  const trackedDateSet = new Set(logs.map((l) => l.date));
  const trackedDaysCount = trackedDateSet.size;

  const habitPerformance: HabitPerformanceItem[] = activeHabits.map((habit) => {
    const habitLogs = logs.filter((l) => l.habitId === habit.id);
    const completedDays = habitLogs.filter((l) => isHabitLogCompleted(habit, l)).length;
    const totalValue = habitLogs.reduce((acc, l) => acc + (l.value || 0), 0);

    const denominator = Math.max(1, trackedDaysCount);
    const ratioSum = habitLogs.reduce((acc, l) => acc + calculateHabitProgressRatio(habit, l), 0);
    const completionRate =
      trackedDaysCount === 0 ? 0 : Math.min(100, Math.round((ratioSum / denominator) * 100));

    return {
      habit,
      completionRate,
      completedDays,
      trackedDays: trackedDaysCount,
      totalValue,
    };
  });

  const sortedPerf = [...habitPerformance].sort((a, b) => b.completionRate - a.completionRate);
  const strongestHabit = sortedPerf[0] ?? null;
  const needsImprovementHabit =
    sortedPerf.length > 1 ? sortedPerf[sortedPerf.length - 1] : sortedPerf[0] ?? null;

  const habitMap = new Map(habits.map((h) => [h.id, h]));
  const totalCompletedActivities = logs.filter((l) => {
    const h = habitMap.get(l.habitId);
    return h ? isHabitLogCompleted(h, l) : l.completed;
  }).length;

  const totalReadingMinutes = logs
    .filter((l) => {
      const h = habitMap.get(l.habitId);
      return h && h.type === 'duration' && /read/i.test(h.name);
    })
    .reduce((acc, l) => acc + (l.value || 0), 0);

  const totalExerciseMinutes = logs
    .filter((l) => {
      const h = habitMap.get(l.habitId);
      return h && h.type === 'duration' && /(exercise|workout|gym|run|fitness)/i.test(h.name);
    })
    .reduce((acc, l) => acc + (l.value || 0), 0);

  const validMonthly = monthlySeries
    .map((m) => m.disciplineScore)
    .filter((v): v is number => v !== null);
  const consistencyScore =
    validMonthly.length === 0
      ? 0
      : Math.round(validMonthly.reduce((a, b) => a + b, 0) / validMonthly.length);

  return {
    weeklySeries,
    monthlySeries,
    habitPerformance,
    strongestHabit,
    needsImprovementHabit,
    totalCompletedActivities,
    totalReadingMinutes,
    totalExerciseMinutes,
    consistencyScore,
    currentWeekAvg,
    previousWeekAvg,
    weekOverWeekDelta,
  };
}
