import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Category, Habit, HabitType } from '../../types/lifecraft';
import { HABIT_COLORS, HABIT_ICON_NAMES, getHabitIcon } from '../../lib/icons';

interface HabitFormModalProps {
  initialHabit?: Habit;
  categories: Category[];
  onClose: () => void;
  onSave: (habitData: Omit<Habit, 'id' | 'createdAt' | 'order'>, existingId?: string) => Promise<void>;
}

export const HabitFormModal: React.FC<HabitFormModalProps> = ({
  initialHabit,
  categories,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initialHabit?.name ?? '');
  const [discreetAlias, setDiscreetAlias] = useState(initialHabit?.discreetAlias ?? '');
  const [description, setDescription] = useState(initialHabit?.description ?? '');
  const [category, setCategory] = useState(
    initialHabit?.category ?? categories[0]?.name ?? 'Daily Routine'
  );
  const [type, setType] = useState<HabitType>(initialHabit?.type ?? 'boolean');
  const [target, setTarget] = useState<number>(initialHabit?.target ?? 1);
  const [unit, setUnit] = useState(initialHabit?.unit ?? '');
  const [weight, setWeight] = useState<number>(initialHabit?.weight ?? 3);
  const [icon, setIcon] = useState(initialHabit?.icon ?? 'Sparkles');
  const [color, setColor] = useState(initialHabit?.color ?? HABIT_COLORS[0]);
  const [reminderEnabled, setReminderEnabled] = useState(initialHabit?.reminderEnabled ?? false);
  const [reminderTime, setReminderTime] = useState(initialHabit?.reminderTime ?? '08:00');
  const [isSensitive, setIsSensitive] = useState(initialHabit?.isSensitive ?? false);
  const [error, setError] = useState('');

  const handleTypeChange = (nextType: HabitType) => {
    setType(nextType);
    if (nextType === 'boolean') {
      setTarget(1);
      setUnit('');
    } else if (nextType === 'duration') {
      if (target <= 1) setTarget(20);
      if (!unit) setUnit('minutes');
    } else {
      if (target <= 1) setTarget(3);
      if (!unit) setUnit('litres');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    const safeTarget = type === 'boolean' ? 1 : Math.max(1, Number(target) || 1);
    await onSave(
      {
        name: name.trim(),
        discreetAlias: discreetAlias.trim() || undefined,
        description: description.trim() || undefined,
        category,
        type,
        target: safeTarget,
        unit: type === 'boolean' ? '' : unit.trim() || (type === 'duration' ? 'minutes' : 'units'),
        weight,
        icon,
        color,
        reminderEnabled,
        reminderTime: reminderEnabled ? reminderTime : undefined,
        isSensitive,
        isArchived: initialHabit?.isArchived ?? false,
      },
      initialHabit?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto">
      <div className="glass-surface-strong rounded-3xl w-full max-w-2xl p-6 my-8 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl glass-input cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>
          {initialHabit ? 'Edit Habit' : 'Create New Habit'}
        </h3>
        <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
          Configure habit type, target, discipline weight, reminders, and privacy options.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 px-3 py-2 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Habit Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Reading Books"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name} className="bg-slate-900 text-white">
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short motivation or rule for this habit"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          {/* Habit Type */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Tracking Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['boolean', 'duration', 'quantity'] as HabitType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold capitalize transition cursor-pointer ${
                    type === t ? 'bg-indigo-500 text-white shadow' : 'glass-input hover:bg-white/20'
                  }`}
                >
                  {t === 'boolean' ? 'Yes / No' : t}
                </button>
              ))}
            </div>
          </div>

          {type !== 'boolean' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Daily Target
                </label>
                <input
                  type="number"
                  min={1}
                  step={type === 'quantity' ? 0.5 : 1}
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Unit
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder={type === 'duration' ? 'minutes / hours' : 'litres / pages'}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>
          )}

          {/* Weight & Reminder */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Discipline Weight: {weight}/5
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Higher weight gives more influence on your daily Discipline Score.
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="rounded accent-indigo-500"
                />
                Enable Daily Reminder
              </label>
              {reminderEnabled && (
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-sm"
                />
              )}
            </div>
          </div>

          {/* Sensitive / Discreet Mode */}
          <div className="rounded-2xl p-3.5 bg-white/10 dark:bg-white/5 border border-white/15 space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={isSensitive}
                onChange={(e) => setIsSensitive(e.target.checked)}
                className="rounded accent-cyan-400"
              />
              Mark as Sensitive Habit (enables Discreet Mode masking)
            </label>
            {isSensitive && (
              <input
                type="text"
                value={discreetAlias}
                onChange={(e) => setDiscreetAlias(e.target.value)}
                placeholder="Discreet display alias (e.g., Digital Focus Control)"
                className="w-full px-3.5 py-2 rounded-xl glass-input text-xs"
              />
            )}
          </div>

          {/* Icon Picker */}
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Icon
            </label>
            <div className="grid grid-cols-7 sm:grid-cols-9 gap-2">
              {HABIT_ICON_NAMES.map((iconName) => {
                const IconComp = getHabitIcon(iconName);
                const selected = icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={`p-2.5 rounded-xl flex items-center justify-center transition cursor-pointer ${
                      selected
                        ? 'bg-indigo-500 text-white shadow'
                        : 'glass-input hover:bg-white/20'
                    }`}
                    title={iconName}
                  >
                    <IconComp className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {HABIT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  className={`w-8 h-8 rounded-full transition cursor-pointer ${
                    color === hex ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                  aria-label={`Select color ${hex}`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl glass-input text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-sm font-semibold shadow-lg cursor-pointer"
            >
              {initialHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
