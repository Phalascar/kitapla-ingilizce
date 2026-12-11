// Kelime Kulesi: seviye seviye kelime listeleri (scripts/build-vocab.mts üretir).
// Kelime şıklarla sorulur; bilmiyorsan "Bilmiyorum, öğret" dersin, kelime öğretilir
// ve aralıklı tekrarla yeniden karşına çıkar.
import { PICTURES } from '@/data/pictures';
import type { Level } from './data';
import { seededShuffle } from './seed';

/** A1–B2: kelime katları · PV: phrasal verb'ler · ID: deyimler */
export type TierId = 'A1' | 'A2' | 'B1' | 'B2' | 'PV' | 'ID';
export type WordTierId = 'A1' | 'A2' | 'B1' | 'B2';

export type VWord = {
  w: string;
  /** kısa Türkçe anlam (şıklarda) */
  tr: string;
  /** öğretirken gösterilen birkaç anlam */
  more: string;
  /** tür: n, v, adj … */
  pos: string;
  /** kelimenin CEFR seviyesi */
  lvl: Level;
  /** kitaplardan (ya da sözlükten) örnek cümle */
  ex: string;
  tier: TierId;
  /** kat içindeki sırası */
  i: number;
};

type Raw = [string, string, string, string, string];
const RAW = {
  ...(require('@/data/vocab.json') as Record<WordTierId, Raw[]>),
  ...(require('@/data/phrases.json') as Record<'PV' | 'ID', Raw[]>),
} as Record<TierId, Raw[]>;

export type TierInfo = { id: TierId; name: string; en: string; emoji: string; color: string };

/** Seviye seviye kelime katları */
export const TIERS: (TierInfo & { id: WordTierId })[] = [
  { id: 'A1', name: 'Başlangıç', en: 'Beginner', emoji: '🐣', color: '#1FB574' },
  { id: 'A2', name: 'Temel', en: 'Elementary', emoji: '🚲', color: '#14A8B8' },
  { id: 'B1', name: 'Orta', en: 'Intermediate', emoji: '🚀', color: '#2F7BFF' },
  { id: 'B2', name: 'Orta üstü', en: 'Upper-Intermediate', emoji: '🏔️', color: '#8A4DFF' },
];

/** Kalıplar: phrasal verb'ler ve deyimler */
export const PHRASE_TIERS: TierInfo[] = [
  { id: 'PV', name: 'Phrasal verb’ler', en: 'give up, look after…', emoji: '🧲', color: '#FF7A1A' },
  { id: 'ID', name: 'Deyimler', en: 'a piece of cake…', emoji: '🎭', color: '#E8459B' },
];

export const ALL_TIERS: TierInfo[] = [...TIERS, ...PHRASE_TIERS];
export const tierInfo = (id: TierId) => ALL_TIERS.find((t) => t.id === id) ?? TIERS[0];

export const TIER_WORDS: Record<TierId, VWord[]> = Object.fromEntries(
  ALL_TIERS.map(({ id }) => [
    id,
    RAW[id].map(([w, tr, pos, lvl, ex], i) => {
      const [short, more] = tr.split('|');
      return { w, tr: short, more: more ?? short, pos, lvl: lvl as Level, ex, tier: id, i };
    }),
  ]),
) as Record<TierId, VWord[]>;

const BY_WORD = new Map<string, VWord>();
for (const t of ALL_TIERS) for (const v of TIER_WORDS[t.id]) if (!BY_WORD.has(v.w)) BY_WORD.set(v.w, v);
export const getVWord = (w: string) => BY_WORD.get(w);

/** bir setteki kelime sayısı (haritadaki bir durak) */
export const SET_SIZE = 20;
/** bir bölümdeki set sayısı (haritada bir başlık) */
export const SETS_PER_UNIT = 5;

export function setCount(tier: TierId): number {
  return Math.ceil(TIER_WORDS[tier].length / SET_SIZE);
}
export function setWords(tier: TierId, set: number): VWord[] {
  return TIER_WORDS[tier].slice(set * SET_SIZE, (set + 1) * SET_SIZE);
}

