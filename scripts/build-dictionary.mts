// Uygulamanın çevrimdışı İngilizce–Türkçe sözlüğünü üretir.
//
// Kaynaklar (açık lisanslı, scripts/out/dict/ klasörüne indirilir; README'deki komutlara bak):
//   - Türkçe Vikisözlük'ün İngilizce maddeleri (kaikki.org/trwiktionary): Türkçe anlamlar
//   - İngilizce Vikisözlük (kaikki.org/dictionary/English): çekimler, Türkçe çeviriler, eş/zıt anlam, telaffuz
//   - Open English WordNet 2025: İngilizce tanım, örnek cümle, eş/zıt anlam, kelime ailesi
//   - icerik/sozluk/*.tsv: elle yazılmış kısa anlamlar (öncelikli)
//   - CEFR-J ve Octanove listeleri: kelime seviyeleri
// Vikisözlük verisi CC BY-SA, WordNet CC BY 4.0: türetilen sözlük de CC BY-SA 4.0'dır.
//
// Çıktılar:
//   assets/sozluk/index.dict     arama dizini (kelimeler, kısa anlam, seviye, çekim → kök)
//   assets/sozluk/tr.dict        Türkçe → İngilizce arama dizini
//   assets/sozluk/eNN.dict       ayrıntılı maddeler (ilk iki harfe göre parçalı)
//   src/data/dict-chunks.ts      parça dosyalarının require listesi
//   src/data/dict-short.json     kitaplarda geçen kelimelerin kısa anlamı (okuyucu ve oyunlar için, paketle gelir)
//   src/data/dict-forms.json     kitaplarda geçen düzensiz çekimler (went → go)
//   src/data/cefr.json           sözlükteki kelimelerin CEFR seviyesi
//
// Çalıştır: node --no-warnings scripts/build-dictionary.mts

import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { join } from 'node:path';

import { lemmaCandidates, normalizeWord } from '../src/lib/lemma.ts';

const root = join(import.meta.dirname, '..');
const DICT = join(root, 'scripts/out/dict');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

type PosCode = 'n' | 'v' | 'adj' | 'adv' | 'prep' | 'conj' | 'pron' | 'det' | 'int' | 'num' | 'phr';
const POS_MAP: Record<string, PosCode> = {
  noun: 'n', verb: 'v', adj: 'adj', adv: 'adv', prep: 'prep', conj: 'conj', pron: 'pron', det: 'det',
  article: 'det', intj: 'int', num: 'num', phrase: 'phr', prep_phrase: 'phr', particle: 'adv',
};
const WN_POS: Record<string, PosCode> = { n: 'n', v: 'v', a: 'adj', s: 'adj', r: 'adv' };
const POS_ORDER: PosCode[] = ['v', 'n', 'adj', 'adv', 'prep', 'conj', 'pron', 'det', 'num', 'int', 'phr'];
const PARTICLES = new Set('up down in out on off away back over through about around round along after for into with by across ahead apart forward together under upon to at from of'.split(' '));
const RARE = new Set(['obsolete', 'archaic', 'rare', 'dialectal', 'dated', 'nonstandard', 'slang', 'vulgar', 'derogatory', 'offensive', 'historical', 'Internet', 'humorous', 'eye-dialect', 'misspelling', 'pronunciation-spelling']);

// ---------- CEFR ----------
const RANK: Record<string, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
const LEVELS = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const cefr = new Map<string, number>();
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
for (const f of ['icerik/kelime-listeleri/cefrj-vocabulary-profile-1.5.csv', 'icerik/kelime-listeleri/octanove-vocabulary-profile-c1c2-1.0.csv']) {
  for (const line of read(f).split(/\r?\n/).slice(1)) {
    if (!line.trim()) continue;
    const [head, , level] = parseCsvLine(line);
    const r = RANK[level?.trim()];
    if (!r) continue;
    for (const h of head.split('/')) {
      const w = h.replace(/\(.*?\)/g, '').trim().toLowerCase();
      if (w && (!cefr.get(w) || cefr.get(w)! > r)) cefr.set(w, r);
    }
  }
}

// ---------- elle yazılmış kısa anlamlar ----------
const hand = new Map<string, string>();
for (const f of readdirSync(join(root, 'icerik/sozluk')).filter((x) => x.endsWith('.tsv')).sort()) {
  for (const line of read(join('icerik/sozluk', f)).split(/\r?\n/)) {
    const [w, m] = line.split('\t');
    if (w?.trim() && m?.trim()) hand.set(w.trim().toLowerCase(), m.trim());
  }
}

