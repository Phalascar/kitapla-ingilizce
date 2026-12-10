import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, LetterKeyboard, playedToday, ScorePill, useHardwareKeys, WordRow, type KeyState } from '@/components/game-ui';
import { Body, Button, Card, Row } from '@/components/ui';
import { CEFR, GLOSSARY, LEVELS, type Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, type PoolWord, shortMeaning, wordPool } from '@/lib/games/pool';
import { pickForDay } from '@/lib/seed';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card as SrsCard } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const VALID = new Set(require('@/data/words5.json') as string[]);
const TRIES = 6;
const LEN = 5;

/** Her harf için: yerinde (hit), kelimede var ama başka yerde (near) ya da yok (miss). */
export function scoreGuess(guess: string, answer: string): KeyState[] {
  const res: KeyState[] = Array(LEN).fill('miss');
  const left: Record<string, number> = {};
  for (let i = 0; i < LEN; i++) {
    if (guess[i] === answer[i]) res[i] = 'hit';
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < LEN; i++) {
    if (res[i] === 'hit') continue;
    if (left[guess[i]]) {
      res[i] = 'near';
      left[guess[i]]--;
    }
  }
  return res;
}

function pickAnswer(level: Level | null, deck: Record<string, SrsCard>): PoolWord {
  const pool = wordPool(level, deck).filter((p) => p.w.length === LEN && VALID.has(p.w));
  return pickWords(pool, 1)[0] ?? { w: 'house', tr: 'ev', lvl: 'A1', mine: false };
}

let dailyList: string[] | null = null;
/** Günün kelimesi herkes için aynı: B1 ve altı seviyedeki 5 harfli kelimelerden tarihe göre seçilir. */
export function dailyAnswer(date: string): PoolWord {
  if (!dailyList) {
    dailyList = Object.keys(CEFR)
      .filter((w) => w.length === LEN && VALID.has(w) && LEVELS.indexOf(CEFR[w]) <= 2 && GLOSSARY[w])
      .sort();
  }
  const w = pickForDay(dailyList, date, 'guess') ?? 'house';
  return { w, tr: shortMeaning(GLOSSARY[w] ?? ''), lvl: CEFR[w] ?? null, mine: false };
}

const DAILY_ID = 'daily-guess';

