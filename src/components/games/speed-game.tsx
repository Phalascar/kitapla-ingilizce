import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, ScorePill } from '@/components/game-ui';
import { Body, Button, Card, ProgressBar } from '@/components/ui';
import { distractors, pickWords, playDeck, playLevel, type PoolWord, shuffle, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const SECONDS = 60;

type Question = { word: PoolWord; dir: 'en' | 'tr'; options: PoolWord[] };

function makeQuestion(pool: PoolWord[], recent: string[]): Question {
  const word = pickWords(pool, 1, (p) => !recent.includes(p.w))[0];
  const dir = Math.random() < 0.6 ? 'en' : 'tr';
  return { word, dir, options: shuffle([word, ...distractors(pool, word, 3)]) };
}

const multiplier = (streak: number) => Math.min(4, 1 + Math.floor(streak / 3));

export function SpeedGame() {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [pool] = useState(() => wordPool(playLevel(state), playDeck(state)));
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [question, setQuestion] = useState<Question>(() => makeQuestion(pool, []));
  const [endAt, setEndAt] = useState(0);
  const [now, setNow] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [answered, setAnswered] = useState<{ word: PoolWord; ok: boolean }[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [bestBefore, setBestBefore] = useState(0);
  // süre bittiğinde sayaç bu değerleri okur
  const live = useRef({ score: 0, correct: 0 });

  useEffect(() => {
    if (phase !== 'play') return;
    const timer = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) {
        clearInterval(timer);
        setPhase('done');
        recordGame('speed', live.current.score, 3 + live.current.correct);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [phase, endAt, recordGame]);

  const start = () => {
    const t = Date.now();
    live.current = { score: 0, correct: 0 };
    setBestBefore(state.games.speed?.best ?? 0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAnswered([]);
    setPicked(null);
    const q = makeQuestion(pool, []);
    setQuestion(q);
    if (q.dir === 'en') speak(q.word.w);
    setNow(t);
    setEndAt(t + SECONDS * 1000);
    setPhase('play');
  };

  const answer = (opt: PoolWord) => {
    if (picked || phase !== 'play') return;
    const ok = opt.w === question.word.w;
    setPicked(opt.w);
    const nextStreak = ok ? streak + 1 : 0;
    const gained = ok ? 10 * multiplier(streak) : 0;
    live.current = { score: live.current.score + gained, correct: live.current.correct + (ok ? 1 : 0) };
    setScore(score + gained);
    setStreak(nextStreak);
    setBestStreak(Math.max(bestStreak, nextStreak));
    setAnswered([...answered, { word: question.word, ok }]);
    if (question.dir === 'tr' || !ok) speak(question.word.w);
    setTimeout(
      () => {
        const recent = [...answered.slice(-15).map((a) => a.word.w), question.word.w];
        const q = makeQuestion(pool, recent);
        setQuestion(q);
        setPicked(null);
        if (q.dir === 'en') speak(q.word.w);
      },
      ok ? 350 : 900,
    );
  };

  const left = Math.max(0, Math.ceil((endAt - now) / 1000));

  if (phase === 'ready') {
    return (
      <GameScreen title="Zamana Karşı">
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 28 }}>
          <Text style={{ fontSize: 56 }}>⚡</Text>
          <Text style={{ color: theme.text, fontSize: 22, fontWeight: '900' }}>60 saniye</Text>
          <Body muted style={{ textAlign: 'center' }}>
            Kelimenin doğru anlamını seç. Üst üste 3 doğru yaparsan puanın ×2, 6 doğruda ×3, 9 doğruda ×4 olur. Yanlışta seri
            sıfırlanır.
          </Body>
          {state.games.speed ? <Body muted>🏆 En iyi skorun: {state.games.speed.best}</Body> : null}
        </Card>
        <Button label="Başla!" onPress={start} />
      </GameScreen>
    );
  }

  if (phase === 'done') {
    const seen = new Map<string, { word: PoolWord; ok: boolean }>();
    for (const a of answered) if (!seen.has(a.word.w) || !a.ok) seen.set(a.word.w, a);
    const correct = answered.filter((a) => a.ok).length;
    return (
      <GameScreen title="Zamana Karşı" scroll>
        <GameResult
          emoji="⏱️"
          title={`${answered.length} sorudan ${correct} doğru`}
          score={score}
          best={bestBefore}
          xp={Math.min(30, 3 + correct)}
          words={[...seen.values()].sort((a, b) => Number(a.ok) - Number(b.ok))}
          onAgain={start}>
          <Card style={{ alignItems: 'center' }}>
            <Body>🔥 En uzun serin: {bestStreak}</Body>
          </Card>
        </GameResult>
      </GameScreen>
    );
  }

  const mult = multiplier(streak);
  return (
    <GameScreen title="Zamana Karşı" right={<ScorePill label={`${score} puan`} />}>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: left <= 10 ? theme.danger : theme.text, fontWeight: '900', fontSize: 18 }}>⏱️ {left} sn</Text>
          <Text style={{ color: mult > 1 ? theme.warning : theme.textSecondary, fontWeight: '900', fontSize: 18 }}>
            {streak > 0 ? `🔥 ${streak} seri` : ''} {mult > 1 ? `×${mult}` : ''}
          </Text>
        </View>
        <ProgressBar value={(endAt - now) / (SECONDS * 1000)} color={left <= 10 ? theme.danger : theme.tint} />
      </View>

      <Pressable onPress={() => speak(question.word.w)} style={[styles.prompt, { backgroundColor: theme.tintSoft }]}>
        <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '800' }}>
          {question.dir === 'en' ? 'Bu kelimenin Türkçesi ne?' : 'Bunun İngilizcesi hangisi?'}
        </Text>
        <Text style={{ color: theme.text, fontSize: 32, fontWeight: '900', textAlign: 'center' }}>
          {question.dir === 'en' ? `🔊 ${question.word.w}` : question.word.tr}
        </Text>
      </Pressable>

      <View style={styles.options}>
        {question.options.map((opt) => {
          const isAnswer = opt.w === question.word.w;
          const isPicked = picked === opt.w;
          const bg = picked && isAnswer ? theme.success : isPicked ? theme.danger : theme.backgroundElement;
          return (
            <Pressable
              key={opt.w}
              onPress={() => answer(opt)}
              style={({ pressed }) => [styles.option, { backgroundColor: bg, borderColor: theme.border, opacity: pressed ? 0.8 : 1 }]}>
              <Text style={{ color: picked && (isAnswer || isPicked) ? '#FFFFFF' : theme.text, fontSize: 18, fontWeight: '800', textAlign: 'center' }}>
                {question.dir === 'en' ? opt.tr : opt.w}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  prompt: { borderRadius: 18, paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center', gap: 8 },
  options: { gap: 10 },
  option: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 16, paddingHorizontal: 12 },
});