// ---------- kitaplardaki kelimeler ----------
const corpus = new Map<string, number>();
const countText = (t: string) => {
  for (const tok of t.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []) {
    const w = normalizeWord(tok);
    if (w) corpus.set(w, (corpus.get(w) ?? 0) + 1);
  }
};
for (const pages of Object.values(JSON.parse(read('src/data/stories.json')) as Record<string, string[]>)) pages.forEach(countText);
for (const f of readdirSync(join(root, 'assets/kitap'))) {
  for (const p of JSON.parse(read(join('assets/kitap', f))) as { t: string; h?: string }[]) countText(p.t);
}
console.log(`kitaplarda ${corpus.size} farklı kelime biçimi`);

// ---------- yardımcılar ----------
async function* lines(file: string) {
  const rl = createInterface({ input: createReadStream(file).pipe(createGunzip()), crlfDelay: Infinity });
  for await (const line of rl) yield line;
}
const clean = (s: string) =>
  s
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:]+|[\s.,;:]+$/g, '')
    .trim();
const lowerFirst = (s: string) => (/^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/.test(s) ? s[0].toLocaleLowerCase('tr') + s.slice(1) : s);
const isWordish = (w: string) => /^[a-z][a-z'-]*( [a-z][a-z'-]*){0,2}$/.test(w);
const uniq = <T,>(a: T[]) => [...new Set(a)];

// ---------- 1) Türkçe Vikisözlük: İngilizce maddelerin Türkçe anlamları ----------
type TrData = { tr: Map<PosCode, string[]>; syn: string[]; ant: string[]; ipa?: string };
const trw = new Map<string, TrData>();
for await (const line of lines(join(DICT, 'tr-wiktextract.jsonl.gz'))) {
  if (!line.includes('"lang_code": "en"')) continue;
  const e = JSON.parse(line);
  if (e.lang_code !== 'en' || !isWordish(e.word)) continue;
  const pos = POS_MAP[e.pos];
  if (!pos) continue;
  const d = trw.get(e.word) ?? { tr: new Map(), syn: [], ant: [] };
  const glosses: string[] = [];
  for (const s of e.senses ?? []) {
    for (const g of s.glosses ?? []) {
      // "rağmen; olsa da" gibi listeleri böl, çok uzun tanımları kırp
      for (const part of String(g).split(/\s*;\s*/)) {
        const c = lowerFirst(clean(part));
        if (c && c.length <= 90 && !/^\(?[A-Za-z]+\)?$/.test(c)) glosses.push(c);
      }
    }
  }
  if (glosses.length) d.tr.set(pos, uniq([...(d.tr.get(pos) ?? []), ...glosses]));
  d.syn.push(...(e.synonyms ?? []).map((x: { word: string }) => x.word));
  d.ant.push(...(e.antonyms ?? []).map((x: { word: string }) => x.word));
  d.ipa ??= e.sounds?.find((x: { ipa?: string }) => x.ipa)?.ipa;
  trw.set(e.word, d);
}
console.log(`Türkçe Vikisözlük: ${trw.size} İngilizce madde`);

