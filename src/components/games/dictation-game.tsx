import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GameResult, GameScreen, LetterKeyboard, ScorePill, useHardwareKeys } from '@/components/game-ui';
import { Body, Button, Card, Row } from '@/components/ui';
import type { Level } from '@/lib/data';
import { pickWords, playDeck, playLevel, type PoolWord, wordPool } from '@/lib/games/pool';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import type { Card as SrsCard } from '@/lib/srs';
import { useTheme } from '@/hooks/use-theme';

const WORDS = 8;

function pick(level: Level | null, deck: Record<string, SrsCard>): PoolWord[] {
  return pickWords(wordPool(level, deck), WORDS, (p) => p.w.length >= 3 && p.w.length <= 10);
}

/** Dinle Yaz: kelimeyi dinle, doğru yaz. İki hak; Türkçe ipucu puanı azaltır. */
export function DictationGame() {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [words, setWords] = useState(() => pick(playLevel(state), playDeck(state)));
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const [outcome, setOutcome] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [result, setResult] = useState<{ score: number; xp: number; best: number } | null>(null);

  const word = words[index];

  const start = () => {
    setStarted(true);
    if (word) speak(word.w, 0.8);
  };

  const type = (k: string) => {
    if (!word || outcome !== null || typed.length >= word.w.length) return;
    setMessage('');
    setTyped(typed + k);
  };
  const erase = () => {
    if (outcome !== null) return;
    setTyped(typed.slice(0, -1));
  };

  const submit = () => {
    if (!word || outcome !== null) return;
    if (typed.length < word.w.length) {
      setMessage(`${word.w.length} harf yazmalısın.`);
      return;
    }
    if (typed === word.w) {
      const gain = (tries === 0 ? 15 : 8) - (hint ? 5 : 0);
      setScore(score + gain);
      setOutcome(true);
      setResults([...results, true]);
      speak(word.w, 0.8);
      return;
    }
    if (tries === 0) {
      setTries(1);
      setMessage('Olmadı. Bir daha dinle ve düzelt.');
      speak(word.w, 0.6);
      return;
    }
    setOutcome(false);
    setResults([...results, false]);
    speak(word.w, 0.8);
  };

  const next = () => {
    if (index + 1 < words.length) {
      const nextWord = words[index + 1];
      setIndex(index + 1);
      setTyped('');
      setTries(0);
      setHint(false);
      setOutcome(null);
      setMessage('');
      speak(nextWord.w, 0.8);
      return;
    }
    const count = results.filter(Boolean).length;
    const best = state.games.dictation?.best ?? 0;
    const xp = Math.round(count * 1.5);
    recordGame('dictation', score, xp);
    setResult({ score, xp, best });
  };

  const restart = () => {
    setWords(pick(playLevel(state), playDeck(state)));
    setStarted(false);
    setIndex(0);
    setTyped('');
    setTries(0);
    setHint(false);
    setOutcome(null);
    setMessage('');
    setScore(0);
    setResults([]);
    setResult(null);
  };

  useHardwareKeys({ onKey: type, onDelete: erase, onEnter: outcome !== null ? next : submit }, started && !result);

  if (result) {
    return (
      <GameScreen title="Dinle Yaz" scroll>
        <GameResult
          emoji={results.filter(Boolean).length >= 6 ? '🎧' : '💪'}
          title={`${words.length} kelimenin ${results.filter(Boolean).length} tanesini doğru yazdın`}
          score={result.score}
          best={result.best}
          xp={result.xp}
          words={words.map((w, i) => ({ word: w, ok: results[i] }))}
          onAgain={restart}
        />
      </GameScreen>
    );
  }

  if (!word) {
    return (
      <GameScreen title="Dinle Yaz">
        <Body>Oyun için yeterli kelime bulunamadı.</Body>
      </GameScreen>
    );
  }

  if (!started) {
    return (
      <GameScreen title="Dinle Yaz">
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 26 }}>
          <Text style={{ fontSize: 52 }}>🎧</Text>
          <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>Dinle ve yaz</Text>
          <Body muted>
            {WORDS} kelime okunacak. Duyduğun kelimeyi harf harf yaz. Sesini açmayı unutma! İlk denemede doğru: 15 puan, ikinci
            denemede: 8 puan.
          </Body>
        </Card>
        <Button label="Başla" onPress={start} />
      </GameScreen>
    );
  }

  return (
    <GameScreen title="Dinle Yaz" right={<ScorePill label={`${index + 1}/${words.length}`} />}>
      <Row style={{ justifyContent: 'center', gap: 10 }}>
        <Button label="🔊 Dinle" onPress={() => speak(word.w, 0.8)} />
        <Button label="🐢 Yavaş" variant="secondary" onPress={() => speak(word.w, 0.45)} />
      </Row>

      <View style={styles.slots}>
        {[...word.w].map((ch, i) => {
          const t = outcome === false ? ch : typed[i] ?? '';
          const color = outcome === false ? (typed[i] === ch ? theme.success : theme.danger) : outcome ? theme.success : theme.text;
          return (
            <View key={i} style={[styles.slot, { borderColor: t ? color : theme.border, backgroundColor: theme.backgroundElement }]}>
              <Text style={[styles.slotText, { color }]}>{t.toUpperCase()}</Text>
            </View>
          );
        })}
      </View>

      {hint || outcome !== null ? (
        <Text style={{ color: theme.textSecondary, textAlign: 'center', fontSize: 16, fontWeight: '700' }}>Anlamı: {word.tr}</Text>
      ) : (
        <Row style={{ justifyContent: 'center' }}>
          <Button label="💡 Türkçesini göster (−5)" small variant="secondary" onPress={() => setHint(true)} />
        </Row>
      )}

      {message ? <Text style={{ color: theme.danger, textAlign: 'center', fontWeight: '700' }}>{message}</Text> : null}

      {outcome !== null ? (
        <Card style={{ alignItems: 'center', gap: 8, backgroundColor: outcome ? theme.successSoft : theme.warningSoft }}>
          <Text style={{ color: outcome ? theme.success : theme.danger, fontWeight: '800', fontSize: 17 }}>
            {outcome ? 'Doğru yazdın! 🎉' : `Doğrusu: ${word.w}`}
          </Text>
          <Button label={index + 1 < words.length ? 'Sonraki kelime' : 'Sonucu gör'} onPress={next} />
        </Card>
      ) : (
        <View style={{ marginTop: 'auto', paddingBottom: 8 }}>
          <LetterKeyboard onKey={type} onDelete={erase} onEnter={submit} enterLabel="Kontrol" />
        </View>
      )}
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  slots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  slot: { width: 36, height: 44, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  slotText: { fontSize: 22, fontWeight: '900' },
});
