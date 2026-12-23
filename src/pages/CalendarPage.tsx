import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  MinusCircle,
} from 'lucide-react';
import type { AnimationIntensity, Habit, HabitLog } from '../types/lifecraft';
import {
  getMonthDateKeys,
  getRecentDateKeys,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/date';
import {
  calculateDayCompletionSummary,
  calculateDayDisciplineScore,
  getDayStatus,
  isHabitLogCompleted,
} from '../lib/discipline';
import { GlassCard } from '../components/ui/GlassCard';

interface CalendarPageProps {
  habits: Habit[];
  logs: HabitLog[];
  discreetMode: boolean;
  animationIntensity: AnimationIntensity;
  onUpdateProgress: (
    habit: Habit,
    value: number,
    completed: boolean,
    note?: string,
    dateKey?: string
  ) => Promise<void>;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarPage: React.FC<CalendarPageProps> = ({
  habits,
  logs,
  discreetMode,
  animationIntensity,
  onUpdateProgress,
}) => {
  const todayKey = toLocalDateKey();
  const todayDate = new Date();
  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);

  const activeHabits = useMemo(
    () => habits.filter((h) => !h.isArchived).sort((a, b) => a.order - b.order),
    [habits]
  );

  const monthKeys = useMemo(() => getMonthDateKeys(viewYear, viewMonth), [viewYear, viewMonth]);
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const monthStats = useMemo(() => {
    let completedDays = 0;
    let partialDays = 0;
    let missedDays = 0;
    let scoreSum = 0;
    let trackedCount = 0;
    for (const k of monthKeys) {
      const status = getDayStatus(k, activeHabits, logs);
      const score = calculateDayDisciplineScore(k, activeHabits, logs);
      if (status === 'completed') completedDays += 1;
      else if (status === 'partial') partialDays += 1;
      else if (status === 'missed') missedDays += 1;
      if (score !== null) {
        scoreSum += score;
        trackedCount += 1;
      }
    }
    return {
      completedDays,
      partialDays,
      missedDays,
      avgScore: trackedCount > 0 ? Math.round(scoreSum / trackedCount) : null,
    };
  }, [monthKeys, activeHabits, logs]);

  const weeklyStats = useMemo(() => {
    const keys = getRecentDateKeys(7, todayKey);
    const scores = keys
      .map((k) => calculateDayDisciplineScore(k, activeHabits, logs))
      .filter((v): v is number => v !== null);
    return {
      trackedDays: scores.length,
      avgScore: scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    };
  }, [todayKey, activeHabits, logs]);

  const selectedLogsMap = useMemo(() => {
    const m = new Map<string, HabitLog>();
    for (const l of logs) {
      if (l.date === selectedDate) m.set(l.habitId, l);
    }
    return m;
  }, [logs, selectedDate]);

  const selectedSummary = calculateDayCompletionSummary(selectedDate, activeHabits, logs);
  const selectedScore = calculateDayDisciplineScore(selectedDate, activeHabits, logs);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Calendar & History
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Inspect daily consistency, missed activities, and historical progress.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-input">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Completed
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-input">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Partial
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-input">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Missed
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-input">
            <span className="w-2.5 h-2.5 rounded-full border border-slate-400/60" /> Untracked
          </span>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard animationIntensity={animationIntensity} className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>7-Day Avg Score</p>
          <p className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
            {weeklyStats.avgScore !== null ? `${weeklyStats.avgScore}/100` : '—'}
          </p>
        </GlassCard>
        <GlassCard animationIntensity={animationIntensity} className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Month Avg Score</p>
          <p className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
            {monthStats.avgScore !== null ? `${monthStats.avgScore}/100` : '—'}
          </p>
        </GlassCard>
        <GlassCard animationIntensity={animationIntensity} className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Completed Days</p>
          <p className="text-2xl font-extrabold mt-1 text-emerald-400">{monthStats.completedDays}</p>
        </GlassCard>
        <GlassCard animationIntensity={animationIntensity} className="p-4">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Partial Days</p>
          <p className="text-2xl font-extrabold mt-1 text-amber-400">{monthStats.partialDays}</p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Monthly Grid */}
        <GlassCard strong animationIntensity={animationIntensity} className="xl:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {monthLabel}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="p-2 rounded-xl glass-input cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewYear(todayDate.getFullYear());
                  setViewMonth(todayDate.getMonth());
                  setSelectedDate(todayKey);
                }}
                className="px-3 py-1.5 rounded-xl glass-input text-xs font-semibold cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="p-2 rounded-xl glass-input cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {monthKeys.map((dateKey) => {
              const dayNum = Number(dateKey.split('-')[2]);
              const status = getDayStatus(dateKey, activeHabits, logs);
              const isSelected = selectedDate === dateKey;
              const isToday = dateKey === todayKey;

              const statusStyle =
                status === 'completed'
                  ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-300'
                  : status === 'partial'
                    ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                    : status === 'missed'
                      ? 'bg-slate-500/25 border-slate-400/40 text-slate-300'
                      : 'bg-white/5 border-white/10';

              const dotColor =
                status === 'completed'
                  ? 'bg-emerald-400'
                  : status === 'partial'
                    ? 'bg-amber-400'
                    : status === 'missed'
                      ? 'bg-slate-400'
                      : 'bg-transparent';

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  className={`aspect-square rounded-2xl border flex flex-col items-center justify-center gap-1 transition cursor-pointer ${statusStyle} ${
                    isSelected ? 'ring-2 ring-indigo-400 scale-[1.03]' : 'hover:scale-[1.02]'
                  } ${isToday ? 'font-extrabold' : 'font-semibold'}`}
                >
                  <span className="text-sm" style={{ color: status === 'untracked' ? 'var(--text-primary)' : undefined }}>
                    {dayNum}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Selected Day Details */}
        <GlassCard strong animationIntensity={animationIntensity} className="xl:col-span-5 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/15">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Day Inspector
              </p>
              <h3 className="text-lg font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {parseLocalDateKey(selectedDate).toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs block" style={{ color: 'var(--text-muted)' }}>
                Discipline Score
              </span>
              <span className="text-xl font-extrabold text-indigo-400">
                {selectedScore !== null ? `${selectedScore}/100` : 'Not tracked'}
              </span>
            </div>
          </div>

          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {selectedSummary.hasAnyLogs
              ? `${selectedSummary.completedCount} of ${selectedSummary.totalCount} habits completed (${selectedSummary.percent}%). Click any habit below to update this date.`
              : 'No activities logged on this date yet. You can record past entries below.'}
          </p>

          <div className="space-y-2.5 overflow-y-auto max-h-[420px] pr-1">
            {activeHabits.map((h) => {
              const log = selectedLogsMap.get(h.id);
              const done = isHabitLogCompleted(h, log);
              const partial = !done && (log?.value ?? 0) > 0;
              const name =
                discreetMode && h.isSensitive
                  ? h.discreetAlias || 'Personal Focus Commitment'
                  : h.name;

              return (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/10 dark:bg-white/5 border border-white/15"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {name}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {h.type === 'boolean'
                        ? done
                          ? 'Completed'
                          : 'Missed / Pending'
                        : `${log?.value ?? 0}/${h.target} ${h.unit}`}
                      {log?.note ? ` • “${log.note}”` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void onUpdateProgress(
                        h,
                        done ? 0 : h.target,
                        !done,
                        log?.note,
                        selectedDate
                      )
                    }
                    className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer shrink-0"
                    title={done ? 'Mark incomplete' : 'Mark completed'}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : partial ? (
                      <MinusCircle className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
