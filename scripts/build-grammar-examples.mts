// Gramer derslerine kütüphanedeki kitaplardan gerçek örnek cümleler bulur.
// Çıktı: src/data/grammar-examples.json  { dersId: [{ s: cümle, b: kitapId }] }
// Çalıştırma: node scripts/build-grammar-examples.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const DATA = join(ROOT, 'src', 'data');

type Meta = { id: string; lvl: string };
const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const books = new Map<string, string>(); // id → seviye
for (const b of JSON.parse(readFileSync(join(DATA, 'books.json'), 'utf8')) as Meta[]) books.set(b.id, b.lvl);
for (const b of JSON.parse(readFileSync(join(DATA, 'classics.json'), 'utf8')) as Meta[]) books.set(b.id, b.lvl);

// ---- cümleleri topla ----
type Sent = { s: string; b: string; lvl: number; n: number };
const sentences: Sent[] = [];
const ARCHAIC = /\b(thee|thou|thy|thine|hath|doth|'tis|ye|art thou|whilst|shalt|wilt|nay)\b/i;

function addText(text: string, bookId: string) {
  const lvl = LV.indexOf(books.get(bookId) ?? 'B1');
  for (const para of text.split(/\n+/)) {
    for (let s of para.split(/(?<=[.!?]["”’]?)\s+(?=["“‘]?[A-Z])/)) {
      s = s.trim().replace(/^["“‘']+|["”’']+$/g, '').trim();
      if (!/^[A-Z]/.test(s) || !/[.!?]$/.test(s)) continue;
      if (/["“”_*\[\]{}|<>]/.test(s) || /\d{3,}/.test(s) || ARCHAIC.test(s)) continue;
      if ((s.match(/[‘’']/g)?.length ?? 0) > 3) continue;
      if (/\b(Mr|Mrs|Dr|St|Mt|[A-Z])\.$/.test(s)) continue;
      if (/[:;—]|\.\./.test(s)) continue;
      const n = s.split(/\s+/).length;
      if (n < 5 || n > 22) continue;
      sentences.push({ s, b: bookId, lvl, n });
    }
  }
}

const stories = JSON.parse(readFileSync(join(DATA, 'stories.json'), 'utf8')) as Record<string, string[]>;
for (const [id, pages] of Object.entries(stories)) addText(pages.join('\n'), id);
const KITAP = join(DATA, '..', '..', 'assets', 'kitap');
for (const f of readdirSync(KITAP)) {
  const id = `k-${f.replace(/\.book$/, '')}`;
  const chapters = JSON.parse(readFileSync(join(KITAP, f), 'utf8')) as { t: string }[];
  addText(chapters.map((c) => c.t).join('\n'), id);
}

// ---- ders başına desenler ----
const P: Record<string, RegExp> = {
  'to-be': /\b(I am|I'm|you are|we are|they are|he is|she is|it is)\b/,
  'there-is': /\b[Tt]here (is|are)\b/,
  'present-simple': /\b(he|she|it) (always|usually|often|sometimes|never) [a-z]+s\b/i,
  'present-simple-questions': /^(Do|Does) (you|he|she|they|we|it) [a-z]+\b[^.!]*\?$/,
  'present-continuous': /\b(am|is|are|I'm|you're|we're|they're) (?!going\b)(?!nothing|something|anything|everything|king|morning|evening|thing|ring|sing)[a-z]{2,}ing\b/,
  'simple-vs-continuous': /\bI (know|understand|believe|remember|don't know|don't understand)\b/,
  'plurals-countable': /\b(children|women|feet|teeth|mice|geese|knives|wolves|leaves)\b/,
  'articles-basic': /\ban (apple|hour|old|honest|egg|orange|umbrella|elephant|owl|island|eagle)\b/i,
  'pronouns-possessives': /\b(mine|yours|hers|ours|theirs)\b/,
  can: /\b(can|can't|cannot) (?!be\b)[a-z]+\b/,
  'past-be': /\b(I|he|she|it|we|they|you) (was|were) (very |so |too )?(happy|tired|sad|angry|hungry|afraid|glad|cold|hot|sorry|frightened)\b/,
  'past-simple': /\b(went|saw|came|took|ate|bought|caught|found|gave|ran) [a-z]+/,
  'prepositions-time': /\b(at (noon|midnight|night|dawn|sunset|sunrise)|on (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|in (the morning|the evening|the afternoon|winter|summer|spring|autumn))\b/,
  'prepositions-place': /\b(under|next to|between|behind|in front of|opposite) the [a-z]+/,
  'question-words': /^(What|Where|When|Who|Why|How|Which|Whose) [^.!]*\?$/,
  'some-any-much-many': /\b(any|many|much|a few|a little|a lot of) [a-z]+/,
  'past-continuous': /\b(was|were) [a-z]{3,}ing\b[^.]*\bwhen\b|\bwhile\b[^.]*\b(was|were) [a-z]{3,}ing\b/,
  'present-perfect': /\b(have|has|I've|you've|we've|they've) (never |just |already |ever )?(been|seen|done|gone|eaten|written|lost|found|made|taken|come|heard|known|forgotten|left|brought)\b/,
  'perfect-vs-past': /\b[Hh]ave you ever\b|\b(ago|yesterday|last night)\b/,
  'for-since': /\b(have|has|'ve) (been|known|lived|had|waited|worked)\b[^.]*\b(for|since)\b/,
  'going-to': /\b(am|is|are|I'm|you're|we're|they're|was|were) going to [a-z]+/,
  will: /\b(I'll|we'll|I will|we will|[Ss]hall I|[Ss]hall we)\b/,
  'future-arrangements': /\b(until|as soon as|when|before|after) (I|you|we|he|she|they) (get|come|arrive|return|find|see|finish)\b/,
  comparatives: /\b[a-z]+er than\b|\bmore [a-z]+ than\b|\bas [a-z]+ as\b/,
  superlatives: /\bthe (most [a-z]+|[a-z]+est|best|worst) [a-z]+ (in|of) (the|all|my|his|her)\b/,
  adverbs: /\b(quickly|slowly|carefully|quietly|happily|softly|loudly|suddenly|gently|politely)\b/,
  'must-have-to': /\b(must|mustn't|have to|has to|had to)\b/,
  should: /\b(should|ought to)\b/,
  'verb-ing-to': /\b(enjoy|enjoyed|finished|stopped|kept|decided|wanted|hoped|promised|refused|agreed|offered|learned) (to [a-z]+|[a-z]{3,}ing)\b/,
  'first-conditional': /\b[Ii]f [^,.]+,? (I|you|we|he|she|they|it)('ll| will)\b/,
  'too-enough': /\btoo [a-z]+ to\b|\b[a-z]+ enough to\b|\bso [a-z]+ that\b/,
  'present-perfect-continuous': /\b(have|has|'ve) been [a-z]{3,}ing\b/,
  'past-perfect': /\bhad (already |never |just |not )?(been|seen|done|gone|eaten|left|found|heard|lost|forgotten|come|taken|given|made|told|[a-z]+ed)\b/,
  'used-to': /\bused to (be|live|go|play|say|come|have|sit|walk|tell|think|call|make|take|sing|run)\b/,
  ability: /\b(was|were) able to\b|\bmanaged to\b|\bcould not\b|\bcouldn't\b/,
  'may-might': /\b(may|might) (be|have|not|come|go|get|find)\b/,
  'passive-basic': /\b(was|were|is|are) [a-z]+(ed|en|wn|ght) by\b/,
  'passive-tenses': /\b(has|have|had) been [a-z]+(ed|en|wn|ght)\b|\b(will|must|should|can|could|may|might) be [a-z]+(ed|en|wn|ght)\b/,
  'reported-statements': /\b(said|told (him|her|me|them|us)) (that )?(he|she|they|I|we) (was|were|had|would|could)\b/,
  'reported-questions': /\basked( (him|her|me|them|us))? (if|whether|where|why|what|how)\b|\btold (him|her|me|them|us) (not )?to\b/,
  'relative-clauses': /\bthe [a-z]+ (who|which|whose|where) [a-z]+/,
  'second-conditional': /\b[Ii]f (I|you|he|she|we|they|it) (were|had|knew|could|was)\b[^.]*\bwould\b/,
  'wish-present': /\bI wish (I|you|he|she|we|they|it) (were|was|had|could|knew|would)\b|\b[Ii]f only\b/,
  'question-tags': /, (isn't|aren't|wasn't|don't|doesn't|didn't|won't|can't|haven't|hasn't|wouldn't|couldn't|is|are|do|does|did|will|can|have|shall) (it|he|she|you|they|we|I)\?$/,
  'verb-object-infinitive': /\b(let|made|make) (me|him|her|us|them) [a-z]+\b|\b(wanted|asked|told|begged|ordered|allowed) (me|him|her|us|them) to\b/,
  'future-continuous-perfect': /\bwill (be [a-z]{3,}ing|have (been|done|gone|seen|[a-z]+ed))\b/,
  'modal-deduction': /\b(must|can't|cannot|could not) be\b/,
  'modal-perfect': /\b(must|should|could|might|may|would|can't|couldn't|shouldn't) have (been|done|gone|seen|known|had|[a-z]+ed)\b/,
  'third-conditional': /\b[Ii]f [^.]*\bhad [a-z]+[^.]*\bwould have\b|\bwould have [a-z]+[^.]* if [^.]*\bhad\b/,
  'mixed-conditionals-wish-past': /\bI wish (I|you|he|she|we|they) had\b|\b[Ii]f only (I|you|he|she|we|they) had\b/,
  'non-defining-relative': /, (who|which|whom|whose) /,
  causative:
    /\b(had|have|has|get|got|having) (my|his|her|their|our|your|the) (hair|house|car|clothes|picture|portrait|face|shoes|boots|teeth|watch|room|coat|horse|carriage|roof|door|dress|beard) (cut|made|done|mended|repaired|built|painted|washed|cleaned|taken|stolen|shaved|brushed|shod|fixed)\b/,
  'impersonal-passive': /\b(is|are|was|were) (said|thought|believed|known|reported|supposed) to\b|\b[Ii]t (is|was) (said|thought|believed|known) that\b/,
  'reporting-verbs': /\b(denied|admitted|suggested|refused|promised|warned|advised|apologised|apologized|insisted|threatened) [a-z]+/,
  'gerund-infinitive-meaning': /\b(remember|remembered|forget|forgot|stopped|tried|regret|regretted) (to [a-z]+|[a-z]{3,}ing)\b/,
  'contrast-linkers': /\b([Aa]lthough|[Dd]espite|[Ii]n spite of|[Hh]owever|[Ww]hereas)\b/,
  'be-used-to': /\b(was|were|am|is|are|get|got|getting) used to\b/,
  'articles-advanced': /\bthe (poor|rich|old|young|sick|dead|English|French|Spanish|Thames|Nile|Alps|Atlantic|Pacific|Mediterranean)\b/,
  inversion: /^(Never|Seldom|Rarely|Hardly|Scarcely|No sooner|Not only|Only then|Little) (had|have|has|did|do|does|was|were|is|could|would|can|will) /,
  'cleft-sentences':
    /^It (was|is) (?!(evident|clear|true|possible|likely|strange|impossible|plain|obvious|necessary|certain|said|thought|known|probable|natural|odd|curious|lucky|fortunate|so|such|a pity|time|no|one|not|only|partly)\b)[^,.?]{2,30} (that|who) [^?]*[.!]$|^What (?!an? )[a-z ]+ (is|was) [^?]*[.!]$/,
  'participle-clauses': /^(Having [a-z]+(ed|en|wn|ne|t)\b|[A-Z][a-z]+ing [a-z]+[^,.]{0,30}, (he|she|they|I|we|the)\b)/,
  'subjunctive-formal': /\b(I'd|I had|I would) rather\b|\bas if (he|she|it|I|they|we) were\b|\btime (we|you|I) (went|were|got)\b/,
  hedging: /\b(seem|seems|seemed|appear|appears|appeared) to\b|\btend(s|ed)? to\b/,
  'discourse-markers': /^(Moreover|Furthermore|Nevertheless|Therefore|Consequently|Besides|Thus|Meanwhile),/,
  'advanced-future-past': /\b(was|were) (about to|going to|on the point of)\b/,
};

const LESSON_LVL: Record<string, number> = {};
for (const lvl of ['a1', 'a2', 'b1', 'b2', 'c1']) {
  const src = readFileSync(join(DATA, 'grammar', `${lvl}.ts`), 'utf8');
  for (const m of src.matchAll(/\bid: '([^']+)'/g)) LESSON_LVL[m[1]] = LV.indexOf(lvl.toUpperCase());
}
const missing = Object.keys(LESSON_LVL).filter((id) => !P[id]);
const extra = Object.keys(P).filter((id) => !(id in LESSON_LVL));
if (extra.length) throw new Error(`desen var ama ders yok: ${extra.join(', ')}`);

const out: Record<string, { s: string; b: string }[]> = {};
for (const [id, re] of Object.entries(P)) {
  const lvl = LESSON_LVL[id];
  const hits = sentences
    .filter((x) => re.test(x.s))
    .map((x) => ({ ...x, score: Math.abs(x.lvl - Math.max(lvl, 1)) * 3 + Math.abs(x.n - 11) / 3 }))
    .sort((a, b) => a.score - b.score || a.s.localeCompare(b.s));
  const used = new Set<string>();
  const seen = new Set<string>();
  const picked: { s: string; b: string }[] = [];
  for (const h of hits) {
    if (used.has(h.b) || seen.has(h.s)) continue;
    seen.add(h.s);
    used.add(h.b);
    picked.push({ s: h.s, b: h.b });
    if (picked.length >= 4) break;
  }
  if (picked.length) out[id] = picked;
}

writeFileSync(join(DATA, 'grammar-examples.json'), JSON.stringify(out));
const empty = Object.keys(LESSON_LVL).filter((id) => !out[id]);
console.log(`${sentences.length} cümle tarandı; ${Object.keys(out).length} derse örnek bulundu.`);
console.log('örneksiz:', [...missing, ...empty.filter((x) => !missing.includes(x))].join(', ') || '—');
