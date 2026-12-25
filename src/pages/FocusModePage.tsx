import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppSettings, FocusSession, Habit, HabitLog } from '../types/lifecraft';
import { formatReadableDate, getRecentDateKeys, toLocalDateKey } from '../utils/date';
import { calculateDayCompletionSummary, isHabitLogCompleted } from '../lib/discipline';
import { getDailyQuote } from '../data/presets';
import {
  ambientAudio,
  type AmbientSoundId,
  type CompletionSoundId,
} from '../lib/ambientAudio';
import { sendLocalNotification } from '../lib/notifications';
import { useScreenWakeLock } from '../lib/wakeLock';
import { CircularProgress } from '../components/ui/CircularProgress';
import { GlassCard } from '../components/ui/GlassCard';

interface FocusModePageProps {
  habits: Habit[];
  logs: HabitLog[];
  focusSessions: FocusSession[];
  settings: AppSettings;
  initialHabitId?: string;
  onExit: () => void;
  onLogFocusSession: (session: Omit<FocusSession, 'id'>) => Promise<void>;
  onUpdateProgress: (habit: Habit, value: number, completed: boolean, note?: string) => Promise<void>;
}

const PRESETS = [
  { label: '25 / 5 Classic', focus: 25, breakMins: 5 },
  { label: '50 / 10 Deep', focus: 50, breakMins: 10 },
];

const SOUNDS: Array<{ id: AmbientSoundId; label: string }> = [
  { id: 'none', label: 'Silence' },
  { id: 'rain', label: 'Soft Rain' },
  { id: 'wind', label: 'Forest Wind' },
  { id: 'brown', label: 'Brown Noise' },
  { id: 'zen', label: 'Zen Drone' },
];

const COMPLETION_SOUNDS: Array<{ id: CompletionSoundId; label: string }> = [
  { id: 'bell', label: 'Bell Chime' },
  { id: 'gong', label: 'Soft Gong' },
  { id: 'alarm', label: 'Alert Pulse' },
  { id: 'none', label: 'Mute' },
];

const COMPLETION_SOUND_KEY = 'lifecraft_completion_sound';

