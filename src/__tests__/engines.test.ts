import { describe, it, expect } from 'vitest';
import type { Habit, HabitLog, FocusSession, JournalEntry } from '../types/lifecraft';
import {
  calculateHabitProgressRatio,
  calculateDayDisciplineScore,
  calculateDayCompletionSummary,
  getDayStatus,
} from '../lib/discipline';
import { calculateHabitStreak, calculateOverallStreak } from '../lib/streaks';
import { computeAchievements } from '../lib/achievements';
import { buildAnalyticsReport } from '../lib/analytics';

const sampleHabits: Habit[] = [
  {
    id: 'h-read',
    name: 'Reading Books',
    category: 'Mind',
    type: 'duration',
    target: 10,
    unit: 'minutes',
    weight: 2,
    icon: 'BookOpen',
    color: '#8b5cf6',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 0,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'h-ex',
    name: 'Exercise',
    category: 'Fitness',
    type: 'duration',
    target: 60,
    unit: 'minutes',
    weight: 4,
    icon: 'Dumbbell',
    color: '#10b981',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 1,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'h-water',
    name: 'Water',
    category: 'Fitness',
    type: 'quantity',
    target: 3,
    unit: 'litres',
    weight: 1,
    icon: 'Droplets',
    color: '#38bdf8',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 2,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'h-food',
    name: 'Healthy Food',
    category: 'Fitness',
    type: 'boolean',
    target: 1,
    unit: '',
    weight: 3,
    icon: 'Apple',
    color: '#22c55e',
    reminderEnabled: false,
    isSensitive: false,
    isArchived: false,
    order: 3,
    createdAt: '2026-01-01T00:00:00Z',
  },
];

describe('Discipline Score Engine', () => {
  it('returns null when a day has no tracking logs at all (untracked != 0)', () => {
    const score = calculateDayDisciplineScore('2026-12-20', sampleHabits, []);
    expect(score).toBeNull();
    expect(getDayStatus('2026-12-20', sampleHabits, [])).toBe('untracked');
  });

  it('computes proportional weighted score normalized to 0-100', () => {
    const logs: HabitLog[] = [
      { id: '1', date: '2026-12-23', habitId: 'h-read', value: 10, completed: true, updatedAt: '' }, // 1.0 * 2 = 2
      { id: '2', date: '2026-12-23', habitId: 'h-ex', value: 30, completed: false, updatedAt: '' }, // 0.5 * 4 = 2
      { id: '3', date: '2026-12-23', habitId: 'h-water', value: 2, completed: false, updatedAt: '' }, // 0.6667 * 1
      { id: '4', date: '2026-12-23', habitId: 'h-food', value: 1, completed: true, updatedAt: '' }, // 1.0 * 3 = 3
    ];
    // total weight = 2 + 4 + 1 + 3 = 10
    // weighted sum = 2 + 2 + 0.6667 + 3 = 7.6667 -> 77
    const score = calculateDayDisciplineScore('2026-12-23', sampleHabits, logs);
    expect(score).toBe(77);
  });

  it('caps over-target duration/quantity ratio at 1.0', () => {
    const ratio = calculateHabitProgressRatio(sampleHabits[0], {
      id: 'x',
      date: '2026-12-23',
      habitId: 'h-read',
      value: 45,
      completed: true,
      updatedAt: '',
    });
    expect(ratio).toBe(1);
  });

  it('returns completed, partial, and missed day statuses accurately', () => {
    const fullLogs: HabitLog[] = sampleHabits.map((h, i) => ({
      id: `f-${i}`,
      date: '2026-12-21',
      habitId: h.id,
      value: h.target,
      completed: true,
      updatedAt: '',
    }));
    expect(getDayStatus('2026-12-21', sampleHabits, fullLogs)).toBe('completed');

    const partialLogs: HabitLog[] = [
      { id: 'p-1', date: '2026-12-22', habitId: 'h-read', value: 10, completed: true, updatedAt: '' },
    ];
    expect(getDayStatus('2026-12-22', sampleHabits, partialLogs)).toBe('partial');

    const zeroLogs: HabitLog[] = [
      { id: 'z-1', date: '2026-12-19', habitId: 'h-read', value: 0, completed: false, updatedAt: '' },
    ];
    expect(getDayStatus('2026-12-19', sampleHabits, zeroLogs)).toBe('missed');
    expect(calculateDayCompletionSummary('2026-12-21', sampleHabits, fullLogs).percent).toBe(100);
  });
});

describe('Streak, Achievements & Analytics Engines', () => {
  it('computes current and longest streaks cleanly without breaking on unlogged today', () => {
    const logs: HabitLog[] = [
      { id: '1', date: '2026-12-20', habitId: 'h-read', value: 10, completed: true, updatedAt: '' },
      { id: '2', date: '2026-12-21', habitId: 'h-read', value: 10, completed: true, updatedAt: '' },
      { id: '3', date: '2026-12-22', habitId: 'h-read', value: 10, completed: true, updatedAt: '' },
    ];
    const streak = calculateHabitStreak('h-read', logs, '2026-12-23');
    expect(streak.current).toBe(3);
    expect(streak.longest).toBe(3);

    const overall = calculateOverallStreak(sampleHabits, logs, '2026-12-23');
    expect(overall.current).toBe(3);
    expect(overall.longest).toBe(3);
  });

  it('unlocks 3-day streak badge and summarizes reading/exercise minutes in analytics', () => {
    const logs: HabitLog[] = [
      { id: '1', date: '2026-12-21', habitId: 'h-read', value: 15, completed: true, updatedAt: '' },
      { id: '2', date: '2026-12-22', habitId: 'h-read', value: 20, completed: true, updatedAt: '' },
      { id: '3', date: '2026-12-23', habitId: 'h-read', value: 10, completed: true, updatedAt: '' },
      { id: '4', date: '2026-12-23', habitId: 'h-ex', value: 60, completed: true, updatedAt: '' },
    ];
    const focus: FocusSession[] = [
      {
        id: 'fs-1',
        date: '2026-12-23',
        habitId: 'h-read',
        mode: 'focus',
        plannedMinutes: 25,
        actualMinutes: 25,
        completed: true,
        startedAt: '2026-12-23T08:00:00Z',
        endedAt: '2026-12-23T08:25:00Z',
      },
    ];
    const journals: JournalEntry[] = [
      {
        id: 'j-1',
        date: '2026-12-23',
        accomplished: 'Read and trained',
        better: 'Sleep earlier',
        lesson: 'Consistency compounds',
        tomorrowGoal: 'Deep work 2h',
        feeling: 'Great',
        mood: 'energized',
        gratitude: 'Health',
        updatedAt: '2026-12-23T21:00:00Z',
      },
    ];

    const badges = computeAchievements(sampleHabits, logs, focus, journals, '2026-12-23');
    const streak3 = badges.find((b) => b.id === 'streak-3');
    expect(streak3?.unlocked).toBe(true);

    const report = buildAnalyticsReport(sampleHabits, logs, '2026-12-23');
    expect(report.totalReadingMinutes).toBe(45);
    expect(report.totalExerciseMinutes).toBe(60);
    expect(report.totalCompletedActivities).toBe(4);
    expect(report.strongestHabit?.habit.id).toBe('h-read');
    expect(report.weeklySeries).toHaveLength(7);
    expect(report.monthlySeries).toHaveLength(30);
  });
});
