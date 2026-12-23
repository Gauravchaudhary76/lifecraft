import React, { useState } from 'react';
import {
  Check,
  Clock,
  Minus,
  Plus,
  Shield,
  StickyNote,
  Timer,
} from 'lucide-react';
import type { AnimationIntensity, Habit, HabitLog } from '../../types/lifecraft';
import { getHabitIcon } from '../../lib/icons';
import { calculateHabitProgressRatio, isHabitLogCompleted } from '../../lib/discipline';
import { GlassCard } from '../ui/GlassCard';
import { CelebrationBurst } from '../ui/CelebrationBurst';
import { HabitTimerModal } from './HabitTimerModal';

interface ActivityCardProps {
  habit: Habit;
  log?: HabitLog;
  discreetMode: boolean;
  animationIntensity: AnimationIntensity;
  onUpdateProgress: (habit: Habit, value: number, completed: boolean, note?: string) => Promise<void>;
  onStartFocus?: (habit: Habit) => void;
  delay?: number;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  habit,
  log,
  discreetMode,
  animationIntensity,
  onUpdateProgress,
  onStartFocus,
  delay = 0,
}) => {
  const [showNotes, setShowNotes] = useState(false);
  const [noteDraft, setNoteDraft] = useState(log?.note ?? '');
  const [manualValue, setManualValue] = useState(String(log?.value ?? 0));
  const [timerOpen, setTimerOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const Icon = getHabitIcon(habit.icon);
  const currentValue = log?.value ?? 0;
  const completed = isHabitLogCompleted(habit, log);
  const ratio = calculateHabitProgressRatio(habit, log);
  const percent = Math.round(ratio * 100);
  const inProgress = !completed && currentValue > 0;

  const displayName =
    discreetMode && habit.isSensitive
      ? habit.discreetAlias || 'Personal Focus Commitment'
      : habit.name;

  const displayDescription =
    discreetMode && habit.isSensitive
      ? 'Private self-control goal protected by Discreet Mode.'
      : habit.description;

  const statusLabel = completed ? 'Completed' : inProgress ? 'In Progress' : 'Not Completed';
  const statusClasses = completed
    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-400/35'
    : inProgress
      ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
      : 'bg-slate-400/15 text-slate-400 border-slate-400/25';

  const triggerCelebration = (nextCompleted: boolean) => {
    if (nextCompleted && !completed && animationIntensity !== 'reduced') {
      setBurstKey((k) => k + 1);
    }
  };

  const handleToggleBoolean = async () => {
    const next = !completed;
    triggerCelebration(next);
    await onUpdateProgress(habit, next ? 1 : 0, next, log?.note);
  };

  const handleSetNumeric = async (raw: number) => {
    const safeVal = Math.max(0, Number(raw.toFixed(2)));
    const nextCompleted = safeVal >= habit.target;
    triggerCelebration(nextCompleted);
    setManualValue(String(safeVal));
    await onUpdateProgress(habit, safeVal, nextCompleted, log?.note);
  };

  const handleSaveNote = async () => {
    await onUpdateProgress(habit, currentValue, completed, noteDraft.trim());
    setShowNotes(false);
  };

  return (
    <>
      <GlassCard interactive animationIntensity={animationIntensity} delay={delay} className="p-5 flex flex-col justify-between gap-4">
        <CelebrationBurst triggerKey={burstKey} color={habit.color} />

        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-inner"
              style={{
                backgroundColor: `${habit.color}24`,
                color: habit.color,
                border: `1px solid ${habit.color}40`,
              }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-start gap-1.5">
                <h3 className="font-bold text-base leading-snug line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                  {displayName}
                </h3>
                {habit.isSensitive && (
                  <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-1" aria-label="Sensitive Habit" />
                )}
              </div>
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {habit.category} • Weight {habit.weight}/5
              </p>
            </div>
          </div>

          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${statusClasses}`}>
            {statusLabel}
          </span>
        </div>

        {/* Target & Progress */}
        <div className="space-y-2">
          {displayDescription && (
            <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
              {displayDescription}
            </p>
          )}

          <div className="flex items-center justify-between text-xs font-medium">
            <span style={{ color: 'var(--text-muted)' }}>
              Target:{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {habit.type === 'boolean'
                  ? 'Daily Check-in'
                  : `${habit.target} ${habit.unit || (habit.type === 'duration' ? 'minutes' : '')}`}
              </strong>
            </span>
            <span style={{ color: 'var(--text-primary)' }} className="font-bold">
              {habit.type === 'boolean'
                ? completed
                  ? 'Done'
                  : 'Pending'
                : `${currentValue}/${habit.target} ${habit.unit || 'min'}`}
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-400/20 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                background: `linear-gradient(90deg, ${habit.color}, #38bdf8)`,
              }}
            />
          </div>
        </div>

        {/* Controls by Habit Type */}
        <div className="pt-1 space-y-2.5">
          {habit.type === 'boolean' && (
            <button
              type="button"
              onClick={handleToggleBoolean}
              className={`w-full py-2.5 px-4 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                completed
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600'
                  : 'glass-input hover:bg-white/25'
              }`}
            >
              <Check className="w-4 h-4" />
              {completed ? 'Completed Today' : 'Mark Completed'}
            </button>
          )}

          {habit.type === 'duration' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetNumeric(Math.max(0, currentValue - 5))}
                  className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                  aria-label="Subtract 5 minutes"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={manualValue}
                  onChange={(e) => setManualValue(e.target.value)}
                  onBlur={() => handleSetNumeric(Number(manualValue) || 0)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSetNumeric(Number(manualValue) || 0);
                  }}
                  className="w-20 text-center py-1.5 px-2 rounded-xl glass-input text-sm font-semibold"
                  aria-label={`${displayName} minutes`}
                />
                <button
                  type="button"
                  onClick={() => handleSetNumeric(currentValue + 5)}
                  className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                  aria-label="Add 5 minutes"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTimerOpen(true)}
                  className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs font-semibold shadow cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Timer
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetNumeric(completed ? 0 : habit.target)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    completed
                      ? 'bg-emerald-500 text-white shadow'
                      : 'glass-input hover:bg-white/25'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  {completed ? 'Target Reached' : `Complete (${habit.target}m)`}
                </button>
                {onStartFocus && !completed && (
                  <button
                    type="button"
                    onClick={() => onStartFocus(habit)}
                    className="py-2 px-3 rounded-xl glass-input text-xs font-semibold flex items-center gap-1 hover:bg-white/20 cursor-pointer"
                    title="Launch in Focus Mode"
                  >
                    <Timer className="w-3.5 h-3.5 text-cyan-400" />
                    Focus
                  </button>
                )}
              </div>
            </div>
          )}

          {habit.type === 'quantity' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSetNumeric(Math.max(0, currentValue - 0.5))}
                className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={0}
                step={0.5}
                value={manualValue}
                onChange={(e) => setManualValue(e.target.value)}
                onBlur={() => handleSetNumeric(Number(manualValue) || 0)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSetNumeric(Number(manualValue) || 0);
                }}
                className="w-20 text-center py-1.5 px-2 rounded-xl glass-input text-sm font-semibold"
                aria-label={`${displayName} quantity`}
              />
              <button
                type="button"
                onClick={() => handleSetNumeric(currentValue + 0.5)}
                className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSetNumeric(completed ? 0 : habit.target)}
                className={`ml-auto px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                  completed
                    ? 'bg-emerald-500 text-white shadow'
                    : 'glass-input hover:bg-white/25'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {completed ? 'Done' : 'Fill'}
              </button>
            </div>
          )}

          {/* Optional Note Toggle */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                setNoteDraft(log?.note ?? '');
                setShowNotes((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <StickyNote className="w-3.5 h-3.5" />
              {log?.note ? 'Edit note' : 'Add note'}
            </button>
            {habit.reminderEnabled && habit.reminderTime && (
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                ⏰ {habit.reminderTime}
              </span>
            )}
          </div>

          {showNotes && (
            <div className="space-y-2 pt-1">
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Quick reflection or session note..."
                className="w-full rounded-xl p-2.5 text-xs glass-input resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNotes(false)}
                  className="px-3 py-1 rounded-lg text-xs glass-input cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="px-3 py-1 rounded-lg text-xs bg-indigo-500 text-white font-semibold cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {timerOpen && (
        <HabitTimerModal
          habit={habit}
          displayName={displayName}
          currentMinutes={currentValue}
          onClose={() => setTimerOpen(false)}
          onSaveMinutes={(mins) => void handleSetNumeric(mins)}
        />
      )}
    </>
  );
};