export const FocusModePage: React.FC<FocusModePageProps> = ({
  habits,
  logs,
  focusSessions,
  settings,
  initialHabitId,
  onExit,
  onLogFocusSession,
  onUpdateProgress,
}) => {
  const [now, setNow] = useState(new Date());
  const todayKey = toLocalDateKey(now);

  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused'>('idle');
  const [selectedHabitId, setSelectedHabitId] = useState<string>(initialHabitId ?? '');
  const [ambientSound, setAmbientSound] = useState<AmbientSoundId>('none');
  const [completionSound, setCompletionSound] = useState<CompletionSoundId>(() => {
    try {
      const saved = localStorage.getItem(COMPLETION_SOUND_KEY) as CompletionSoundId | null;
      return saved || 'bell';
    } catch {
      return 'bell';
    }
  });
  const [completionBanner, setCompletionBanner] = useState<string>('');
  const [volume, setVolume] = useState(0.35);
  const sessionStartRef = useRef<string | null>(null);
  const targetEndMsRef = useRef<number | null>(null);
  const completedGuardRef = useRef<boolean>(false);
  const wakeLockStatus = useScreenWakeLock(status === 'running');

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const incompleteHabits = useMemo(() => {
    const logMap = new Map(logs.filter((l) => l.date === todayKey).map((l) => [l.habitId, l]));
    return habits
      .filter((h) => !h.isArchived)
      .filter((h) => !(settings.hideSensitiveFromDashboard && h.isSensitive))
      .filter((h) => !isHabitLogCompleted(h, logMap.get(h.id)))
      .sort((a, b) => a.order - b.order);
  }, [habits, logs, todayKey, settings.hideSensitiveFromDashboard]);

  useEffect(() => {
    if (initialHabitId) {
      setSelectedHabitId(initialHabitId);
    } else if (!selectedHabitId && incompleteHabits[0]) {
      setSelectedHabitId(incompleteHabits[0].id);
    }
  }, [initialHabitId, incompleteHabits, selectedHabitId]);

  const activeHabit = habits.find((h) => h.id === selectedHabitId);
  const activeHabitName = activeHabit
    ? settings.discreetMode && activeHabit.isSensitive
      ? activeHabit.discreetAlias || 'Personal Focus Task'
      : activeHabit.name
    : 'General Deep Work';

  const summary = calculateDayCompletionSummary(todayKey, habits, logs);
  const plannedMinutes = mode === 'focus' ? focusMinutes : breakMinutes;
  const totalSeconds = Math.max(60, plannedMinutes * 60);
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progressPercent = Math.round((elapsedSeconds / totalSeconds) * 100);

  const finalizeSession = async (completed: boolean) => {
    const startedAt = sessionStartRef.current ?? new Date().toISOString();
    const actualMinutes = completed
      ? plannedMinutes
      : Number((elapsedSeconds / 60).toFixed(1));

    if (actualMinutes >= 0.25 || completed) {
      await onLogFocusSession({
        date: todayKey,
        habitId: activeHabit?.id,
        habitNameSnapshot: activeHabitName,
        mode,
        plannedMinutes,
        actualMinutes: Math.max(0.5, actualMinutes),
        completed,
        startedAt,
        endedAt: new Date().toISOString(),
      });

      if (mode === 'focus' && activeHabit && activeHabit.type === 'duration') {
        const existing = logs.find((l) => l.date === todayKey && l.habitId === activeHabit.id);
        const added = Math.max(1, Math.round(actualMinutes));
        const nextVal = (existing?.value ?? 0) + added;
        await onUpdateProgress(activeHabit, nextVal, nextVal >= activeHabit.target, existing?.note);
      }
    }

    sessionStartRef.current = null;
    targetEndMsRef.current = null;
    setStatus('idle');
    if (completed) {
      void ambientAudio.playCompletionChime(completionSound);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([220, 120, 220]);
        } catch {
          // ignore if vibration blocked
        }
      }
      const bannerMsg =
        mode === 'focus'
          ? `Focus session complete (${plannedMinutes}m)! Time for a ${breakMinutes}m break.`
          : 'Break finished! Ready for your next focus block.';
      setCompletionBanner(bannerMsg);
      if (settings.notificationsEnabled) {
        sendLocalNotification('LifeCraft Focus Timer', bannerMsg);
      }
      const nextMode = mode === 'focus' ? 'break' : 'focus';
      setMode(nextMode);
      setSecondsLeft((nextMode === 'focus' ? focusMinutes : breakMinutes) * 60);
    } else {
      setSecondsLeft(plannedMinutes * 60);
    }
  };

  useEffect(() => {
    if (status !== 'running') {
      targetEndMsRef.current = null;
      return;
    }

    completedGuardRef.current = false;
    if (!targetEndMsRef.current) {
      targetEndMsRef.current = Date.now() + secondsLeft * 1000;
    }

    const tick = () => {
      if (!targetEndMsRef.current || completedGuardRef.current) return;
      const remaining = Math.max(0, Math.ceil((targetEndMsRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0 && !completedGuardRef.current) {
        completedGuardRef.current = true;
        void finalizeSession(true);
      }
    };

    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, mode, focusMinutes, breakMinutes, activeHabit?.id, completionSound]);

  const handleStartOrResume = () => {
    void ambientAudio.unlock();
    setCompletionBanner('');
    if (status === 'idle') {
      sessionStartRef.current = new Date().toISOString();
    }
    targetEndMsRef.current = Date.now() + secondsLeft * 1000;
    setStatus('running');
  };

  const handlePresetSelect = (f: number, b: number) => {
    setFocusMinutes(f);
    setBreakMinutes(b);
    setStatus('idle');
    sessionStartRef.current = null;
    setSecondsLeft((mode === 'focus' ? f : b) * 60);
  };

  const handleSoundChange = (sound: AmbientSoundId) => {
    setAmbientSound(sound);
    ambientAudio.play(sound, volume);
  };

  const handleCompleteHabitNow = async () => {
    if (!activeHabit) return;
    await onUpdateProgress(activeHabit, activeHabit.target, true);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const todayFocusMins = focusSessions
    .filter((s) => s.date === todayKey && s.mode === 'focus')
    .reduce((a, s) => a + s.actualMinutes, 0);

  const weekKeys = new Set(getRecentDateKeys(7, todayKey));
  const weekFocusMins = focusSessions
    .filter((s) => weekKeys.has(s.date) && s.mode === 'focus')
    .reduce((a, s) => a + s.actualMinutes, 0);

  const completedFocusCount = focusSessions.filter((s) => s.mode === 'focus' && s.completed).length;

  return (
    <div className="min-h-screen w-full px-4 sm:px-8 py-6 flex flex-col justify-between max-w-6xl mx-auto gap-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            ambientAudio.stop();
            onExit();
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-surface text-sm font-semibold hover:bg-white/20 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Focus Mode
        </button>

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            {formatReadableDate(now)}
          </p>
          <p className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {status === 'running' && wakeLockStatus === 'active' && (
            <div className="px-3.5 py-2 rounded-2xl glass-surface text-xs font-semibold flex items-center gap-1.5 text-amber-300 border border-amber-400/30">
              <Sun className="w-3.5 h-3.5" />
              <span>Screen Awake</span>
            </div>
          )}
          <div className="px-4 py-2 rounded-2xl glass-surface text-xs font-bold flex items-center gap-2">
            <Flame className="w-4 h-4 text-cyan-400" />
            <span>Daily Progress: {summary.percent}%</span>
          </div>
        </div>
      </div>

      {/* Main Center Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <GlassCard strong animationIntensity={settings.animationIntensity} className="lg:col-span-7 p-6 sm:p-8 flex flex-col items-center text-center gap-6">
          <div className="flex items-center gap-2">
            {(['focus', 'break'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setStatus('idle');
                  sessionStartRef.current = null;
                  setSecondsLeft((m === 'focus' ? focusMinutes : breakMinutes) * 60);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer ${
                  mode === m
                    ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow'
                    : 'glass-input'
                }`}
              >
                {m === 'focus' ? 'Focus Session' : 'Break'}
              </button>
            ))}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Active Task
            </p>
            <h2 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--text-primary)' }}>
              {activeHabitName}
            </h2>
            <p className="text-xs mt-1 max-w-md" style={{ color: 'var(--text-secondary)' }}>
              “{getDailyQuote(todayKey)}”
            </p>
          </div>

          <CircularProgress
            value={progressPercent}
            size={268}
            strokeWidth={14}
            accentFrom={mode === 'focus' ? '#6366f1' : '#10b981'}
            accentTo={mode === 'focus' ? '#06b6d4' : '#38bdf8'}
            showPercent={false}
            centerText={`${mm}:${ss}`}
            centerTextClassName="text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums"
            sublabel={mode === 'focus' ? 'Stay deeply present' : 'Rest & breathe'}
          />

          {completionBanner && (
            <div className="w-full rounded-2xl px-4 py-2.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center justify-center gap-2">
              <BellRing className="w-4 h-4 shrink-0" />
              <span>{completionBanner}</span>
            </div>
          )}

          {/* Timer Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {status === 'running' ? (
              <button
                type="button"
                onClick={() => setStatus('paused')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-lg cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartOrResume}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold text-sm shadow-lg cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {status === 'paused' ? 'Resume' : 'Start Focus'}
              </button>
            )}

            {status !== 'idle' && (
              <button
                type="button"
                onClick={() => void finalizeSession(false)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass-input font-semibold text-sm hover:bg-rose-500/20 text-rose-300 cursor-pointer"
              >
                <Square className="w-4 h-4" />
                Stop & Log
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                sessionStartRef.current = null;
                setSecondsLeft(plannedMinutes * 60);
              }}
              className="p-3 rounded-2xl glass-input cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Pomodoro Presets + Custom Durations */}
          <div className="w-full pt-4 border-t border-white/15 space-y-3">
            <div className="flex flex-wrap justify-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handlePresetSelect(p.focus, p.breakMins)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    focusMinutes === p.focus && breakMinutes === p.breakMins
                      ? 'bg-indigo-500 text-white'
                      : 'glass-input'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                <span style={{ color: 'var(--text-muted)' }}>Focus (m):</span>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={focusMinutes}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 25);
                    setFocusMinutes(v);
                    if (mode === 'focus' && status === 'idle') setSecondsLeft(v * 60);
                  }}
                  className="w-16 px-2 py-1 rounded-lg glass-input text-center font-semibold"
                />
              </label>
              <label className="flex items-center gap-1.5">
                <span style={{ color: 'var(--text-muted)' }}>Break (m):</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={breakMinutes}
                  onChange={(e) => {
                    const v = Math.max(1, Number(e.target.value) || 5);
                    setBreakMinutes(v);
                    if (mode === 'break' && status === 'idle') setSecondsLeft(v * 60);
                  }}
                  className="w-16 px-2 py-1 rounded-lg glass-input text-center font-semibold"
                />
              </label>
            </div>
          </div>
        </GlassCard>

        {/* Right Side: Remaining Tasks, Ambient Audio & Focus Stats */}
        <div className="lg:col-span-5 space-y-5">
          <GlassCard strong animationIntensity={settings.animationIntensity} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Today’s Remaining Habits ({incompleteHabits.length})
              </h3>
              {activeHabit && (
                <button
                  type="button"
                  onClick={handleCompleteHabitNow}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Done
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {incompleteHabits.length === 0 ? (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>
                  All visible daily habits are completed! Enjoy free deep focus.
                </p>
              ) : (
                incompleteHabits.map((h) => {
                  const name =
                    settings.discreetMode && h.isSensitive
                      ? h.discreetAlias || 'Personal Focus Task'
                      : h.name;
                  const selected = selectedHabitId === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setSelectedHabitId(h.id)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-2xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                        selected
                          ? 'bg-indigo-500/25 border-indigo-400/50 text-white'
                          : 'bg-white/10 dark:bg-white/5 border-white/15 hover:bg-white/15'
                      }`}
                    >
                      <span style={{ color: selected ? '#fff' : 'var(--text-primary)' }}>{name}</span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {h.type === 'boolean' ? 'Check-in' : `${h.target} ${h.unit}`}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </GlassCard>

          {/* Ambient Soundscape */}
          <GlassCard strong animationIntensity={settings.animationIntensity} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                {ambientSound === 'none' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                Ambient Focus Audio
              </h3>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {Math.round(volume * 100)}%
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {SOUNDS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSoundChange(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    ambientSound === s.id ? 'bg-cyan-500 text-white shadow' : 'glass-input'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                ambientAudio.setVolume(v);
              }}
              className="w-full accent-cyan-400"
              aria-label="Ambient sound volume"
            />

            <div className="pt-3 border-t border-white/15 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <BellRing className="w-3.5 h-3.5 text-amber-400" />
                  Timer End Sound
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void ambientAudio.unlock().then(() => ambientAudio.playCompletionChime(completionSound));
                  }}
                  disabled={completionSound === 'none'}
                  className="px-2.5 py-1 rounded-lg glass-input text-[11px] font-semibold hover:bg-white/20 disabled:opacity-50 cursor-pointer"
                >
                  Test Sound
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COMPLETION_SOUNDS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCompletionSound(c.id);
                      try {
                        localStorage.setItem(COMPLETION_SOUND_KEY, c.id);
                      } catch {
                        // ignore storage errors
                      }
                      if (c.id !== 'none') {
                        void ambientAudio.unlock().then(() => ambientAudio.playCompletionChime(c.id));
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold cursor-pointer ${
                      completionSound === c.id ? 'bg-amber-500 text-white shadow' : 'glass-input'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>

          {/* Focus Statistics */}
          <GlassCard strong animationIntensity={settings.animationIntensity} className="p-5">
            <h3 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
              Focus Statistics
            </h3>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl p-3 bg-white/10 dark:bg-white/5 border border-white/15">
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Today</p>
                <p className="text-lg font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {Math.round(todayFocusMins)}m
                </p>
              </div>
              <div className="rounded-2xl p-3 bg-white/10 dark:bg-white/5 border border-white/15">
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>7 Days</p>
                <p className="text-lg font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {Math.round(weekFocusMins)}m
                </p>
              </div>
              <div className="rounded-2xl p-3 bg-white/10 dark:bg-white/5 border border-white/15">
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Sessions</p>
                <p className="text-lg font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {completedFocusCount}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
