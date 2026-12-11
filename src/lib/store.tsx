import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Level } from './data';
import { afterLesson, afterReview, type LessonProgress } from './grammar';
import { pickQuests, QUESTS, type QuestKey } from './quests';
import { newCard, reviewCard, type Card, type Grade } from './srs';
import { nextProgress, type VocabOutcome, type VocabProgress } from './vocab';

const STORAGE_KEY = 'kitapla-ingilizce:v1';

/** Eski ekranlar için: temel görev hedefleri */
export const GOALS = { pages: QUESTS.pages.goal, words: QUESTS.words.goal, reviews: QUESTS.reviews.goal } as const;
export const XP = { page: 1, word: 2, review: 1, book: 10, day: 20, lesson: 15, grammar: 1, node: 10, toefl: 8, bonus: 10, chest: 15 } as const;
/** bir dersten (günlük ders, kelime seti) kazanılabilecek en fazla XP */
export const MAX_LESSON_XP = 60;

export type DayStats = {
  date: string;
  pages: number;
  words: number;
  reviews: number;
  /** oynanan oyun */
  games: number;
  /** çözülen gramer hatırlatma sorusu */
  grammar: number;
  /** bitirilen gramer dersi */
  lessons: number;
  /** yapılan TOEFL alıştırması */
  toefl: number;
  /** haritada tamamlanan durak */
  path: number;
  /** bitirilen günlük ders (gün bunun bitmesiyle tamamlanır) */
  daily: number;
  /** bugün öğrenilen yeni kelime (Kelime Kulesi) */
  learned: number;
  /** bugün sesli söylenen cümle */
  spoken: number;
  /** ek görevlerin hepsi bitti, ödül verildi */
  bonus: boolean;
  /** bugünün görevleri (gün başında seçilir) */
  quests: QuestKey[];
  completed: boolean;
};
export type BookProgress = { page: number; finished: boolean; lastOpened: number };
export type GameStats = { best: number; plays: number; last: number };
export type Settings = {
  /** günlük hatırlatma bildirimi */
  reminder: boolean;
  hour: number;
  minute: number;
  /** gramer günü: 0 Pazar … 6 Cumartesi */
  grammarDay: number;
  /** günlük derste öğretilecek yeni kelime sayısı */
  newPerDay: number;
  /** oyun ve bulmacaların kelime seviyesi (null: kendi seviyem) */
  gameLevel: Level | null;
  /** konuşma alıştırmaları kapalı (mikrofon kullanmadan) */
  speakOff: boolean;
  /** doğru/yanlış ses efektleri */
  sound: boolean;
  /** dokunma titreşimi */
  haptics: boolean;
  /** çocuk modu: tatlı tema, resimli sorular, kısa dersler, TOEFL gizli */
  kid: boolean;
};

/** Bir oyundan kazanılabilecek en fazla XP (puan kasılmasın) */
export const MAX_GAME_XP = 30;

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
  games: Record<string, GameStats>;
  /** gramer dersleri: ilerleme ve aralıklı tekrar */
  grammar: Record<string, LessonProgress>;
  /** haritada tamamlanan duraklar (zaman damgası) */
  path: Record<string, number>;
  /** günlük oyunların son oynandığı gün */
  daily: Record<string, string>;
  /** Kelime Kulesi: kelime → ilerleme */
  vocab: Record<string, VocabProgress>;
  /** günlük dersin açılışta en son gösterildiği gün */
  dailyShown: string | null;
  /** ilk açılış soruları (kim öğreniyor, günlük hedef) cevaplandı */
  onboarded: boolean;
  settings: Settings;
};

export const DEFAULT_SETTINGS: Settings = {
  reminder: false,
  hour: 20,
  minute: 0,
  grammarDay: 6,
  newPerDay: 5,
  gameLevel: null,
  speakOff: false,
  sound: true,
  haptics: true,
  kid: false,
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

function emptyDay(s?: Pick<AppState, 'settings' | 'words' | 'grammar'>): DayStats {
  const date = dateKey();
  return {
    date,
    pages: 0,
    words: 0,
    reviews: 0,
    games: 0,
    grammar: 0,
    lessons: 0,
    toefl: 0,
    path: 0,
    daily: 0,
    learned: 0,
    spoken: 0,
    bonus: false,
    quests: pickQuests({
      date,
      grammarDay: s?.settings.grammarDay ?? DEFAULT_SETTINGS.grammarDay,
      deckSize: s ? Object.keys(s.words).length : 0,
      lessonsDone: s ? Object.values(s.grammar).filter((p) => p.done).length : 0,
      kid: s?.settings.kid,
    }),
    completed: false,
  };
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
    games: {},
    grammar: {},
    path: {},
    daily: {},
    vocab: {},
    dailyShown: null,
    onboarded: false,
    settings: DEFAULT_SETTINGS,
  };
}

