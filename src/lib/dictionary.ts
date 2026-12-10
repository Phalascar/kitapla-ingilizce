// Çevrimdışı İngilizce–Türkçe sözlük (scripts/build-dictionary.mts üretir).
// Ayrıntılı maddeler uygulama paketine gömülmez: assets/sozluk/*.dict dosyalarından
// gerektiğinde yüklenir ve bellekte tutulur.
import { useEffect, useState } from 'react';

import { DICT_CHUNKS, DICT_INDEX, DICT_TR } from '@/data/dict-chunks';

import type { Level } from './data';
import { loadJsonAsset } from './asset-json';
import { lemmaCandidates, normalizeWord } from './lemma';

export type DictPos = 'n' | 'v' | 'adj' | 'adv' | 'prep' | 'conj' | 'pron' | 'det' | 'int' | 'num' | 'phr';

export type DictSense = {
  t: DictPos;
  /** Türkçe anlamlar */
  tr: string[];
  /** İngilizce tanımlar */
  en?: string[];
  /** çekimler: 3, ing, past, pp, pl, cmp, sup */
  f?: Record<string, string>;
};

export type DictEntry = {
  w: string;
  /** IPA telaffuz */
  i?: string;
  l?: Level;
  p: DictSense[];
  /** eş anlamlılar */
  s?: string[];
  /** zıt anlamlılar */
  a?: string[];
  /** kelime ailesi: [tür, kelime] */
  fm?: [DictPos, string][];
  /** örnek cümleler */
  x?: string[];
};

type DictIndex = {
  /** sıralı madde başlıkları */
  w: string[];
  /** kısa Türkçe anlam */
  s: string[];
  /** CEFR seviyesi (1=A1 … 6=C2, 0=yok) */
  l: number[];
  /** çekimli biçim → kök */
  f: Record<string, string>;
  /** ilk iki harf → parça numarası */
  c: Record<string, number>;
};

export const POS_LABEL: Record<DictPos, string> = {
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
  phr: 'kalıp',
};

export const FORM_LABEL: Record<string, string> = {
  '3': 'he/she/it',
  ing: '-ing hali',
  past: 'geçmiş (V2)',
  pp: 'V3 (past participle)',
  pl: 'çoğul',
  cmp: 'daha … (comparative)',
  sup: 'en … (superlative)',
};

const LEVEL_NAMES: (Level | undefined)[] = [undefined, 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// ---------- dosya yükleme ----------

const loadJson = loadJsonAsset;

let indexPromise: Promise<DictIndex> | null = null;
let trPromise: Promise<Record<string, number[]>> | null = null;
const chunkPromises = new Map<number, Promise<Record<string, DictEntry>>>();

function loadIndex(): Promise<DictIndex> {
  indexPromise ??= loadJson<DictIndex>(DICT_INDEX).catch((e) => {
    indexPromise = null;
    throw e;
  });
  return indexPromise;
}

function loadTr(): Promise<Record<string, number[]>> {
  trPromise ??= loadJson<Record<string, number[]>>(DICT_TR).catch((e) => {
    trPromise = null;
    throw e;
  });
  return trPromise;
}

function loadChunk(n: number): Promise<Record<string, DictEntry>> {
  let p = chunkPromises.get(n);
  if (!p) {
    p = loadJson<Record<string, DictEntry>>(DICT_CHUNKS[n]).catch((e) => {
      chunkPromises.delete(n);
      throw e;
    });
    chunkPromises.set(n, p);
  }
  return p;
}

/** Sözlük ekranı açılınca dizini önceden yükle. */
export function preloadDictionary() {
  loadIndex().catch(() => {});
}

// ---------- arama ----------

function lowerBound(arr: string[], q: string): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < q) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Bir kelimenin sözlükteki madde başlığını bulur (went → go, children → child). */
export async function resolveHeadword(raw: string): Promise<string | null> {
  const idx = await loadIndex();
  const q = raw.trim().toLowerCase().replace(/[’‘]/g, "'");
  const has = (w: string) => {
    const i = lowerBound(idx.w, w);
    return idx.w[i] === w;
  };
  if (has(q)) return q;
  if (idx.f[q] && has(idx.f[q])) return idx.f[q];
  return lemmaCandidates(q).find(has) ?? null;
}

export type SearchHit = {
  w: string;
  /** kısa Türkçe anlam */
  s: string;
  level?: Level;
  /** aranan çekimli biçim (ör. "went") */
  via?: string;
};

const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;

