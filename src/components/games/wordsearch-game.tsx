import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { GameResult, GameScreen, ScorePill } from '@/components/game-ui';
import { Body, Button, Row } from '@/components/ui';
import { MaxContentWidth } from '@/constants/theme';
import { LEVELS, type Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, secondsSince, wordPool } from '@/lib/games/pool';
import { buildWordSearch, lineBetween, sameCells, type Cell } from '@/lib/games/wordsearch';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const FOUND_COLORS = ['#2E6BE6', '#1E9E5A', '#D97F00', '#7B4DE0', '#D64545', '#0E9AA7', '#B8478F', '#5B7F1A'];

function newGame(level: Level | null, deck: Record<string, Card>) {
  const hard = LEVELS.indexOf(level ?? 'A1') >= 2;
  const size = hard ? 10 : 9;
  const words = pickWords(wordPool(level, deck), 16, (p) => p.w.length >= 3 && p.w.length <= size - 1);
  return { puzzle: buildWordSearch(words, size, hard, 7), hard, startedAt: Date.now() };
}

export function WordSearchGame() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { state, recordGame } = useStore();
  const [game, setGame] = useState(() => newGame(playLevel(state), playDeck(state)));
  const [found, setFound] = useState<string[]>([]);
  const [start, setStart] = useState<Cell | null>(null);
  const [flash, setFlash] = useState<Cell[] | null>(null);
  const [hints, setHints] = useState<Cell[]>([]);
  const [result, setResult] = useState<{ score: number; xp: number; best: number } | null>(null);

  const { puzzle } = game;
  const size = Math.floor(Math.min(44, (Math.min(width, MaxContentWidth) - 32) / puzzle.size));
  const colorOf = new Map<string, string>();
  puzzle.words.forEach((w, i) => {
    if (!found.includes(w.w)) return;
    w.cells.forEach(({ r, c }) => colorOf.set(`${r}:${c}`, FOUND_COLORS[i % FOUND_COLORS.length]));
  });
  const isFlash = (r: number, c: number) => flash?.some((x) => x.r === r && x.c === c);
  const isHint = (r: number, c: number) => hints.some((x) => x.r === r && x.c === c);

  const finish = (allFound: string[]) => {
    const secs = secondsSince(game.startedAt);
    const score = allFound.length * 15 + Math.max(0, 180 - secs) - hints.length * 5;
    const best = state.games.wordsearch?.best ?? 0;
    const xp = allFound.length * 2 + 4;
    recordGame('wordsearch', Math.max(0, score), xp);
    setResult({ score: Math.max(0, score), xp, best });
  };

  const tap = (cell: Cell) => {
    if (!start) {
      setStart(cell);
      setFlash(null);
      return;
    }
    const line = lineBetween(start, cell);
    setStart(null);
    if (!line) {
      // aynı kareye dokunduysa seçimi bırak, değilse yeni başlangıç yap
      if (start.r !== cell.r || start.c !== cell.c) setStart(cell);
      return;
    }
    const hit = puzzle.words.find((w) => !found.includes(w.w) && sameCells(w.cells, line));
    if (hit) {
      speak(hit.w);
      const next = [...found, hit.w];
      setFound(next);
      setHints(hints.filter((h) => !hit.cells.some((x) => x.r === h.r && x.c === h.c)));
      if (next.length === puzzle.words.length) finish(next);
    } else {
      setFlash(line);
    }
  };

  const hint = () => {
    const missing = puzzle.words.find((w) => !found.includes(w.w) && !hints.some((h) => h.r === w.cells[0].r && h.c === w.cells[0].c));
    if (missing) setHints([...hints, missing.cells[0]]);
  };

  const restart = () => {
    setGame(newGame(playLevel(state), playDeck(state)));
    setFound([]);
    setStart(null);
    setFlash(null);
    setHints([]);
    setResult(null);
  };

  if (result) {
    return (
      <GameScreen title="Kelime Avı" scroll>
        <GameResult
          emoji="🔎"
          title={found.length === puzzle.words.length ? 'Hepsini buldun!' : 'İyi deneme!'}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={puzzle.words.map((w) => ({ word: w, ok: found.includes(w.w) }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  return (
    <GameScreen title="Kelime Avı" right={<ScorePill label={`${found.length}/${puzzle.words.length}`} />} scroll>
      <Body muted>
        Türkçesi verilen kelimeleri tabloda bul: önce ilk harfine, sonra son harfine dokun.
        {game.hard ? ' Kelimeler ters ve çapraz da gizlenmiş olabilir.' : ' Kelimeler soldan sağa, yukarıdan aşağı ya da çapraz.'}
      </Body>
      <View style={{ alignSelf: 'center' }}>
        {puzzle.letters.map((row, r) => (
          <View key={r} style={{ flexDirection: 'row' }}>
            {row.map((ch, c) => {
              const color = colorOf.get(`${r}:${c}`);
              const selected = start?.r === r && start?.c === c;
              const bg = selected ? theme.tint : color ? color : isFlash(r, c) ? theme.danger : isHint(r, c) ? theme.warning : theme.backgroundElement;
              return (
                <Pressable
                  key={c}
                  onPress={() => tap({ r, c })}
                  accessibilityLabel={`${ch.toUpperCase()} harfi`}
                  style={[styles.cell, { width: size - 3, height: size - 3, backgroundColor: bg }]}>
                  <Text style={{ fontSize: size * 0.48, fontWeight: '800', color: selected || color || isFlash(r, c) || isHint(r, c) ? '#FFFFFF' : theme.text }}>
                    {ch.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.list}>
        {puzzle.words.map((w, i) => {
          const ok = found.includes(w.w);
          return (
            <View
              key={w.w}
              style={[styles.clue, { backgroundColor: ok ? FOUND_COLORS[i % FOUND_COLORS.length] : theme.backgroundElement, borderColor: theme.border }]}>
              <Text style={{ color: ok ? '#FFFFFF' : theme.text, fontWeight: '700', fontSize: 14 }}>{w.tr}</Text>
              <Text style={{ color: ok ? '#FFFFFF' : theme.textSecondary, fontSize: 13, fontWeight: ok ? '800' : '500' }}>
                {ok ? w.w : `${w.w.length} harf`}
              </Text>
            </View>
          );
        })}
      </View>

      <Row style={{ justifyContent: 'center' }}>
        <Button label="💡 İlk harfi göster" small variant="secondary" onPress={hint} />
        <Button label="Bitir" small variant="ghost" onPress={() => finish(found)} />
      </Row>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  cell: { margin: 1.5, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  list: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  clue: { borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' },
});
