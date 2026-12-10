// Gramer müfredatı: A1'den C1'e kendi yazdığımız dersler (src/data/grammar/*.ts).
// Konu sırası yaygın gramer müfredatlarını izler; anlatımlar ve sorular bu uygulama için yazıldı.
import { A1 } from '@/data/grammar/a1';
import { A2 } from '@/data/grammar/a2';
import { B1 } from '@/data/grammar/b1';
import { B2 } from '@/data/grammar/b2';
import { C1 } from '@/data/grammar/c1';

import type { Level } from './data';
import type { Question } from './quiz';

export type GrammarNote = {
  /** alt başlık */
  h: string;
  /** Türkçe anlatım (satır sonları paragraf) */
  b: string;
  /** örnekler: [İngilizce, Türkçe] */
  ex?: [string, string][];
};

export type GrammarLesson = {
  id: string;
  lvl: Level;
  /** Türkçe başlık */
  title: string;
  /** İngilizce adı ve kalıbı, ör. "Present Simple (I work)" */
  en: string;
  /** tek cümlelik özet */
  sum: string;
  notes: GrammarNote[];
  /** Türkçe konuşanların sık yaptığı hatalar */
  tips?: string[];
  qs: Question[];
};

export const GRAMMAR_LEVELS: { lvl: Level; title: string; lessons: GrammarLesson[] }[] = [
  { lvl: 'A1', title: 'Başlangıç', lessons: A1 },
  { lvl: 'A2', title: 'Temel', lessons: A2 },
  { lvl: 'B1', title: 'Orta', lessons: B1 },
  { lvl: 'B2', title: 'Orta üstü', lessons: B2 },
  { lvl: 'C1', title: 'İleri', lessons: C1 },
];

export const LESSONS: GrammarLesson[] = GRAMMAR_LEVELS.flatMap((l) => l.lessons);
const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));

export function getLesson(id: string): GrammarLesson | undefined {
  return BY_ID.get(id);
}

/** Kitaplardan bulunmuş örnek cümleler (scripts/build-grammar-examples.mts üretir). */
const EXAMPLES = require('@/data/grammar-examples.json') as Record<string, { s: string; b: string }[]>;

export function lessonExamples(id: string): { s: string; b: string }[] {
  return EXAMPLES[id] ?? [];
}

// ---------- aralıklı tekrar (Leitner kutuları) ----------

export type LessonProgress = {
  done: boolean;
  /** en iyi sınav sonucu, 0–1 */
  best: number;
  /** kutu: 1 (her gün) … 5 (ayda bir) */
  box: number;
  /** bir sonraki hatırlatmanın zamanı */
  due: number;
};

const DAY = 86_400_000;
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

export function afterLesson(prev: LessonProgress | undefined, score: number, now = Date.now()): LessonProgress {
  return { done: true, best: Math.max(prev?.best ?? 0, score), box: 1, due: now + DAY };
}

export function afterReview(p: LessonProgress, correct: boolean, now = Date.now()): LessonProgress {
  const box = correct ? Math.min(5, p.box + 1) : 1;
  return { ...p, box, due: now + BOX_DAYS[box] * DAY };
}

/** Hatırlatma soruları: zamanı gelen derslerden, yoksa bitirilmiş herhangi bir dersten. */
export function reviewQuestions(progress: Record<string, LessonProgress>, n: number, now = Date.now()) {
  const done = LESSONS.filter((l) => progress[l.id]?.done);
  if (!done.length) return [];
  const due = done.filter((l) => progress[l.id].due <= now).sort((a, b) => progress[a.id].due - progress[b.id].due);
  const pool = due.length ? due : [...done].sort((a, b) => progress[a.id].box - progress[b.id].box);
  const out: { lesson: GrammarLesson; q: Question }[] = [];
  for (let i = 0; out.length < n && i < n * 4; i++) {
    const lesson = pool[i % pool.length];
    const q = lesson.qs[Math.floor(Math.random() * lesson.qs.length)];
    if (!out.some((x) => x.q === q)) out.push({ lesson, q });
  }
  return out;
}

export function dueLessonCount(progress: Record<string, LessonProgress>, now = Date.now()): number {
  return LESSONS.filter((l) => progress[l.id]?.done && progress[l.id].due <= now).length;
}

/** Sıradaki ders: kullanıcının seviyesindeki ilk bitmemiş ders (yoksa baştan ilk bitmemiş). */
export function nextLesson(progress: Record<string, LessonProgress>, level: Level | null): GrammarLesson | undefined {
  const fromLevel = LESSONS.find((l) => !progress[l.id]?.done && (!level || l.lvl === level));
  return fromLevel ?? LESSONS.find((l) => !progress[l.id]?.done);
}