// ---------- 2) WordNet ----------
type WnSense = { synset: string; rels: [string, string][] };
type WnEntry = { lemma: string; pos: PosCode; senses: WnSense[] };
const wnEntries = new Map<string, WnEntry>();
const senseEntry = new Map<string, string>();
const synsets = new Map<string, { members: string[]; def?: string; ex: string[] }>();
const wnIpa = new Map<string, string>();
{
  let curEntry: WnEntry | null = null;
  let curEntryId = '';
  let curSense: WnSense | null = null;
  let curSyn: { members: string[]; def?: string; ex: string[] } | null = null;
  const unxml = (s: string) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  for await (const line of lines(join(DICT, 'wn2025.xml.gz'))) {
    let m;
    if ((m = line.match(/<LexicalEntry id="([^"]+)"/))) {
      curEntryId = m[1];
      curEntry = { lemma: '', pos: 'n', senses: [] };
      wnEntries.set(curEntryId, curEntry);
    } else if (curEntry && (m = line.match(/<Lemma writtenForm="([^"]+)" partOfSpeech="(\w)"/))) {
      curEntry.lemma = unxml(m[1]);
      curEntry.pos = WN_POS[m[2]] ?? 'n';
    } else if (curEntry && (m = line.match(/<Pronunciation[^>]*>([^<]+)</))) {
      wnIpa.set(curEntry.lemma.toLowerCase(), m[1]);
    } else if (curEntry && (m = line.match(/<Sense id="([^"]+)"[^>]*? synset="([^"]+)"/))) {
      curSense = { synset: m[2], rels: [] };
      curEntry.senses.push(curSense);
      senseEntry.set(m[1], curEntryId);
    } else if (curSense && (m = line.match(/<SenseRelation relType="(\w+)" target="([^"]+)"/))) {
      curSense.rels.push([m[1], m[2]]);
    } else if ((m = line.match(/<Synset id="([^"]+)"[^>]* members="([^"]+)"/))) {
      curSyn = { members: m[2].split(' '), ex: [] };
      synsets.set(m[1], curSyn);
      curEntry = null;
      curSense = null;
    } else if (curSyn && (m = line.match(/<Definition>(.*)<\/Definition>/))) {
      curSyn.def = unxml(m[1]);
    } else if (curSyn && (m = line.match(/<Example>(.*)<\/Example>/))) {
      curSyn.ex.push(unxml(m[1]).replace(/^"|"$/g, ''));
    }
  }
}
// lemma → WordNet maddeleri (sık anlamlar önce)
const wnByLemma = new Map<string, WnEntry[]>();
for (const e of wnEntries.values()) {
  const l = e.lemma.toLowerCase();
  if (!isWordish(l)) continue;
  wnByLemma.set(l, [...(wnByLemma.get(l) ?? []), e]);
}
const lemmaOfSense = (senseId: string) => wnEntries.get(senseEntry.get(senseId) ?? '');
console.log(`WordNet: ${wnByLemma.size} kelime, ${synsets.size} anlam kümesi`);

