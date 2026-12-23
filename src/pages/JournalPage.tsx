import React, { useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Search,
  Sparkles,
} from 'lucide-react';
import type { AnimationIntensity, JournalEntry, MoodOption } from '../types/lifecraft';
import { getMonthDateKeys, parseLocalDateKey, toLocalDateKey } from '../utils/date';
import { GlassCard } from '../components/ui/GlassCard';

interface JournalPageProps {
  entries: JournalEntry[];
  animationIntensity: AnimationIntensity;
  onSaveEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => Promise<void>;
}

const MOODS: Array<{ id: MoodOption; label: string; emoji: string }> = [
  { id: 'energized', label: 'Energized', emoji: '⚡' },
  { id: 'focused', label: 'Focused', emoji: '🎯' },
  { id: 'calm', label: 'Calm', emoji: '🌊' },
  { id: 'grateful', label: 'Grateful', emoji: '🙏' },
  { id: 'tired', label: 'Tired', emoji: '🌙' },
  { id: 'stressed', label: 'Stressed', emoji: '🔥' },
];

export const JournalPage: React.FC<JournalPageProps> = ({
  entries,
  animationIntensity,
  onSaveEntry,
}) => {
  const todayKey = toLocalDateKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const entryByDate = useMemo(() => {
    const m = new Map<string, JournalEntry>();
    for (const e of entries) m.set(e.date, e);
    return m;
  }, [entries]);

  const currentEntry = entryByDate.get(selectedDate);

  const [accomplished, setAccomplished] = useState('');
  const [better, setBetter] = useState('');
  const [lesson, setLesson] = useState('');
  const [tomorrowGoal, setTomorrowGoal] = useState('');
  const [feeling, setFeeling] = useState('');
  const [mood, setMood] = useState<MoodOption>('focused');
  const [gratitude, setGratitude] = useState('');

  useEffect(() => {
    setAccomplished(currentEntry?.accomplished ?? '');
    setBetter(currentEntry?.better ?? '');
    setLesson(currentEntry?.lesson ?? '');
    setTomorrowGoal(currentEntry?.tomorrowGoal ?? '');
    setFeeling(currentEntry?.feeling ?? '');
    setMood(currentEntry?.mood ?? 'focused');
    setGratitude(currentEntry?.gratitude ?? '');
    setSavedNotice('');
  }, [selectedDate, currentEntry]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveEntry({
      date: selectedDate,
      accomplished: accomplished.trim(),
      better: better.trim(),
      lesson: lesson.trim(),
      tomorrowGoal: tomorrowGoal.trim(),
      feeling: feeling.trim(),
      mood,
      gratitude: gratitude.trim(),
    });
    setSavedNotice(`Saved reflection for ${selectedDate}`);
    window.setTimeout(() => setSavedNotice(''), 3000);
  };

  const monthKeys = useMemo(
    () => getMonthDateKeys(calMonth.year, calMonth.month),
    [calMonth]
  );
  const firstWeekday = new Date(calMonth.year, calMonth.month, 1).getDay();
  const monthTitle = new Date(calMonth.year, calMonth.month, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((entry) => {
        if (!q) return true;
        return [
          entry.date,
          entry.accomplished,
          entry.better,
          entry.lesson,
          entry.tomorrowGoal,
          entry.feeling,
          entry.gratitude,
          entry.mood,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [entries, searchQuery]);

  const shiftMonth = (delta: number) => {
    const d = new Date(calMonth.year, calMonth.month + delta, 1);
    setCalMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Daily Journal
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Reflect on your wins, sharpen self-awareness, and set tomorrow’s anchor.
          </p>
        </div>
        {savedNotice && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
            <Check className="w-4 h-4" />
            {savedNotice}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Distraction-Free Reflection Editor */}
        <GlassCard strong animationIntensity={animationIntensity} className="xl:col-span-8 p-6 sm:p-7">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <BookHeart className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                    {parseLocalDateKey(selectedDate).toLocaleDateString(undefined, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {currentEntry ? 'Editing saved entry' : 'New evening reflection'}
                  </p>
                </div>
              </div>

              <input
                type="date"
                value={selectedDate}
                max={todayKey}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-input text-xs font-semibold"
                aria-label="Select journal date"
              />
            </div>

            {/* Mood Selector */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
                Mood Check-In
              </label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                      mood === m.id
                        ? 'bg-indigo-500 text-white shadow'
                        : 'glass-input hover:bg-white/20'
                    }`}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Guided Questions */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  1. What did I accomplish today?
                </label>
                <textarea
                  rows={2}
                  value={accomplished}
                  onChange={(e) => setAccomplished(e.target.value)}
                  placeholder="List your completed habits, breakthroughs, or meaningful steps..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  2. What could I have done better?
                </label>
                <textarea
                  rows={2}
                  value={better}
                  onChange={(e) => setBetter(e.target.value)}
                  placeholder="Notice distractions, energy dips, or missed boundaries gently..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  3. What is my biggest lesson from today?
                </label>
                <textarea
                  rows={2}
                  value={lesson}
                  onChange={(e) => setLesson(e.target.value)}
                  placeholder="One clear insight worth carrying forward..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  4. What is my main goal for tomorrow?
                </label>
                <textarea
                  rows={2}
                  value={tomorrowGoal}
                  onChange={(e) => setTomorrowGoal(e.target.value)}
                  placeholder="Define your #1 priority before tomorrow begins..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  5. How am I feeling today?
                </label>
                <textarea
                  rows={2}
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  placeholder="Describe your emotional and mental state honestly..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>

              <div>
                <label className="inline-flex items-center gap-1.5 text-xs font-bold mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  <HeartHandshake className="w-3.5 h-3.5 text-cyan-400" />
                  Gratitude Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={gratitude}
                  onChange={(e) => setGratitude(e.target.value)}
                  placeholder="Three things or people you appreciate today..."
                  className="w-full rounded-2xl p-3.5 text-sm glass-input resize-y"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-bold shadow-lg cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Save Journal Entry
              </button>
            </div>
          </form>
        </GlassCard>

        {/* Calendar Browser & Searchable History */}
        <div className="xl:col-span-4 space-y-5">
          <GlassCard strong animationIntensity={animationIntensity} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                <CalendarDays className="w-4 h-4 text-indigo-400" />
                {monthTitle}
              </span>
              <div className="flex gap-1">
                <button type="button" onClick={() => shiftMonth(-1)} className="p-1.5 rounded-lg glass-input cursor-pointer">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => shiftMonth(1)} className="p-1.5 rounded-lg glass-input cursor-pointer">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {monthKeys.map((dk) => {
                const hasEntry = entryByDate.has(dk);
                const active = selectedDate === dk;
                const day = Number(dk.split('-')[2]);
                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => setSelectedDate(dk)}
                    className={`aspect-square rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition cursor-pointer ${
                      active
                        ? 'bg-indigo-500 text-white shadow'
                        : hasEntry
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                          : 'glass-input hover:bg-white/20'
                    }`}
                  >
                    <span>{day}</span>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          <GlassCard strong animationIntensity={animationIntensity} className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Previous Reflections ({entries.length})
              </h3>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search journal entries..."
                className="w-full pl-8 pr-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredHistory.length === 0 ? (
                <p className="text-xs text-center py-6" style={{ color: 'var(--text-muted)' }}>
                  No matching journal entries yet.
                </p>
              ) : (
                filteredHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDate(item.date)}
                    className={`w-full text-left p-3 rounded-2xl border transition cursor-pointer ${
                      selectedDate === item.date
                        ? 'bg-indigo-500/20 border-indigo-400/45'
                        : 'bg-white/10 dark:bg-white/5 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span style={{ color: 'var(--text-primary)' }}>{item.date}</span>
                      <span className="capitalize text-indigo-300">{item.mood}</span>
                    </div>
                    <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {item.accomplished || item.lesson || item.tomorrowGoal || 'Saved reflection'}
                    </p>
                  </button>
                ))
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
