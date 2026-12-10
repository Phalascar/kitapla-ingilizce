import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, ScorePill, useHardwareKeys } from '@/components/game-ui';
import { Body, Button, Card, ProgressBar, Row } from '@/components/ui';
import { LEVELS, type Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, type PoolWord, shuffle, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card as SrsCard } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const ROUNDS = 8;

type Tile = { id: number; ch: string };

function scramble(word: string): Tile[] {
  const tiles = [...word].map((ch, id) => ({ id, ch }));
  for (let i = 0; i < 10; i++) {
    const s = shuffle(tiles);
    if (s.map((t) => t.ch).join('') !== word) return s;
  }
  return tiles.reverse();
}

function newGame(level: Level | null, deck: Record<string, SrsCard>) {
  const max = LEVELS.indexOf(level ?? 'A1') >= 2 ? 8 : 6;
  const words = pickWords(wordPool(level, deck), ROUNDS, (p) => p.w.length >= 4 && p.w.length <= max && new Set(p.w).size > 2);
  return { words, tiles: scramble(words[0].w) };
}

export function AnagramGame() {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [game, setGame] = useState(() => newGame(playLevel(state), playDeck(state)));
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [solved, setSolved] = useState(false);
  const [result, setResult] = useState<{ xp: number; best: number } | null>(null);

  const word = game.words[round];
  const tiles = game.tiles;
  const built = picked.map((id) => tiles.find((t) => t.id === id)!.ch).join('');

  const next = (ok: boolean, gained: number) => {
    const nextResults = [...results, ok];
    const nextScore = score + gained;
    setResults(nextResults);
    setScore(nextScore);
    setTimeout(
      () => {
        if (round + 1 >= game.words.length) {
          const correct = nextResults.filter(Boolean).length;
          const best = state.games.anagram?.best ?? 0;
          recordGame('anagram', nextScore, correct * 2 + 2);
          setResult({ xp: correct * 2 + 2, best });
          return;
        }
        setRound(round + 1);
        setGame({ ...game, tiles: scramble(game.words[round + 1].w) });
        setPicked([]);
        setHintsUsed(0);
        setSolved(false);
      },
      ok ? 900 : 1600,
    );
  };

  const check = (ids: number[]) => {
    const guess = ids.map((id) => tiles.find((t) => t.id === id)!.ch).join('');
    if (guess.length < word.w.length) return;
    if (guess === word.w) {
      speak(word.w);
      setSolved(true);
      next(true, Math.max(5, 10 + word.w.length * 2 - hintsUsed * 5));
    } else {
      setWrong(true);
      setTimeout(() => {
        setWrong(false);
        setPicked(ids.slice(0, hintsUsed));
      }, 700);
    }
  };

  const pick = (tile: Tile) => {
    if (solved || wrong || picked.includes(tile.id)) return;
    const ids = [...picked, tile.id];
    setPicked(ids);
    check(ids);
  };

  const unpick = () => {
    if (solved || wrong || picked.length <= hintsUsed) return;
    setPicked(picked.slice(0, -1));
  };

  const hint = () => {
    if (solved || wrong) return;
    // ipucu: kelimenin başından doğru harfleri yerleştir
    const ids: number[] = [];
    const n = Math.min(word.w.length - 1, hintsUsed + 1);
    for (let i = 0; i < n; i++) {
      const tile = tiles.find((t) => t.ch === word.w[i] && !ids.includes(t.id))!;
      ids.push(tile.id);
    }
    setHintsUsed(n);
    setPicked(ids);
  };

  const skip = () => {
    if (solved) return;
    setSolved(true);
    setPicked(word.w.split('').reduce<number[]>((ids, ch) => [...ids, tiles.find((t) => t.ch === ch && !ids.includes(t.id))!.id], []));
    speak(word.w);
    next(false, 0);
  };

  useHardwareKeys(
    {
      onKey: (k) => {
        const tile = tiles.find((t) => t.ch === k && !picked.includes(t.id));
        if (tile) pick(tile);
      },
      onDelete: unpick,
    },
    !result,
  );

  const restart = () => {
    setGame(newGame(playLevel(state), playDeck(state)));
    setRound(0);
    setPicked([]);
    setScore(0);
    setResults([]);
    setHintsUsed(0);
    setWrong(false);
    setSolved(false);
    setResult(null);
  };

  if (result) {
    const correct = results.filter(Boolean).length;
    return (
      <GameScreen title="Harf Karıştır" scroll>
        <GameResult
          emoji={correct >= ROUNDS - 1 ? '🏅' : '🔤'}
          title={`${game.words.length} kelimeden ${correct} tanesini kurdun`}
          score={score}
          best={result.best}
          xp={result.xp}
          words={game.words.map((w: PoolWord, i) => ({ word: w, ok: results[i] }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  const slotColor = solved ? (results[round] === false ? theme.warning : theme.success) : wrong ? theme.danger : theme.tint;

  return (
    <GameScreen title="Harf Karıştır" right={<ScorePill label={`${score} puan`} />}>
      <ProgressBar value={round / game.words.length} />
      <Card style={{ alignItems: 'center', gap: 4 }}>
        <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>
          {round + 1}. kelime · {word.w.length} harf
        </Text>
        <Text style={{ color: theme.text, fontSize: 24, fontWeight: '900', textAlign: 'center' }}>{word.tr}</Text>
        <Body muted>Harflere dokunarak İngilizcesini kur.</Body>
      </Card>

      <View style={styles.slots}>
        {[...word.w].map((_, i) => (
          <Pressable key={i} onPress={unpick} style={[styles.slot, { borderColor: slotColor, backgroundColor: built[i] ? slotColor : 'transparent' }]}>
            <Text style={[styles.slotText, { color: built[i] ? '#FFFFFF' : theme.text }]}>{(built[i] ?? '').toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.tiles}>
        {tiles.map((t) => {
          const used = picked.includes(t.id);
          return (
            <Pressable
              key={t.id}
              onPress={() => pick(t)}
              disabled={used}
              accessibilityLabel={`${t.ch.toUpperCase()} harfi`}
              style={({ pressed }) => [
                styles.tile,
                { backgroundColor: used ? theme.backgroundSelected : theme.backgroundElement, borderColor: theme.border, opacity: used ? 0.35 : pressed ? 0.7 : 1 },
              ]}>
              <Text style={[styles.tileText, { color: theme.text }]}>{t.ch.toUpperCase()}</Text>
            </Pressable>
          );
        })}
      </View>

      <Row style={{ justifyContent: 'center', marginTop: 'auto', paddingBottom: 12 }}>
        <Button label="⌫ Sil" small variant="secondary" onPress={unpick} />
        <Button label="💡 Harf ver (−5)" small variant="secondary" onPress={hint} />
        <Button label="Geç" small variant="ghost" onPress={skip} />
      </Row>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', justifyContent: 'center', gap: 6, flexWrap: 'wrap' },
  slot: { width: 42, height: 50, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  slotText: { fontSize: 24, fontWeight: '900' },
  tiles: { flexDirection: 'row', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 8 },
  tile: { width: 54, height: 58, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontSize: 26, fontWeight: '900' },
});
