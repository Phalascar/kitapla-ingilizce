// Aralıklı tekrar (spaced repetition): SM-2 algoritmasının sadeleştirilmiş hali.
// İleride FSRS ile değiştirilebilir; kart yapısı buna uygun.

export type Grade = 0 | 1 | 2 | 3; // 0 = Tekrar, 1 = Zor, 2 = İyi, 3 = Kolay

export type Card = {
  lemma: string;
  meaning: string;
  /** kelimenin geçtiği cümle */
  example?: string;
  bookId?: string;
  addedAt: number;
  due: number;
  /** gün cinsinden aralık */
  interval: number;
  ease: number;
  reps: number;
  lapses: number;
};

const MINUTE = 60_000;
const DAY = 86_400_000;

export function newCard(lemma: string, meaning: string, example?: string, bookId?: string): Card {
  const now = Date.now();
  return { lemma, meaning, example, bookId, addedAt: now, due: now, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
}

export function reviewCard(card: Card, grade: Grade, now = Date.now()): Card {
  let { interval, ease, reps, lapses } = card;
  if (grade === 0) {
    return { ...card, reps: 0, lapses: lapses + 1, ease: Math.max(1.3, ease - 0.2), interval: 0, due: now + 10 * MINUTE };
  }
  if (grade === 1) {
    interval = Math.max(1, Math.round(interval * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (grade === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
  } else {
    interval = reps === 0 ? 3 : Math.round(Math.max(1, interval) * ease * 1.3);
    ease = ease + 0.15;
  }
  return { ...card, interval, ease, reps: reps + 1, lapses, due: now + interval * DAY };
}

export type Strength = 'yeni' | 'öğreniliyor' | 'öğrenildi';

export function strength(card: Card): Strength {
  if (card.reps === 0) return 'yeni';
  if (card.interval >= 21) return 'öğrenildi';
  return 'öğreniliyor';
}

export function isDue(card: Card, now = Date.now()): boolean {
  return card.due <= now;
}
