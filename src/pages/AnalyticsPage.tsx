import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Dumbbell,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { AnimationIntensity, Habit, HabitLog } from '../types/lifecraft';
import { toLocalDateKey } from '../utils/date';
import { buildAnalyticsReport } from '../lib/analytics';
import { calculateDayCompletionSummary, calculateDayDisciplineScore } from '../lib/discipline';
import { GlassCard } from '../components/ui/GlassCard';
import { CircularProgress } from '../components/ui/CircularProgress';

interface AnalyticsPageProps {
  habits: Habit[];
  logs: HabitLog[];
  discreetMode: boolean;
  animationIntensity: AnimationIntensity;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  habits,
  logs,
  discreetMode,
  animationIntensity,
}) => {
  const todayKey = toLocalDateKey();
  const report = useMemo(() => buildAnalyticsReport(habits, logs, todayKey), [habits, logs, todayKey]);
  const todaySummary = calculateDayCompletionSummary(todayKey, habits, logs);
  const todayDiscipline = calculateDayDisciplineScore(todayKey, habits, logs);

  const habitChartData = useMemo(
    () =>
      report.habitPerformance.map((item) => ({
        name:
          discreetMode && item.habit.isSensitive
            ? item.habit.discreetAlias || 'Focus Habit'
            : item.habit.name.length > 16
              ? `${item.habit.name.slice(0, 15)}…`
              : item.habit.name,
        rate: item.completionRate,
      })),
    [report.habitPerformance, discreetMode]
  );

  const safeHabitName = (habit: Habit | undefined) => {
    if (!habit) return '—';
    return discreetMode && habit.isSensitive
      ? habit.discreetAlias || 'Personal Focus'
      : habit.name;
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          Analytics & Discipline Score
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Measure consistency, weighted discipline trends, and habit-level mastery over time.
        </p>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard strong animationIntensity={animationIntensity} className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Today’s Discipline
            </p>
            <p className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
              {todayDiscipline !== null ? `${todayDiscipline}/100` : 'Not tracked'}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Daily completion: {todaySummary.percent}%
            </p>
          </div>
          <CircularProgress value={todayDiscipline ?? 0} size={78} strokeWidth={8} />
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Consistency Score
            </span>
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {report.consistencyScore}/100
          </p>
          <div className="flex items-center gap-1 text-xs mt-1">
            {report.weekOverWeekDelta !== null ? (
              report.weekOverWeekDelta >= 0 ? (
                <span className="inline-flex items-center text-emerald-400 font-semibold">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +{report.weekOverWeekDelta} vs last week
                </span>
              ) : (
                <span className="inline-flex items-center text-amber-400 font-semibold">
                  <ArrowDownRight className="w-3.5 h-3.5" /> {report.weekOverWeekDelta} vs last week
                </span>
              )
            ) : (
              <span style={{ color: 'var(--text-muted)' }}>Track 2 weeks to compare</span>
            )}
          </div>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Reading Time
            </span>
            <BookOpen className="w-5 h-5 text-violet-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {report.totalReadingMinutes} min
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Cumulative logged reading duration
          </p>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Exercise Time
            </span>
            <Dumbbell className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {report.totalExerciseMinutes} min
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {report.totalCompletedActivities} total habit completions
          </p>
        </GlassCard>
      </div>

      {/* Charts Row 1: Weekly & Monthly */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard strong animationIntensity={animationIntensity} className="p-5 sm:p-6">
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Weekly Performance (Last 7 Days)
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            Weighted Discipline Score & Completion % (untracked days left open)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.weeklySeries}>
                <defs>
                  <linearGradient id="discFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="disciplineScore"
                  name="Discipline Score"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  fill="url(#discFill)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5 sm:p-6">
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Monthly Discipline Trend (30 Days)
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            Daily completion rate across the past 30 days
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.monthlySeries}>
                <defs>
                  <linearGradient id="monthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} interval={4} />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completionRate"
                  name="Completion %"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#monthFill)"
                  connectNulls
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Habit-Wise Completion & Strongest/Needs Improvement */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <GlassCard strong animationIntensity={animationIntensity} className="xl:col-span-8 p-5 sm:p-6">
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Habit-Wise Completion Rates
          </h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            Percentage of tracked days each habit meets its target
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={habitChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis type="number" domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <YAxis type="category" dataKey="name" width={125} stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '14px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="rate" name="Completion %" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <div className="xl:col-span-4 space-y-4">
          <GlassCard strong animationIntensity={animationIntensity} className="p-5 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Strongest Habit</span>
            </div>
            <p className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {safeHabitName(report.strongestHabit?.habit)}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {report.strongestHabit
                ? `${report.strongestHabit.completionRate}% completion across ${report.strongestHabit.trackedDays} tracked days.`
                : 'Log habits to identify your strongest pillar.'}
            </p>
          </GlassCard>

          <GlassCard strong animationIntensity={animationIntensity} className="p-5 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4" />
              <span>Needs Attention</span>
            </div>
            <p className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {safeHabitName(report.needsImprovementHabit?.habit)}
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {report.needsImprovementHabit
                ? `${report.needsImprovementHabit.completionRate}% completion rate. Try pairing it with a Focus Mode session or smaller starter target.`
                : 'Log habits to surface opportunities for growth.'}
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
