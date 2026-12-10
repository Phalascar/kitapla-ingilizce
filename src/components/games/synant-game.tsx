import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, playedToday, ScorePill, WordRow } from '@/components/game-ui';
import { Body, Button, Card, ProgressBar, Row } from '@/components/ui';
import { CEFR, GLOSSARY, LEVELS, type Level } from '@/lib/data';
import { playLevel, type PoolWord, shortMeaning, shuffle } from '@/lib/games/pool';
import { seededShuffle } from '@/lib/seed';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const DATA = require('@/data/syn-ant.json') as { s: [string, string][]; a: [string, string][] };
const ROUNDS = 12;
const DAILY_ROUNDS = 10;
const DAILY_ID = 'daily-synant';

type Pair = { x: string; y: string; syn: boolean };

const rank = (w: string) => LEVELS.indexOf(CEFR[w] ?? 'B2');
const toWord = (w: string): PoolWord => ({ w, tr: shortMeaning(GLOSSARY[w] ?? ''), lvl: CEFR[w] ?? null, mine: false });

/** Kullanıcının seviyesine (bir üstüne kadar) uygun karışık çiftler. */
function pickPairs(level: Level | null): Pair[] {
  const max = Math.max(1, LEVELS.indexOf(level ?? 'A1') + 1);
  const fits = (p: [string, string]) => rank(p[0]) <= max && rank(p[1]) <= max;
  const syn = DATA.s.filter(fits);
  const ant = DATA.a.filter(fits);
  const half = ROUNDS / 2;
  const s = shuffle(syn.length >= half ? syn : DATA.s).slice(0, half);
  const a = shuffle(ant.length >= half ? ant : DATA.a).slice(0, half);
  return shuffle([...s.map(([x, y]) => ({ x, y, syn: true })), ...a.map(([x, y]) => ({ x, y, syn: false }))]).map(flip);
}

/** Günün çiftleri: herkes için aynı, B1 ve altı. */
function dailyPairs(date: string): Pair[] {
  const fits = (p: [string, string]) => rank(p[0]) <= 2 && rank(p[1]) <= 2;
  const half = DAILY_ROUNDS / 2;
  const s = seededShuffle(DATA.s.filter(fits), date + 's').slice(0, half);
  const a = seededShuffle(DATA.a.filter(fits), date + 'a').slice(0, half);
  return seededShuffle([...s.map(([x, y]) => ({ x, y, syn: true })), ...a.map(([x, y]) => ({ x, y, syn: false }))], date);
}

/** Çiftteki kelimelerin sırası da karışsın */
function flip(p: Pair): Pair {
  return Math.random() < 0.5 ? p : { ...p, x: p.y, y: p.x };
}