/** Gün değiştiyse günlük sayaçları sıfırla ve yeni görevleri seç. */
function rollover(s: AppState): AppState {
  return s.today.date === dateKey() ? s : { ...s, today: emptyDay(s) };
}

export function questProgress(t: DayStats): { key: QuestKey; value: number; goal: number; done: boolean }[] {
  return t.quests.map((key) => {
    const goal = QUESTS[key].goal;
    return { key, value: t[key], goal, done: t[key] >= goal };
  });
}

/**
 * Günlük ders bittiyse günü tamamla (seri ve XP). Ek görevlerin hepsi bitince
 * de küçük bir ödül verilir.
 */
function checkDay(s: AppState): AppState {
  let out = s;
  const t = s.today;
  if (!t.bonus && t.quests.length && questProgress(t).every((q) => q.done)) {
    out = { ...out, today: { ...out.today, bonus: true }, xp: out.xp + XP.bonus };
  }
  if (t.completed || t.daily < 1) return out;
  const today = dateKey();
  const streak = s.lastCompleteDate === yesterdayKey() ? s.streak + 1 : s.lastCompleteDate === today ? s.streak : 1;
  return {
    ...out,
    today: { ...out.today, completed: true },
    xp: out.xp + XP.day,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    lastCompleteDate: today,
  };
}

/** Bugün ya da dün tamamlanmadıysa seri bozulmuştur. */
export function currentStreak(s: AppState): number {
  return s.lastCompleteDate === dateKey() || s.lastCompleteDate === yesterdayKey() ? s.streak : 0;
}

/** Eski kayıtları yeni alanlarla tamamlar. */
function migrate(saved: AppState): AppState {
  const base = initialState();
  const s: AppState = {
    ...base,
    ...saved,
    grammar: saved.grammar ?? {},
    path: saved.path ?? {},
    daily: saved.daily ?? {},
    vocab: saved.vocab ?? {},
    dailyShown: saved.dailyShown ?? null,
    // eski kullanıcılar seviye testini yaptıysa açılış sorularını görmez
    onboarded: saved.onboarded ?? saved.testDone,
    settings: { ...DEFAULT_SETTINGS, ...saved.settings },
  };
  if (s.today.date !== dateKey()) return { ...s, today: emptyDay(s) };
  const fresh = emptyDay(s);
  // eski kayıtta bugünün görev listesi yoksa eski üç görev geçerli olsun
  return {
    ...s,
    today: {
      ...fresh,
      ...saved.today,
      quests: saved.today.quests ?? ['pages', 'words', 'reviews'],
      // eski sürümde bugün tamamlandıysa ek görev ödülü de alınmış sayılır
      bonus: saved.today.bonus ?? saved.today.completed,
    },
  };
}