export function GuessGame({ daily = false }: { daily?: boolean }) {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [answer, setAnswer] = useState(() => (daily ? dailyAnswer(state.today.date) : pickAnswer(playLevel(state), playDeck(state))));
  // bugün zaten çözüldüyse (oyun açılırken bakılır; bitirince değişmez)
  const [doneBefore] = useState(() => daily && playedToday(state.daily, DAILY_ID, state.today.date));
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [message, setMessage] = useState('');
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<{ won: boolean; score: number; xp: number; best: number } | null>(null);

  const keyStates: Record<string, KeyState> = {};
  const rank = { miss: 0, near: 1, hit: 2 };
  for (const g of guesses) {
    scoreGuess(g, answer.w).forEach((st, i) => {
      const prev = keyStates[g[i]];
      if (!prev || rank[st] > rank[prev]) keyStates[g[i]] = st;
    });
  }

  const type = (k: string) => {
    if (result || current.length >= LEN) return;
    setMessage('');
    setCurrent(current + k);
  };
  const erase = () => {
    if (result) return;
    setCurrent(current.slice(0, -1));
  };
  const submit = () => {
    if (result) return;
    if (current.length < LEN) {
      setMessage('5 harf yazmalısın.');
      return;
    }
    if (!VALID.has(current)) {
      setMessage('Bu kelime listemizde yok. Başka bir kelime dene.');
      return;
    }
    const next = [...guesses, current];
    setGuesses(next);
    setCurrent('');
    const won = current === answer.w;
    if (won || next.length === TRIES) {
      speak(answer.w);
      const score = won ? Math.max(10, (TRIES + 1 - next.length) * 20 - (hint ? 20 : 0)) : 0;
      const xp = won ? 8 : 2;
      const id = daily ? DAILY_ID : 'guess';
      const best = state.games[id]?.best ?? 0;
      recordGame(id, score, daily ? xp + 4 : xp, { daily });
      setResult({ won, score, xp, best });
    }
  };

  useHardwareKeys({ onKey: type, onDelete: erase, onEnter: submit }, !result && !doneBefore);

  const title = daily ? 'Günün Beş Harfi' : 'Beş Harf';
  const playFree = () => router.replace({ pathname: '/games/[game]', params: { game: 'guess' } });

  const restart = () => {
    if (daily) {
      playFree();
      return;
    }
    setAnswer(pickAnswer(playLevel(state), playDeck(state)));
    setGuesses([]);
    setCurrent('');
    setMessage('');
    setHint(false);
    setResult(null);
  };

  const rows = Array.from({ length: TRIES }, (_, i) => (i < guesses.length ? guesses[i] : i === guesses.length ? current : ''));
  const colors = { hit: theme.success, near: theme.warning, miss: '#6B7280' };

  const board = (
    <View style={styles.board}>
      {rows.map((word, r) => {
        const done = r < guesses.length;
        const marks = done ? scoreGuess(word, answer.w) : null;
        return (
          <View key={r} style={styles.row}>
            {Array.from({ length: LEN }, (_, i) => {
              const ch = word[i] ?? '';
              const st = marks?.[i];
              return (
                <View
                  key={i}
                  style={[
                    styles.tile,
                    {
                      backgroundColor: st ? colors[st] : theme.backgroundElement,
                      borderColor: st ? colors[st] : ch ? theme.textSecondary : theme.border,
                    },
                  ]}>
                  <Text style={[styles.tileText, { color: st ? '#FFFFFF' : theme.text }]}>{ch.toUpperCase()}</Text>
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );

  if (doneBefore) {
    return (
      <GameScreen title={title} scroll>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 48 }}>✅</Text>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>Bugünün bulmacasını oynadın</Text>
          <Body muted>Yarın yeni bir kelime gelecek. O zamana kadar serbest modda istediğin kadar oynayabilirsin.</Body>
        </Card>
        <Card>
          <WordRow word={answer} />
        </Card>
        <Button label="Serbest Beş Harf oyna" onPress={playFree} />
      </GameScreen>
    );
  }

  if (result) {
    return (
      <GameScreen title={title} scroll>
        {board}
        <GameResult
          emoji={result.won ? '🟩' : '🤔'}
          title={result.won ? `${guesses.length}. denemede buldun!` : `Kelime: ${answer.w.toUpperCase()}`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={[{ word: answer, ok: result.won }]}
          onAgain={restart}
          againLabel={daily ? 'Serbest modda oyna' : 'Tekrar oyna'}
        />
        {daily ? <Body muted>Yarın yeni bir günlük kelime gelecek.</Body> : null}
      </GameScreen>
    );
  }

  return (
    <GameScreen title={title} right={<ScorePill label={`${guesses.length}/${TRIES}`} />}>
      <Body muted>
        {daily ? 'Bugün herkes aynı kelimeyi arıyor; tek hakkın var. ' : ''}Gizli İngilizce kelimeyi bul. 🟩 doğru yerde, 🟨 kelimede var ama başka yerde, ⬛ kelimede yok.
      </Body>
      <View style={{ flex: 1, justifyContent: 'center' }}>{board}</View>
      {hint ? (
        <Card style={{ alignItems: 'center', paddingVertical: 10 }}>
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>İpucu: {answer.tr}</Text>
        </Card>
      ) : null}
      {message ? <Text style={{ color: theme.danger, textAlign: 'center', fontWeight: '700' }}>{message}</Text> : null}
      <Row style={{ justifyContent: 'center' }}>
        {!hint && <Button label="💡 Türkçesini göster (−20)" small variant="secondary" onPress={() => setHint(true)} />}
      </Row>
      <View style={{ paddingBottom: 8 }}>
        <LetterKeyboard onKey={type} onDelete={erase} onEnter={submit} enterLabel="Dene" states={keyStates} />
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  board: { gap: 6, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 6 },
  tile: { width: 54, height: 54, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontSize: 26, fontWeight: '900' },
});
