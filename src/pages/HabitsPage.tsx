import React, { useMemo, useState } from 'react';
import {
  Archive,
  Bell,
  Edit3,
  FolderKanban,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Trash2,
} from 'lucide-react';
import type { AnimationIntensity, Category, Habit } from '../types/lifecraft';
import { getHabitIcon } from '../lib/icons';
import { GlassCard } from '../components/ui/GlassCard';
import { HabitFormModal } from '../components/habits/HabitFormModal';
import { CategoryModal } from '../components/habits/CategoryModal';

interface HabitsPageProps {
  habits: Habit[];
  categories: Category[];
  discreetMode: boolean;
  animationIntensity: AnimationIntensity;
  onSaveHabit: (habitData: Omit<Habit, 'id' | 'createdAt' | 'order'>, existingId?: string) => Promise<void>;
  onDeleteHabit: (id: string) => Promise<void>;
  onToggleArchiveHabit: (habit: Habit) => Promise<void>;
  onAddCategory: (name: string, color: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export const HabitsPage: React.FC<HabitsPageProps> = ({
  habits,
  categories,
  discreetMode,
  animationIntensity,
  onSaveHabit,
  onDeleteHabit,
  onToggleArchiveHabit,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>(undefined);
  const [formOpen, setFormOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const filtered = useMemo(() => {
    return habits
      .filter((h) => (showArchived ? true : !h.isArchived))
      .filter((h) => (typeFilter === 'all' ? true : h.type === typeFilter))
      .filter((h) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        const name = discreetMode && h.isSensitive ? h.discreetAlias || '' : h.name;
        return name.toLowerCase().includes(q) || h.category.toLowerCase().includes(q);
      })
      .sort((a, b) => a.order - b.order);
  }, [habits, showArchived, typeFilter, search, discreetMode]);

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            My Habits
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Customize targets, types, discipline weights, icons, reminders, and categories.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setCategoryModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl glass-input text-sm font-semibold hover:bg-white/20 cursor-pointer"
          >
            <FolderKanban className="w-4 h-4" />
            Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingHabit(undefined);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-semibold shadow-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Habit
          </button>
        </div>
      </div>

      {/* Filters */}
      <GlassCard animationIntensity={animationIntensity} className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search habits or categories..."
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'boolean', 'duration', 'quantity'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                typeFilter === t ? 'bg-indigo-500 text-white' : 'glass-input hover:bg-white/20'
              }`}
            >
              {t}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowArchived((s) => !s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              showArchived ? 'bg-amber-500/30 text-amber-300 border border-amber-400/40' : 'glass-input'
            }`}
          >
            {showArchived ? 'Showing Archived' : 'Show Archived'}
          </button>
        </div>
      </GlassCard>

      {/* Habits List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((habit, idx) => {
          const Icon = getHabitIcon(habit.icon);
          const displayName =
            discreetMode && habit.isSensitive
              ? habit.discreetAlias || 'Personal Focus Commitment'
              : habit.name;
          return (
            <GlassCard
              key={habit.id}
              interactive
              animationIntensity={animationIntensity}
              delay={Math.min(idx * 0.03, 0.2)}
              className={`p-5 flex flex-col justify-between gap-4 ${habit.isArchived ? 'opacity-65' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${habit.color}25`, color: habit.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-start gap-1.5">
                      <h3 className="font-bold text-base leading-snug line-clamp-2" style={{ color: 'var(--text-primary)' }}>
                        {displayName}
                      </h3>
                      {habit.isSensitive && <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-1" />}
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {habit.category} • {habit.type.toUpperCase()} •{' '}
                      {habit.type === 'boolean' ? 'Daily check-in' : `${habit.target} ${habit.unit}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(habit);
                      setFormOpen(true);
                    }}
                    className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                    aria-label={`Edit ${displayName}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onToggleArchiveHabit(habit)}
                    className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer"
                    title={habit.isArchived ? 'Restore habit' : 'Archive habit'}
                    aria-label={habit.isArchived ? `Restore ${displayName}` : `Archive ${displayName}`}
                  >
                    {habit.isArchived ? <RotateCcw className="w-4 h-4 text-emerald-400" /> : <Archive className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteHabit(habit.id)}
                    className="p-2 rounded-xl glass-input hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    aria-label={`Delete ${displayName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15" style={{ color: 'var(--text-secondary)' }}>
                  Weight: {habit.weight}/5
                </span>
                {habit.reminderEnabled && habit.reminderTime && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    <Bell className="w-3 h-3" />
                    {habit.reminderTime}
                  </span>
                )}
                {habit.isArchived && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300">
                    Archived
                  </span>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {formOpen && (
        <HabitFormModal
          initialHabit={editingHabit}
          categories={categories}
          onClose={() => setFormOpen(false)}
          onSave={onSaveHabit}
        />
      )}

      {categoryModalOpen && (
        <CategoryModal
          categories={categories}
          onClose={() => setCategoryModalOpen(false)}
          onAddCategory={onAddCategory}
          onDeleteCategory={onDeleteCategory}
        />
      )}
    </div>
  );
};
