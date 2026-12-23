import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { Category } from '../../types/lifecraft';
import { HABIT_COLORS } from '../../lib/icons';

interface CategoryModalProps {
  categories: Category[];
  onClose: () => void;
  onAddCategory: (name: string, color: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  categories,
  onClose,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(HABIT_COLORS[0]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddCategory(name.trim(), color);
    setName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="glass-surface-strong rounded-3xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl glass-input cursor-pointer"
          aria-label="Close categories modal"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-extrabold mb-1" style={{ color: 'var(--text-primary)' }}>
          Custom Categories
        </h3>
        <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
          Organize your habits by life pillar.
        </p>

        <form onSubmit={handleCreate} className="space-y-3 mb-5">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 px-3.5 py-2 rounded-xl glass-input text-sm"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-indigo-500 text-white text-sm font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {HABIT_COLORS.slice(0, 8).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-6 h-6 rounded-full cursor-pointer ${
                  color === c ? 'ring-2 ring-white scale-110' : ''
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </form>

        <div className="space-y-2 max-h-60 overflow-y-auto">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white/10 dark:bg-white/5 border border-white/15"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {cat.name}
                </span>
              </div>
              {!cat.isDefault && (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
