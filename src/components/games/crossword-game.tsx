import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, LetterKeyboard, ScorePill, useHardwareKeys } from '@/components/game-ui';
import { Button, Row } from '@/components/ui';
import { buildCrossword, entryCells, type Crossword } from '@/lib/games/crossword';
import { pickWords, playDeck, playLevel, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

type Sel = { entry: number; cell: number };

function newPuzzle(level: Parameters<typeof wordPool>[0], deck: Parameters<typeof wordPool>[1]) {
  const pool = wordPool(level, deck);
  const words = pickWords(pool, 26, (p) => p.w.length >= 3 && p.w.length <= 8);
  const puzzle = buildCrossword(words, 8);
  return { puzzle, fill: puzzle.solution.map((row) => row.map(() => '')) };
}

const DIR_LABEL = { a: 'Soldan sağa', d: 'Yukarıdan aşağı' } as const;

export function CrosswordGame() {
  const theme = useTheme();
  // tablonun sığması gereken alan (ekranın klavye ve ipucu dışında kalan kısmı)
  const [area, setArea] = useState({ w: 0, h: 0 });
  const { state, recordGame } = useStore();
  const [game, setGame] = useState(() => newPuzzle(playLevel(state), playDeck(state)));
  const [sel, setSel] = useState<Sel>({ entry: 0, cell: 0 });
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<{ score: number; xp: number; best: number; gaveUp: boolean } | null>(null);

  const { puzzle, fill } = game;
  const p: Crossword = puzzle;
  const cellsByEntry = p.entries.map(entryCells);
  const isSolved = (i: number) => cellsByEntry[i].every(({ r, c }) => fill[r][c] === p.solution[r][c]);
  const isFull = (i: number) => cellsByEntry[i].every(({ r, c }) => fill[r][c] !== '');
  const solvedCount = p.entries.filter((_, i) => isSolved(i)).length;
  const active = p.entries[sel.entry];
  const activeCell = cellsByEntry[sel.entry][sel.cell];

  const size = Math.floor(Math.min(42, area.w / p.cols, area.h / p.rows));
  const numbers = new Map(p.entries.map((e) => [`${e.row}:${e.col}`, e.num]));

  const finish = (nextFill: string[][], gaveUp: boolean) => {
    const solved = p.entries.filter((_, i) => cellsByEntry[i].every(({ r, c }) => nextFill[r][c] === p.solution[r][c])).length;
    const score = Math.max(0, solved * 20 - hints * 5 + (gaveUp ? 0 : 20));
    const xp = solved * 2 + (gaveUp ? 0 : 5);
    const best = state.games.crossword?.best ?? 0;
    recordGame('crossword', score, xp);
    setResult({ score, xp: Math.min(xp, 30), best, gaveUp });
  };

  const nextUnsolved = (from: number, nextFill: string[][]) => {
    for (let k = 1; k <= p.entries.length; k++) {
      const i = (from + k) % p.entries.length;
      if (!cellsByEntry[i].every(({ r, c }) => nextFill[r][c] === p.solution[r][c])) return i;
    }
    return -1;
  };

  const write = (letter: string) => {
    const nextFill = fill.map((row) => [...row]);
    nextFill[activeCell.r][activeCell.c] = letter;
    setGame({ puzzle, fill: nextFill });
    const cells = cellsByEntry[sel.entry];
    const done = cells.every(({ r, c }) => nextFill[r][c] === p.solution[r][c]);
    if (done) {
      speak(active.w);
      const next = nextUnsolved(sel.entry, nextFill);
      if (next < 0) {
        finish(nextFill, false);
        return;
      }
      const firstEmpty = cellsByEntry[next].findIndex(({ r, c }) => nextFill[r][c] !== p.solution[r][c]);
      setSel({ entry: next, cell: Math.max(0, firstEmpty) });
      return;
    }
    // sıradaki boş kareye geç
    const after = cells.findIndex(({ r, c }, i) => i > sel.cell && nextFill[r][c] === '');
    if (after >= 0) setSel({ ...sel, cell: after });
    else if (sel.cell < cells.length - 1) setSel({ ...sel, cell: sel.cell + 1 });
  };

  const erase = () => {
    const nextFill = fill.map((row) => [...row]);
    if (nextFill[activeCell.r][activeCell.c]) {
      nextFill[activeCell.r][activeCell.c] = '';
    } else if (sel.cell > 0) {
      const prev = cellsByEntry[sel.entry][sel.cell - 1];
      nextFill[prev.r][prev.c] = '';
      setSel({ ...sel, cell: sel.cell - 1 });
    }
    setGame({ puzzle, fill: nextFill });
  };

  const tapCell = (r: number, c: number) => {
    const owners = p.entries.map((_, i) => i).filter((i) => cellsByEntry[i].some((x) => x.r === r && x.c === c));
    if (owners.length === 0) return;
    const isActive = activeCell.r === r && activeCell.c === c;
    // aynı kareye yeniden dokununca yön değişir
    const entry = isActive && owners.length > 1 ? owners.find((i) => i !== sel.entry)! : owners.includes(sel.entry) ? sel.entry : owners[0];
    setSel({ entry, cell: cellsByEntry[entry].findIndex((x) => x.r === r && x.c === c) });
  };

  const hint = () => {
    const cells = cellsByEntry[sel.entry];
    const idx = cells.findIndex(({ r, c }) => fill[r][c] !== p.solution[r][c]);
    if (idx < 0) return;
    setHints(hints + 1);
    setSel({ ...sel, cell: idx });
    const { r, c } = cells[idx];
    const nextFill = fill.map((row) => [...row]);
    nextFill[r][c] = p.solution[r][c]!;
    setGame({ puzzle, fill: nextFill });
    if (cells.every((x) => nextFill[x.r][x.c] === p.solution[x.r][x.c])) {
      speak(active.w);
      if (nextUnsolved(sel.entry, nextFill) < 0) finish(nextFill, false);
    }
  };

  const giveUp = () => finish(fill, true);

  const restart = () => {
    setGame(newPuzzle(playLevel(state), playDeck(state)));
    setSel({ entry: 0, cell: 0 });
    setHints(0);
    setResult(null);
  };

  useHardwareKeys({ onKey: write, onDelete: erase }, !result);

  if (result) {
    return (
      <GameScreen title="Çapraz Bulmaca" scroll>
        <GameResult
          emoji={result.gaveUp ? '🧩' : '🎉'}
          title={result.gaveUp ? 'Bir dahakine!' : 'Bulmacayı çözdün!'}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={p.entries.map((e, i) => ({ word: e, ok: isSolved(i) }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  return (
    <GameScreen title="Çapraz Bulmaca" right={<ScorePill label={`${solvedCount}/${p.entries.length}`} />}>
      <View
        style={{ alignItems: 'center', flex: 1, justifyContent: 'center', minHeight: 120 }}
        onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <View style={{ opacity: size > 0 ? 1 : 0 }}>
          {p.solution.map((row, r) => (
            <View key={r} style={{ flexDirection: 'row' }}>
              {row.map((ch, c) => {
                if (!ch) return <View key={c} style={{ width: size, height: size }} />;
                const owners = p.entries.map((_, i) => i).filter((i) => cellsByEntry[i].some((x) => x.r === r && x.c === c));
                const inActive = owners.includes(sel.entry);
                const isActive = activeCell.r === r && activeCell.c === c;
                const solved = owners.some(isSolved);
                const wrong = owners.some((i) => isFull(i) && !isSolved(i)) && fill[r][c] !== ch;
                const bg = isActive ? theme.tint : solved ? theme.successSoft : inActive ? theme.tintSoft : theme.backgroundElement;
                const num = numbers.get(`${r}:${c}`);
                return (
                  <Pressable
                    key={c}
                    onPress={() => tapCell(r, c)}
                    accessibilityLabel={`Kare ${r + 1}, ${c + 1}`}
                    style={[styles.cell, { width: size, height: size, backgroundColor: bg, borderColor: theme.border }]}>
                    {num ? (
                      <Text style={[styles.num, { color: isActive ? theme.onTint : theme.textSecondary, fontSize: Math.max(8, size * 0.26) }]}>
                        {num}
                      </Text>
                    ) : null}
                    <Text
                      style={{
                        fontSize: size * 0.52,
                        fontWeight: '800',
                        color: isActive ? theme.onTint : wrong ? theme.danger : solved ? theme.success : theme.text,
                      }}>
                      {fill[r][c].toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.clue, { backgroundColor: theme.tintSoft }]}>
        <Pressable
          hitSlop={8}
          onPress={() => setSel({ entry: (sel.entry - 1 + p.entries.length) % p.entries.length, cell: 0 })}
          accessibilityLabel="Önceki ipucu">
          <Text style={[styles.arrow, { color: theme.tint }]}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '700' }}>
            {active.num} · {DIR_LABEL[active.dir]} · {active.w.length} harf
          </Text>
          <Text style={{ color: theme.text, fontSize: 18, fontWeight: '800' }}>{active.tr}</Text>
        </View>
        <Pressable
          hitSlop={8}
          onPress={() => setSel({ entry: (sel.entry + 1) % p.entries.length, cell: 0 })}
          accessibilityLabel="Sonraki ipucu">
          <Text style={[styles.arrow, { color: theme.tint }]}>›</Text>
        </Pressable>
      </View>

      <Row style={{ justifyContent: 'center' }}>
        <Button label={`💡 Harf aç${hints ? ` (${hints})` : ''}`} small variant="secondary" onPress={hint} />
        <Button label="Pes et" small variant="ghost" onPress={giveUp} />
      </Row>

      <View style={{ paddingBottom: 8 }}>
        <LetterKeyboard onKey={write} onDelete={erase} />
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  cell: { borderWidth: 1, margin: -0.5, alignItems: 'center', justifyContent: 'center', borderRadius: 3 },
  num: { position: 'absolute', top: 1, left: 2, fontWeight: '700' },
  clue: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
  arrow: { fontSize: 34, fontWeight: '700', paddingHorizontal: 4 },
});
