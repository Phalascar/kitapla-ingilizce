// "Cümle Kur" oyunu için kütüphanedeki kısa kitaplardan sade cümleler.
import { BOOKS, LEVELS, type Level } from '@/lib/data';

const STORIES = require('@/data/stories.json') as Record<string, string[]>;

export type GameSentence = { s: string; words: string[]; book: string };

const cache = new Map<string, GameSentence[]>();

/** Seviyeye (ve altına) uygun, 5–9 kelimelik, tırnaksız cümleler. */
export function sentencesFor(level: Level | null): GameSentence[] {
  const max = LEVELS.indexOf(level ?? 'A1');
  const key = String(max);
  const hit = cache.get(key);
  if (hit) return hit;
  const out: GameSentence[] = [];
  const seen = new Set<string>();
  for (const b of BOOKS) {
    if (b.cls || LEVELS.indexOf(b.lvl) > Math.max(1, max)) continue;
    for (const page of STORIES[b.id] ?? []) {
      for (let s of page.split(/(?<=[.!?])\s+/)) {
        s = s.trim();
        if (!/^[A-Z][A-Za-z ,']+[.!?]$/.test(s) || /\s{2}|,,/.test(s)) continue;
        const words = s.replace(/[.!?]$/, '').split(/\s+/);
        if (words.length < 5 || words.length > 9 || seen.has(s)) continue;
        seen.add(s);
        out.push({ s, words, book: b.id });
      }
    }
  }
  cache.set(key, out);
  return out;
}
