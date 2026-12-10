import { CLASSIC_IMAGES, CLASSIC_PAGES } from '@/data/classics-pages';

import { loadJsonAsset } from './asset-json';
import { lemmaCandidates, normalizeWord } from './lemma';

// Büyük JSON dosyaları require ile yükleniyor: TypeScript'in 1,4 MB'lık metnin
// tipini çıkarmaya çalışmasını önlüyor.
const BOOKS_JSON = require('@/data/books.json') as Book[];
const CLASSICS_JSON = require('@/data/classics.json') as Book[];
const STORIES = require('@/data/stories.json') as Record<string, string[]>;
/** kitaplarda geçen ve seviye listesindeki kelimelerin kısa Türkçe anlamı (sözlükten) */
export const GLOSSARY = require('@/data/dict-short.json') as Record<string, string>;
/** lemmaCandidates'in çözemediği düzensiz çekimler (ör. eldest → old) */
const FORMS = require('@/data/dict-forms.json') as Record<string, string>;
export const CEFR = require('@/data/cefr.json') as Record<string, Level>;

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
  /** resimli klasik kitap */
  cls?: 1;
  /** dizi/derleme adı (ör. "Grimm Masalları") */
  col?: string;
  /** kütüphane rafı: resimli kitap, masal, çocuk klasiği, dünya klasiği */
  grp?: 'pic' | 'tale' | 'novel' | 'world';
  /** kapak resmi */
  cover?: PageImage;
  /** aynı eserin farklı seviyedeki baskıları bu kimliği paylaşır */
  work?: string;
};

export type PageImage = {
  /** resim anahtarı (CLASSIC_IMAGES içinde) */
  s: string;
  w: number;
  h: number;
  /** resim altyazısı */
  c?: string;
};

export type Page = {
  /** bölüm başlığı (yalnızca bölümün ilk sayfasında) */
  h?: string;
  t: string;
  img?: PageImage;
};

/** Resimli klasikler önce, kısa hikâyeler sonra. */
export const CLASSICS = CLASSICS_JSON;
export const STORY_BOOKS = BOOKS_JSON;
export const BOOKS = [...CLASSICS, ...STORY_BOOKS];
const BOOK_MAP = new Map(BOOKS.map((b) => [b.id, b]));

export const SOURCE_NAMES: Record<Book['src'], string> = {
  storyweaver: 'StoryWeaver (Pratham Books)',
  asp: 'African Storybook',
  gutenberg: 'Project Gutenberg',
};

export function getBook(id: string): Book | undefined {
  return BOOK_MAP.get(id);
}

/** Aynı eserin diğer seviyelerdeki baskıları (kolaydan zora). */
export function otherEditions(book: Book): Book[] {
  if (!book.work) return [];
  return BOOKS.filter((b) => b.work === book.work && b.id !== book.id).sort(
    (a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl),
  );
}

/** Kısa hikâyelerin sayfaları hemen hazırdır; klasiklerinki dosyadan yüklenir (null). */
export function storyPages(id: string): Page[] | null {
  if (CLASSIC_PAGES[id]) return null;
  return (STORIES[id] ?? []).map((t) => ({ t }));
}

const pageCache = new Map<string, Promise<Page[]>>();

/** Kitabın sayfaları (klasikler assets/kitap/*.book dosyalarından, bir kez yüklenir). */
export function loadPages(id: string): Promise<Page[]> {
  const ready = storyPages(id);
  if (ready) return Promise.resolve(ready);
  let p = pageCache.get(id);
  if (!p) {
    p = loadJsonAsset<Page[]>(CLASSIC_PAGES[id]).catch((e) => {
      pageCache.delete(id);
      throw e;
    });
    pageCache.set(id, p);
  }
  return p;
}

/** expo-image için resim kaynağı (resimler uygulamayla birlikte paketlenir) */
export function imageSource(img: PageImage): number | undefined {
  return CLASSIC_IMAGES[img.s];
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
  const cands = [...(FORMS[word] ? [FORMS[word]] : []), ...lemmaCandidates(raw)];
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
  // önce paragraflara, sonra cümlelere böl (örnek cümle paragraf sınırını aşmasın)
  const sentences = pageText.split(/\n+/).flatMap((para) => para.match(/[^.!?]+[.!?]*["'”’]?/g) ?? [para]);
  const needle = raw.toLowerCase();
  const found = sentences.find((s) =>
    s
      .toLowerCase()
      .split(/[^a-z'’]+/)
      .includes(needle),
  );
  return (found ?? pageText).trim();
}
