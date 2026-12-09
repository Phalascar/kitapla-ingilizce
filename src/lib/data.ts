import { lemmaCandidates, normalizeWord } from './lemma';

// Büyük JSON dosyaları require ile yükleniyor: TypeScript'in 1,4 MB'lık metnin
// tipini çıkarmaya çalışmasını önlüyor.
const BOOKS_JSON = require('@/data/books.json') as Book[];
const STORIES = require('@/data/stories.json') as Record<string, string[]>;
const GLOSSARY = require('@/data/glossary.json') as Record<string, string>;
const CEFR = require('@/data/cefr.json') as Record<string, Level>;

export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const READABLE_LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2'];

export type Book = {
  id: string;
  /** başlık */
  t: string;
  lvl: Level;
  src: 'storyweaver' | 'asp' | 'gutenberg';
  /** kelime sayısı */
  w?: number;
  /** sayfa sayısı */
  p?: number;
  /** yazar */
  by?: string;
  /** çizer */
  il?: string;
  /** çevirmen */
  tr?: string;
  lic: string;
  url?: string;
  /** okumadan önce öğretilecek kelimeler */
  pre?: string[];
  /** henüz okunamayan (Gutenberg klasikleri) */
  locked?: boolean;
};

export const BOOKS = BOOKS_JSON;
const BOOK_MAP = new Map(BOOKS.map((b) => [b.id, b]));

export const SOURCE_NAMES: Record<Book['src'], string> = {
  storyweaver: 'StoryWeaver (Pratham Books)',
  asp: 'African Storybook',
  gutenberg: 'Project Gutenberg',
};

export function getBook(id: string): Book | undefined {
  return BOOK_MAP.get(id);
}

export function getPages(id: string): string[] {
  return STORIES[id] ?? [];
}

export type WordInfo = {
  /** metindeki hali, küçük harf */
  word: string;
  /** sözlük kökü (went → go) */
  lemma: string;
  meaning: string | null;
  level: Level | null;
};

export function lookupWord(raw: string): WordInfo {
  const word = normalizeWord(raw);
  const cands = lemmaCandidates(raw);
  const lemma = cands.find((c) => GLOSSARY[c] !== undefined);
  if (lemma) return { word, lemma, meaning: GLOSSARY[lemma], level: CEFR[lemma] ?? null };
  const leveled = cands.find((c) => CEFR[c] !== undefined);
  return {
    word,
    lemma: leveled ?? cands[0] ?? word,
    meaning: null,
    level: leveled ? CEFR[leveled] : null,
  };
}

/** Bir kelimeyi içeren cümleyi sayfadan çıkarır (örnek cümle olarak). */
export function sentenceWith(pageText: string, raw: string): string {
  const sentences = pageText.match(/[^.!?]+[.!?]*["'”’]?/g) ?? [pageText];
  const needle = raw.toLowerCase();
  const found = sentences.find((s) =>
    s
      .toLowerCase()
      .split(/[^a-z'’]+/)
      .includes(needle),
  );
  return (found ?? pageText).trim();
}
