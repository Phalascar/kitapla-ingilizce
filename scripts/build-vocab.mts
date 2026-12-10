// Kelime Kulesi listeleri: CEFR-J kelime profilinden seviye seviye kelimeler.
// Kelimeler önce CEFR seviyesine, sonra kitaplardaki sıklığa göre sıralanır ve
// sırayla dört kata bölünür: Başlangıç 500, Temel 1000, Orta 1800, Orta üstü 2000.
// Her kelimeye kısa Türkçe anlam ve (varsa) kitaplardan sade bir örnek cümle eklenir.
// Çıktı: src/data/vocab.json
// Çalıştırma: node --no-warnings scripts/build-vocab.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const DATA = join(ROOT, 'src', 'data');
const read = <T,>(p: string) => JSON.parse(readFileSync(p, 'utf8')) as T;

const SHORT = read<Record<string, string>>(join(DATA, 'dict-short.json'));
const HAND = read<Record<string, string>>(join(DATA, 'glossary.json'));
const FORMS = read<Record<string, string>>(join(DATA, 'dict-forms.json'));
const CEFR = read<Record<string, string>>(join(DATA, 'cefr.json'));
const STORIES = read<Record<string, string[]>>(join(DATA, 'stories.json'));
/** elle düzeltilmiş anlamlar: kelime<TAB>anlam */
const FIX: Record<string, string> = Object.fromEntries(
  readFileSync(join(ROOT, 'icerik', 'sozluk', 'kule-duzeltme.tsv'), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split('\t') as [string, string]),
);
/** ayrıntılı sözlük (assets/sozluk/e*.dict): türe göre anlamlar ve örnek cümleler */
type DictEntry = { p: { t: string; tr: string[] }[]; x?: string[] };
const DICT: Record<string, DictEntry> = {};
for (const f of readdirSync(join(ROOT, 'assets', 'sozluk'))) {
  if (/^e\d+\.dict$/.test(f)) Object.assign(DICT, read<Record<string, DictEntry>>(join(ROOT, 'assets', 'sozluk', f)));
}

export const TIERS = [
  { id: 'A1', size: 500 },
  { id: 'A2', size: 1000 },
  { id: 'B1', size: 1800 },
  { id: 'B2', size: 2000 },
] as const;
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// ---------- CEFR-J profili ----------
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const cells: string[] = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') {
        cells.push(cur);
        cur = '';
      } else cur += ch;
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}

const POS: Record<string, string> = {
  noun: 'n',
  verb: 'v',
  adjective: 'adj',
  adverb: 'adv',
  preposition: 'prep',
  conjunction: 'conj',
  pronoun: 'pron',
  determiner: 'det',
  interjection: 'int',
  number: 'num',
  'modal auxiliary': 'v',
  'be-verb': 'v',
  'do-verb': 'v',
  'have-verb': 'v',
};

type Item = { w: string; lvl: string; pos: string; topic: boolean };
const items = new Map<string, Item>();
const csv = parseCsv(readFileSync(join(ROOT, 'icerik', 'kelime-listeleri', 'cefrj-vocabulary-profile-1.5.csv'), 'utf8'));
for (const [head, pos, lvl, t1, t2, t3] of csv.slice(1)) {
  // "a.m./A.M./am/AM" → am; "colour/color" → colour
  const w = head
    .split('/')
    .map((x) => x.trim().toLowerCase())
    .find((x) => /^[a-z]+(-[a-z]+)?$/.test(x));
  if (!w || !LEVELS.includes(lvl)) continue;
  const prev = items.get(w);
  const topic = !!(t1 || t2 || t3);
  if (!prev || LEVELS.indexOf(lvl) < LEVELS.indexOf(prev.lvl)) {
    items.set(w, { w, lvl, pos: POS[pos] ?? prev?.pos ?? 'n', topic: topic || !!prev?.topic });
  } else if (topic) prev.topic = true;
}

