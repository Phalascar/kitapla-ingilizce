import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { QuizRunner, type QuizResult } from '@/components/quiz-runner';
import { BackLink, Body, Button, Card, LevelBadge, Row, Screen, Title } from '@/components/ui';
import { reviewQuestions } from '@/lib/grammar';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';
import { ROUTES } from '@/lib/routes';

const COUNT = 6;

/** Öğrenilmiş gramer konularından karışık hatırlatma soruları (aralıklı tekrar). */
export default function GrammarReviewScreen() {
  const theme = useTheme();
  const { state, answerGrammar } = useStore();
  const [items] = useState(() => reviewQuestions(state.grammar, COUNT));
  const [result, setResult] = useState<QuizResult | null>(null);

  if (!items.length) {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.grammar} />
        <Title sub="Hatırlatma soruları, bitirdiğin derslerden gelir.">Henüz tekrar edilecek konu yok</Title>
        <Button label="İlk gramer dersine başla" onPress={() => router.replace(ROUTES.grammar)} />
      </Screen>
    );
  }

  if (result) {
    return (
      <Screen tabBar={false}>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 52 }}>🧠</Text>
          <Text style={{ color: theme.text, fontSize: 24, fontWeight: '900' }}>
            {result.correct}/{result.total} doğru
          </Text>
          <Body muted>Doğru bildiğin konular daha seyrek, yanlışlar yarın tekrar karşına çıkacak.</Body>
        </Card>
        <Button label="Tamam" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Screen>
    );
  }

  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.grammar} />
      <Title sub="Öğrendiğin konuları farklı sorularla hatırlayalım.">Gramer hatırlatma ✍️</Title>
      <QuizRunner
        questions={items.map((x) => x.q)}
        onAnswer={(i, ok) => answerGrammar(items[i].lesson.id, ok)}
        onFinish={setResult}
        label={(i) => (
          <Row style={{ gap: 8 }}>
            <LevelBadge level={items[i].lesson.lvl} />
            <Body muted>{items[i].lesson.title}</Body>
          </Row>
        )}
      />
    </Screen>
  );
}
