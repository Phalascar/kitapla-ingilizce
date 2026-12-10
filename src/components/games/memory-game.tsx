import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { GameResult, GameScreen, ScorePill } from '@/components/game-ui';
import { Body } from '@/components/ui';
import { MaxContentWidth } from '@/constants/theme';
import type { Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, type PoolWord, secondsSince, shuffle, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card as SrsCard } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const PAIRS = 6;

type MemCard = { id: number; pair: number; side: 'en' | 'tr'; text: string };

function newDeck(level: Level | null, deck: Record<string, SrsCard>) {
  const words = pickWords(wordPool(level, deck), PAIRS, (p) => p.tr.length <= 16);
  const cards: MemCard[] = shuffle(
    words.flatMap((w, pair) => [
      { id: pair * 2, pair, side: 'en' as const, text: w.w },
      { id: pair * 2 + 1, pair, side: 'tr' as const, text: w.tr },
    ]),
  );
  return { words, cards, startedAt: Date.now() };
}

export function MemoryGame() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { state, recordGame } = useStore();
  const [game, setGame] = useState(() => newDeck(playLevel(state), playDeck(state)));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ score: number; xp: number; best: number } | null>(null);

  const cols = width >= 560 ? 4 : 3;
  const cardW = Math.floor((Math.min(width, MaxContentWidth) - 32 - (cols - 1) * 10) / cols);

  const flip = (card: MemCard) => {
    if (busy || open.includes(card.id) || matched.includes(card.pair)) return;
    if (card.side === 'en') speak(card.text);
    if (open.length === 0) {
      setOpen([card.id]);
      return;
    }
    const first = game.cards.find((c) => c.id === open[0])!;
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setOpen([first.id, card.id]);
    if (first.pair === card.pair) {
      const nextMatched = [...matched, card.pair];
      setMatched(nextMatched);
      setOpen([]);
      if (nextMatched.length === PAIRS) {
        const secs = secondsSince(game.startedAt);
        const score = Math.max(20, 160 - (nextMoves - PAIRS) * 8 - Math.floor(secs / 3));
        const best = state.games.memory?.best ?? 0;
        recordGame('memory', score, 8);
        setTimeout(() => setResult({ score, xp: 8, best }), 600);
      }
      return;
    }
    setBusy(true);
    setTimeout(() => {
      setOpen([]);
      setBusy(false);
    }, 1000);
  };

  const restart = () => {
    setGame(newDeck(playLevel(state), playDeck(state)));
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setBusy(false);
    setResult(null);
  };

  if (result) {
    return (
      <GameScreen title="Hafıza Kartları" scroll>
        <GameResult
          emoji="🃏"
          title={`${moves} hamlede eşleştirdin!`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={game.words.map((w: PoolWord) => ({ word: w }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  return (
    <GameScreen title="Hafıza Kartları" right={<ScorePill label={`${moves} hamle`} />} scroll>
      <Body muted>İki kart çevir. İngilizce kelimeyi Türkçe anlamıyla eşleştir. Ne kadar az hamle, o kadar çok puan.</Body>
      <View style={[styles.grid, { width: cardW * cols + (cols - 1) * 10 }]}>
        {game.cards.map((card) => {
          const done = matched.includes(card.pair);
          const shown = done || open.includes(card.id);
          return (
            <Pressable
              key={card.id}
              onPress={() => flip(card)}
              accessibilityLabel={shown ? card.text : 'Kapalı kart'}
              style={({ pressed }) => [
                styles.card,
                {
                  width: cardW,
                  height: cardW * 0.82,
                  backgroundColor: done ? theme.successSoft : shown ? theme.backgroundElement : theme.tint,
                  borderColor: done ? theme.success : shown ? (card.side === 'en' ? theme.tint : theme.warning) : theme.tint,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}>
              {shown ? (
                <>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textSecondary }}>{card.side === 'en' ? 'İNGİLİZCE' : 'TÜRKÇE'}</Text>
                  <Text
                    style={{ fontSize: card.text.length > 10 ? 15 : 19, fontWeight: '800', color: done ? theme.success : theme.text, textAlign: 'center' }}
                    numberOfLines={2}>
                    {card.text}
                  </Text>
                </>
              ) : (
                <Text style={{ fontSize: 30 }}>❓</Text>
              )}
            </Pressable>
          );
        })}
      </View>
      <Body muted style={{ textAlign: 'center' }}>
        {matched.length}/{PAIRS} çift bulundu
      </Body>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignSelf: 'center' },
  card: { borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', padding: 6, gap: 4 },
});
