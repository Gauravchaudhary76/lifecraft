import type { AppSettings, Habit } from '../types/lifecraft';

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function getNotificationSupportStatus(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function sendLocalNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body });
  } catch {
    // ignore environments blocking direct Notification constructor
  }
}

export function checkAndTriggerDueReminders(
  habits: Habit[],
  settings: AppSettings | undefined,
  completedHabitIds: Set<string>,
  now: Date = new Date()
): void {
  if (!settings?.notificationsEnabled) return;
  if (getNotificationSupportStatus() !== 'granted') return;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHHMM = `${hh}:${mm}`;
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  for (const h of habits) {
    if (h.isArchived || !h.reminderEnabled || !h.reminderTime) continue;
    if (h.reminderTime !== currentHHMM) continue;
    if (completedHabitIds.has(h.id)) continue;

    const dedupeKey = `lifecraft_notified_${dateKey}_${h.id}_${currentHHMM}`;
    if (sessionStorage.getItem(dedupeKey)) continue;
    sessionStorage.setItem(dedupeKey, '1');

    const title =
      settings.discreetMode && h.isSensitive
        ? h.discreetAlias || 'Daily Focus Check-In'
        : h.name;
    sendLocalNotification('LifeCraft Reminder', `Time for: ${title}`);
  }

  if (settings.dailyReminderTime && settings.dailyReminderTime === currentHHMM) {
    const journalKey = `lifecraft_notified_journal_${dateKey}_${currentHHMM}`;
    if (!sessionStorage.getItem(journalKey)) {
      sessionStorage.setItem(journalKey, '1');
      sendLocalNotification(
        'Evening Reflection',
        'Take 3 minutes in Daily Journal to review your wins and lessons.'
      );
    }
  }
}
