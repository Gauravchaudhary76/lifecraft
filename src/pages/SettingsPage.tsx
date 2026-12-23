import React, { useRef, useState } from 'react';
import {
  Bell,
  Cloud,
  Download,
  EyeOff,
  FileSpreadsheet,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Upload,
} from 'lucide-react';
import type {
  ActiveBackgroundConfig,
  AnimationIntensity,
  AppSettings,
  AuthUser,
  BackgroundItem,
  BackgroundPreset,
  ThemeMode,
} from '../types/lifecraft';
import {
  exportAllAsJson,
  exportLogsAsCsv,
  importBackupJson,
  resetAllData,
  triggerDownload,
} from '../lib/exportImport';
import {
  getNotificationSupportStatus,
  requestBrowserNotificationPermission,
} from '../lib/notifications';
import { toLocalDateKey } from '../utils/date';
import { GlassCard } from '../components/ui/GlassCard';
import { BackgroundStudio } from '../components/settings/BackgroundStudio';

interface SettingsPageProps {
  settings: AppSettings;
  backgrounds: BackgroundItem[];
  presets: BackgroundPreset[];
  authUser: AuthUser | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  onOpenAuth: (mode: 'signup' | 'login') => void;
  onSyncNow: () => Promise<void>;
  onSignOut: () => void;
  onUpdateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  onUploadBackground: (item: BackgroundItem) => Promise<void>;
  onDeleteBackground: (id: string) => Promise<void>;
  onSavePreset: (name: string, config: ActiveBackgroundConfig) => Promise<void>;
  onDeletePreset: (id: string) => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  backgrounds,
  presets,
  authUser,
  syncStatus,
  lastSyncedAt,
  onOpenAuth,
  onSyncNow,
  onSignOut,
  onUpdateSettings,
  onUploadBackground,
  onDeleteBackground,
  onSavePreset,
  onDeletePreset,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [notifStatus, setNotifStatus] = useState(getNotificationSupportStatus());

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 4000);
  };

  const handleEnableNotifications = async () => {
    const res = await requestBrowserNotificationPermission();
    setNotifStatus(res);
    if (res === 'granted') {
      await onUpdateSettings({ notificationsEnabled: true });
      showToast('Browser reminders enabled.');
    } else if (res === 'denied') {
      showToast('Notifications blocked by browser permissions.');
    } else {
      showToast('Browser notifications are not supported in this environment.');
    }
  };

  const handleExportJson = async () => {
    const json = await exportAllAsJson();
    triggerDownload(`lifecraft-backup-${toLocalDateKey()}.json`, json, 'application/json');
    showToast('Exported full JSON backup.');
  };

  const handleExportCsv = async () => {
    const csv = await exportLogsAsCsv();
    triggerDownload(`lifecraft-logs-${toLocalDateKey()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast('Exported habit logs CSV.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackupJson(text);
      showToast('Backup restored successfully!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import backup.');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    await resetAllData();
    setConfirmReset(false);
    showToast('Application data reset to clean starter defaults.');
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface rounded-3xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Settings & Personalization
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Customize appearance, privacy, reminders, and local backups.
          </p>
        </div>
        {statusMessage && (
          <div className="px-4 py-2 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-xs font-bold text-indigo-200">
            {statusMessage}
          </div>
        )}
      </div>

      {/* Account & Cross-Device Cloud Sync */}
      <GlassCard strong animationIntensity={settings.animationIntensity} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Cloud className="w-5 h-5 text-cyan-400" />
            Account & Cross-Device Sync
          </h3>
          {authUser ? (
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Signed in as <strong>{authUser.name}</strong> ({authUser.email}) •{' '}
              {syncStatus === 'syncing'
                ? 'Syncing…'
                : syncStatus === 'error'
                  ? 'Offline (will retry)'
                  : lastSyncedAt
                    ? `Last synced ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    : 'Connected'}
            </p>
          ) : (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Sign up or log in with the same email on your Android phone and Windows desktop to keep all habits, logs, journal entries, and focus stats synced.
            </p>
          )}
        </div>

        {authUser ? (
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void onSyncNow()}
              disabled={syncStatus === 'syncing'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold shadow cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl glass-input hover:bg-rose-500/20 text-rose-300 text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white text-xs font-bold shadow cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Create Account
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl glass-input hover:bg-white/20 text-xs font-semibold cursor-pointer"
            >
              Log In
            </button>
          </div>
        )}
      </GlassCard>

      {/* Appearance & Privacy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard strong animationIntensity={settings.animationIntensity} className="p-6 space-y-5">
          <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Sliders className="w-4 h-4 text-indigo-400" />
            Theme, Profile & Motion
          </h3>

          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Your Display Name (Optional)
            </label>
            <input
              type="text"
              value={settings.userName ?? ''}
              onChange={(e) => void onUpdateSettings({ userName: e.target.value })}
              placeholder="e.g., Gaurav"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Theme Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'dark', 'auto'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => void onUpdateSettings({ theme: t })}
                  className={`py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                    settings.theme === t ? 'bg-indigo-500 text-white shadow' : 'glass-input hover:bg-white/20'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              3D & Animation Intensity
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['full', 'subtle', 'reduced'] as AnimationIntensity[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => void onUpdateSettings({ animationIntensity: level })}
                  className={`py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                    settings.animationIntensity === level
                      ? 'bg-indigo-500 text-white shadow'
                      : 'glass-input hover:bg-white/20'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Privacy & Reminders */}
        <GlassCard strong animationIntensity={settings.animationIntensity} className="p-6 space-y-5">
          <h3 className="text-base font-extrabold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Shield className="w-4 h-4 text-cyan-400" />
            Privacy & Reminders
          </h3>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 dark:bg-white/5 border border-white/15 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.discreetMode}
                onChange={(e) => void onUpdateSettings({ discreetMode: e.target.checked })}
                className="mt-0.5 rounded accent-cyan-400"
              />
              <div>
                <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <EyeOff className="w-3.5 h-3.5 text-cyan-400" />
                  Discreet Mode for Sensitive Habits
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Replaces sensitive habit names (e.g., Porn-Free Day) with neutral aliases across cards, analytics, and reminders.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/10 dark:bg-white/5 border border-white/15 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.hideSensitiveFromDashboard}
                onChange={(e) => void onUpdateSettings({ hideSensitiveFromDashboard: e.target.checked })}
                className="mt-0.5 rounded accent-cyan-400"
              />
              <div>
                <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                  Hide Sensitive Habits from Main Dashboard
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Keep sensitive habits hidden on the home grid while managing them inside My Habits.
                </p>
              </div>
            </label>
          </div>

          <div className="pt-2 border-t border-white/15 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <Bell className="w-3.5 h-3.5 text-amber-400" />
                  Browser Notifications ({notifStatus})
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Optional permission-based habit & evening reflection alerts.
                </p>
              </div>
              {settings.notificationsEnabled ? (
                <button
                  type="button"
                  onClick={() => void onUpdateSettings({ notificationsEnabled: false })}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 text-xs font-semibold cursor-pointer"
                >
                  Enabled
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="px-3 py-1.5 rounded-xl bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Enable Alerts
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Daily Evening Journal Reminder
              </label>
              <input
                type="time"
                value={settings.dailyReminderTime}
                onChange={(e) => void onUpdateSettings({ dailyReminderTime: e.target.value })}
                className="px-3 py-1.5 rounded-xl glass-input text-xs font-semibold"
              />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Customizable Background Studio */}
      <BackgroundStudio
        activeBackground={settings.activeBackground}
        backgrounds={backgrounds}
        presets={presets}
        onUpdateActiveBackground={(cfg) => onUpdateSettings({ activeBackground: cfg })}
        onUploadBackground={onUploadBackground}
        onDeleteBackground={onDeleteBackground}
        onSavePreset={onSavePreset}
        onDeletePreset={onDeletePreset}
      />

      {/* Local Data Management */}
      <GlassCard strong animationIntensity={settings.animationIntensity} className="p-6 space-y-4">
        <div>
          <h3 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Local Data, Backup & Reset
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            100% stored in your browser’s IndexedDB. Export anytime or restore from a JSON backup.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold shadow cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON Backup
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-input hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Export Habit Logs (CSV)
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-input hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            Import JSON Backup
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-input hover:bg-rose-500/20 text-rose-400 text-xs font-semibold ml-auto cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Application Data
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-bold text-rose-400">Erase all logs & restore defaults?</span>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl glass-input text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};
