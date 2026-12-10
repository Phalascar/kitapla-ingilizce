// Öğrenme haritasının kelime paketleri: her seviyenin kelimeleri, kitaplarda
// ne kadar sık geçtiğine göre sıralanır (önce en çok karşılaşılacaklar).
// Çıktı: src/data/path-words.json  { A1: [...], A2: [...], ... }
// Çalıştırma: node scripts/build-path-words.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA = join(import.meta.dirname, '..', 'src', 'data');
const CEFR = JSON.parse(readFileSync(join(DATA, 'cefr.json'), 'utf8')) as Record<string, string>;
const SHORT = JSON.parse(readFileSync(join(DATA, 'dict-short.json'), 'utf8')) as Record<string, string>;

const STOP = new Set(
  'the a an and or but to of in on at by for with from as is am are was were be been being do does did have has had this that these those it its he she they we you me him her them us my your his our their there here than then so if not no yes too very also just which what who whom whose where when why how himself herself myself itself themselves yourself ourselves such nor thus hence one'.split(
    ' ',
  ),
);
// çekimli biçimler (known, times…) ayrı kelime gibi öğretilmesin
const FORMS = JSON.parse(readFileSync(join(DATA, 'dict-forms.json'), 'utf8')) as Record<string, string>;
const isForm = (w: string) =>
  !!FORMS[w] || (w.endsWith('s') && !!CEFR[w.slice(0, -1)]) || (w.endsWith('es') && !!CEFR[w.slice(0, -2)]) || (w.endsWith('ed') && !!CEFR[w.slice(0, -2)]);

const freq = new Map<string, number>();
const count = (text: string) => {
  for (const w of text.toLowerCase().match(/[a-z]+/g) ?? []) freq.set(w, (freq.get(w) ?? 0) + 1);
};
const stories = JSON.parse(readFileSync(join(DATA, 'stories.json'), 'utf8')) as Record<string, string[]>;
for (const pages of Object.values(stories)) count(pages.join(' '));
for (const f of readdirSync(join(DATA, 'classics'))) {
  for (const c of JSON.parse(readFileSync(join(DATA, 'classics', f), 'utf8')) as { t: string }[]) count(c.t);
}

const out: Record<string, string[]> = {};
for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1']) {
  out[lvl] = Object.keys(CEFR)
    .filter((w) => CEFR[w] === lvl && /^[a-z]{3,12}$/.test(w) && !STOP.has(w) && SHORT[w] && !isForm(w))
    // "gördü (see)" gibi çekim kayıtları ayrı kelime sayılmaz
    .filter((w) => SHORT[w].length <= 40 && !/^[-(]/.test(SHORT[w]) && !/\([a-z ]+\)$/.test(SHORT[w]))
    .sort((a, b) => (freq.get(b) ?? 0) - (freq.get(a) ?? 0) || a.localeCompare(b))
    .slice(0, 480);
}
writeFileSync(join(DATA, 'path-words.json'), JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, `${v.length}: ${v.slice(0, 12).join(' ')}`])));
