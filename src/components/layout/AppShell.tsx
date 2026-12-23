import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookHeart,
  CalendarDays,
  Cloud,
  CloudOff,
  Compass,
  Eye,
  EyeOff,
  Flame,
  LayoutDashboard,
  ListChecks,
  LogIn,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { AuthUser, NavSection, ThemeMode } from '../../types/lifecraft';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  discreetMode: boolean;
  onToggleDiscreet: () => void;
  theme: ThemeMode;
  isDarkTheme: boolean;
  onCycleTheme: () => void;
  currentStreak: number;
  dailyProgressPercent: number;
  authUser: AuthUser | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onOpenAuth: () => void;
  onSyncNow: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'habits', label: 'My Habits', shortLabel: 'Habits', icon: ListChecks },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
  { id: 'journal', label: 'Daily Journal', shortLabel: 'Journal', icon: BookHeart },
  { id: 'focus', label: 'Focus Mode', shortLabel: 'Focus', icon: Timer },
  { id: 'achievements', label: 'Achievements', shortLabel: 'Badges', icon: Award },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  discreetMode,
  onToggleDiscreet,
  theme,
  isDarkTheme,
  onCycleTheme,
  currentStreak,
  dailyProgressPercent,
  authUser,
  syncStatus,
  onOpenAuth,
  onSyncNow,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fullscreen distraction-free Focus Mode hides standard navigation chrome
  if (activeSection === 'focus') {
    return <main className="min-h-screen w-full relative">{children}</main>;
  }

  const renderNavButtons = (onSelectExtra?: () => void) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = activeSection === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onNavigate(item.id);
            onSelectExtra?.();
          }}
          className={`group relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
            active
              ? 'text-white shadow-lg'
              : 'hover:bg-white/15 dark:hover:bg-white/10'
          }`}
          style={{ color: active ? '#ffffff' : 'var(--text-secondary)' }}
        >
          {active && (
            <motion.span
              layoutId="sidebar-active-pill"
              className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 shadow-[0_8px_24px_-4px_rgba(99,102,241,0.55)]"
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            />
          )}
          <Icon className="relative z-10 w-4 h-4 shrink-0" />
          <span className="relative z-10 truncate">{item.label}</span>
          {item.id === 'focus' && (
            <span className="relative z-10 ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
              Deep
            </span>
          )}
        </button>
      );
    });

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Floating Glass Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 shrink-0 p-4 sticky top-0 h-screen">
        <div className="glass-surface-strong rounded-3xl h-full flex flex-col p-4">
          <div className="flex items-center gap-3 px-2 pt-1 pb-5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                LifeCraft
              </h1>
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Personal Growth OS
              </p>
            </div>
          </div>

          <nav aria-label="Primary Navigation" className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {renderNavButtons()}
          </nav>

          {/* Bottom Live Status & Quick Controls */}
          <div className="mt-4 pt-4 border-t border-white/15 space-y-3">
            <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-3 border border-white/15 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Streak
                </span>
              </div>
              <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {currentStreak}d
              </span>
            </div>

            <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-3 border border-white/15">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Today
                </span>
                <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                  {dailyProgressPercent}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-400/20 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${dailyProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleDiscreet}
                title="Toggle discreet mode for sensitive habits"
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold glass-input hover:bg-white/20 transition cursor-pointer"
              >
                {discreetMode ? <EyeOff className="w-3.5 h-3.5 text-cyan-400" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{discreetMode ? 'Discreet' : 'Standard'}</span>
              </button>
              <button
                type="button"
                onClick={onCycleTheme}
                title={`Theme: ${theme}`}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold glass-input hover:bg-white/20 transition cursor-pointer capitalize"
              >
                {isDarkTheme ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
                <span>{theme}</span>
              </button>
            </div>

            {authUser ? (
              <div className="rounded-2xl bg-white/10 dark:bg-white/5 p-2.5 border border-white/15 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {authUser.name}
                  </p>
                  <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {syncStatus === 'syncing'
                      ? 'Syncing…'
                      : syncStatus === 'error'
                        ? 'Sync offline'
                        : 'Cloud synced'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSyncNow}
                  title="Sync now"
                  className="p-2 rounded-xl glass-input hover:bg-white/20 cursor-pointer shrink-0"
                  aria-label="Sync now"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-cyan-400 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500/85 to-cyan-500/85 hover:opacity-95 text-white text-xs font-bold shadow cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign Up / Sync Devices</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 px-4 pt-3 pb-2">
        <div className="glass-surface-strong rounded-2xl px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              LifeCraft
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={authUser ? onSyncNow : onOpenAuth}
              className="p-2 rounded-xl glass-input"
              aria-label={authUser ? 'Sync now' : 'Sign up or log in'}
            >
              {authUser ? (
                <Cloud className={`w-4 h-4 text-cyan-400 ${syncStatus === 'syncing' ? 'animate-pulse' : ''}`} />
              ) : (
                <CloudOff className="w-4 h-4 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleDiscreet}
              className="p-2 rounded-xl glass-input"
              aria-label="Toggle Discreet Mode"
            >
              {discreetMode ? <EyeOff className="w-4 h-4 text-cyan-400" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onCycleTheme}
              className="p-2 rounded-xl glass-input"
              aria-label="Switch Theme"
            >
              {isDarkTheme ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-xl glass-input"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-2 glass-surface-strong rounded-2xl p-3 space-y-1"
            >
              {renderNavButtons(() => setMobileMenuOpen(false))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-4 lg:py-7 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
        {children}
      </main>

      {/* Mobile Bottom Quick Bar */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 glass-surface-strong rounded-2xl px-2 py-1.5 flex items-center justify-around"
      >
        {(['dashboard', 'habits', 'calendar', 'journal', 'focus'] as NavSection[]).map((sec) => {
          const item = NAV_ITEMS.find((n) => n.id === sec)!;
          const Icon = item.icon;
          const active = activeSection === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => onNavigate(sec)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                active ? 'bg-indigo-500 text-white shadow' : ''
              }`}
              style={{ color: active ? '#fff' : 'var(--text-secondary)' }}
            >
              <Icon className="w-4 h-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
