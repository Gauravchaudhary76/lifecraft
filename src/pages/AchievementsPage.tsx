import React from 'react';
import { Award, CheckCircle2, Flame, Lock, Sparkles, Trophy } from 'lucide-react';
import type {
  AnimationIntensity,
  FocusSession,
  Habit,
  HabitLog,
  JournalEntry,
} from '../types/lifecraft';
import { toLocalDateKey } from '../utils/date';
import { computeAchievements } from '../lib/achievements';
import { calculateOverallStreak } from '../lib/streaks';
import { buildAnalyticsReport } from '../lib/analytics';
import { getHabitIcon } from '../lib/icons';
import { GlassCard } from '../components/ui/GlassCard';

interface AchievementsPageProps {
  habits: Habit[];
  logs: HabitLog[];
  focusSessions: FocusSession[];
  journalEntries: JournalEntry[];
  discreetMode: boolean;
  animationIntensity: AnimationIntensity;
}

const TIER_COLORS: Record<string, string> = {
  bronze: 'from-amber-600/30 to-orange-500/20 border-amber-500/40 text-amber-300',
  silver: 'from-slate-300/30 to-slate-400/20 border-slate-300/45 text-slate-200',
  gold: 'from-yellow-400/30 to-amber-500/20 border-yellow-400/50 text-yellow-300',
  platinum: 'from-cyan-400/30 to-indigo-500/20 border-cyan-400/50 text-cyan-300',
  diamond: 'from-fuchsia-400/30 to-indigo-500/25 border-fuchsia-400/50 text-fuchsia-300',
};

export const AchievementsPage: React.FC<AchievementsPageProps> = ({
  habits,
  logs,
  focusSessions,
  journalEntries,
  discreetMode,
  animationIntensity,
}) => {
  const todayKey = toLocalDateKey();
  const streak = calculateOverallStreak(habits, logs, todayKey);
  const report = buildAnalyticsReport(habits, logs, todayKey);
  const badges = computeAchievements(habits, logs, focusSessions, journalEntries, todayKey);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const bestHabitName = report.strongestHabit
    ? discreetMode && report.strongestHabit.habit.isSensitive
      ? report.strongestHabit.habit.discreetAlias || 'Personal Commitment'
      : report.strongestHabit.habit.name
    : 'Start tracking to reveal';

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Streaks & Achievements
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Consistency compounds quietly. Celebrate milestones without fear of restarting.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl glass-surface text-sm font-bold">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span style={{ color: 'var(--text-primary)' }}>
            {unlockedCount}/{badges.length} Unlocked
          </span>
        </div>
      </div>

      {/* Key Streak Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Current Streak
            </span>
            <Flame className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {streak.current} {streak.current === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {streak.current === 0
              ? 'Today is a fresh opportunity to ignite a new streak.'
              : 'Momentum is active—keep stacking daily wins!'}
          </p>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Longest Streak
            </span>
            <Award className="w-5 h-5 text-indigo-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {streak.longest} {streak.longest === 1 ? 'day' : 'days'}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Personal all-time consistency record.
          </p>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Total Completed
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2" style={{ color: 'var(--text-primary)' }}>
            {report.totalCompletedActivities}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Completed daily habit check-ins recorded locally.
          </p>
        </GlassCard>

        <GlassCard strong animationIntensity={animationIntensity} className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Best Performing Habit
            </span>
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-xl font-extrabold mt-2 truncate" style={{ color: 'var(--text-primary)' }}>
            {bestHabitName}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {report.strongestHabit
              ? `${report.strongestHabit.completionRate}% completion rate`
              : 'Log habits to calculate'}
          </p>
        </GlassCard>
      </div>

      {/* Achievement Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {badges.map((badge, idx) => {
          const Icon = getHabitIcon(badge.icon);
          const pct = Math.min(100, Math.round((badge.progress / badge.target) * 100));
          return (
            <GlassCard
              key={badge.id}
              interactive
              animationIntensity={animationIntensity}
              delay={Math.min(idx * 0.04, 0.25)}
              className={`p-5 flex flex-col justify-between gap-4 ${
                badge.unlocked ? 'ring-1 ring-white/25' : 'opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl border bg-gradient-to-br flex items-center justify-center ${
                      badge.unlocked
                        ? TIER_COLORS[badge.tier]
                        : 'bg-white/10 border-white/15 text-slate-400'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                      {badge.title}
                    </h3>
                    <span className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
                      {badge.tier} • {badge.category}
                    </span>
                  </div>
                </div>

                {badge.unlocked ? (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35">
                    Unlocked
                  </span>
                ) : (
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </div>

              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {badge.description}
              </p>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                  <span style={{ color: 'var(--text-primary)' }}>
                    {badge.progress}/{badge.target}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-400/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
