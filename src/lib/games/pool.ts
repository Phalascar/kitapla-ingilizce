// Oyunların kelime havuzu: seçilen seviyenin Kelime Kulesi listesi + kullanıcının
// defterindeki ve Kelime Kulesi'nde öğrendiği kelimeler (bunlara öncelik verilir).
import { CEFR, GLOSSARY, type Level } from '@/lib/data';
import { newCard, type Card } from '@/lib/srs';
import type { AppState } from '@/lib/store';
import { getVWord, TIER_WORDS, TIERS, tierForLevel, type VocabProgress } from '@/lib/vocab';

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

/** Oyunların seviyesi: ayarlardan seçilen ya da kullanıcının kendi seviyesi */
export function playLevel(s: Pick<AppState, 'level' | 'settings'>): Level {
  return s.settings.gameLevel ?? s.level ?? 'A1';
}

/**
 * Oyunlara öncelikli girecek kelimeler: defterdekiler ve Kelime Kulesi'nde
 * öğrenilenler (en yeniler önce, en fazla 300).
 */
export function playDeck(s: Pick<AppState, 'words' | 'vocab'>): Record<string, Card> {
  const out: Record<string, Card> = {};
  const learned = Object.entries(s.vocab as Record<string, VocabProgress>)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, 300);
  for (const [w] of learned) {
    const v = getVWord(w);
    if (v) out[w] = newCard(w, v.tr);
  }
  return { ...out, ...s.words };
}

const baseCache = new Map<string, PoolWord[]>();

/** Seviyenin kendi kelime listesi (Kelime Kulesi katı; C1/C2 için sözlüğün ileri kelimeleri) */
function levelWords(level: Level): PoolWord[] {
  const hit = baseCache.get(level);
  if (hit) return hit;
  const out: PoolWord[] = [];
  const seen = new Set<string>();
  const push = (w: string, meaning: string, lvl: Level | null) => {
    if (seen.has(w) || STOP.has(w) || !/^[a-z]{3,10}$/.test(w)) return;
    const tr = shortMeaning(meaning);
    if (!tr || /^[-(]/.test(tr) || tr.length > 28) return;
    seen.add(w);
    out.push({ w, tr, lvl, mine: false });
  };
  if (level === 'C1' || level === 'C2') {
    for (const [w, meaning] of Object.entries(GLOSSARY)) if (CEFR[w] === 'C1' || CEFR[w] === 'C2') push(w, meaning, CEFR[w]);
  }
  const tier = tierForLevel(level);
  for (const v of TIER_WORDS[tier]) push(v.w, v.tr, v.lvl);
  // liste kısa kalırsa (ör. yalnız 3–10 harfli kelimeler) bir alt kattan tamamla
  const below = TIERS[TIERS.findIndex((t) => t.id === tier) - 1];
  if (out.length < 300 && below) for (const v of TIER_WORDS[below.id]) push(v.w, v.tr, v.lvl);
  baseCache.set(level, out);
  return out;
}

/**
 * Oyun kelime havuzu: seçilen seviyenin kelimeleri. Defterdeki ve Kelime
 * Kulesi'nde öğrenilen kelimeler "mine" olarak işaretlenir ve önce seçilir.
 */
export function wordPool(level: Level | null, deck: Record<string, Card>): PoolWord[] {
  const out: PoolWord[] = [];
  const seen = new Set<string>();
  for (const card of Object.values(deck)) {
    const w = card.lemma;
    if (seen.has(w) || STOP.has(w) || !/^[a-z]{3,10}$/.test(w)) continue;
    const tr = shortMeaning(card.meaning);
    if (!tr || /^[-(]/.test(tr) || tr.length > 28) continue;
    seen.add(w);
    out.push({ w, tr, lvl: CEFR[w] ?? null, mine: true });
  }
  for (const p of levelWords(level ?? 'A1')) if (!seen.has(p.w)) out.push(p);
  return out;
}

/** Seviyenin oyun listesindeki kelime sayısı */
export function levelWordCount(level: Level): number {
  return levelWords(level).length;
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
