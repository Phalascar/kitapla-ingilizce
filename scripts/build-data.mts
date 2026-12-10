// Kitap verisini uygulamanın okuyacağı JSON dosyalarına dönüştürür.
// Çalıştırma: npm run data
// Girdi:  icerik/kitaplar/katalog.json + markdown hikayeler, icerik/kelime-listeleri/*.csv
// Çıktı:  src/data/books.json, src/data/stories.json, src/data/cefr.json, scripts/out/freq.tsv

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { lemmaCandidates, normalizeWord } from '../src/lib/lemma.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/^﻿/, '');

// ---------- CEFR kelime listesi ----------
const RANK: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
const LEVELS = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const cefr: Record<string, number> = {};
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}
for (const file of [
  'icerik/kelime-listeleri/cefrj-vocabulary-profile-1.5.csv',
  'icerik/kelime-listeleri/octanove-vocabulary-profile-c1c2-1.0.csv',
]) {
  const lines = read(file).split(/\r?\n/).slice(1);
  for (const line of lines) {
    if (!line.trim()) continue;
    const [headword, , level] = parseCsvLine(line);
    const r = RANK[level?.trim()];
    if (!r) continue;
    for (const h of headword.split('/')) {
      const w = h.replace(/\(.*?\)/g, '').trim().toLowerCase();
      if (w && !w.includes(' ') && (!cefr[w] || cefr[w] > r)) cefr[w] = r;
    }
  }
}

/** Frekans sayımı için kanonik kök: CEFR listesinde en düşük seviyeli aday. */
function canonical(raw: string): { lemma: string; rank: number } {
  const cands = lemmaCandidates(raw);
  let best = { lemma: cands[0] ?? normalizeWord(raw), rank: 0 };
  for (const c of cands) {
    const r = cefr[c];
    if (r && (best.rank === 0 || r < best.rank)) best = { lemma: c, rank: r };
  }
  return best;
}

// ---------- Hikayeler ----------
type CatalogEntry = {
  id: string; kaynak: string; baslik: string; seviye: string; kelimeSayisi?: number;
  sayfaSayisi?: number; onceOgretilecekKelimeler?: string[] | string; yazar?: string | null;
  cizer?: string | null; cevirmen?: string | null; lisans?: string; orijinalSayfa?: string;
  dosya?: string; metinLinki?: string;
};
const catalog: CatalogEntry[] = JSON.parse(read('icerik/kitaplar/katalog.json'));

type Book = {
  id: string; t: string; lvl: string; src: string; w?: number; p?: number; by?: string;
  il?: string; tr?: string; lic: string; url?: string; pre?: string[]; locked?: boolean;
};
const books: Book[] = [];
const stories: Record<string, string[]> = {};
const freq = new Map<string, { n: number; docs: number; rank: number; levelSum: number }>();
const easyLevels = new Set(['A1', 'A2']);

for (const e of catalog) {
  const lic = (e.lisans ?? '').replace(/[[\]]/g, '').trim();
  // metni olmayan (yalnızca katalogda duran) Gutenberg kitapları uygulamaya alınmaz;
  // resimli klasikler scripts/build-classics.mts ile ayrıca üretilir
  if (!e.dosya) continue;
  const md = read(join('icerik', e.dosya));
  const body = md.replace(/^# .*$/m, '').replace(/^\* License:[\s\S]*$/m, '');
  const pages = body
    .split(/^##\s*$/m)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  stories[e.id] = pages;
  const pre = Array.isArray(e.onceOgretilecekKelimeler)
    ? e.onceOgretilecekKelimeler
    : e.onceOgretilecekKelimeler ? [e.onceOgretilecekKelimeler] : [];
  books.push({
    id: e.id, t: e.baslik, lvl: e.seviye, src: e.id.startsWith('storyweaver') ? 'storyweaver' : 'asp',
    w: e.kelimeSayisi, p: pages.length, by: e.yazar ?? undefined, il: e.cizer ?? undefined,
    tr: e.cevirmen ?? undefined, lic, url: e.orijinalSayfa || undefined, pre,
  });

  // frekans: metinde hiç küçük harfle geçmeyen kelimeler özel isimdir, sayma
  const text = pages.join(' ');
  const lower = new Set(text.match(/\b[a-z]+\b/g) ?? []);
  const seen = new Set<string>();
  for (const tok of text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []) {
    const n = normalizeWord(tok);
    if (/^[A-Z]/.test(tok) && !lower.has(n) && !cefr[n]) continue;
    const { lemma, rank } = canonical(tok);
    if (lemma.length < 1) continue;
    const f = freq.get(lemma) ?? { n: 0, docs: 0, rank, levelSum: 0 };
    f.n += easyLevels.has(e.seviye) ? 2 : 1; // A1-A2 kitaplarındaki kelimeler daha önemli
    if (!seen.has(lemma)) {
      f.docs++;
      seen.add(lemma);
    }
    freq.set(lemma, f);
  }
}

mkdirSync(join(root, 'src/data'), { recursive: true });
mkdirSync(join(root, 'scripts/out'), { recursive: true });
writeFileSync(join(root, 'src/data/books.json'), JSON.stringify(books));
writeFileSync(join(root, 'src/data/stories.json'), JSON.stringify(stories));

const sorted = [...freq.entries()].sort((a, b) => b[1].n - a[1].n);
writeFileSync(
  join(root, 'scripts/out/freq.tsv'),
  sorted.map(([w, f]) => `${w}\t${f.n}\t${f.docs}\t${LEVELS[f.rank] || '-'}`).join('\n'),
);

// uygulamada seviye rozeti göstermek için sadece sık kelimelerin CEFR seviyesi
const cefrSmall: Record<string, string> = {};
for (const [w] of sorted.slice(0, 4000)) if (cefr[w]) cefrSmall[w] = LEVELS[cefr[w]];
writeFileSync(join(root, 'src/data/cefr.json'), JSON.stringify(cefrSmall));

// ---------- Türkçe sözlük (icerik/sozluk/*.tsv: kelime<TAB>anlam) ----------
const glossary: Record<string, string> = {};
for (const f of readdirSync(join(root, 'icerik/sozluk')).filter((x) => x.endsWith('.tsv')).sort()) {
  for (const line of read(join('icerik/sozluk', f)).split(/\r?\n/)) {
    const [w, m] = line.split('\t');
    if (w?.trim() && m?.trim()) glossary[w.trim().toLowerCase()] = m.trim();
  }
}
writeFileSync(join(root, 'src/data/glossary.json'), JSON.stringify(glossary));

// kapsama: sözlükte karşılığı olan kelime oranı (seviyeye göre)
const cov: Record<string, { hit: number; all: number }> = {};
for (const b of books) {
  const pages = stories[b.id];
  if (!pages) continue;
  const c = (cov[b.lvl] ??= { hit: 0, all: 0 });
  const text = pages.join(' ');
  const lower = new Set(text.match(/\b[a-z]+\b/g) ?? []);
  for (const tok of text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []) {
    if (/^[A-Z]/.test(tok) && !lower.has(normalizeWord(tok)) && !cefr[normalizeWord(tok)]) continue;
    c.all++;
    if (lemmaCandidates(tok).some((x) => glossary[x])) c.hit++;
  }
}
console.log(`kitap: ${books.length} (hikaye ${Object.keys(stories).length}), farklı kök: ${sorted.length}, sözlük: ${Object.keys(glossary).length}`);
for (const [lvl, c] of Object.entries(cov).sort()) console.log(`${lvl}: sözlük kapsaması %${((100 * c.hit) / c.all).toFixed(1)}`);
