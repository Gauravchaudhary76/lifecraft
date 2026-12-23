import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { db } from './db/database';
import { DEFAULT_SETTINGS, seedInitialData } from './db/seed';
import type {
  ActiveBackgroundConfig,
  AppSettings,
  AuthUser,
  BackgroundItem,
  FocusSession,
  Habit,
  JournalEntry,
  NavSection,
  ThemeMode,
} from './types/lifecraft';
import { toLocalDateKey } from './utils/date';
import { calculateDayCompletionSummary, isHabitLogCompleted } from './lib/discipline';
import { calculateOverallStreak } from './lib/streaks';
import { checkAndTriggerDueReminders } from './lib/notifications';
import {
  clearStoredAuth,
  getStoredAuth,
  recordDeletedId,
  syncWithCloud,
} from './lib/cloudSync';
import { BackgroundStage } from './components/ui/BackgroundStage';
import { AppShell } from './components/layout/AppShell';
import { AuthModal } from './components/auth/AuthModal';
import { DashboardPage } from './pages/DashboardPage';
import { HabitsPage } from './pages/HabitsPage';
import { CalendarPage } from './pages/CalendarPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { JournalPage } from './pages/JournalPage';
import { FocusModePage } from './pages/FocusModePage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

function usePrefersDark(): boolean {
  const [prefersDark, setPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return prefersDark;
}

export function App(): React.ReactElement {
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [focusHabitId, setFocusHabitId] = useState<string | undefined>(undefined);
  const [authState, setAuthState] = useState<{ token: string; user: AuthUser } | null>(() =>
    getStoredAuth()
  );
  const [authModalMode, setAuthModalMode] = useState<'signup' | 'login' | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const prefersDark = usePrefersDark();

  const runSync = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride ?? authState?.token;
    if (!token) return;
    setSyncStatus('syncing');
    try {
      const res = await syncWithCloud(token);
      setLastSyncedAt(res.syncedAt);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, [authState?.token]);

  const scheduleCloudSync = useCallback(() => {
    if (!authState?.token) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      void runSync();
    }, 1200);
  }, [authState?.token, runSync]);

  useEffect(() => {
    let mounted = true;
    void seedInitialData().then(() => {
      if (mounted) {
        setReady(true);
        if (authState?.token) {
          void runSync(authState.token);
        }
      }
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic & window-focus background sync when signed in
  useEffect(() => {
    if (!ready || !authState?.token) return;
    const onFocus = () => void runSync();
    window.addEventListener('focus', onFocus);
    const interval = window.setInterval(() => void runSync(), 45_000);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.clearInterval(interval);
    };
  }, [ready, authState?.token, runSync]);

  const habits = useLiveQuery(() => db.habits.orderBy('order').toArray(), [], []);
  const logs = useLiveQuery(() => db.habitLogs.toArray(), [], []);
  const journalEntries = useLiveQuery(() => db.journalEntries.toArray(), [], []);
  const focusSessions = useLiveQuery(() => db.focusSessions.toArray(), [], []);
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const backgrounds = useLiveQuery(() => db.backgrounds.toArray(), [], []);
  const presets = useLiveQuery(() => db.backgroundPresets.toArray(), [], []);
  const settingsRecord = useLiveQuery(() => db.settings.get('app'), [], undefined);

  const settings: AppSettings = settingsRecord ?? DEFAULT_SETTINGS;
  const isDarkTheme =
    settings.theme === 'dark' || (settings.theme === 'auto' && prefersDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkTheme]);

  const todayKey = toLocalDateKey();
  const activeHabits = useMemo(() => habits.filter((h) => !h.isArchived), [habits]);
  const summary = useMemo(
    () => calculateDayCompletionSummary(todayKey, activeHabits, logs),
    [todayKey, activeHabits, logs]
  );
  const streak = useMemo(
    () => calculateOverallStreak(activeHabits, logs, todayKey),
    [activeHabits, logs, todayKey]
  );

  // Reminder polling every 30s
  useEffect(() => {
    if (!ready) return;
    const completedSet = new Set<string>();
    const habitMap = new Map(activeHabits.map((h) => [h.id, h]));
    for (const l of logs) {
      if (l.date !== todayKey) continue;
      const h = habitMap.get(l.habitId);
      if (h && isHabitLogCompleted(h, l)) completedSet.add(h.id);
    }
    checkAndTriggerDueReminders(activeHabits, settings, completedSet);
    const id = window.setInterval(() => {
      checkAndTriggerDueReminders(activeHabits, settings, completedSet);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [ready, activeHabits, logs, settings, todayKey]);

  const handleUpdateSettings = async (partial: Partial<AppSettings>) => {
    const current = (await db.settings.get('app')) ?? DEFAULT_SETTINGS;
    await db.settings.put({
      ...current,
      ...partial,
      id: 'app',
      updatedAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleCycleTheme = () => {
    const order: ThemeMode[] = ['auto', 'dark', 'light'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    void handleUpdateSettings({ theme: next });
  };

  const handleUpdateProgress = async (
    habit: Habit,
    value: number,
    completed: boolean,
    note?: string,
    dateKey: string = toLocalDateKey()
  ) => {
    const id = `${dateKey}__${habit.id}`;
    const existing = await db.habitLogs.get(id);
    await db.habitLogs.put({
      id,
      date: dateKey,
      habitId: habit.id,
      value,
      completed,
      note: note !== undefined ? note : existing?.note,
      updatedAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleSaveHabit = async (
    habitData: Omit<Habit, 'id' | 'createdAt' | 'order'>,
    existingId?: string
  ) => {
    const nowIso = new Date().toISOString();
    if (existingId) {
      const prev = await db.habits.get(existingId);
      if (prev) {
        await db.habits.put({ ...prev, ...habitData, updatedAt: nowIso });
        scheduleCloudSync();
        return;
      }
    }
    const maxOrder = habits.reduce((m, h) => Math.max(m, h.order), -1);
    await db.habits.put({
      ...habitData,
      id: `habit-${Date.now()}`,
      order: maxOrder + 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    scheduleCloudSync();
  };

  const handleDeleteHabit = async (id: string) => {
    recordDeletedId(id);
    await db.transaction('rw', [db.habits, db.habitLogs], async () => {
      const relatedLogs = await db.habitLogs.where('habitId').equals(id).toArray();
      relatedLogs.forEach((l) => recordDeletedId(l.id));
      await db.habits.delete(id);
      await db.habitLogs.where('habitId').equals(id).delete();
    });
    scheduleCloudSync();
  };

  const handleToggleArchiveHabit = async (habit: Habit) => {
    await db.habits.update(habit.id, {
      isArchived: !habit.isArchived,
      updatedAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleAddCategory = async (name: string, color: string) => {
    await db.categories.put({
      id: `cat-${Date.now()}`,
      name,
      color,
      isDefault: false,
      updatedAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleDeleteCategory = async (id: string) => {
    recordDeletedId(id);
    await db.categories.delete(id);
    scheduleCloudSync();
  };

  const handleSaveJournal = async (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => {
    await db.journalEntries.put({
      ...entry,
      id: `journal-${entry.date}`,
      updatedAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleLogFocusSession = async (session: Omit<FocusSession, 'id'>) => {
    await db.focusSessions.put({
      ...session,
      id: `focus-${Date.now()}`,
    });
    scheduleCloudSync();
  };

  const handleUploadBackground = async (item: BackgroundItem) => {
    await db.backgrounds.put(item);
  };

  const handleDeleteBackground = async (id: string) => {
    await db.backgrounds.delete(id);
  };

  const handleSavePreset = async (name: string, config: ActiveBackgroundConfig) => {
    await db.backgroundPresets.put({
      id: `preset-${Date.now()}`,
      name,
      config,
      createdAt: new Date().toISOString(),
    });
    scheduleCloudSync();
  };

  const handleDeletePreset = async (id: string) => {
    recordDeletedId(id);
    await db.backgroundPresets.delete(id);
    scheduleCloudSync();
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white gap-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-xl shadow-indigo-500/30"
        >
          <Compass className="w-7 h-7" />
        </motion.div>
        <p className="text-sm font-semibold tracking-wide text-slate-300">
          Preparing your LifeCraft workspace…
        </p>
      </div>
    );
  }

  return (
    <>
      <BackgroundStage
        config={settings.activeBackground}
        isDarkTheme={isDarkTheme}
        animationIntensity={settings.animationIntensity}
      />

      <AppShell
        activeSection={activeSection}
        onNavigate={(sec) => {
          if (sec !== 'focus') setFocusHabitId(undefined);
          setActiveSection(sec);
        }}
        discreetMode={settings.discreetMode}
        onToggleDiscreet={() => void handleUpdateSettings({ discreetMode: !settings.discreetMode })}
        theme={settings.theme}
        isDarkTheme={isDarkTheme}
        onCycleTheme={handleCycleTheme}
        currentStreak={streak.current}
        dailyProgressPercent={summary.percent}
        authUser={authState?.user ?? null}
        syncStatus={syncStatus}
        onOpenAuth={() => setAuthModalMode('signup')}
        onSyncNow={() => void runSync()}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={activeSection}
            initial={settings.animationIntensity === 'reduced' ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: settings.animationIntensity === 'reduced' ? 0 : 0.16 }}
          >
            {activeSection === 'dashboard' && (
              <DashboardPage
                habits={habits}
                logs={logs}
                focusSessions={focusSessions}
                settings={settings}
                onUpdateProgress={handleUpdateProgress}
                onNavigate={setActiveSection}
                onLaunchFocusWithHabit={(h) => {
                  setFocusHabitId(h.id);
                  setActiveSection('focus');
                }}
              />
            )}

            {activeSection === 'habits' && (
              <HabitsPage
                habits={habits}
                categories={categories}
                discreetMode={settings.discreetMode}
                animationIntensity={settings.animationIntensity}
                onSaveHabit={handleSaveHabit}
                onDeleteHabit={handleDeleteHabit}
                onToggleArchiveHabit={handleToggleArchiveHabit}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
              />
            )}

            {activeSection === 'calendar' && (
              <CalendarPage
                habits={habits}
                logs={logs}
                discreetMode={settings.discreetMode}
                animationIntensity={settings.animationIntensity}
                onUpdateProgress={handleUpdateProgress}
              />
            )}

            {activeSection === 'analytics' && (
              <AnalyticsPage
                habits={habits}
                logs={logs}
                discreetMode={settings.discreetMode}
                animationIntensity={settings.animationIntensity}
              />
            )}

            {activeSection === 'journal' && (
              <JournalPage
                entries={journalEntries}
                animationIntensity={settings.animationIntensity}
                onSaveEntry={handleSaveJournal}
              />
            )}

            {activeSection === 'focus' && (
              <FocusModePage
                habits={habits}
                logs={logs}
                focusSessions={focusSessions}
                settings={settings}
                initialHabitId={focusHabitId}
                onExit={() => {
                  setFocusHabitId(undefined);
                  setActiveSection('dashboard');
                }}
                onLogFocusSession={handleLogFocusSession}
                onUpdateProgress={handleUpdateProgress}
              />
            )}

            {activeSection === 'achievements' && (
              <AchievementsPage
                habits={habits}
                logs={logs}
                focusSessions={focusSessions}
                journalEntries={journalEntries}
                discreetMode={settings.discreetMode}
                animationIntensity={settings.animationIntensity}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsPage
                settings={settings}
                backgrounds={backgrounds}
                presets={presets}
                authUser={authState?.user ?? null}
                syncStatus={syncStatus}
                lastSyncedAt={lastSyncedAt}
                onOpenAuth={(m) => setAuthModalMode(m)}
                onSyncNow={() => runSync()}
                onSignOut={() => {
                  clearStoredAuth();
                  setAuthState(null);
                  setSyncStatus('idle');
                  setLastSyncedAt(null);
                }}
                onUpdateSettings={handleUpdateSettings}
                onUploadBackground={handleUploadBackground}
                onDeleteBackground={handleDeleteBackground}
                onSavePreset={handleSavePreset}
                onDeletePreset={handleDeletePreset}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={async (token, user) => {
            setAuthState({ token, user });
            if (!settings.userName) {
              await handleUpdateSettings({ userName: user.name });
            }
            await runSync(token);
          }}
        />
      )}
    </>
  );
}

export default App;
