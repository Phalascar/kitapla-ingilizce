import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, LetterKeyboard, ScorePill, useHardwareKeys, type KeyState } from '@/components/game-ui';
import { Body, Button, Card, Row } from '@/components/ui';
import type { Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, type PoolWord, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card as SrsCard } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const WORDS = 5;
const LIVES = 6;

function pick(level: Level | null, deck: Record<string, SrsCard>): PoolWord[] {
  return pickWords(wordPool(level, deck), WORDS, (p) => p.w.length >= 4 && p.w.length <= 9);
}

/** Adam asmaca (can ile): Türkçe ipucundan İngilizce kelimeyi harf harf bul. */
export function HangmanGame() {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [words, setWords] = useState(() => pick(playLevel(state), playDeck(state)));
  const [index, setIndex] = useState(0);
  const [letters, setLetters] = useState<string[]>([]);
  // ipucu ile açılan harflerin götürdüğü canlar
  const [penalty, setPenalty] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState<boolean[]>([]);
  const [result, setResult] = useState<{ score: number; xp: number; best: number } | null>(null);

  const word = words[index];
  const wrong = (word ? letters.filter((l) => !word.w.includes(l)).length : 0) + penalty;
  const lives = LIVES - wrong;
  const won = !!word && [...word.w].every((ch) => letters.includes(ch));
  const lost = lives <= 0;
  const over = won || lost;

  const guess = (k: string) => {
    if (!word || over || letters.includes(k)) return;
    const next = [...letters, k];
    setLetters(next);
    const nowWon = [...word.w].every((ch) => next.includes(ch));
    const nowWrong = next.filter((l) => !word.w.includes(l)).length + penalty;
    if (nowWon || nowWrong >= LIVES) {
      speak(word.w);
      setSolved([...solved, nowWon]);
      if (nowWon) setScore(score + 10 + (LIVES - nowWrong) * 5);
    }
  };

  /** Rastgele bir harfi açar, bir can götürür */
  const revealLetter = () => {
    if (!word || over || lives <= 1) return;
    const hidden = [...new Set(word.w)].filter((ch) => !letters.includes(ch));
    if (hidden.length <= 1) return;
    setLetters([...letters, hidden[Math.floor(Math.random() * hidden.length)]]);
    setPenalty(penalty + 1);
  };

  const next = () => {
    if (index + 1 < words.length) {
      setIndex(index + 1);
      setLetters([]);
      setPenalty(0);
      return;
    }
    const count = solved.filter(Boolean).length;
    const best = state.games.hangman?.best ?? 0;
    const xp = count * 2;
    recordGame('hangman', score, xp);
    setResult({ score, xp, best });
  };

  const restart = () => {
    setWords(pick(playLevel(state), playDeck(state)));
    setIndex(0);
    setLetters([]);
    setPenalty(0);
    setScore(0);
    setSolved([]);
    setResult(null);
  };

  useHardwareKeys({ onKey: guess, onDelete: () => {}, onEnter: over ? next : undefined }, !result);

  if (result) {
    return (
      <GameScreen title="Adam Asmaca" scroll>
        <GameResult
          emoji={solved.filter(Boolean).length >= 4 ? '🪢' : '💪'}
          title={`${words.length} kelimenin ${solved.filter(Boolean).length} tanesini buldun`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={words.map((w, i) => ({ word: w, ok: solved[i] }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  if (!word) {
    return (
      <GameScreen title="Adam Asmaca">
        <Body>Oyun için yeterli kelime bulunamadı.</Body>
      </GameScreen>
    );
  }

  const keyStates: Record<string, KeyState> = {};
  for (const l of letters) keyStates[l] = word.w.includes(l) ? 'hit' : 'miss';

  return (
    <GameScreen title="Adam Asmaca" right={<ScorePill label={`${index + 1}/${words.length}`} />}>
      <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 18 }}>
        <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700' }}>TÜRKÇE İPUCU</Text>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>{word.tr}</Text>
        <Text style={{ fontSize: 20, letterSpacing: 2 }}>
          {'❤️'.repeat(Math.max(0, lives))}
          {'🤍'.repeat(Math.min(LIVES, wrong))}
        </Text>
      </Card>

      <View style={styles.slots}>
        {[...word.w].map((ch, i) => {
          const show = letters.includes(ch) || over;
          const missed = over && !letters.includes(ch);
          return (
            <View key={i} style={[styles.slot, { borderBottomColor: show ? (missed ? theme.danger : theme.success) : theme.textSecondary }]}>
              <Text style={[styles.slotText, { color: missed ? theme.danger : theme.text }]}>{show ? ch.toUpperCase() : ''}</Text>
            </View>
          );
        })}
      </View>

      {over ? (
        <Card style={{ alignItems: 'center', gap: 8, backgroundColor: won ? theme.successSoft : theme.warningSoft }}>
          <Text style={{ color: won ? theme.success : theme.danger, fontWeight: '800', fontSize: 17 }}>
            {won ? 'Buldun! 🎉' : 'Canların bitti'}
          </Text>
          <Body>
            {word.w} = {word.tr}
          </Body>
          <Row style={{ gap: 8 }}>
            <Button label="🔊 Dinle" small variant="secondary" onPress={() => speak(word.w)} />
            <Button label={index + 1 < words.length ? 'Sonraki kelime' : 'Sonucu gör'} small onPress={next} />
          </Row>
        </Card>
      ) : (
        <>
          <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>Harflere dokun. Yanlış harf bir can götürür.</Text>
          <Row style={{ justifyContent: 'center' }}>
            {lives > 1 ? <Button label="💡 Bir harf aç (−1 can)" small variant="secondary" onPress={revealLetter} /> : null}
          </Row>
          <View style={{ marginTop: 'auto', paddingBottom: 8 }}>
            <LetterKeyboard onKey={guess} onDelete={() => {}} states={keyStates} />
          </View>
        </>
      )}
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  slot: { width: 34, height: 44, borderBottomWidth: 3, alignItems: 'center', justifyContent: 'flex-end' },
  slotText: { fontSize: 26, fontWeight: '900' },
});
