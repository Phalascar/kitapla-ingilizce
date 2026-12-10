// Günlük hatırlatma bildirimleri (telefonda yerel bildirim, internet gerekmez).
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { isGrammarDay } from './quests';
import { hashString } from './seed';
import type { Settings } from './store';

const CHANNEL = 'daily-reminder';
const DAYS_AHEAD = 7;

export const REMINDERS_SUPPORTED = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const MESSAGES = [
  ['Hadi gel! 📚', 'Günlük görevlerin seni bekliyor. 5 sayfa okuyup serini koru.'],
  ['Serin yanmasın 🔥', 'Bugünkü görevleri bitirmek 10 dakika sürer. Hadi başlayalım!'],
  ['Bir kelime daha 💡', 'Kitabında yeni kelimeler var. Gel, birkaç tane deftere ekle.'],
  ['Bugünün oyunu hazır 🎮', 'Günün Beş Harf bulmacası seni bekliyor. Görevlerini de unutma!'],
  ['İngilizce molası ☕', 'Kısa bir okuma ve birkaç tekrar: günlük görevlerini tamamla.'],
];

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Günlük hatırlatma',
      importance: AndroidImportance.DEFAULT,
    });
  }
}

/** İzin ister; verildiyse true. */
export async function requestReminderPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Önümüzdeki günler için hatırlatmaları yeniden kurar. Bugünün görevleri
 * bittiyse bugünkü hatırlatma atlanır; gramer gününde özel mesaj gider.
 */
export async function syncReminders(settings: Settings, todayCompleted: boolean): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.reminder) return;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return;
  await ensureChannel();
  const now = new Date();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, settings.hour, settings.minute);
    if (at.getTime() <= now.getTime() || (i === 0 && todayCompleted)) continue;
    const [title, body] = isGrammarDay(settings.grammarDay, at)
      ? ['Bugün gramer günü ✍️', 'Yeni bir gramer konusu ve soruları seni bekliyor. Hadi gel, günlük görevlerini yap!']
      : MESSAGES[hashString(at.toDateString()) % MESSAGES.length];
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    });
  }
}
