import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Habit } from '../../types/lifecraft';
import { useScreenWakeLock } from '../../lib/wakeLock';
import { CircularProgress } from '../ui/CircularProgress';

interface HabitTimerModalProps {
  habit: Habit;
  displayName: string;
  currentMinutes: number;
  onClose: () => void;
  onSaveMinutes: (newTotalMinutes: number) => void;
}

export const HabitTimerModal: React.FC<HabitTimerModalProps> = ({
  habit,
  displayName,
  currentMinutes,
  onClose,
  onSaveMinutes,
}) => {
  const [running, setRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  useScreenWakeLock(running);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const addedMinutes = elapsedSeconds / 60;
  const projectedTotal = Number((currentMinutes + addedMinutes).toFixed(1));
  const percent = Math.min(100, Math.round((projectedTotal / Math.max(1, habit.target)) * 100));

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleSave = () => {
    // Credit at least 1 minute if timer ran >= 15s, or exact rounded minutes
    const roundedAdd = elapsedSeconds >= 15 ? Math.max(1, Math.round(elapsedSeconds / 60)) : 0;
    onSaveMinutes(currentMinutes + roundedAdd);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md">
      <div className="glass-surface-strong rounded-3xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl glass-input cursor-pointer"
          aria-label="Close Timer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <span
            className="inline-block text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: `${habit.color}25`, color: habit.color }}
          >
            Activity Timer
          </span>
          <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {displayName}
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Target: {habit.target} {habit.unit || 'minutes'} • Logged today: {currentMinutes} min
          </p>
        </div>

        <div className="flex flex-col items-center justify-center my-4">
          <CircularProgress
            value={percent}
            size={200}
            strokeWidth={12}
            accentFrom={habit.color}
            accentTo="#38bdf8"
            showPercent={false}
            centerText={formatted}
            centerTextClassName="text-4xl font-extrabold tracking-tight tabular-nums"
            sublabel={`${percent}% of daily goal`}
          />
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-sm shadow-lg transition cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            onClick={() => setElapsedSeconds(0)}
            className="p-2.5 rounded-2xl glass-input cursor-pointer"
            aria-label="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm shadow-lg transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save Time
          </button>
        </div>
      </div>
    </div>
  );
};