// ---------- 3) İngilizce Vikisözlük ----------
type EnPos = { glosses: string[]; tr: string[]; forms: Record<string, string>; ex: string[]; rare: boolean };
type EnData = { pos: Map<PosCode, EnPos>; syn: string[]; ant: string[]; derived: string[]; ipa?: string };
const pre = new Set<string>([...trw.keys(), ...cefr.keys(), ...hand.keys(), ...corpus.keys()]);
const en = new Map<string, EnData>();
// çekimli biçim → olası kökler (came → come, cum): en yaygın kök seçilir
const formBases = new Map<string, Set<string>>();
const addForm = (form: string, base: string) => formBases.set(form, (formBases.get(form) ?? new Set()).add(base));
const FORM_KEYS: [string, (t: string[]) => boolean][] = [
  ['3', (t) => t.includes('third-person') && t.includes('present')],
  ['ing', (t) => t.includes('participle') && t.includes('present')],
  ['past', (t) => t.includes('past') && !t.includes('participle')],
  ['pp', (t) => t.includes('past') && t.includes('participle')],
  ['pl', (t) => t.includes('plural') && !t.includes('third-person')],
  ['cmp', (t) => t.includes('comparative')],
  ['sup', (t) => t.includes('superlative')],
];
for await (const line of lines(join(DICT, 'en-wiktextract.jsonl.gz'))) {
  // maddenin kendi "word" alanı "lang" alanından hemen önce gelir (iç içe nesnelerde de "word" var)
  const m = line.match(/"word": "((?:[^"\\]|\\.)*)", "lang": "English", "lang_code": "en"/);
  if (!m) continue;
  const word = m[1];
  if (!isWordish(word)) continue;
  const hasTr = line.includes('"lang_code": "tr"');
  const isForm = line.includes('"form_of"');
  if (!pre.has(word) && !hasTr && !isForm) continue;
  const e = JSON.parse(line);
  if (e.lang_code !== 'en' || e.word !== word) continue;
  const pos = POS_MAP[e.pos];
  if (!pos) continue;

  // çekim maddeleri: went → go
  const senses: { glosses?: string[]; tags?: string[]; form_of?: { word: string }[]; examples?: { text: string; type?: string }[]; translations?: { lang_code: string; word: string }[]; synonyms?: { word: string }[]; antonyms?: { word: string }[] }[] = e.senses ?? [];
  const formSenses = senses.filter((s) => s.form_of?.length);
  if (formSenses.length && formSenses.length === senses.length) {
    const base = formSenses[0].form_of![0].word;
    if (isWordish(base) && base !== word) addForm(word, base);
    continue;
  }
  if (!pre.has(word) && !hasTr) continue;

  const d = en.get(word) ?? { pos: new Map(), syn: [], ant: [], derived: [] };
  const p = d.pos.get(pos) ?? { glosses: [], tr: [], forms: {}, ex: [], rare: true };
  for (const s of senses) {
    const rare = (s.tags ?? []).some((t) => RARE.has(t));
    if (!rare) p.rare = false;
    if (!rare && !s.form_of && s.glosses?.[0] && p.glosses.length < 3) p.glosses.push(clean(s.glosses.at(-1)!));
    for (const t of s.translations ?? []) if (t.lang_code === 'tr' && t.word) p.tr.push(clean(t.word));
    for (const x of s.examples ?? []) if (x.type === 'example' && x.text && x.text.length <= 110 && !rare) p.ex.push(clean(x.text));
    if (!rare) {
      d.syn.push(...(s.synonyms ?? []).map((x) => x.word));
      d.ant.push(...(s.antonyms ?? []).map((x) => x.word));
    }
  }
  for (const t of e.translations ?? []) if (t.lang_code === 'tr' && t.word) p.tr.push(clean(t.word));
  for (const f of e.forms ?? []) {
    const tags: string[] = f.tags ?? [];
    if (!f.form || f.source || tags.includes('table-tags') || /^(more|most) /.test(f.form) || !isWordish(f.form)) continue;
    const key = FORM_KEYS.find(([, test]) => test(tags))?.[0];
    if (key && !p.forms[key]) p.forms[key] = f.form;
    if (key && f.form !== word) addForm(f.form, word);
  }
  d.syn.push(...(e.synonyms ?? []).map((x: { word: string }) => x.word));
  d.ant.push(...(e.antonyms ?? []).map((x: { word: string }) => x.word));
  d.derived.push(...[...(e.derived ?? []), ...(e.related ?? [])].map((x: { word: string }) => x.word));
  if (!d.ipa) {
    const sounds: { ipa?: string; tags?: string[] }[] = e.sounds ?? [];
    d.ipa = (sounds.find((x) => x.ipa && x.tags?.some((t) => /US|General-American/.test(t))) ?? sounds.find((x) => x.ipa))?.ipa;
  }
  d.pos.set(pos, p);
  en.set(word, d);
}
const formRank = (b: string) => (cefr.get(b) ?? 7) * 1e6 - (corpus.get(b) ?? 0);
const formOf = new Map<string, string>();
for (const [form, bases] of formBases) formOf.set(form, [...bases].sort((a, b) => formRank(a) - formRank(b))[0]);
console.log(`İngilizce Vikisözlük: ${en.size} madde, ${formOf.size} çekimli biçim`);

// ---------- 4) madde başlıklarını seç ----------
const shortOf = (w: string): string | undefined => {
  const h = hand.get(w);
  if (h) return h;
  const enTr = [...(en.get(w)?.pos.values() ?? [])].filter((p) => !p.rare).flatMap((p) => p.tr);
  if (enTr.length) return uniq(enTr).slice(0, 3).join(', ');
  const t = [...(trw.get(w)?.tr.values() ?? [])].flat();
  if (!t.length) return undefined;
  // ilk anlamın virgüle kadar olan kısmı (çok uzunsa)
  const first = t[0];
  return first.length <= 42 ? first : first.split(/,\s*/)[0].slice(0, 60);
};
const isPhrasal = (w: string) => {
  const [v, ...rest] = w.split(' ');
  return rest.length > 0 && rest.length <= 2 && rest.every((p) => PARTICLES.has(p)) && (en.get(v)?.pos.has('v') || wnByLemma.get(v)?.some((x) => x.pos === 'v'));
};
const heads: string[] = [];
for (const w of new Set([...trw.keys(), ...en.keys(), ...hand.keys()])) {
  if (!isWordish(w) || !shortOf(w)) continue;
  const multi = w.includes(' ');
  const known = cefr.has(w) || hand.has(w) || (corpus.get(w) ?? 0) > 0 || wnByLemma.has(w);
  if (multi ? !(isPhrasal(w) || cefr.has(w) || hand.has(w)) : !known) continue;
  // yalnızca nadir/eski anlamları olan, hiçbir listede ve kitapta geçmeyen kelimeleri atla
  const enData = en.get(w);
  if (enData && [...enData.pos.values()].every((p) => p.rare) && !trw.has(w) && !cefr.has(w) && !hand.has(w)) continue;
  heads.push(w);
}
heads.sort();
const headSet = new Set(heads);
console.log(`sözlükte ${heads.length} madde`);

