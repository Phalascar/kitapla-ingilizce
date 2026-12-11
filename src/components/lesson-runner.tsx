// Duolingo tarzı ders oynatıcı: adımlar tek tek gelir, her cevaptan sonra altta
// renkli bir geri bildirim çıkar. Yanlış yapılan kelime öğretilir ve birkaç adım
// sonra yeniden sorulur; yanlış gramer sorusu dersin sonunda bir kez daha gelir.
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInRight, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QuestionView } from '@/components/quiz-runner';
import { SpeakView } from '@/components/speak-view';
import { Body, Button, confirmAsync, LevelBadge, Mascot, Pill, ProgressBar, Row } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useDictEntry } from '@/lib/dictionary';
import type { Step, WordMode } from '@/lib/lesson';
import { correctText, isCorrect } from '@/lib/quiz';
import { seededShuffle } from '@/lib/seed';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';
import { MAX_LESSON_XP, useStore } from '@/lib/store';
import { distractors, picture, pictureDistractors, POS_TR, type VWord } from '@/lib/vocab';

/** Yanlış cevaptan sonra kelime başka bir biçimde yeniden sorulur */
const AGAIN: Record<WordMode, WordMode> = { 'en-tr': 'tr-en', listen: 'tr-en', 'tr-en': 'listen', pic: 'pic-en', 'pic-en': 'pic' };

export type LessonSummary = {
  correct: number;
  total: number;
  xp: number;
  /** ilk kez görülüp öğrenilen (ya da zaten bilinen) kelime */
  learned: number;
  bestCombo: number;
  spoken: number;
  /** ilk denemede doğru cevaplanan soruların oranı (0–1) */
  score: number;
};

type Feedback = { ok: boolean; answer?: string; note?: string; listen?: string };

const PRAISE = ['Harika!', 'Süper!', 'Tam isabet!', 'Mükemmel!', 'Bravo!', 'Çok iyi!', 'Aynen böyle!'];

