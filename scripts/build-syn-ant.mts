// "Eş mi, zıt mı?" oyunu için kelime çiftleri: sözlükteki eş ve zıt anlamlılardan,
// iki kelimesi de B2 ve altı seviyede olan çiftler.
// Çıktı: src/data/syn-ant.json  { s: [[kelime, eş], ...], a: [[kelime, zıt], ...] }
// Çalıştırma: node scripts/build-syn-ant.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const DATA = join(ROOT, 'src', 'data');
const CEFR = JSON.parse(readFileSync(join(DATA, 'cefr.json'), 'utf8')) as Record<string, string>;
const SHORT = JSON.parse(readFileSync(join(DATA, 'dict-short.json'), 'utf8')) as Record<string, string>;
const RANK: Record<string, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
const ok = (w: string) => /^[a-z]{3,12}$/.test(w) && RANK[CEFR[w]] !== undefined && !!SHORT[w];

const syn = new Map<string, [string, string]>();
const synList = new Map<string, string[]>();
const ant = new Map<string, [string, string]>();
const antList = new Map<string, string[]>();
const key = (a: string, b: string) => [a, b].sort().join('|');

for (const f of readdirSync(join(ROOT, 'assets', 'sozluk'))) {
  if (!/^e\d+\.dict$/.test(f)) continue;
  const chunk = JSON.parse(readFileSync(join(ROOT, 'assets', 'sozluk', f), 'utf8')) as Record<string, { s?: string[]; a?: string[] }>;
  for (const [w, e] of Object.entries(chunk)) {
    if (!ok(w)) continue;
    synList.set(w, (e.s ?? []).slice(0, 6));
    antList.set(w, e.a ?? []);
  }
}
// eş anlamlı çift: sözlük birini diğerinin eşi olarak veriyor VE Türkçe anlamlarından biri ortak
const trSet = (w: string) => new Set(SHORT[w].split(/[,;]/).map((x) => x.replace(/\([^)]*\)/g, '').trim()).filter(Boolean));
for (const [w, list] of synList) {
  for (const s of list) {
    if (!ok(s) || s === w) continue;
    const a = trSet(w);
    if ([...trSet(s)].some((m) => a.has(m))) syn.set(key(w, s), [w, s]);
  }
}
// zıt anlamlı çift: iki kelime de birbirini zıt olarak veriyorsa
for (const [w, list] of antList) {
  for (const a of list) if (ok(a) && a !== w && antList.get(a)?.includes(w)) ant.set(key(w, a), [w, a]);
}
// zıt olarak da geçen çiftler eş anlamlılardan çıkarılır
for (const k of ant.keys()) syn.delete(k);

const out = { s: [...syn.values()], a: [...ant.values()] };
writeFileSync(join(DATA, 'syn-ant.json'), JSON.stringify(out));
console.log(`eş: ${out.s.length}, zıt: ${out.a.length}`);
console.log('örnek eş:', out.s.slice(0, 12).map((p) => p.join('=')).join(' '));
console.log('örnek zıt:', out.a.slice(0, 12).map((p) => p.join('≠')).join(' '));
