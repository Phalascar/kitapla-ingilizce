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
  ['Kıpır seni bekliyor 🐛', 'Günün dersi hazır: 5 yeni kelime, cümle kurma ve konuşma. 5 dakika yeter!'],
  ['Serin yanmasın 🔥', 'Bugünkü dersi bitir, serini bir gün daha uzat. Hadi başlayalım!'],
  ['Yeni kelimeler geldi 🌱', 'Kelime Kulesi’nde seni yeni kelimeler bekliyor. Bilmediğini sana öğretirim.'],
  ['Konuşma zamanı 🗣️', 'Bugün birkaç cümleyi sesli söyleyelim. Günün dersi seni bekliyor!'],
  ['İngilizce molası ☕', 'Kısa bir ders: kelimeler, cümle kurma ve dinleme. Hadi gel!'],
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
export async function syncReminders(
  settings: Pick<Settings, 'reminder' | 'hour' | 'minute' | 'grammarDay'>,
  todayCompleted: boolean,
): Promise<void> {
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
      ? ['Bugün gramer günü ✍️', 'Gramer Yolu’nda yeni bir durak seni bekliyor. Önce günün dersini yap, sonra yeni konuya geç!']
      : MESSAGES[hashString(at.toDateString()) % MESSAGES.length];
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
    });
  }
}