// kitaplardaki bir kelime biçiminin sözlükteki kökü
const lemmaOf = (form: string): string | undefined => {
  if (headSet.has(form)) return form;
  const f = formOf.get(form);
  if (f && headSet.has(f)) return f;
  return lemmaCandidates(form).find((c) => headSet.has(c));
};

// ---------- 5) maddeleri oluştur ----------
type Entry = {
  w: string;
  i?: string;
  l?: string;
  p: { t: PosCode; tr: string[]; en?: string[]; f?: Record<string, string> }[];
  s?: string[];
  a?: string[];
  fm?: [PosCode, string][];
  x?: string[];
};
const goodRel = (w: string, self: string) => w !== self && headSet.has(w) && !w.includes(' ') ? true : w !== self && headSet.has(w) && isPhrasal(w);

function buildEntry(w: string): Entry {
  const t = trw.get(w);
  const e = en.get(w);
  const wn = wnByLemma.get(w) ?? [];
  // türler: Türkçe karşılığı ya da WordNet'te yeri olanlar. WordNet'te çok anlamı olan (sık kullanılan) tür önce.
  const enOk = (p: PosCode) => {
    const x = e?.pos.get(p);
    return !!x && !x.rare && x.tr.length > 0;
  };
  const score = (p: PosCode) =>
    wn.filter((x) => x.pos === p).reduce((n, x) => n + x.senses.length, 0) * 2 + (t?.tr.has(p) ? 3 : 0) + (enOk(p) ? 3 : 0);
  let posList = POS_ORDER.filter((p) => t?.tr.has(p) || wn.some((x) => x.pos === p) || enOk(p));
  if (!posList.length) posList = POS_ORDER.filter((p) => e?.pos.get(p) && !e.pos.get(p)!.rare).slice(0, 1);
  posList = posList.sort((a, b) => score(b) - score(a));
  const blocks: Entry['p'] = [];
  const handMeaning = hand.get(w);
  for (const pos of posList) {
    const ep = e?.pos.get(pos);
    const tr = uniq([...(ep && !ep.rare ? ep.tr : []), ...(t?.tr.get(pos) ?? [])]).slice(0, 6);
    const wnDefs = wn.filter((x) => x.pos === pos).flatMap((x) => x.senses.slice(0, 2).map((s) => synsets.get(s.synset)?.def)).filter(Boolean) as string[];
    const defs = uniq(wnDefs.length ? wnDefs : (ep?.glosses ?? [])).filter((d) => d.length <= 140).slice(0, 2);
    if (!tr.length && !(handMeaning && blocks.length === 0)) {
      // Türkçesi olmayan türleri yalnızca İngilizce tanımı ve ana türü varsa ekle
      if (!defs.length || blocks.length) continue;
    }
    const forms = ep?.forms ?? {};
    const f: Record<string, string> = {};
    for (const k of pos === 'v' ? ['3', 'ing', 'past', 'pp'] : pos === 'n' ? ['pl'] : pos === 'adj' || pos === 'adv' ? ['cmp', 'sup'] : []) {
      // fiillerde aynı kalan biçim de gösterilir (run → run, cut → cut)
      if (forms[k] && (forms[k] !== w || pos === 'v')) f[k] = forms[k];
    }
    blocks.push({ t: pos, tr: tr.length ? tr : handMeaning ? [handMeaning] : [], ...(defs.length ? { en: defs } : {}), ...(Object.keys(f).length ? { f } : {}) });
  }
  if (!blocks.length) blocks.push({ t: w.includes(' ') ? 'phr' : 'n', tr: [shortOf(w)!] });
  // elle yazılmış anlam en başta
  if (handMeaning && !blocks[0].tr.includes(handMeaning)) blocks[0].tr = [handMeaning, ...blocks[0].tr].slice(0, 6);

  // eş anlamlılar: WordNet'in ilk anlam kümeleri + Vikisözlük
  const syn: string[] = [];
  const ant: string[] = [];
  const fam: [PosCode, string][] = [];
  const ex: string[] = [];
  // ana türün (ilk bloğun) anlamları önce
  const order = blocks.map((b) => b.t);
  const rank = (p: PosCode) => (order.includes(p) ? order.indexOf(p) : 99);
  for (const entry of [...wn].sort((a, b) => rank(a.pos) - rank(b.pos))) {
    entry.senses.forEach((s, i) => {
      const ss = synsets.get(s.synset);
      if (ss && i < 3) for (const m of ss.members) syn.push(wnEntries.get(m)?.lemma.toLowerCase() ?? '');
      if (ss && i < 2) ex.push(...ss.ex.slice(0, 2));
      for (const [rel, target] of s.rels) {
        const te = lemmaOfSense(target);
        if (!te) continue;
        const tl = te.lemma.toLowerCase();
        if (rel === 'antonym') ant.push(tl);
        else if (rel === 'derivation' || rel === 'pertainym' || rel === 'participle') fam.push([te.pos, tl]);
      }
    });
  }
  // Vikisözlük eş/zıt anlamlıları daha gürültülü: yalnızca seviye listesindeki (yaygın) kelimeler
  const common = (x: string) => cefr.has(x);
  syn.push(...[...(e?.syn ?? []), ...(t?.syn ?? [])].filter(common));
  if (!ant.length) ant.push(...[...(e?.ant ?? []), ...(t?.ant ?? [])].filter(common));
  // Vikisözlük'teki türetilmiş kelimeler: aynı kökten gelen ve sözlükte olan tek kelimeler
  const stem = w.slice(0, Math.max(4, w.length - 3));
  for (const d of e?.derived ?? []) {
    if (!d.includes(' ') && d.startsWith(stem) && headSet.has(d)) {
      const dp = (en.get(d)?.pos.keys().next().value as PosCode | undefined) ?? wnByLemma.get(d)?.[0]?.pos;
      if (dp) fam.push([dp, d]);
    }
  }
  ex.push(...[...(e?.pos.values() ?? [])].flatMap((p) => p.ex));

  const famUniq = new Map<string, PosCode>();
  for (const [p, x] of fam) if (goodRel(x, w) && !famUniq.has(x)) famUniq.set(x, p);
  // yaygın kelimeler önce: seviyesi düşük olan, sonra kitaplarda sık geçen
  const commonness = (x: string) => (cefr.get(x) ?? 7) * 1e6 - (corpus.get(x) ?? 0);
  const byCommon = (list: string[]) => uniq(list.filter((x) => goodRel(x, w))).sort((p, q) => commonness(p) - commonness(q));
  const s = byCommon(syn).slice(0, 8);
  const a = byCommon(ant).slice(0, 5);
  const x = uniq(ex.filter((y) => y.length >= 12 && y.length <= 110 && /\s/.test(y))).slice(0, 3);
  const ipa = (e?.ipa ?? t?.ipa ?? wnIpa.get(w))?.replace(/^[/[]|[/\]]$/g, '');
  const lvl = cefr.get(w);
  return {
    w,
    ...(ipa ? { i: ipa } : {}),
    ...(lvl ? { l: LEVELS[lvl] } : {}),
    p: blocks,
    ...(s.length ? { s } : {}),
    ...(a.length ? { a } : {}),
    ...(famUniq.size ? { fm: [...famUniq].slice(0, 8).map(([word, p]) => [p, word] as [PosCode, string]) } : {}),
    ...(x.length ? { x } : {}),
  };
}

