// Ders adımları: günlük ders, Kelime Kulesi setleri ve gramer dersleri aynı
// "adım adım" oynatıcıyla (components/lesson-runner.tsx) çalışır.
import { LEVELS, type Level } from './data';
import { LESSONS, reviewQuestions, type GrammarLesson } from './grammar';
import type { Question } from './quiz';
import { hashString, seededShuffle } from './seed';
import type { AppState } from './store';
import { dueWords, newWords, setReviewWords, tierForLevel, type TierId, type VWord } from './vocab';

export type WordMode = 'en-tr' | 'tr-en' | 'listen';

export type Step =
  /** kelime sorusu; fresh: ilk kez soruluyor ("Bilmiyorum, öğret" seçeneği var) */
  | { t: 'word'; id: string; word: VWord; mode: WordMode; fresh: boolean }
  /** kelime kartı: anlam, telaffuz, örnek */
  | { t: 'teach'; id: string; word: VWord }
  /** gramer/cümle sorusu; listen: cümle sesli okunur, yazısı gösterilmez */
  | { t: 'quiz'; id: string; q: Question; listen?: boolean; tag?: string; lesson?: string }
  /** konuşma: cümleyi sesli söyle */
  | { t: 'speak'; id: string; text: string; tr?: string }
  /** kısa konu kartı (gramer dersinde) */
  | { t: 'note'; id: string; title: string; lines: string[]; ex?: [string, string][]; tip?: boolean };

let uid = 0;
const id = (p: string) => `${p}-${++uid}`;

const wordStep = (word: VWord, mode: WordMode, fresh: boolean): Step => ({ t: 'word', id: id('w'), word, mode, fresh });

/** Tekrar sorusunun biçimi: sırayla İngilizce→Türkçe, Türkçe→İngilizce, dinleme */
function reviewMode(i: number): WordMode {
  return (['tr-en', 'listen', 'en-tr'] as const)[i % 3];
}

/** Cümleyi kelime kartlarına böler (sıralama sorusu için). */
export function sentenceOrder(sentence: string, tr?: string): Question {
  const clean = sentence.replace(/[.!?]+$/, '');
  return { k: 'order', w: clean.split(/\s+/), a: clean, ...(tr ? { tr } : {}) };
}

const short = (s: string, max = 9) => s.split(/\s+/).length <= max;

// ---------- Kelime Kulesi ----------

/** Bir setten yeni kelimeler (+ zamanı gelmiş birkaç tekrar). */
export function vocabSession(tier: TierId, p: AppState['vocab'], opts: { set?: number; n?: number; review?: boolean }): Step[] {
  const n = opts.n ?? 8;
  if (opts.review) {
    const words = opts.set !== undefined ? setReviewWords(tier, opts.set, p, n) : dueWords(p, n);
    return words.map((w, i) => wordStep(w, reviewMode(i), false));
  }
  const fresh = newWords(tier, p, n, opts.set).map((w) => wordStep(w, 'en-tr', true));
  const reviews = dueWords(p, 3).map((w, i) => wordStep(w, reviewMode(i), false));
  // tekrarlar araya serpiştirilir
  const out = [...fresh];
  reviews.forEach((r, i) => out.splice(Math.min(out.length, 2 + i * 3), 0, r));
  return out;
}

// ---------- günlük ders ----------

/** Kullanıcının seviyesine uygun gramer dersleri (önce bitirdikleri). */
function lessonsFor(s: Pick<AppState, 'grammar' | 'level'>): GrammarLesson[] {
  const max = Math.max(0, LEVELS.indexOf(s.level ?? 'A1'));
  const done = LESSONS.filter((l) => s.grammar[l.id]?.done);
  const fit = LESSONS.filter((l) => LEVELS.indexOf(l.lvl) <= max);
  return done.length >= 3 ? done : [...done, ...fit.filter((l) => !done.includes(l))];
}

export type DailyPart = { icon: string; label: string; count: number };

/**
 * Günün dersi: tekrar, yeni kelimeler, cümle kurma, dinleme, konuşma ve
 * öğrenilen gramerden kısa sorular. Aynı gün aynı cümleler gelir.
 */