/** Kullanıcının seviyesine göre başlangıç katı */
export function tierForLevel(level: Level | null): WordTierId {
  if (level === 'A2') return 'A2';
  if (level === 'B1') return 'B1';
  if (level === 'B2' || level === 'C1' || level === 'C2') return 'B2';
  return 'A1';
}

// ---------- ilerleme ----------

/**
 * k: ilk görüşte bildi · l: öğretildi, tekrar ediliyor · m: tam öğrenildi
 * box: 1–5 tekrar kutusu, due: sıradaki tekrar zamanı
 */
export type VocabProgress = { s: 'k' | 'l' | 'm'; box: number; due: number; miss: number; at: number };

const MIN = 60_000;
const DAY = 86_400_000;
const BOX_DAYS = [0, 1, 2, 4, 8, 16];

export type VocabOutcome = 'known' | 'learned' | 'correct' | 'wrong';

/** Bir cevaptan sonra kelimenin yeni durumu. */
export function nextProgress(prev: VocabProgress | undefined, outcome: VocabOutcome, now = Date.now()): VocabProgress {
  if (outcome === 'known') return { s: 'k', box: 4, due: now + 10 * DAY, miss: 0, at: prev?.at ?? now };
  if (outcome === 'learned') return { s: 'l', box: 1, due: now + DAY, miss: prev?.miss ?? 0, at: prev?.at ?? now };
  if (outcome === 'wrong') return { s: 'l', box: 1, due: now + 10 * MIN, miss: (prev?.miss ?? 0) + 1, at: prev?.at ?? now };
  // doğru tekrar: kutu ilerler, beşinci kutudan sonra kelime öğrenilmiş sayılır
  const box = Math.min(5, (prev?.box ?? 0) + 1);
  return { s: box >= 5 ? 'm' : 'l', box, due: now + BOX_DAYS[box] * DAY, miss: prev?.miss ?? 0, at: prev?.at ?? now };
}

export function tierStats(tier: TierId, p: Record<string, VocabProgress>) {
  let seen = 0;
  let mastered = 0;
  for (const v of TIER_WORDS[tier]) {
    const x = p[v.w];
    if (!x) continue;
    seen++;
    if (x.s !== 'l') mastered++;
  }
  return { seen, mastered, total: TIER_WORDS[tier].length };
}

export function setStats(tier: TierId, set: number, p: Record<string, VocabProgress>) {
  const words = setWords(tier, set);
  return { seen: words.filter((v) => p[v.w]).length, total: words.length };
}

/** Katta henüz görülmemiş ilk kelimenin seti (hepsi bittiyse -1) */
export function currentSet(tier: TierId, p: Record<string, VocabProgress>): number {
  const idx = TIER_WORDS[tier].findIndex((v) => !p[v.w]);
  return idx < 0 ? -1 : Math.floor(idx / SET_SIZE);
}

/** Sıradaki yeni kelimeler: önce verilen setten, yoksa kattaki ilk görülmemişlerden. */
export function newWords(tier: TierId, p: Record<string, VocabProgress>, n: number, set?: number): VWord[] {
  const list = set !== undefined ? setWords(tier, set) : TIER_WORDS[tier];
  const out = list.filter((v) => !p[v.w]).slice(0, n);
  if (out.length >= n || set !== undefined) return out;
  // kat bittiyse bir üst kata geç (yalnızca kelime katlarında)
  const at = TIERS.findIndex((t) => t.id === tier);
  const next = at >= 0 ? TIERS[at + 1] : undefined;
  return next ? [...out, ...newWords(next.id, p, n - out.length)] : out;
}

/** Tekrar zamanı gelen kelimeler (önce en gecikmiş olanlar). */
export function dueWords(p: Record<string, VocabProgress>, n: number, now = Date.now()): VWord[] {
  return Object.entries(p)
    .filter(([, x]) => x.s !== 'm' && x.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, n)
    .map(([w]) => getVWord(w))
    .filter((v): v is VWord => !!v);
}

