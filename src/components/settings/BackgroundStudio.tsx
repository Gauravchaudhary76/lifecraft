import React, { useRef, useState } from 'react';
import { BookmarkPlus, ImagePlus, Palette, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import type {
  ActiveBackgroundConfig,
  BackgroundItem,
  BackgroundPreset,
} from '../../types/lifecraft';
import { DEFAULT_ACTIVE_BACKGROUND } from '../../data/presets';
import { GlassCard } from '../ui/GlassCard';

interface BackgroundStudioProps {
  activeBackground: ActiveBackgroundConfig;
  backgrounds: BackgroundItem[];
  presets: BackgroundPreset[];
  onUpdateActiveBackground: (config: ActiveBackgroundConfig) => Promise<void>;
  onUploadBackground: (item: BackgroundItem) => Promise<void>;
  onDeleteBackground: (id: string) => Promise<void>;
  onSavePreset: (name: string, config: ActiveBackgroundConfig) => Promise<void>;
  onDeletePreset: (id: string) => Promise<void>;
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const rawUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxDim = 1920;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        if (scale >= 1 && file.size < 1_500_000) {
          resolve(rawUrl);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const BackgroundStudio: React.FC<BackgroundStudioProps> = ({
  activeBackground,
  backgrounds,
  presets,
  onUpdateActiveBackground,
  onUploadBackground,
  onDeleteBackground,
  onSavePreset,
  onDeletePreset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [presetName, setPresetName] = useState('');
  const [solidColor, setSolidColor] = useState('#0f172a');
  const [gradStart, setGradStart] = useState('#1e1b4b');
  const [gradEnd, setGradEnd] = useState('#0ea5e9');
  const [uploadNotice, setUploadNotice] = useState('');

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const newBg: BackgroundItem = {
        id: `upload-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, ''),
        category: 'custom',
        kind: 'upload',
        value: dataUrl,
        createdAt: new Date().toISOString(),
      };
      await onUploadBackground(newBg);
      await onUpdateActiveBackground({
        ...activeBackground,
        id: newBg.id,
        kind: 'upload',
        value: dataUrl,
      });
      setUploadNotice(`Saved "${newBg.name}" locally in IndexedDB.`);
      window.setTimeout(() => setUploadNotice(''), 3500);
    } finally {
      e.target.value = '';
    }
  };

  const applyItem = (item: BackgroundItem) => {
    void onUpdateActiveBackground({
      ...activeBackground,
      id: item.id,
      kind: item.kind,
      value: item.value,
    });
  };

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    await onSavePreset(presetName.trim(), activeBackground);
    setPresetName('');
  };

  return (
    <GlassCard strong className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Sparkles className="w-5 h-5 text-cyan-400" />
            Background Studio
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Upload personal photos locally, pick curated scenes, or craft gradients and animated auroras.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFilePick}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold shadow cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            Upload Photo
          </button>
          <button
            type="button"
            onClick={() => void onUpdateActiveBackground(DEFAULT_ACTIVE_BACKGROUND)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-input text-xs font-semibold hover:bg-white/20 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="rounded-xl px-3.5 py-2 bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-semibold">
          {uploadNotice}
        </div>
      )}

      {/* Curated & Uploaded Gallery */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
          Scenes, Animated Auroras & Uploaded Photos
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {backgrounds.map((bg) => {
            const isActive = activeBackground.id === bg.id;
            const previewStyle: React.CSSProperties =
              bg.kind === 'preset' || bg.kind === 'upload'
                ? { backgroundImage: `url("${bg.value}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
                : bg.kind === 'gradient' || bg.kind === 'solid'
                  ? { background: bg.value }
                  : bg.value === 'cosmic-drift'
                    ? { background: 'radial-gradient(circle at 30% 30%, #7c3aed, #0f172a)' }
                    : bg.value === 'ocean-pulse'
                      ? { background: 'radial-gradient(circle at 60% 40%, #14b8a6, #0c4a6e)' }
                      : { background: 'radial-gradient(circle at 35% 35%, #6366f1, #06b6d4 55%, #090d16)' };

            return (
              <div
                key={bg.id}
                className={`group relative rounded-2xl overflow-hidden border transition ${
                  isActive ? 'ring-2 ring-cyan-400 border-cyan-300' : 'border-white/15 hover:border-white/35'
                }`}
              >
                <button
                  type="button"
                  onClick={() => applyItem(bg)}
                  className="w-full h-24 block cursor-pointer"
                  style={previewStyle}
                  aria-label={`Select background ${bg.name}`}
                />
                <div className="px-2.5 py-2 bg-slate-950/70 text-white flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold truncate">{bg.name}</span>
                  {bg.kind === 'upload' && (
                    <button
                      type="button"
                      onClick={() => void onDeleteBackground(bg.id)}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer shrink-0"
                      aria-label={`Delete ${bg.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Solid & Gradient Creator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/15">
        <div className="rounded-2xl p-4 bg-white/10 dark:bg-white/5 border border-white/15 space-y-2.5">
          <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
            <Palette className="w-3.5 h-3.5 text-indigo-400" />
            Custom Solid Color
          </p>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={solidColor}
              onChange={(e) => setSolidColor(e.target.value)}
              className="w-10 h-9 rounded-lg cursor-pointer bg-transparent"
            />
            <button
              type="button"
              onClick={() =>
                void onUpdateActiveBackground({
                  ...activeBackground,
                  id: `solid-${solidColor}`,
                  kind: 'solid',
                  value: solidColor,
                })
              }
              className="px-3.5 py-2 rounded-xl glass-input text-xs font-semibold hover:bg-white/20 cursor-pointer"
            >
              Apply Solid Color
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-white/10 dark:bg-white/5 border border-white/15 space-y-2.5">
          <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            Custom 2-Stop Gradient
          </p>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={gradStart}
              onChange={(e) => setGradStart(e.target.value)}
              className="w-9 h-9 rounded-lg cursor-pointer bg-transparent"
            />
            <input
              type="color"
              value={gradEnd}
              onChange={(e) => setGradEnd(e.target.value)}
              className="w-9 h-9 rounded-lg cursor-pointer bg-transparent"
            />
            <button
              type="button"
              onClick={() =>
                void onUpdateActiveBackground({
                  ...activeBackground,
                  id: `grad-${gradStart}-${gradEnd}`,
                  kind: 'gradient',
                  value: `linear-gradient(135deg, ${gradStart} 0%, ${gradEnd} 100%)`,
                })
              }
              className="px-3.5 py-2 rounded-xl glass-input text-xs font-semibold hover:bg-white/20 cursor-pointer"
            >
              Apply Gradient
            </button>
          </div>
        </div>
      </div>

      {/* Sliders: Brightness, Blur, Overlay Intensity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-white/15">
        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span style={{ color: 'var(--text-secondary)' }}>Brightness</span>
            <span style={{ color: 'var(--text-primary)' }}>{activeBackground.brightness}%</span>
          </div>
          <input
            type="range"
            min={30}
            max={150}
            value={activeBackground.brightness}
            onChange={(e) =>
              void onUpdateActiveBackground({
                ...activeBackground,
                brightness: Number(e.target.value),
              })
            }
            className="w-full accent-indigo-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span style={{ color: 'var(--text-secondary)' }}>Background Blur</span>
            <span style={{ color: 'var(--text-primary)' }}>{activeBackground.blur}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={32}
            value={activeBackground.blur}
            onChange={(e) =>
              void onUpdateActiveBackground({
                ...activeBackground,
                blur: Number(e.target.value),
              })
            }
            className="w-full accent-indigo-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span style={{ color: 'var(--text-secondary)' }}>Overlay Intensity</span>
            <span style={{ color: 'var(--text-primary)' }}>{activeBackground.overlayOpacity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={85}
            value={activeBackground.overlayOpacity}
            onChange={(e) =>
              void onUpdateActiveBackground({
                ...activeBackground,
                overlayOpacity: Number(e.target.value),
              })
            }
            className="w-full accent-indigo-500"
          />
        </div>
      </div>

      {/* Save & Switch Presets */}
      <div className="pt-2 border-t border-white/15 space-y-3">
        <form onSubmit={handleSavePreset} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name (e.g., Night Focus Peaks)..."
            className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl glass-input text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            Save Preset
          </button>
        </form>

        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <div
                key={p.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-input text-xs font-semibold"
              >
                <button
                  type="button"
                  onClick={() => void onUpdateActiveBackground(p.config)}
                  className="hover:underline cursor-pointer"
                >
                  {p.name}
                </button>
                <button
                  type="button"
                  onClick={() => void onDeletePreset(p.id)}
                  className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  aria-label={`Delete preset ${p.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
};
