// Günlük görevler: her gün tarihe göre seçilir; haftada bir gün "gramer günü".
import type { Href } from 'expo-router';

import { hashString } from './seed';
import { ROUTES } from '@/lib/routes';

/** DayStats içindeki sayaçlar */
export type QuestKey = 'pages' | 'words' | 'reviews' | 'games' | 'grammar' | 'lessons' | 'toefl' | 'path';

export type QuestInfo = { icon: string; label: string; goal: number; href: Href };

export const QUESTS: Record<QuestKey, QuestInfo> = {
  pages: { icon: '📖', label: '5 sayfa oku', goal: 5, href: '/library' },
  words: { icon: '➕', label: 'Defterine 3 kelime ekle', goal: 3, href: '/library' },
  reviews: { icon: '🧠', label: '5 kelime tekrar et', goal: 5, href: '/review' },
  games: { icon: '🎮', label: 'Bir kelime oyunu oyna', goal: 1, href: '/games' },
  grammar: { icon: '✍️', label: 'Gramer hatırlatma: 5 soru çöz', goal: 5, href: '/grammar/review' },
  lessons: { icon: '📘', label: 'Bugünün gramer dersini bitir', goal: 1, href: ROUTES.grammar },
  toefl: { icon: '🎓', label: 'Bir TOEFL alıştırması yap', goal: 1, href: ROUTES.toefl },
  path: { icon: '🗺️', label: 'Yol’da bir ders bitir', goal: 1, href: '/' },
};

export const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

export function isGrammarDay(grammarDay: number, d = new Date()): boolean {
  return d.getDay() === grammarDay;
}

/**
 * O günün görevleri. Gramer gününde yeni ders; diğer günlerde öğrenilen gramer
 * hatırlatma sorularıyla tekrar edilir, bir görev de her gün değişir.
 */
export function pickQuests(opts: { date: string; grammarDay: number; deckSize: number; lessonsDone: number; kid?: boolean }): QuestKey[] {
  const [y, m, d] = opts.date.split('-').map(Number);
  const day = new Date(y, m - 1, d);
  const q: QuestKey[] = ['pages', opts.deckSize >= 5 ? 'reviews' : 'words'];
  if (isGrammarDay(opts.grammarDay, day)) {
    q.push('lessons');
    return q;
  }
  if (opts.lessonsDone > 0) q.push('grammar');
  // çocuk modunda TOEFL görevi çıkmaz
  const extras: QuestKey[] = opts.kid ? ['games', 'path'] : ['games', 'path', 'toefl'];
  q.push(extras[hashString(opts.date) % extras.length]);
  return q;
}
