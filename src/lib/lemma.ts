// Kelimenin sözlükteki kök halini (lemma) bulmak için basit kurallar.
// Hem uygulama hem de veri hazırlama betiği (scripts/build-data.ts) bunu kullanır,
// bu yüzden bu dosya başka dosya import etmemeli.

const IRREGULAR: Record<string, string> = {
  is: 'be', am: 'be', are: 'be', was: 'be', were: 'be', been: 'be', being: 'be',
  has: 'have', had: 'have', having: 'have', does: 'do', did: 'do', done: 'do', goes: 'go',
  went: 'go', gone: 'go', saw: 'see', seen: 'see', came: 'come', said: 'say', says: 'say',
  made: 'make', took: 'take', taken: 'take', got: 'get', gotten: 'get', gave: 'give',
  given: 'give', ran: 'run', ate: 'eat', eaten: 'eat', found: 'find', told: 'tell',
  thought: 'think', knew: 'know', known: 'know', felt: 'feel', left: 'leave', brought: 'bring',
  began: 'begin', begun: 'begin', sat: 'sit', stood: 'stand', fell: 'fall', fallen: 'fall',
  held: 'hold', kept: 'keep', met: 'meet', wrote: 'write', written: 'write', children: 'child',
  men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose',
  people: 'person', better: 'good', best: 'good', worse: 'bad', worst: 'bad', slept: 'sleep',
  flew: 'fly', flown: 'fly', drank: 'drink', drunk: 'drink', swam: 'swim', sang: 'sing',
  sung: 'sing', caught: 'catch', taught: 'teach', bought: 'buy', built: 'build', heard: 'hear',
  lost: 'lose', paid: 'pay', sold: 'sell', sent: 'send', spent: 'spend', won: 'win',
  woke: 'wake', woken: 'wake', wore: 'wear', worn: 'wear', threw: 'throw', thrown: 'throw',
  grew: 'grow', grown: 'grow', drew: 'draw', drawn: 'draw', drove: 'drive', driven: 'drive',
  rode: 'ride', ridden: 'ride', rose: 'rise', risen: 'rise', broke: 'break', broken: 'break',
  chose: 'choose', chosen: 'choose', forgot: 'forget', forgotten: 'forget', hid: 'hide',
  hidden: 'hide', bit: 'bite', bitten: 'bite', shook: 'shake', shaken: 'shake', stole: 'steal',
  stolen: 'steal', fought: 'fight', lay: 'lie', laid: 'lay', led: 'lead', meant: 'mean',
  understood: 'understand', became: 'become', leapt: 'leap', spoke: 'speak', spoken: 'speak',
  froze: 'freeze', frozen: 'freeze', hung: 'hang', shone: 'shine', swept: 'sweep', wept: 'weep',
  crept: 'creep', dug: 'dig', fed: 'feed', fled: 'flee', lit: 'light', sought: 'seek',
  stuck: 'stick', struck: 'strike', swung: 'swing', tore: 'tear', torn: 'tear', wound: 'wind',
  blew: 'blow', blown: 'blow', knelt: 'kneel', rang: 'ring', sank: 'sink', shot: 'shoot',
  slid: 'slide', spun: 'spin', sprang: 'spring', stung: 'sting', bent: 'bend', lent: 'lend',
  dealt: 'deal', learnt: 'learn', burnt: 'burn', dreamt: 'dream', smelt: 'smell', spilt: 'spill',
  leaves: 'leaf', wolves: 'wolf', knives: 'knife', lives: 'life', wives: 'wife', halves: 'half',
  shelves: 'shelf', thieves: 'thief', loaves: 'loaf', calves: 'calf',
  "can't": 'can', cannot: 'can', "won't": 'will', "shan't": 'shall', "i'm": 'i', "let's": 'let',
  an: 'a',
};

/** Ham kelimeyi küçük harfe çevirir, kıvrık kesme işaretini düzeltir, uçlardaki noktalamayı atar. */
export function normalizeWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/^[^a-z]+|[^a-z]+$/g, '');
}

/** Bir kelime için olası kök hallerini, en olası olandan başlayarak döndürür. */
export function lemmaCandidates(raw: string): string[] {
  let w = normalizeWord(raw);
  if (!w) return [];
  const out: string[] = [];
  const add = (x: string) => {
    if (x && !out.includes(x)) out.push(x);
  };
  if (w.includes("'") && IRREGULAR[w]) add(IRREGULAR[w]); // can't, won't, let's
  if (w.endsWith("n't")) {
    const base = w.slice(0, -3);
    add(IRREGULAR[base] ?? base);
  }
  w = w.replace(/'(s|ll|re|ve|d|m)$/, '');
  add(w); // önce kelimenin kendisi (people, better gibi kendi anlamı olanlar için)
  if (IRREGULAR[w]) add(IRREGULAR[w]);
  const strip = (re: RegExp, rep: string) => {
    if (re.test(w)) {
      const r = w.replace(re, rep);
      if (r.length >= 3) add(r);
    }
  };
  strip(/ies$/, 'y');
  strip(/ves$/, 'f');
  strip(/ves$/, 'fe');
  strip(/es$/, '');
  strip(/s$/, '');
  strip(/ied$/, 'y');
  strip(/(.)\1ed$/, '$1');
  strip(/ed$/, '');
  strip(/d$/, '');
  strip(/(.)\1ing$/, '$1');
  strip(/ing$/, '');
  strip(/ing$/, 'e');
  strip(/iest$/, 'y');
  strip(/(.)\1est$/, '$1');
  strip(/est$/, '');
  strip(/ier$/, 'y');
  strip(/(.)\1er$/, '$1');
  strip(/er$/, '');
  strip(/ily$/, 'y');
  strip(/ly$/, '');
  return out;
}

/** Sözlükte bulunan ilk aday kökü döndürür. */
export function findLemma<T>(raw: string, dict: Record<string, T>): string | null {
  for (const c of lemmaCandidates(raw)) {
    if (Object.prototype.hasOwnProperty.call(dict, c)) return c;
  }
  return null;
}

/** Sayfa metnini kelime ve kelime-olmayan parçalara böler (render için). */
export function splitWords(text: string): { text: string; isWord: boolean }[] {
  const parts: { text: string; isWord: boolean }[] = [];
  const re = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), isWord: false });
    parts.push({ text: m[0], isWord: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), isWord: false });
  return parts;
}