export function LessonRunner({
  steps: initial,
  daily,
  onQuiz,
  onDone,
  onExit,
  finishLabel = 'Devam',
}: {
  steps: Step[];
  daily?: boolean;
  /** her soru cevaplandığında (gramer ilerlemesi için) */
  onQuiz?: (step: Extract<Step, { t: 'quiz' }>, correct: boolean) => void;
  onDone: (s: LessonSummary) => void;
  onExit: () => void;
  finishLabel?: string;
}) {
  const theme = useTheme();
  const { vocabAnswer, finishSession } = useStore();
  const [queue, setQueue] = useState<Step[]>(initial);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [taught, setTaught] = useState<string[]>([]);
  const [retried, setRetried] = useState<string[]>([]);
  const [stats, setStats] = useState({ correct: 0, total: 0, combo: 0, bestCombo: 0, learned: 0, spoken: 0, first: 0, firstOk: 0 });
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const finished = useRef(false);

  const step = queue[index];

  const finish = (s: typeof stats) => {
    if (finished.current) return;
    finished.current = true;
    const acc = s.total ? s.correct / s.total : 1;
    const xp = Math.min(MAX_LESSON_XP, 5 + s.correct * 2 + (acc >= 0.9 ? 5 : 0) + Math.min(10, s.bestCombo));
    finishSession(xp, { daily, spoken: s.spoken });
    sfx('complete');
    setSummary({
      correct: s.correct,
      total: s.total,
      xp,
      learned: s.learned,
      bestCombo: s.bestCombo,
      spoken: s.spoken,
      score: s.first ? s.firstOk / s.first : 1,
    });
  };

  const next = (q = queue, s = stats) => {
    setFeedback(null);
    if (index + 1 >= q.length) finish(s);
    else setIndex(index + 1);
  };

  /** sonucu sayar; first: bu adım ilk kez mi soruluyor (puan için) */
  const score = (ok: boolean, first: boolean, extra?: Partial<typeof stats>) => {
    const combo = ok ? stats.combo + 1 : 0;
    sfx(!ok ? 'wrong' : combo >= 3 && combo % 3 === 0 ? 'combo' : 'correct');
    const s = {
      ...stats,
      correct: stats.correct + (ok ? 1 : 0),
      total: stats.total + 1,
      combo,
      bestCombo: Math.max(stats.bestCombo, combo),
      first: stats.first + (first ? 1 : 0),
      firstOk: stats.firstOk + (first && ok ? 1 : 0),
      ...extra,
    };
    setStats(s);
    return s;
  };

  /** kelimeyi öğret ve birkaç adım sonra başka bir biçimde yeniden sor */
  const teachAndRequeue = (word: VWord, mode: WordMode) => {
    const q = [...queue];
    if (!taught.includes(word.w)) q.splice(index + 1, 0, { t: 'teach', id: `${step.id}-t`, word });
    // aynı kelime en fazla üç kez sorulur
    if (q.filter((x) => x.t === 'word' && x.word.w === word.w).length >= 3) {
      setQueue(q);
      setTaught([...taught, word.w]);
      return q;
    }
    const again: Step = { t: 'word', id: `${step.id}-r${q.length}`, word, mode: AGAIN[mode], fresh: false };
    q.splice(Math.min(q.length, index + 4), 0, again);
    setQueue(q);
    setTaught([...taught, word.w]);
    return q;
  };

  const answerWord = (ok: boolean, picked: string) => {
    if (step.t !== 'word') return;
    const { word, fresh, mode } = step;
    const wasTaught = taught.includes(word.w);
    if (ok) {
      let learned = stats.learned;
      if (fresh) {
        vocabAnswer(word.w, 'known');
        learned++;
      } else if (wasTaught) {
        vocabAnswer(word.w, 'learned');
        // yeni kelimeyse (ilk kez yanlış/öğret denmişti) öğrenilenlere sayılır
        if (initial.some((x) => x.t === 'word' && x.fresh && x.word.w === word.w)) learned++;
      } else vocabAnswer(word.w, 'correct');
      score(true, !wasTaught, { learned });
      setFeedback({ ok: true, answer: `${word.w} = ${word.tr}` });
      if (mode === 'pic-en') speak(word.w);
    } else {
      if (!fresh && !wasTaught) vocabAnswer(word.w, 'wrong');
      score(false, !wasTaught);
      teachAndRequeue(word, mode);
      const pic = picture(word.w);
      setFeedback({
        ok: false,
        answer: mode === 'tr-en' ? word.w : `${pic && mode.startsWith('pic') ? `${pic} ` : ''}${word.w} = ${word.tr}`,
        note: picked ? `Senin seçimin: ${picked}` : undefined,
      });
    }
  };

  const teachMe = () => {
    if (step.t !== 'word') return;
    const q = teachAndRequeue(step.word, step.mode);
    setStats({ ...stats, combo: 0 });
    next(q);
  };

  const answerQuiz = (value: string | number) => {
    if (step.t !== 'quiz') return;
    const ok = isCorrect(step.q, value);
    const isRetry = retried.includes(step.id) || step.id.endsWith('-again');
    score(ok, !isRetry);
    onQuiz?.(step, ok);
    if (!ok && !isRetry) {
      setQueue([...queue, { ...step, id: `${step.id}-again`, tag: 'Bir daha dene' }]);
      setRetried([...retried, step.id]);
    }
    const right = correctText(step.q);
    const english = step.q.k === 'order' ? right : step.q.q.includes('___') ? step.q.q.replace('___', right) : '';
    setFeedback({
      ok,
      answer: ok ? undefined : right,
      note: step.q.e,
      listen: !/[çğıöşüÇĞİÖŞÜ"]/.test(english) && english.includes(' ') ? english.replace(/\s*\([^)]*\)/g, '') : undefined,
    });
  };

  const answerSpeak = (ok: boolean) => {
    if (step.t !== 'speak') return;
    // konuşmayı atlamak ceza sayılmaz: seri bozulmaz, doğruluk oranı düşmez
    if (!ok) return next();
    score(true, true, { spoken: stats.spoken + 1 });
    setFeedback({ ok: true, listen: step.text });
  };

  const exit = async () => {
    if (summary || (await confirmAsync('Dersten çıkılsın mı?', 'Öğrendiğin kelimeler kaydedildi ama bu dersin XP’si verilmeyecek.'))) {
      onExit();
    }
  };

  if (summary) return <ResultView summary={summary} label={finishLabel} onDone={() => onDone(summary)} />;
  if (!step) return null;

  const progress = (index + (feedback ? 1 : 0)) / queue.length;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <Pressable onPress={exit} hitSlop={12} accessibilityRole="button" accessibilityLabel="Dersten çık">
          <Text style={[styles.close, { color: theme.textSecondary }]}>✕</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <ProgressBar value={progress} color={theme.success} />
        </View>
        {stats.combo >= 2 ? (
          <Animated.View key={stats.combo} entering={ZoomIn.springify()}>
            <Text style={[styles.combo, { color: theme.fire }]}>🔥 {stats.combo}</Text>
          </Animated.View>
        ) : (
          <Text style={styles.combo}>🔥</Text>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Animated.View key={step.id} entering={FadeInRight.duration(260)} style={styles.inner}>
          <StepView
            step={step}
            answered={feedback ? feedback.ok : null}
            onWord={answerWord}
            onTeachMe={teachMe}
            onQuiz={answerQuiz}
            onSpeak={answerSpeak}
            onNext={() => next()}
          />
        </Animated.View>
      </ScrollView>

      {feedback ? (
        <Animated.View
          entering={SlideInDown.duration(220)}
          style={[
            styles.feedback,
            { backgroundColor: feedback.ok ? theme.successSoft : theme.dangerSoft, borderTopColor: feedback.ok ? theme.success : theme.danger },
          ]}>
          <View style={styles.inner}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={[styles.fbTitle, { color: feedback.ok ? theme.successDark : theme.danger }]}>
                {feedback.ok ? `✨ ${PRAISE[(index + stats.correct) % PRAISE.length]}` : '💡 Doğrusu:'}
              </Text>
              {feedback.ok && stats.combo >= 3 ? (
                <Text style={{ color: theme.fire, fontWeight: '900' }}>🔥 {stats.combo}’lü seri!</Text>
              ) : null}
            </Row>
            {!feedback.ok && feedback.answer ? (
              <Text style={[styles.fbAnswer, { color: theme.text }]}>{feedback.answer}</Text>
            ) : null}
            {feedback.note ? <Body muted>{feedback.note}</Body> : null}
            {feedback.listen ? (
              <Pressable onPress={() => speak(feedback.listen ?? '')} hitSlop={6}>
                <Text style={{ color: theme.tint, fontWeight: '800' }}>🔊 Cümleyi dinle</Text>
              </Pressable>
            ) : null}
            <Button label="Devam" variant={feedback.ok ? 'success' : 'danger'} onPress={() => next()} />
          </View>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

// ---------- adım görünümleri ----------

function StepView({
  step,
  answered,
  onWord,
  onTeachMe,
  onQuiz,
  onSpeak,
  onNext,
}: {
  step: Step;
  answered: boolean | null;
  onWord: (ok: boolean, picked: string) => void;
  onTeachMe: () => void;
  onQuiz: (v: string | number) => void;
  onSpeak: (ok: boolean) => void;
  onNext: () => void;
}) {
  const theme = useTheme();
  if (step.t === 'word') return <WordQuestion step={step} answered={answered} onAnswer={onWord} onTeachMe={onTeachMe} />;
  if (step.t === 'teach') return <TeachCard word={step.word} onNext={onNext} />;
  if (step.t === 'speak') return <SpeakView key={step.id} text={step.text} tr={step.tr} onResult={onSpeak} />;
  if (step.t === 'note') return <NoteCard step={step} onNext={onNext} />;
  return (
    <View style={{ gap: 12 }}>
      {step.tag ? <Text style={[styles.tag, { color: theme.tint }]}>{step.listen ? '🎧' : '🧩'} {step.tag}</Text> : null}
      {step.listen ? <ListenButton text={step.q.k === 'order' ? step.q.a : ''} /> : null}
      <QuestionView key={step.id} q={step.q} answered={answered} onAnswer={onQuiz} />
    </View>
  );
}

function ListenButton({ text, auto = true, small }: { text: string; auto?: boolean; small?: boolean }) {
  const theme = useTheme();
  useEffect(() => {
    if (auto && text) speak(text);
  }, [auto, text]);
  return (
    <Row style={{ gap: 12, justifyContent: 'center' }}>
      <Pressable
        onPress={() => speak(text)}
        accessibilityRole="button"
        accessibilityLabel="Dinle"
        style={({ pressed }) => [
          small ? styles.listenSmall : styles.listen,
          { backgroundColor: theme.sky, borderColor: '#1C86D1' },
          pressed && { borderBottomWidth: 2, marginTop: 3 },
        ]}>
        <Text style={{ fontSize: small ? 22 : 40 }}>🔊</Text>
      </Pressable>
      {!small ? (
        <Pressable
          onPress={() => speak(text, 0.55)}
          accessibilityRole="button"
          accessibilityLabel="Yavaş dinle"
          style={({ pressed }) => [styles.listenSmall, { backgroundColor: theme.sky, borderColor: '#1C86D1' }, pressed && { opacity: 0.8 }]}>
          <Text style={{ fontSize: 22 }}>🐢</Text>
        </Pressable>
      ) : null}
    </Row>
  );
}

function WordQuestion({
  step,
  answered,
  onAnswer,
  onTeachMe,
}: {
  step: Extract<Step, { t: 'word' }>;
  answered: boolean | null;
  onAnswer: (ok: boolean, picked: string) => void;
  onTeachMe: () => void;
}) {
  const theme = useTheme();
  const { word, mode, fresh } = step;
  const pic = picture(word.w);
  // resmi olmayan kelimede resimli biçim istenirse normal soruya dön
  const m: WordMode = !pic && (mode === 'pic' || mode === 'pic-en') ? (mode === 'pic' ? 'listen' : 'en-tr') : mode;
  const [options] = useState(() =>
    seededShuffle([word, ...(m === 'pic' || m === 'pic-en' ? pictureDistractors(word, step.id) : distractors(word, step.id))], `${step.id}-o`),
  );
  const [picked, setPicked] = useState<string | null>(null);
  const toEnglish = m === 'tr-en' || m === 'pic-en';

  useEffect(() => {
    if (m !== 'tr-en' && m !== 'pic-en') speak(word.w);
  }, [m, word.w]);

  const label = (v: VWord) => (toEnglish ? v.w : v.tr);
  const done = answered !== null;

  if (m === 'pic') {
    return (
      <View style={{ gap: 14 }}>
        <Text style={[styles.tag, { color: fresh ? theme.success : theme.sky }]}>{fresh ? '🌱 Yeni kelime' : '🖼️ Dinle ve resmi seç'}</Text>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text style={[styles.question, { color: theme.textSecondary }]}>Hangisi?</Text>
          <Pressable
            onPress={() => speak(word.w)}
            accessibilityRole="button"
            accessibilityLabel={`${word.w} dinle`}
            style={({ pressed }) => [styles.picWord, { backgroundColor: theme.sky, borderColor: '#1C86D1' }, pressed && { borderBottomWidth: 2, marginTop: 3 }]}>
            <Text style={styles.picWordText}>🔊 {word.w}</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {options.map((o) => {
            const isAnswer = o.w === word.w;
            const bg = done && isAnswer ? theme.successSoft : done && picked === o.w ? theme.dangerSoft : theme.backgroundElement;
            const border = done && isAnswer ? theme.success : done && picked === o.w ? theme.danger : theme.border;
            return (
              <Pressable
                key={o.w}
                disabled={done}
                onPress={() => {
                  setPicked(o.w);
                  onAnswer(isAnswer, `${picture(o.w)} ${o.w}`);
                }}
                accessibilityRole="button"
                accessibilityLabel={o.tr}
                style={({ pressed }) => [styles.tile, { backgroundColor: bg, borderColor: border }, pressed && { borderBottomWidth: 2, marginTop: 3 }]}>
                <Text style={styles.tileEmoji}>{picture(o.w)}</Text>
                {done ? <Text style={{ color: theme.text, fontWeight: '800' }}>{o.w}</Text> : null}
              </Pressable>
            );
          })}
        </View>
        {fresh && !done ? <Button label="🙋 Bilmiyorum, öğret" variant="secondary" onPress={onTeachMe} /> : null}
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={[styles.tag, { color: fresh ? theme.success : theme.tint }]}>
          {fresh ? (word.tier === 'PV' || word.tier === 'ID' ? '🌱 Yeni kalıp' : '🌱 Yeni kelime') : m === 'listen' ? '🎧 Dinle ve seç' : m === 'pic-en' ? '🖼️ Bu ne?' : '🔁 Tekrar'}
        </Text>
        <LevelBadge level={word.lvl} />
      </Row>

      {m === 'pic-en' ? (
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={[styles.question, { color: theme.textSecondary }]}>İngilizcesi hangisi?</Text>
          <Text style={styles.bigPic}>{pic}</Text>
          {done ? (
            <Pressable onPress={() => speak(word.w)} hitSlop={6}>
              <Text style={[styles.bigWord, { color: theme.text }]}>🔊 {word.w}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : m === 'listen' && !done ? (
        <View style={{ gap: 10 }}>
          <Text style={[styles.question, { color: theme.text }]}>Duyduğun kelime ne demek?</Text>
          <ListenButton text={word.w} auto={false} />
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <Text style={[styles.question, { color: theme.textSecondary }]}>
            {toEnglish ? 'İngilizcesi hangisi?' : 'Bu kelime ne demek?'}
          </Text>
          <Pressable onPress={() => speak(word.w)} hitSlop={6} disabled={toEnglish && !done}>
            <Text style={[styles.bigWord, { color: theme.text }]}>
              {toEnglish && !done ? `“${word.tr}”` : `🔊 ${word.w}`}
            </Text>
          </Pressable>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>{POS_TR[word.pos] ?? ''}</Text>
        </View>
      )}

      <View style={{ gap: 10 }}>
        {options.map((o) => {
          const isAnswer = o.w === word.w;
          const bg = done && isAnswer ? theme.successSoft : done && picked === o.w ? theme.dangerSoft : theme.backgroundElement;
          const border = done && isAnswer ? theme.success : done && picked === o.w ? theme.danger : theme.border;
          return (
            <Pressable
              key={o.w}
              disabled={done}
              onPress={() => {
                setPicked(o.w);
                if (toEnglish) speak(o.w);
                onAnswer(isAnswer, label(o));
              }}
              accessibilityRole="button"
              accessibilityLabel={label(o)}
              style={({ pressed }) => [
                styles.option,
                { backgroundColor: bg, borderColor: border },
                pressed && { borderBottomWidth: 2, marginTop: 2 },
              ]}>
              <Text style={[styles.optionText, { color: theme.text }]}>{label(o)}</Text>
            </Pressable>
          );
        })}
      </View>

      {fresh && !done ? <Button label="🙋 Bilmiyorum, öğret" variant="secondary" onPress={onTeachMe} /> : null}
    </View>
  );
}

/** "Bilmiyorum, öğret" kartı: anlam, telaffuz ve örnek cümle */
export function TeachCard({ word, onNext }: { word: VWord; onNext: () => void }) {
  const theme = useTheme();
  const { entry } = useDictEntry(word.w);
  useEffect(() => {
    speak(word.w);
  }, [word.w]);
  const parts = word.ex ? word.ex.split(new RegExp(`(\\b${word.w}\\w*)`, 'i')) : [];
  return (
    <Animated.View entering={ZoomIn.duration(260)} style={{ gap: 14 }}>
      <Text style={[styles.tag, { color: theme.warning }]}>✨ Öğrenelim</Text>
      <View style={[styles.teach, { backgroundColor: theme.backgroundElement, borderColor: theme.gold }]}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ color: theme.textSecondary, fontWeight: '800' }}>{POS_TR[word.pos] ?? ''}</Text>
          <LevelBadge level={word.lvl} />
        </Row>
        {picture(word.w) ? <Text style={styles.teachPic}>{picture(word.w)}</Text> : null}
        <Pressable onPress={() => speak(word.w)} hitSlop={6}>
          <Text style={[styles.bigWord, { color: theme.text }]}>🔊 {word.w}</Text>
        </Pressable>
        {entry?.i ? <Text style={{ color: theme.textSecondary, fontSize: 17 }}>/{entry.i}/</Text> : null}
        <Text style={[styles.meaning, { color: theme.tint }]}>{word.more}</Text>
        {word.ex ? (
          <Pressable
            onPress={() => speak(word.ex)}
            style={({ pressed }) => [styles.example, { borderLeftColor: theme.gold }, pressed && { opacity: 0.6 }]}>
            <Text style={[styles.exText, { color: theme.text }]}>
              🔊{' '}
              {parts.map((p, i) =>
                i % 2 === 1 ? (
                  <Text key={i} style={{ color: theme.tint, fontWeight: '900' }}>
                    {p}
                  </Text>
                ) : (
                  <Text key={i}>{p}</Text>
                ),
              )}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Mascot text="Aklında tut! Birazdan bu kelimeyi tekrar soracağım. 😉" size={44} />
      <Button label="Anladım 👍" onPress={onNext} />
    </Animated.View>
  );
}

function NoteCard({ step, onNext }: { step: Extract<Step, { t: 'note' }>; onNext: () => void }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(250)} style={{ gap: 14 }}>
      <Text style={[styles.tag, { color: step.tip ? theme.warning : theme.tint }]}>{step.tip ? '⚠️ Dikkat' : '💡 Mini bilgi'}</Text>
      <View
        style={[
          styles.teach,
          { backgroundColor: step.tip ? theme.warningSoft : theme.backgroundElement, borderColor: step.tip ? theme.warning : theme.tint },
        ]}>
        <Text style={[styles.noteTitle, { color: theme.text }]}>{step.title}</Text>
        {step.lines.map((l, i) => (
          <Text key={i} style={[styles.noteLine, { color: theme.text }]}>
            {step.tip ? '• ' : ''}
            {l}
          </Text>
        ))}
        {step.ex?.length ? (
          <View style={{ gap: 8, marginTop: 4 }}>
            {step.ex.map(([en, tr]) => (
              <Pressable
                key={en}
                onPress={() => speak(en)}
                style={({ pressed }) => [styles.example, { borderLeftColor: theme.tint }, pressed && { opacity: 0.6 }]}>
                <Text style={[styles.exText, { color: theme.text }]}>🔊 {en}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 15 }}>{tr}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
      <Button label={step.tip ? 'Tamam, dikkat ederim' : 'Anladım, sorulara geç'} onPress={onNext} />
    </Animated.View>
  );
}

function ResultView({ summary, label, onDone }: { summary: LessonSummary; label: string; onDone: () => void }) {
  const theme = useTheme();
  const pct = Math.round((summary.total ? summary.correct / summary.total : 1) * 100);
  const msg =
    pct >= 90
      ? 'Muhteşemsin! Neredeyse hiç hata yapmadın. 🌟'
      : pct >= 70
        ? 'Çok iyi gidiyorsun, böyle devam! 💪'
        : 'Hatalar öğrenmenin parçası. Yarın daha da iyi olacak! 🌱';
  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={[styles.scroll, { justifyContent: 'center', flexGrow: 1 }]}>
        <View style={[styles.inner, { gap: 18, alignItems: 'stretch' }]}>
          <Animated.Text entering={ZoomIn.springify()} style={styles.trophy}>
            {pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : '⭐'}
          </Animated.Text>
          <Text style={[styles.resultTitle, { color: theme.text }]}>Ders tamamlandı!</Text>
          <View style={styles.pills}>
            <Pill icon="⭐" label={`+${summary.xp} XP`} color={theme.gold} />
            <Pill icon="🎯" label={`%${pct}`} color={theme.success} />
            {summary.learned ? <Pill icon="🌱" label={`${summary.learned} kelime`} color={theme.success} /> : null}
            {summary.bestCombo >= 3 ? <Pill icon="🔥" label={`${summary.bestCombo} seri`} color={theme.fire} /> : null}
            {summary.spoken ? <Pill icon="🗣️" label={`${summary.spoken} cümle`} color={theme.sky} /> : null}
          </View>
          <Mascot text={msg} />
          <Button label={label} variant="success" onPress={onDone} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  close: { fontSize: 26, fontWeight: '700' },
  combo: { fontSize: 18, fontWeight: '900', minWidth: 44, textAlign: 'right', opacity: 0.9 },
  scroll: { alignItems: 'center', paddingBottom: 40, paddingTop: 8 },
  inner: { width: '100%', maxWidth: MaxContentWidth, paddingHorizontal: Spacing.three, gap: 12 },
  tag: { fontSize: 15, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  question: { fontSize: 18, fontWeight: '800' },
  bigWord: { fontSize: 38, fontWeight: '900', letterSpacing: -0.5 },
  option: { borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, paddingVertical: 15, paddingHorizontal: 16 },
  optionText: { fontSize: 18, fontWeight: '700' },
  picWord: { borderWidth: 2, borderBottomWidth: 5, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 26 },
  picWordText: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  tile: {
    width: '46%',
    aspectRatio: 1.15,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tileEmoji: { fontSize: 64 },
  bigPic: { fontSize: 110, lineHeight: 130 },
  teachPic: { fontSize: 84, lineHeight: 100, textAlign: 'center' },
  listen: {
    width: 96,
    height: 96,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 6,
  },
  listenSmall: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 4,
  },
  teach: { borderWidth: 3, borderRadius: 24, padding: 18, gap: 10 },
  meaning: { fontSize: 22, fontWeight: '900' },
  example: { borderLeftWidth: 4, paddingLeft: 10, gap: 2, paddingVertical: 2 },
  exText: { fontSize: 18, fontWeight: '600', lineHeight: 26 },
  noteTitle: { fontSize: 22, fontWeight: '900' },
  noteLine: { fontSize: 17, lineHeight: 25 },
  feedback: { borderTopWidth: 3, paddingVertical: 16, alignItems: 'center' },
  fbTitle: { fontSize: 22, fontWeight: '900' },
  fbAnswer: { fontSize: 19, fontWeight: '800' },
  trophy: { fontSize: 96, textAlign: 'center' },
  resultTitle: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
});