// ---------- 6) dosyaları yaz ----------
const OUT = join(root, 'assets/sozluk');
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });

// parçalar: ilk iki harfe göre, her parça ~250 KB olacak şekilde birleştirilir
const entries = heads.map(buildEntry);
const chunks: { prefixes: string[]; items: Entry[]; size: number }[] = [];
const prefixOf = (w: string) => w.replace(/[^a-z]/g, '').slice(0, 2).padEnd(2, '_');
const byPrefix = new Map<string, Entry[]>();
for (const en of entries) byPrefix.set(prefixOf(en.w), [...(byPrefix.get(prefixOf(en.w)) ?? []), en]);
for (const [prefix, items] of [...byPrefix].sort(([a], [b]) => a.localeCompare(b))) {
  const size = JSON.stringify(items).length;
  const last = chunks.at(-1);
  if (last && last.size + size < 250_000 && last.prefixes[0][0] === prefix[0]) {
    last.prefixes.push(prefix);
    last.items.push(...items);
    last.size += size;
  } else chunks.push({ prefixes: [prefix], items: [...items], size });
}
const prefixChunk: Record<string, number> = {};
let total = 0;
chunks.forEach((c, i) => {
  const name = `e${String(i).padStart(3, '0')}.dict`;
  const json = JSON.stringify(Object.fromEntries(c.items.map((x) => [x.w, x])));
  writeFileSync(join(OUT, name), json);
  total += json.length;
  for (const p of c.prefixes) prefixChunk[p] = i;
});

