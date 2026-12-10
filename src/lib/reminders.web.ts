// Web'de yerel bildirim yok: hatırlatmalar telefonda çalışır.
import type { Settings } from './store';

export const REMINDERS_SUPPORTED = false;

export async function requestReminderPermission(): Promise<boolean> {
  return false;
}

export async function syncReminders(_settings: Settings, _todayCompleted: boolean): Promise<void> {}
