import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Level } from './data';
import { newCard, reviewCard, type Card, type Grade } from './srs';

const STORAGE_KEY = 'kitapla-ingilizce:v1';

/** Günlük görev hedefleri */
export const GOALS = { pages: 5, words: 3, reviews: 5 } as const;
export const XP = { page: 1, word: 2, review: 1, book: 10, day: 20 } as const;

export type DayStats = { date: string; pages: number; words: number; reviews: number; completed: boolean };
export type BookProgress = { page: number; finished: boolean; lastOpened: number };

export type AppState = {
  version: 1;
  level: Level | null;
  testDone: boolean;
  xp: number;
  streak: number;
  bestStreak: number;
  lastCompleteDate: string | null;
  today: DayStats;
  words: Record<string, Card>;
  books: Record<string, BookProgress>;
  lastBookId: string | null;
};

export function dateKey(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dateKey(d);
}

function emptyDay(): DayStats {
  return { date: dateKey(), pages: 0, words: 0, reviews: 0, completed: false };
}

function initialState(): AppState {
  return {
    version: 1,
    level: null,
    testDone: false,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastCompleteDate: null,
    today: emptyDay(),
    words: {},
    books: {},
    lastBookId: null,
  };
}

/** Gün değiştiyse günlük sayaçları sıfırla. */
function rollover(s: AppState): AppState {
  return s.today.date === dateKey() ? s : { ...s, today: emptyDay() };
}

/** Üç görev de bittiyse günü tamamla, seriyi ve XP'yi güncelle. */
function checkDay(s: AppState): AppState {
  const t = s.today;
  if (t.completed || t.pages < GOALS.pages || t.words < GOALS.words || t.reviews < GOALS.reviews) return s;
  const today = dateKey();
  const streak = s.lastCompleteDate === yesterdayKey() ? s.streak + 1 : s.lastCompleteDate === today ? s.streak : 1;
  return {
    ...s,
    today: { ...t, completed: true },
    xp: s.xp + XP.day,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    lastCompleteDate: today,
  };
}

/** Bugün ya da dün tamamlanmadıysa seri bozulmuştur. */
export function currentStreak(s: AppState): number {
  return s.lastCompleteDate === dateKey() || s.lastCompleteDate === yesterdayKey() ? s.streak : 0;
}

type Actions = {
  setLevel: (level: Level) => void;
  addWord: (lemma: string, meaning: string, example?: string, bookId?: string) => void;
  removeWord: (lemma: string) => void;
  gradeWord: (lemma: string, grade: Grade) => void;
  openBook: (bookId: string) => void;
  turnPage: (bookId: string, page: number) => void;
  finishBook: (bookId: string) => void;
  resetAll: () => void;
};

type Store = { state: AppState; ready: boolean } & Actions;

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // açılışta kayıtlı ilerlemeyi yükle
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as AppState;
          if (saved.version === 1) setState(rollover({ ...initialState(), ...saved }));
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // her değişiklikte (kısa gecikmeyle) kaydet
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 300);
  }, [state, ready]);

  const update = useCallback((fn: (s: AppState) => AppState) => {
    setState((prev) => checkDay(fn(rollover(prev))));
  }, []);

  const actions = useMemo<Actions>(
    () => ({
      setLevel: (level) => update((s) => ({ ...s, level, testDone: true })),
      addWord: (lemma, meaning, example, bookId) =>
        update((s) => {
          if (s.words[lemma]) return s;
          return {
            ...s,
            words: { ...s.words, [lemma]: newCard(lemma, meaning, example, bookId) },
            today: { ...s.today, words: s.today.words + 1 },
            xp: s.xp + XP.word,
          };
        }),
      removeWord: (lemma) =>
        update((s) => {
          const card = s.words[lemma];
          if (!card) return s;
          const words = { ...s.words };
          delete words[lemma];
          // bugün eklenip silinen kelime görev ve XP'den düşülür (ekle-sil ile puan kasılmasın)
          const addedToday = dateKey(new Date(card.addedAt)) === s.today.date && card.reps === 0;
          return addedToday && !s.today.completed
            ? { ...s, words, today: { ...s.today, words: Math.max(0, s.today.words - 1) }, xp: Math.max(0, s.xp - XP.word) }
            : { ...s, words };
        }),
      gradeWord: (lemma, grade) =>
        update((s) => {
          const card = s.words[lemma];
          if (!card) return s;
          return {
            ...s,
            words: { ...s.words, [lemma]: reviewCard(card, grade) },
            today: { ...s.today, reviews: s.today.reviews + 1 },
            xp: s.xp + XP.review,
          };
        }),
      openBook: (bookId) =>
        update((s) => ({
          ...s,
          lastBookId: bookId,
          books: { ...s.books, [bookId]: { ...(s.books[bookId] ?? { page: 0, finished: false }), lastOpened: Date.now() } },
        })),
      turnPage: (bookId, page) =>
        update((s) => {
          const prev = s.books[bookId] ?? { page: 0, finished: false, lastOpened: Date.now() };
          const forward = page > prev.page;
          return {
            ...s,
            books: { ...s.books, [bookId]: { ...prev, page } },
            today: forward ? { ...s.today, pages: s.today.pages + 1 } : s.today,
            xp: forward ? s.xp + XP.page : s.xp,
          };
        }),
      finishBook: (bookId) =>
        update((s) => {
          const prev = s.books[bookId] ?? { page: 0, finished: false, lastOpened: Date.now() };
          return {
            ...s,
            books: { ...s.books, [bookId]: { ...prev, page: 0, finished: true } },
            today: { ...s.today, pages: s.today.pages + 1 },
            xp: s.xp + XP.page + (prev.finished ? 0 : XP.book),
          };
        }),
      resetAll: () => setState(initialState()),
    }),
    [update],
  );

  const value = useMemo(() => ({ state, ready, ...actions }), [state, ready, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore, StoreProvider içinde kullanılmalı');
  return ctx;
}