// arama dizini
const short = heads.map((w) => shortOf(w)!);
const levelIdx = heads.map((w) => cefr.get(w) ?? 0);
const forms: Record<string, string> = {};
for (const [f, base] of formOf) if (headSet.has(base) && !headSet.has(f) && isWordish(f) && !f.includes(' ')) forms[f] = base;
const index = { w: heads, s: short, l: levelIdx, f: forms, c: prefixChunk };
writeFileSync(join(OUT, 'index.dict'), JSON.stringify(index));

// Türkçe → İngilizce dizin: kısa anlamlardaki ve Türkçe anlamlardaki kelimeler
const trIndex: Record<string, number[]> = {};
const trKey = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-zçğıöşüâîû\s-]/g, ' ')
    .trim();
heads.forEach((w, i) => {
  const e = entries[i];
  const meanings = uniq([short[i], ...e.p.flatMap((p) => p.tr.slice(0, 3))]);
  const keys = new Set<string>();
  for (const m of meanings) {
    for (const part of m.split(/[,;/]/)) {
      const k = trKey(part);
      if (k && k.length <= 30) keys.add(k);
    }
  }
  for (const k of keys) (trIndex[k] ??= []).push(i);
});
writeFileSync(join(OUT, 'tr.dict'), JSON.stringify(trIndex));

writeFileSync(
  join(root, 'src/data/dict-chunks.ts'),
  '// build-dictionary.mts üretir; elle düzenleme.\n' +
    '/* eslint-disable */\n' +
    'export const DICT_INDEX = require("../../assets/sozluk/index.dict");\n' +
    'export const DICT_TR = require("../../assets/sozluk/tr.dict");\n' +
    'export const DICT_CHUNKS: number[] = [\n' +
    chunks.map((_, i) => `  require("../../assets/sozluk/e${String(i).padStart(3, '0')}.dict"),`).join('\n') +
    '\n];\n',
);

// paketle gelen küçük dosyalar: kitaplarda geçen kelimeler
const bookShort: Record<string, string> = {};
const bookForms: Record<string, string> = {};
for (const [form, n] of corpus) {
  const l = lemmaOf(form);
  if (!l) continue;
  bookShort[l] = shortOf(l)!;
  if (l !== form && !lemmaCandidates(form).slice(0, 3).includes(l)) bookForms[form] = l;
  void n;
}
// sık kullanılan seviyeli kelimeler de (oyunlar için)
for (const w of heads) if ((cefr.get(w) ?? 9) <= 4 && !w.includes(' ')) bookShort[w] ??= shortOf(w)!;
writeFileSync(join(root, 'src/data/dict-short.json'), JSON.stringify(bookShort));
writeFileSync(join(root, 'src/data/dict-forms.json'), JSON.stringify(bookForms));
const cefrOut: Record<string, string> = {};
for (const w of heads) if (cefr.has(w)) cefrOut[w] = LEVELS[cefr.get(w)!];
writeFileSync(join(root, 'src/data/cefr.json'), JSON.stringify(cefrOut));

// kapsama: kitaplardaki kelime geçişlerinin yüzde kaçının anlamı var
let tokens = 0;
let hit = 0;
for (const [form, n] of corpus) {
  tokens += n;
  if (lemmaOf(form)) hit += n;
}
console.log(`ayrıntılı maddeler: ${chunks.length} parça, ${(total / 1e6).toFixed(1)} MB; dizin ${(JSON.stringify(index).length / 1e6).toFixed(1)} MB; Türkçe dizin ${Object.keys(trIndex).length} anahtar`);
console.log(`paketteki kısa sözlük: ${Object.keys(bookShort).length} kelime, ${Object.keys(bookForms).length} düzensiz çekim, ${Object.keys(cefrOut).length} seviyeli kelime`);
console.log(`kitaplardaki kelimelerin %${((hit / tokens) * 100).toFixed(1)}'inin anlamı var`);
for (const w of ['decide', 'happy', 'run', 'beautiful', 'give up', 'reluctant', 'though']) console.log(JSON.stringify(entries[heads.indexOf(w)]));