/** İngilizce ya da Türkçe arama. İngilizce önek araması, Türkçe anlam araması. */
export async function searchDictionary(raw: string, limit = 40): Promise<{ en: SearchHit[]; tr: SearchHit[] }> {
  const q = raw.trim().toLocaleLowerCase('tr').replace(/[’‘]/g, "'");
  if (!q) return { en: [], tr: [] };
  const idx = await loadIndex();
  const hit = (i: number, via?: string): SearchHit => ({
    w: idx.w[i],
    s: idx.s[i],
    level: LEVEL_NAMES[idx.l[i]],
    ...(via ? { via } : {}),
  });

  const en: SearchHit[] = [];
  if (!TURKISH.test(q)) {
    const seen = new Set<string>();
    const head = await resolveHeadword(q);
    if (head && head !== q) {
      const i = lowerBound(idx.w, head);
      en.push(hit(i, q));
      seen.add(head);
    }
    for (let i = lowerBound(idx.w, q); i < idx.w.length && en.length < limit; i++) {
      if (!idx.w[i].startsWith(q)) break;
      if (!seen.has(idx.w[i])) en.push(hit(i));
    }
    // tam eşleşme önce, sonra yaygın (seviyesi düşük) kelimeler
    const exact = en.filter((h) => h.w === q || h.via);
    const rest = en.filter((h) => h.w !== q && !h.via).sort((a, b) => rank(a) - rank(b) || a.w.length - b.w.length);
    en.splice(0, en.length, ...exact, ...rest);
  }

  const tr: SearchHit[] = [];
  if (TURKISH.test(q) || en.length < 3) {
    const trIdx = await loadTr();
    const found = new Map<number, number>(); // madde → eşleşme puanı
    const add = (ids: number[], score: number) => {
      for (const i of ids) if (!found.has(i) || found.get(i)! > score) found.set(i, score);
    };
    // kısa anlamı tam olarak aranan kelime olanlar en önde (karar → decision)
    const inShort = (i: number) => idx.s[i].split(/[,;]/).some((x) => x.trim().toLocaleLowerCase('tr') === q);
    if (trIdx[q]) add(trIdx[q].map((i) => i), 1);
    for (const i of trIdx[q] ?? []) if (inShort(i)) found.set(i, 0);
    if (q.length >= 2) {
      for (const k in trIdx) {
        if (k === q) continue;
        if (k.startsWith(q)) add(trIdx[k], 2);
        else if (q.length >= 3 && k.includes(` ${q}`)) add(trIdx[k], 3);
      }
    }
    const list = [...found]
      .map(([i, score]) => ({ h: hit(i), score }))
      .sort((a, b) => a.score - b.score || rank(a.h) - rank(b.h) || a.h.w.length - b.h.w.length);
    tr.push(...list.slice(0, limit).map((x) => x.h));
  }
  return { en, tr };
}

const rank = (h: SearchHit) => (h.level ? LEVEL_NAMES.indexOf(h.level) : 7);

// ---------- madde ----------

export async function getEntry(raw: string): Promise<DictEntry | null> {
  const head = await resolveHeadword(raw);
  if (!head) return null;
  const idx = await loadIndex();
  const prefix = head.replace(/[^a-z]/g, '').slice(0, 2).padEnd(2, '_');
  const n = idx.c[prefix];
  if (n === undefined) return null;
  const chunk = await loadChunk(n);
  return chunk[head] ?? null;
}

type EntryState = { word: string; entry: DictEntry | null; error?: boolean };

/** Bir kelimenin ayrıntılı sözlük maddesini yükler. */
export function useDictEntry(word: string | null | undefined): { entry: DictEntry | null; loading: boolean; error: boolean } {
  const [state, setState] = useState<EntryState | null>(null);
  const key = word ? normalizeWord(word) || word.toLowerCase() : '';
  useEffect(() => {
    if (!key) return;
    let alive = true;
    getEntry(key)
      .then((entry) => alive && setState({ word: key, entry }))
      .catch(() => alive && setState({ word: key, entry: null, error: true }));
    return () => {
      alive = false;
    };
  }, [key]);
  const current = state?.word === key ? state : null;
  return { entry: current?.entry ?? null, loading: !!key && !current, error: !!current?.error };
}

/** Defterde saklamak için kısa anlam: ilk türün ilk iki anlamı. */
export function entryMeaning(e: DictEntry): string {
  return e.p[0]?.tr.slice(0, 2).join(', ') ?? '';
}
