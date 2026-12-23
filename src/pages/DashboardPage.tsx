import React, { useMemo, useState } from 'react';
import {
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
} from 'lucide-react';
import type {
  AppSettings,
  FocusSession,
  Habit,
  HabitLog,
  NavSection,
} from '../types/lifecraft';
import {
  formatReadableDate,
  getTimeOfDayGreeting,
  toLocalDateKey,
} from '../utils/date';
import { getDailyQuote } from '../data/presets';
import {
  calculateDayCompletionSummary,
  calculateDayDisciplineScore,
} from '../lib/discipline';
import { calculateOverallStreak } from '../lib/streaks';
import { GlassCard } from '../components/ui/GlassCard';
import { CircularProgress } from '../components/ui/CircularProgress';
import { AnimatedAvatar } from '../components/ui/AnimatedAvatar';
import { ActivityCard } from '../components/habits/ActivityCard';

interface DashboardPageProps {
  habits: Habit[];
  logs: HabitLog[];
  focusSessions: FocusSession[];
  settings: AppSettings;
  onUpdateProgress: (habit: Habit, value: number, completed: boolean, note?: string) => Promise<void>;
  onNavigate: (section: NavSection) => void;
  onLaunchFocusWithHabit: (habit: Habit) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  habits,
  logs,
  focusSessions,
  settings,
  onUpdateProgress,
  onNavigate,
  onLaunchFocusWithHabit,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const greeting = getTimeOfDayGreeting(now);
  const readableDate = formatReadableDate(now);
  const quote = getDailyQuote(todayKey);

  const visibleHabits = useMemo(() => {
    return habits
      .filter((h) => !h.isArchived)
      .filter((h) => !(settings.hideSensitiveFromDashboard && h.isSensitive))
      .sort((a, b) => a.order - b.order);
  }, [habits, settings.hideSensitiveFromDashboard]);

  const categories = useMemo(() => {
    const set = new Set(visibleHabits.map((h) => h.category));
    return ['All', ...Array.from(set)];
  }, [visibleHabits]);

  const filteredHabits = useMemo(() => {
    if (categoryFilter === 'All') return visibleHabits;
    return visibleHabits.filter((h) => h.category === categoryFilter);
  }, [visibleHabits, categoryFilter]);

  const todayLogsMap = useMemo(() => {
    const m = new Map<string, HabitLog>();
    for (const l of logs) {
      if (l.date === todayKey) m.set(l.habitId, l);
    }
    return m;
  }, [logs, todayKey]);

  const activeHabits = useMemo(() => habits.filter((h) => !h.isArchived), [habits]);
  const summary = calculateDayCompletionSummary(todayKey, activeHabits, logs);
  const disciplineScore = calculateDayDisciplineScore(todayKey, activeHabits, logs);
  const streak = calculateOverallStreak(activeHabits, logs, todayKey);

  const todayFocusMinutes = useMemo(
    () =>
      focusSessions
        .filter((s) => s.date === todayKey && s.mode === 'focus')
        .reduce((acc, s) => acc + s.actualMinutes, 0),
    [focusSessions, todayKey]
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <GlassCard
          strong
          animationIntensity={settings.animationIntensity}
          className="xl:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{readableDate}</span>
              </div>
              <div className="flex items-center gap-3.5">
                <AnimatedAvatar size="lg" animationIntensity={settings.animationIntensity} />
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                  {greeting}
                  {settings.userName ? `, ${settings.userName}` : ''}!
                </h2>
              </div>
              <p className="text-sm sm:text-base font-medium max-w-xl" style={{ color: 'var(--text-secondary)' }}>
                “{quote}”
              </p>
            </div>

            <div className="flex items-center justify-center shrink-0">
              <CircularProgress
                value={summary.percent}
                size={156}
                strokeWidth={13}
                label="Daily Progress"
                sublabel={`${summary.completedCount}/${summary.totalCount} done`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/15">
            <button
              type="button"
              onClick={() => onNavigate('focus')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 transition cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              Enter Focus Mode
            </button>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-input text-sm font-semibold hover:bg-white/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Manage Habits
            </button>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-input text-sm font-semibold hover:bg-white/20 transition cursor-pointer"
            >
              Evening Reflection
            </button>
          </div>
        </GlassCard>

        {/* Discipline Score & Streak Panel */}
        <GlassCard
          strong
          animationIntensity={settings.animationIntensity}
          className="xl:col-span-4 p-6 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Daily Discipline Score
              </p>
              <h3 className="text-3xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                {disciplineScore !== null ? `${disciplineScore}/100` : 'Not tracked yet'}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400/25 to-cyan-400/25 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {disciplineScore === null
              ? 'Log your first habit below to start today’s weighted discipline score.'
              : disciplineScore >= 80
                ? 'Outstanding consistency today. Weighted targets are strongly on track.'
                : 'Every partial minute and check-in builds momentum. Keep stacking wins.'}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl p-3 bg-white/10 dark:bg-white/5 border border-white/15">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <Flame className="w-4 h-4" />
                <span>Current Streak</span>
              </div>
              <p className="text-xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                {streak.current} {streak.current === 1 ? 'day' : 'days'}
              </p>
            </div>
            <div className="rounded-2xl p-3 bg-white/10 dark:bg-white/5 border border-white/15">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Focus Today</span>
              </div>
              <p className="text-xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
                {Math.round(todayFocusMinutes)} min
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Category Filter Strip */}
      <div className="glass-surface rounded-3xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Today’s Activities
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Track duration, quantities, and daily commitments with zero friction.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-500 text-white shadow'
                  : 'glass-input hover:bg-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Cards Grid */}
      {filteredHabits.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-3">
          <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            No visible habits in this view.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('habits')}
            className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-sm font-semibold cursor-pointer"
          >
            Create or Restore Habits
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredHabits.map((habit, idx) => (
            <ActivityCard
              key={habit.id}
              habit={habit}
              log={todayLogsMap.get(habit.id)}
              discreetMode={settings.discreetMode}
              animationIntensity={settings.animationIntensity}
              onUpdateProgress={onUpdateProgress}
              onStartFocus={onLaunchFocusWithHabit}
              delay={Math.min(idx * 0.04, 0.25)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