export function dailySession(s: AppState, round = 0): { steps: Step[]; parts: DailyPart[] } {
  const seed = `${s.today.date}-${round}`;
  const tier = tierForLevel(s.level);
  const reviews = dueWords(s.vocab, 3).map((w, i) => wordStep(w, reviewMode(i + hashString(seed)), false));
  const fresh = newWords(tier, s.vocab, s.settings.newPerDay).map((w) => wordStep(w, 'en-tr', true));

  // cümle kurma: gramer derslerindeki çeviri soruları
  const lessons = lessonsFor(s);
  const orders = seededShuffle(
    lessons.flatMap((l) => l.qs.filter((q) => q.k === 'order' && q.tr).map((q) => ({ q, lesson: l.id }))),
    seed,
  ).slice(0, 3);
  const build: Step[] = orders.map(({ q, lesson }) => ({ t: 'quiz', id: id('o'), q, tag: 'Cümleyi kur', lesson }));

  // dinleme ve konuşma: yeni kelimelerin örnek cümleleri, yoksa cümle kurma cevapları
  const freshWords = fresh.flatMap((x) => (x.t === 'word' ? [x.word] : []));
  const sentences = [
    ...freshWords.filter((w) => w.ex && short(w.ex, 8)).map((w) => ({ s: w.ex, tr: undefined as string | undefined })),
    ...orders.map(({ q }) => (q.k === 'order' ? { s: q.a, tr: q.tr } : null)).filter((x): x is { s: string; tr: string | undefined } => !!x),
    ...seededShuffle(
      lessons.flatMap((l) => l.notes.flatMap((n) => n.ex ?? [])).filter(([en]) => short(en, 8) && !/[\/…]/.test(en)),
      `${seed}-ex`,
    )
      .slice(0, 4)
      .map(([en, tr]) => ({ s: en, tr })),
  ];
  const listenSrc = sentences[0];
  const speakSrc = sentences.filter((x) => x !== listenSrc).slice(0, s.settings.speakOff ? 0 : 2);
  const listen: Step[] = listenSrc
    ? [{ t: 'quiz', id: id('l'), q: sentenceOrder(listenSrc.s), listen: true, tag: 'Dinle ve sırala' }]
    : [];
  const speak: Step[] = speakSrc.map((x) => ({ t: 'speak', id: id('s'), text: x.s, tr: x.tr }));

  // öğrenilmiş gramerden bir hatırlatma sorusu
  const grammar: Step[] = reviewQuestions(s.grammar, 1).map(({ lesson, q }) => ({
    t: 'quiz',
    id: id('g'),
    q,
    tag: `Gramer: ${lesson.title}`,
    lesson: lesson.id,
  }));

  // sıra: ısınma → yeni kelimeler → cümle → dinleme → konuşma → karışık
  const steps: Step[] = [];
  const take = <T,>(a: T[]) => a.shift();
  const push = (x: Step | undefined) => x && steps.push(x);
  push(take(reviews));
  push(take(fresh));
  push(take(fresh));
  push(take(fresh));
  push(take(build));
  push(take(listen));
  push(take(fresh));
  push(take(fresh));
  push(take(speak));
  push(take(build));
  push(take(reviews));
  push(take(grammar));
  push(take(speak));
  push(take(build));
  for (const rest of [fresh, reviews, listen, speak, build]) while (rest.length) push(rest.shift());

  const count = (t: Step['t'], f?: (x: Step) => boolean) => steps.filter((x) => x.t === t && (!f || f(x))).length;
  const parts: DailyPart[] = [
    { icon: '🌱', label: 'yeni kelime', count: freshWords.length },
    { icon: '🔁', label: 'kelime tekrarı', count: count('word', (x) => x.t === 'word' && !x.fresh) },
    { icon: '🧩', label: 'cümle kurma', count: count('quiz', (x) => x.t === 'quiz' && x.tag === 'Cümleyi kur') },
    { icon: '🎧', label: 'dinleme', count: count('quiz', (x) => x.t === 'quiz' && !!x.listen) },
    { icon: '🗣️', label: 'konuşma', count: count('speak') },
    { icon: '✍️', label: 'gramer', count: count('quiz', (x) => x.t === 'quiz' && !!x.tag?.startsWith('Gramer')) },
  ].filter((x) => x.count > 0);
  return { steps, parts };
}

// ---------- gramer dersi ----------

/**
 * Gramer dersi, uzun bir konu anlatımı yerine küçük adımlara bölünür:
 * kısa bir not → hemen 2–3 soru → sonraki not … ; sık hatalar araya girer,
 * en sonda konuyu pekiştiren bir cümle söyleme adımı vardır.
 */
export function grammarSession(lesson: GrammarLesson, speakOff = false): Step[] {
  const qs = seededShuffle(lesson.qs, `${lesson.id}-${Date.now()}`);
  const notes = lesson.notes;
  const per = Math.max(2, Math.ceil(qs.length / Math.max(1, notes.length)));
  const steps: Step[] = [];
  notes.forEach((n, i) => {
    steps.push({
      t: 'note',
      id: id('n'),
      title: n.h,
      lines: n.b.split('\n').filter(Boolean),
      ex: n.ex?.slice(0, 3),
    });
    for (const q of qs.slice(i * per, (i + 1) * per)) steps.push({ t: 'quiz', id: id('q'), q, lesson: lesson.id });
    if (i === 0 && lesson.tips?.length) {
      steps.push({ t: 'note', id: id('n'), title: 'Dikkat, tuzak!', lines: lesson.tips, tip: true });
    }
  });
  for (const q of qs.slice(notes.length * per)) steps.push({ t: 'quiz', id: id('q'), q, lesson: lesson.id });
  const say = notes.flatMap((n) => n.ex ?? []).find(([en]) => short(en, 9) && !/[\/…]/.test(en));
  if (say && !speakOff) steps.push({ t: 'speak', id: id('s'), text: say[0], tr: say[1] });
  return steps;
}

/** Kelime adımı için seviye (rozette gösterilir) */
export function stepLevel(step: Step): Level | undefined {
  return step.t === 'word' || step.t === 'teach' ? step.word.lvl : undefined;
}