export function SynAntGame({ daily = false }: { daily?: boolean }) {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [pairs, setPairs] = useState(() => (daily ? dailyPairs(state.today.date) : pickPairs(playLevel(state))));
  const [doneBefore] = useState(() => daily && playedToday(state.daily, DAILY_ID, state.today.date));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState<{ score: number; xp: number; best: number } | null>(null);

  const id = daily ? DAILY_ID : 'synant';
  const title = daily ? 'Günün Eş-Zıt Turu' : 'Eş mi, Zıt mı?';
  const pair = pairs[index];

  const choose = (syn: boolean) => {
    if (picked !== null || !pair) return;
    const ok = syn === pair.syn;
    setPicked(syn);
    setAnswers([...answers, ok]);
    if (ok) {
      setScore(score + 10 + Math.min(streak, 5) * 2);
      setStreak(streak + 1);
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (index + 1 < pairs.length) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    const correct = answers.filter(Boolean).length;
    const xp = Math.round(correct * 1.2) + (daily ? 4 : 0);
    const best = state.games[id]?.best ?? 0;
    recordGame(id, score, xp, { daily });
    setResult({ score, xp, best });
  };

  const playFree = () => router.replace({ pathname: '/games/[game]', params: { game: 'synant' } });

  const restart = () => {
    if (daily) {
      playFree();
      return;
    }
    setPairs(pickPairs(playLevel(state)));
    setIndex(0);
    setPicked(null);
    setAnswers([]);
    setScore(0);
    setStreak(0);
    setResult(null);
  };

  if (doneBefore) {
    return (
      <GameScreen title={title} scroll>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 48 }}>✅</Text>
          <Text style={[styles.big, { color: theme.text }]}>Bugünün turunu oynadın</Text>
          <Body muted>Yarın yeni çiftler gelecek. Serbest modda istediğin kadar oynayabilirsin.</Body>
        </Card>
        <Button label="Serbest modda oyna" onPress={playFree} />
      </GameScreen>
    );
  }

  if (result) {
    const words = pairs.flatMap((p, i) => [
      { word: toWord(p.x), ok: answers[i] },
      { word: toWord(p.y), ok: answers[i] },
    ]);
    // yanlış yapılanlar önce
    words.sort((a, b) => Number(a.ok) - Number(b.ok));
    const correct = answers.filter(Boolean).length;
    return (
      <GameScreen title={title} scroll>
        <GameResult
          emoji={correct >= pairs.length * 0.8 ? '⚖️' : '💪'}
          title={`${pairs.length} çiftin ${correct} tanesini bildin`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={words.slice(0, 12)}
          onAgain={restart}
          againLabel={daily ? 'Serbest modda oyna' : 'Tekrar oyna'}
        />
      </GameScreen>
    );
  }

  if (!pair) return null;
  const ok = picked !== null && picked === pair.syn;

  return (
    <GameScreen title={title} right={<ScorePill label={`${score} puan`} />} scroll>
      <Row style={{ gap: 10 }}>
        <View style={{ flex: 1 }}>
          <ProgressBar value={(index + (picked !== null ? 1 : 0)) / pairs.length} />
        </View>
        <Body muted>
          {index + 1}/{pairs.length}
        </Body>
      </Row>
      <Body muted>Bu iki kelime eş anlamlı mı (aynı anlam), yoksa zıt anlamlı mı (karşıt anlam)?</Body>

      <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 26 }}>
        {[pair.x, pair.y].map((w, i) => (
          <View key={w} style={{ alignItems: 'center', gap: 2 }}>
            {i === 1 ? <Text style={{ color: theme.textSecondary, fontSize: 22, marginBottom: 8 }}>⇅</Text> : null}
            <Pressable onPress={() => speak(w)} hitSlop={6}>
              <Text style={[styles.word, { color: theme.text }]}>{w}</Text>
            </Pressable>
            {picked !== null ? <Text style={{ color: theme.textSecondary, fontSize: 15 }}>{toWord(w).tr}</Text> : null}
          </View>
        ))}
        {streak >= 3 && picked === null ? (
          <Text style={{ color: theme.warning, fontWeight: '800' }}>🔥 {streak} seri: bonus puan!</Text>
        ) : null}
      </Card>

      {picked === null ? (
        <Row style={{ gap: 12 }}>
          <Pressable
            onPress={() => choose(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.choice, { backgroundColor: theme.success, opacity: pressed ? 0.8 : 1 }]}>
            <Text style={styles.choiceText}>= Eş anlamlı</Text>
          </Pressable>
          <Pressable
            onPress={() => choose(false)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.choice, { backgroundColor: '#C2410C', opacity: pressed ? 0.8 : 1 }]}>
            <Text style={styles.choiceText}>≠ Zıt anlamlı</Text>
          </Pressable>
        </Row>
      ) : (
        <Card style={{ backgroundColor: ok ? theme.successSoft : theme.warningSoft, borderColor: ok ? theme.success : theme.danger }}>
          <Text style={{ color: ok ? theme.success : theme.danger, fontWeight: '800', fontSize: 17 }}>
            {ok ? 'Doğru! 🎉' : 'Olmadı'}
          </Text>
          <Body>
            {pair.x} ve {pair.y} {pair.syn ? 'eş anlamlıdır (benzer anlam).' : 'zıt anlamlıdır (karşıt anlam).'}
          </Body>
          <Card style={{ padding: 0, borderWidth: 0, backgroundColor: 'transparent' }}>
            <WordRow word={toWord(pair.x)} />
            <WordRow word={toWord(pair.y)} />
          </Card>
          <Button label={index + 1 < pairs.length ? 'Devam' : 'Sonucu gör'} onPress={next} />
        </Card>
      )}
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
  word: { fontSize: 32, fontWeight: '900' },
  choice: { flex: 1, borderRadius: 16, paddingVertical: 20, alignItems: 'center' },
  choiceText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
});
