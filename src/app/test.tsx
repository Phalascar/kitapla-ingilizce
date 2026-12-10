import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, Title } from '@/components/ui';
import type { Level } from '@/lib/data';
import { makeQuestions, PASS_SCORE, QUESTIONS_PER_LEVEL, TEST_LEVELS, type Question } from '@/lib/placement';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const LEVEL_TEXT: Record<string, string> = {
  A1: 'Başlangıç. Kısa, resimli çocuk hikayeleriyle başlayacağız.',
  A2: 'Temel seviye. Basit hikayeleri rahatça okuyabilirsin.',
  B1: 'Orta seviye. Daha uzun hikayelere hazırsın.',
  B2: 'İyi seviye. Uzun hikayeler ve klasikler seni bekliyor.',
};

export default function PlacementTest() {
  const theme = useTheme();
  const { setLevel } = useStore();
  const [levelIdx, setLevelIdx] = useState(0);
  const [questions, setQuestions] = useState<Question[]>(() => makeQuestions('A1'));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [result, setResult] = useState<Level | null>(null);

  const q = questions[qIdx];
  const total = TEST_LEVELS.length * QUESTIONS_PER_LEVEL;
  const answered = levelIdx * QUESTIONS_PER_LEVEL + qIdx;

  function choose(option: string | null) {
    if (picked !== null) return;
    setPicked(option ?? '');
    const correct = option === q.answer;
    const newScore = score + (correct ? 1 : 0);
    setTimeout(() => {
      setPicked(null);
      if (qIdx + 1 < questions.length) {
        setScore(newScore);
        setQIdx(qIdx + 1);
        return;
      }
      // seviye bitti: geçtiyse bir üst seviyeye, geçemediyse bir önceki seviyede kal
      const passed = newScore >= PASS_SCORE;
      if (passed && levelIdx + 1 < TEST_LEVELS.length) {
        const next = levelIdx + 1;
        setLevelIdx(next);
        setQuestions(makeQuestions(TEST_LEVELS[next]));
        setQIdx(0);
        setScore(0);
      } else {
        const lvl = passed ? TEST_LEVELS[levelIdx] : TEST_LEVELS[Math.max(0, levelIdx - 1)];
        setResult(lvl);
        setLevel(lvl);
      }
    }, 700);
  }

  if (result) {
    return (
      <Screen tabBar={false}>
        <Title sub="Bu seviyeye uygun kitaplar kütüphanende seni bekliyor.">Test bitti! 🎉</Title>
        <Card style={{ alignItems: 'center', gap: 12, paddingVertical: 28 }}>
          <Body muted>Senin seviyen</Body>
          <LevelBadge level={result} large />
          <Body style={{ textAlign: 'center' }}>{LEVEL_TEXT[result]}</Body>
        </Card>
        <Button label="İlk dersime başla 🚀" variant="success" onPress={() => router.replace('/daily')} />
        <Button label="Kitapları göster" variant="secondary" onPress={() => router.replace('/library')} />
        <Button label="Ana sayfaya dön" variant="ghost" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  return (
    <Screen tabBar={false}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Button label="✕ Kapat" variant="ghost" small onPress={() => router.back()} />
        <LevelBadge level={TEST_LEVELS[levelIdx]} />
      </Row>
      <ProgressBar value={answered / total} />
      <Title sub="Bu kelimenin Türkçe anlamı hangisi?">Seviye testi</Title>

      <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
        <Text style={[styles.word, { color: theme.text }]}>{q.word}</Text>
        <Button label="🔊 Dinle" variant="secondary" small onPress={() => speak(q.word)} />
      </Card>

      <View style={{ gap: 10 }}>
        {q.options.map((opt) => {
          const isAnswer = picked !== null && opt === q.answer;
          const isWrong = picked === opt && opt !== q.answer;
          return (
            <Pressable
              key={opt}
              onPress={() => choose(opt)}
              style={[
                styles.option,
                { borderColor: theme.border, backgroundColor: theme.backgroundElement },
                isAnswer && { borderColor: theme.success, backgroundColor: theme.successSoft },
                isWrong && { borderColor: theme.danger },
              ]}>
              <Text style={[styles.optionText, { color: theme.text }]}>{opt}</Text>
            </Pressable>
          );
        })}
        <Button label="Bilmiyorum" variant="ghost" onPress={() => choose(null)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  word: { fontSize: 40, fontWeight: '800', marginBottom: 8 },
  option: { borderWidth: 2, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 16 },
  optionText: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
});
