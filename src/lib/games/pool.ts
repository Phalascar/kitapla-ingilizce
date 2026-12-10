// Oyunların kelime havuzu: kullanıcının defterindeki kelimeler + seviyesine uygun sözlük kelimeleri.
import { CEFR, GLOSSARY, LEVELS, type Level } from '@/lib/data';
import type { Card } from '@/lib/srs';

export type PoolWord = {
  /** İngilizce kelime (küçük harf, yalnızca a-z) */
  w: string;
  /** kısa Türkçe anlamı */
  tr: string;
  lvl: Level | null;
  /** kullanıcının defterinde mi */
  mine: boolean;
};

// tek başına oyun sorusu olamayacak dilbilgisi kelimeleri
const STOP = new Set(
  'the a an and or but to of in on at by for with from as is am are was were be been being do does did have has had this that these those it its he she they we you i me him her them us my your his our their there here than then so if not no yes too very also just'.split(
    ' ',
  ),
);

/** "uçmak; sinek" → "uçmak", "olmak (am/is/are)" → "olmak" */
export function shortMeaning(meaning: string): string {
  let m = meaning.split(';')[0].split(',')[0].trim();
  if (m.length > 22) m = m.replace(/\s*\([^)]*\)/g, '').trim();
  return m;
}

const rank = (l: Level | null | undefined) => (l ? LEVELS.indexOf(l) : 3);

/**
 * Oyun kelime havuzu. Defterdeki kelimeler her zaman dahil; sözlükten
 * kullanıcının seviyesine kadar olan kelimeler eklenir.
 */
export function wordPool(level: Level | null, deck: Record<string, Card>): PoolWord[] {
  const max = rank(level ?? 'A1');
  const seen = new Set<string>();
  const out: PoolWord[] = [];
  const push = (w: string, meaning: string, mine: boolean) => {
    if (seen.has(w) || STOP.has(w) || !/^[a-z]{3,10}$/.test(w)) return;
    const tr = shortMeaning(meaning);
    if (!tr || /^[-(]/.test(tr) || tr.length > 28) return;
    seen.add(w);
    out.push({ w, tr, lvl: CEFR[w] ?? null, mine });
  };
  for (const card of Object.values(deck)) push(card.lemma, card.meaning, true);
  for (const [w, meaning] of Object.entries(GLOSSARY)) {
    // seviyesi bilinmeyen (seyrek) kelimeler oyunlara girmez
    if (CEFR[w] && rank(CEFR[w]) <= max) push(w, meaning, false);
  }
  return out;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Havuzdan n kelime seçer; defterdeki kelimelere öncelik verir (en fazla yarısı)
 * ve aynı Türkçe anlamı taşıyan iki kelimeyi birlikte seçmez.
 */
export function pickWords(pool: PoolWord[], n: number, filter: (p: PoolWord) => boolean = () => true): PoolWord[] {
  const ok = pool.filter(filter);
  const mine = shuffle(ok.filter((p) => p.mine)).slice(0, Math.ceil(n / 2));
  const rest = shuffle(ok.filter((p) => !p.mine));
  const out: PoolWord[] = [];
  const meanings = new Set<string>();
  for (const p of [...mine, ...rest]) {
    if (out.length >= n) break;
    if (meanings.has(p.tr)) continue;
    meanings.add(p.tr);
    out.push(p);
  }
  return shuffle(out);
}

/** Bir kelime için yanlış şıklar (farklı anlamlı kelimeler). */
export function distractors(pool: PoolWord[], answer: PoolWord, n = 3): PoolWord[] {
  return pickWords(pool, n, (p) => p.w !== answer.w && p.tr !== answer.tr);
}

/** Oyunun başından bu yana geçen saniye */
export function secondsSince(startedAt: number): number {
  return Math.round((Date.now() - startedAt) / 1000);
}