type Actions = {
  setLevel: (level: Level) => void;
  addWord: (lemma: string, meaning: string, example?: string, bookId?: string) => void;
  removeWord: (lemma: string) => void;
  gradeWord: (lemma: string, grade: Grade) => void;
  openBook: (bookId: string) => void;
  turnPage: (bookId: string, page: number) => void;
  finishBook: (bookId: string) => void;
  /** oyun bitince skoru kaydeder ve XP verir; günlük oyunlarda günü işaretler */
  recordGame: (gameId: string, score: number, xp: number, opts?: { daily?: boolean }) => void;
  /** gramer dersi bitti (score: 0–1) */
  finishLesson: (lessonId: string, score: number) => void;
  /** gramer hatırlatma sorusu cevaplandı */
  answerGrammar: (lessonId: string, correct: boolean) => void;
  /** haritada bir durak tamamlandı */
  completeNode: (nodeId: string) => void;
  /** TOEFL alıştırması bitti (score: 0–100) */
  recordToefl: (task: string, score: number) => void;
  setSettings: (patch: Partial<Settings>) => void;
  /** Kelime Kulesi: bir kelimenin cevabı */
  vocabAnswer: (word: string, outcome: VocabOutcome) => void;
  /** bir ders/oturum bitti: XP ver; daily ise günün dersi sayılır */
  finishSession: (xp: number, opts?: { daily?: boolean; spoken?: number }) => void;
  /** haritada bir sandık açıldı */
  openChest: (nodeId: string) => void;
  /** günlük ders açılışta gösterildi */
  markDailyShown: () => void;
  /** açılış soruları bitti */
  finishOnboarding: (o: { kid: boolean; newPerDay: number; level?: Level }) => void;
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
          if (saved.version === 1) setState(migrate(saved));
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
      recordGame: (gameId, score, xp, opts) =>
        update((s) => {
          const prev = s.games[gameId] ?? { best: 0, plays: 0, last: 0 };
          return {
            ...s,
            games: { ...s.games, [gameId]: { best: Math.max(prev.best, score), plays: prev.plays + 1, last: score } },
            daily: opts?.daily ? { ...s.daily, [gameId]: s.today.date } : s.daily,
            today: { ...s.today, games: s.today.games + 1 },
            xp: s.xp + Math.max(0, Math.min(MAX_GAME_XP, Math.round(xp))),
          };
        }),
      finishLesson: (lessonId, score) =>
        update((s) => {
          const prev = s.grammar[lessonId];
          return {
            ...s,
            grammar: { ...s.grammar, [lessonId]: afterLesson(prev, score) },
            today: { ...s.today, lessons: s.today.lessons + 1 },
            xp: s.xp + (prev?.done ? 3 : XP.lesson),
          };
        }),
      answerGrammar: (lessonId, correct) =>
        update((s) => {
          const prev = s.grammar[lessonId];
          if (!prev) return s;
          return {
            ...s,
            grammar: { ...s.grammar, [lessonId]: afterReview(prev, correct) },
            today: { ...s.today, grammar: s.today.grammar + 1 },
            xp: s.xp + (correct ? XP.grammar : 0),
          };
        }),
      completeNode: (nodeId) =>
        update((s) => ({
          ...s,
          path: { ...s.path, [nodeId]: s.path[nodeId] ?? Date.now() },
          today: { ...s.today, path: s.today.path + 1 },
          xp: s.xp + (s.path[nodeId] ? 2 : XP.node),
        })),
      recordToefl: (task, score) =>
        update((s) => {
          const id = `toefl-${task}`;
          const prev = s.games[id] ?? { best: 0, plays: 0, last: 0 };
          return {
            ...s,
            games: { ...s.games, [id]: { best: Math.max(prev.best, score), plays: prev.plays + 1, last: score } },
            today: { ...s.today, toefl: s.today.toefl + 1 },
            xp: s.xp + XP.toefl,
          };
        }),
      setSettings: (patch) =>
        update((s) => {
          const settings = { ...s.settings, ...patch };
          // gramer günü değişince bugünün görevleri de yeniden seçilir (ilerleme korunur)
          const today =
            patch.grammarDay !== undefined && !s.today.completed ? { ...s.today, quests: emptyDay({ ...s, settings }).quests } : s.today;
          return { ...s, settings, today };
        }),
      vocabAnswer: (word, outcome) =>
        update((s) => {
          const prev = s.vocab[word];
          // ilk kez görülen kelime bugünün "öğrenilen" sayacına girer
          const fresh = !prev;
          return {
            ...s,
            vocab: { ...s.vocab, [word]: nextProgress(prev, outcome) },
            today: {
              ...s.today,
              learned: s.today.learned + (fresh && (outcome === 'known' || outcome === 'learned') ? 1 : 0),
            },
          };
        }),
      finishSession: (xp, opts) =>
        update((s) => ({
          ...s,
          xp: s.xp + Math.max(0, Math.min(MAX_LESSON_XP, Math.round(xp))),
          today: {
            ...s.today,
            daily: s.today.daily + (opts?.daily ? 1 : 0),
            spoken: s.today.spoken + (opts?.spoken ?? 0),
            // Yol'daki (kelime seti, gramer dersi, kontrol) her ders haritada bir adım sayılır
            path: s.today.path + (opts?.daily ? 0 : 1),
          },
        })),
      openChest: (nodeId) =>
        update((s) =>
          s.path[nodeId] ? s : { ...s, path: { ...s.path, [nodeId]: Date.now() }, xp: s.xp + XP.chest },
        ),
      markDailyShown: () => update((s) => ({ ...s, dailyShown: s.today.date })),
      finishOnboarding: ({ kid, newPerDay, level }) =>
        update((s) => ({
          ...s,
          onboarded: true,
          ...(level ? { level, testDone: true } : {}),
          settings: { ...s.settings, kid, newPerDay, ...(kid ? { gameLevel: 'A1' as Level } : {}) },
        })),
      resetAll: () => setState(initialState()),
    }),
    [update],
  );

  const value = useMemo(() => ({ state, ready, ...actions }), [state, ready, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

/** Çocuk modu açık mı? (sağlayıcının dışında da güvenle çağrılabilir; tema bunu kullanır) */
export function useKidMode(): boolean {
  return useContext(StoreContext)?.state.settings.kid ?? false;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore, StoreProvider içinde kullanılmalı');
  return ctx;
}
