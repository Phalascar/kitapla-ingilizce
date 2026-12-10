import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { GameResult, GameScreen, playedToday, ScorePill } from '@/components/game-ui';
import { QuizRunner, type QuizResult } from '@/components/quiz-runner';
import { Body, Button, Card } from '@/components/ui';
import { CEFR, getBook, type Level } from '@/lib/data';
import { playLevel, shuffle } from '@/lib/games/pool';
import { sentencesFor, type GameSentence } from '@/lib/games/sentences';
import type { Question } from '@/lib/quiz';
import { seededShuffle } from '@/lib/seed';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';

const COUNT = 5;
const DAILY_ID = 'daily-scramble';

/** İlk kelimenin büyük harfi ipucu olmasın (özel isimler ve "I" hariç). */
function chip(word: string, first: boolean): string {
  if (!first || word === 'I') return word;
  const lower = word.toLowerCase();
  return CEFR[lower.replace(/[^a-z']/g, '')] ? lower : word;
}

function toQuestion(s: GameSentence): Question {
  const book = getBook(s.book);
  return {
    k: 'order',
    w: s.words.map((w, i) => chip(w, i === 0)),
    a: s.s,
    ...(book ? { e: `📖 ${book.t}` } : {}),
  };
}

function pick(level: Level | null): GameSentence[] {
  return shuffle(sentencesFor(level)).slice(0, COUNT);
}

function dailyPick(date: string): GameSentence[] {
  return seededShuffle(sentencesFor('A2'), date + 'scramble').slice(0, COUNT);
}

/** Cümle Kur: kitaplardaki cümlelerin kelimelerini sıraya koy. */
export function ScrambleGame({ daily = false }: { daily?: boolean }) {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [items, setItems] = useState(() => (daily ? dailyPick(state.today.date) : pick(playLevel(state))));
  const [doneBefore] = useState(() => daily && playedToday(state.daily, DAILY_ID, state.today.date));
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<{ correct: number; score: number; xp: number; best: number } | null>(null);

  const id = daily ? DAILY_ID : 'scramble';
  const title = daily ? 'Günün Cümleleri' : 'Cümle Kur';
  const playFree = () => router.replace({ pathname: '/games/[game]', params: { game: 'scramble' } });

  const finish = (r: QuizResult) => {
    const score = r.correct * 20;
    const xp = r.correct * 2 + (daily ? 4 : 0);
    const best = state.games[id]?.best ?? 0;
    recordGame(id, score, xp, { daily });
    setResult({ correct: r.correct, score, xp, best });
  };

  const restart = () => {
    if (daily) {
      playFree();
      return;
    }
    setItems(pick(playLevel(state)));
    setRound(round + 1);
    setResult(null);
  };

  if (doneBefore) {
    return (
      <GameScreen title={title} scroll>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 48 }}>✅</Text>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>Bugünün cümlelerini kurdun</Text>
          <Body muted>Yarın kitaplardan yeni cümleler gelecek. Serbest modda istediğin kadar oynayabilirsin.</Body>
        </Card>
        <Button label="Serbest modda oyna" onPress={playFree} />
      </GameScreen>
    );
  }

  if (!items.length) {
    return (
      <GameScreen title={title}>
        <Body>Bu seviyede cümle bulunamadı.</Body>
      </GameScreen>
    );
  }

  if (result) {
    return (
      <GameScreen title={title} scroll>
        <GameResult
          emoji={result.correct >= COUNT - 1 ? '🧱' : '💪'}
          title={`${items.length} cümlenin ${result.correct} tanesini doğru kurdun`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          onAgain={restart}
          againLabel={daily ? 'Serbest modda oyna' : 'Tekrar oyna'}>
          <Card>
            {items.map((s) => (
              <Body key={s.s}>• {s.s}</Body>
            ))}
          </Card>
        </GameResult>
      </GameScreen>
    );
  }

  return (
    <GameScreen title={title} right={<ScorePill label={`${COUNT} cümle`} />} scroll>
      <Body muted>Kelimelere doğru sırayla dokun. Cümleler kütüphanedeki kitaplardan alındı.</Body>
      <QuizRunner key={round} questions={items.map(toQuestion)} onFinish={finish} />
    </GameScreen>
  );
}