export function dueCount(p: Record<string, VocabProgress>, now = Date.now()): number {
  let n = 0;
  for (const x of Object.values(p)) if (x.s !== 'm' && x.due <= now) n++;
  return n;
}

/** Bir setin bütün kelimeleri (tekrar için): öğrenilmemiş olanlar önce */
export function setReviewWords(tier: TierId, set: number, p: Record<string, VocabProgress>, n: number): VWord[] {
  const words = setWords(tier, set).filter((v) => p[v.w]);
  return [...words].sort((a, b) => (p[a.w].box ?? 0) - (p[b.w].box ?? 0)).slice(0, n);
}

// ---------- şıklar ----------

const senses = (v: VWord) => v.more.split(/,\s*/).map((x) => x.trim().toLocaleLowerCase('tr'));
const stem = (s: string) => s.toLocaleLowerCase('tr').replace(/\s*\(.*$/, '').slice(0, 4);

/** İki kelimenin anlamları birbirine karışabilir mi (ör. in = içinde, into = içine)? */
function confusable(a: VWord, b: VWord): boolean {
  if (a.tr === b.tr) return true;
  const sa = senses(a);
  const sb = senses(b);
  if (sa.some((x) => sb.includes(x))) return true;
  return stem(a.tr) === stem(b.tr);
}

/** Aynı kattan, mümkünse aynı türden, anlamı karışmayacak üç yanlış şık. */
export function distractors(word: VWord, seed: string, n = 3): VWord[] {
  const pool = TIER_WORDS[word.tier];
  const near = pool.slice(Math.max(0, word.i - 150), word.i + 150);
  const same = near.filter((v) => v.pos === word.pos && v.w !== word.w);
  const other = near.filter((v) => v.pos !== word.pos && v.w !== word.w);
  const out: VWord[] = [];
  for (const v of [...seededShuffle(same, seed), ...seededShuffle(other, `${seed}-o`)]) {
    if (out.length >= n) break;
    if (confusable(v, word) || out.some((o) => confusable(o, v))) continue;
    out.push(v);
  }
  return out;
}

// ---------- resimli kelimeler ----------

/** Kelimenin resmi (emoji), varsa */
export const picture = (w: string): string | undefined => PICTURES[w];

/** Resmi olan kelimeler: önce A1, sonra A2 */
export const PICTURE_WORDS: VWord[] = (['A1', 'A2'] as const).flatMap((t) => TIER_WORDS[t].filter((v) => PICTURES[v.w]));

/** Çocuk modu: önce resimli (somut) yeni kelimeler, bitince seviyedeki diğerleri */
export function newPictureWords(tier: TierId, p: Record<string, VocabProgress>, n: number): VWord[] {
  const pics = PICTURE_WORDS.filter((v) => !p[v.w]).slice(0, n);
  if (pics.length >= n) return pics;
  const rest = newWords(tier, p, n + pics.length).filter((v) => !pics.includes(v));
  return [...pics, ...rest.slice(0, n - pics.length)];
}

/** Resimli soru için başka resimler (aynı resim ya da aynı kelime gelmez) */
export function pictureDistractors(word: VWord, seed: string, n = 3): VWord[] {
  const used = new Set([PICTURES[word.w]]);
  const out: VWord[] = [];
  for (const v of seededShuffle(PICTURE_WORDS, seed)) {
    if (out.length >= n) break;
    const e = PICTURES[v.w];
    if (v.w === word.w || used.has(e) || confusable(v, word)) continue;
    used.add(e);
    out.push(v);
  }
  return out;
}

export const POS_TR: Record<string, string> = {
  n: 'isim',
  v: 'fiil',
  adj: 'sıfat',
  adv: 'zarf',
  prep: 'edat',
  conj: 'bağlaç',
  pron: 'zamir',
  det: 'belirleyici',
  int: 'ünlem',
  num: 'sayı',
  pv: 'phrasal verb',
  idiom: 'deyim',
};