// ---------- Türkçe anlam ----------
function shortTr(meaning: string): string {
  let m = meaning.split(';')[0].split(',')[0].trim();
  if (m.length > 24) m = m.replace(/\s*\([^)]*\)/g, '').trim();
  return m;
}
/** kısa ve düzgün bir anlam; yoksa kelime listeye girmez */
function meaningOf(w: string, pos: string): string | null {
  const sense = DICT[w]?.p.find((x) => x.t === pos && x.tr.length && !/sözcüğünün|çekimi/.test(x.tr[0]));
  const raw = FIX[w] ?? HAND[w] ?? (sense ? sense.tr.join('; ') : SHORT[w]);
  if (!raw) return null;
  // "gördü (see)" gibi çekim kayıtları ve açıklama biçimindeki anlamlar olmaz
  if (/^[-(]/.test(raw) || /\([a-z ]+\)$/.test(raw.split(';')[0])) return null;
  const tr = shortTr(raw);
  if (!tr || tr.length > 26) return null;
  // ikinci bir anlam varsa (ör. "banka; kıyı") öğretirken gösterilir
  const all = raw
    .split(/[;,]/)
    .map((x) => x.trim())
    .filter((x) => x && x.length <= 30 && !/^[-(]/.test(x));
  const two = [...new Set(all)].slice(0, 3).join(', ');
  return two.length > tr.length ? `${tr}|${two}` : tr;
}

// çekimli biçimler ayrı kelime gibi öğretilmesin
const isForm = (w: string) =>
  (!!FORMS[w] && FORMS[w] !== w) ||
  (w.endsWith('s') && !!items.get(w.slice(0, -1))) ||
  (w.endsWith('es') && !!items.get(w.slice(0, -2))) ||
  (w.endsWith('ed') && !!items.get(w.slice(0, -2)));

// ---------- kitaplardaki sıklık ve örnek cümleler ----------
const freq = new Map<string, number>();
const lemmaOf = (t: string): string => {
  if (items.has(t)) return t;
  if (FORMS[t] && items.has(FORMS[t])) return FORMS[t];
  for (const [suf, add] of [
    ['ies', 'y'],
    ['es', ''],
    ['s', ''],
    ['ed', ''],
    ['ed', 'e'],
    ['ing', ''],
    ['ing', 'e'],
  ] as const) {
    if (t.endsWith(suf)) {
      const base = t.slice(0, -suf.length) + add;
      if (items.has(base)) return base;
    }
  }
  return t;
};

type Sent = { s: string; lemmas: string[]; hard: number };
const sentences: Sent[] = [];
const seen = new Set<string>();
for (const pages of Object.values(STORIES)) {
  for (const page of pages) {
    for (const tok of page.toLowerCase().match(/[a-z]+/g) ?? []) {
      const l = lemmaOf(tok);
      freq.set(l, (freq.get(l) ?? 0) + 1);
    }
    for (let s of page.split(/(?<=[.!?])\s+/)) {
      s = s.trim();
      if (!/^[A-Z][A-Za-z ,']+[.!?]$/.test(s) || /\s{2}|,,/.test(s) || seen.has(s)) continue;
      const toks = s.toLowerCase().match(/[a-z']+/g) ?? [];
      if (toks.length < 4 || toks.length > 11) continue;
      seen.add(s);
      const lemmas = toks.map((t) => lemmaOf(t.replace(/'s$/, '')));
      // cümledeki en zor kelimenin seviyesi (listede olmayan kelime zor sayılır)
      const hard = Math.max(...lemmas.map((l) => (items.has(l) ? LEVELS.indexOf(items.get(l)!.lvl) : CEFR[l] ? LEVELS.indexOf(CEFR[l]) : 4)));
      sentences.push({ s, lemmas, hard });
    }
  }
}
const byLemma = new Map<string, Sent[]>();
for (const st of sentences) for (const l of new Set(st.lemmas)) (byLemma.get(l) ?? byLemma.set(l, []).get(l)!).push(st);

function exampleFor(w: string, lvl: string): string {
  const cands = byLemma.get(w) ?? [];
  const max = LEVELS.indexOf(lvl) + 1;
  const ok = cands.filter((c) => c.hard <= max);
  if (!ok.length) {
    const x = (DICT[w]?.x ?? []).find((e) => e.length <= 70 && e.split(' ').length >= 4 && new RegExp(`\\b${w}`, 'i').test(e));
    return x ? x[0].toUpperCase() + x.slice(1).replace(/([^.!?])$/, '$1.') : '';
  }
  // 6–9 kelimelik, kolay cümleler önce
  const score = (c: Sent) => c.hard * 3 + Math.abs(c.lemmas.length - 7);
  return ok.sort((a, b) => score(a) - score(b) || a.s.localeCompare(b.s))[0].s;
}

// ---------- sıralama ve katlar ----------
const list = [...items.values()]
  .filter((it) => !isForm(it.w) && it.w.length >= 2)
  .map((it) => ({ ...it, tr: meaningOf(it.w, it.pos) }))
  .filter((it): it is Item & { tr: string } => !!it.tr)
  .map((it) => ({ ...it, score: Math.log1p(freq.get(it.w) ?? 0) + (it.topic ? 1.5 : 0) }))
  .sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl) || b.score - a.score || a.w.localeCompare(b.w));

const out: Record<string, [string, string, string, string, string][]> = {};
let at = 0;
let withEx = 0;
for (const tier of TIERS) {
  const slice = list.slice(at, at + tier.size);
  at += tier.size;
  out[tier.id] = slice.map((it) => {
    const ex = exampleFor(it.w, it.lvl);
    if (ex) withEx++;
    return [it.w, it.tr, it.pos, it.lvl, ex];
  });
}
writeFileSync(join(DATA, 'vocab.json'), JSON.stringify(out));

const total = Object.values(out).reduce((n, a) => n + a.length, 0);
console.log(`aday: ${list.length}, listede: ${total}, örnekli: ${withEx}`);
for (const [k, v] of Object.entries(out)) {
  const lv: Record<string, number> = {};
  for (const x of v) lv[x[3]] = (lv[x[3]] ?? 0) + 1;
  console.log(k, v.length, JSON.stringify(lv), v.slice(0, 14).map((x) => `${x[0]}=${x[1]}`).join(' | '));
}
