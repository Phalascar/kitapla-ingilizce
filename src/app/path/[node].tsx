import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { QuizRunner, type QuizResult } from '@/components/quiz-runner';
import { BackLink, Body, Button, Card, LevelBadge, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { shuffle } from '@/lib/games/pool';
import { GRAMMAR_LEVELS } from '@/lib/grammar';
import { getNode, isNodeDone, packWords, PATH_WORDS, shortTr, wordQuestions, type PathNode } from '@/lib/path';
import type { Question } from '@/lib/quiz';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { GLOSSARY } from '@/lib/data';
import { useTheme } from '@/hooks/use-theme';
import { ROUTES } from '@/lib/routes';

const PASS = 0.75;

function checkQuestions(node: PathNode): Question[] {
  const lessons = GRAMMAR_LEVELS.find((g) => g.lvl === node.lvl)?.lessons ?? [];
  const grammar = shuffle(lessons)
    .slice(0, 8)
    .map((l) => l.qs[Math.floor(Math.random() * l.qs.length)]);
  const pool = (PATH_WORDS[node.lvl] ?? []).slice(0, 120).map((w) => ({ w, tr: shortTr(GLOSSARY[w] ?? '') }));
  const words = shuffle(pool).slice(0, 4);
  return shuffle([...grammar, ...wordQuestions(words, pool, `${node.id}-${Math.random()}`)]);
}

export default function NodeScreen() {
  const { node: nodeId } = useLocalSearchParams<{ node: string }>();
  const node = getNode(nodeId);
  if (!node || (node.kind !== 'words' && node.kind !== 'check')) {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.path} />
        <Title>Durak bulunamadı</Title>
      </Screen>
    );
  }
  return <NodeRunner key={node.id} node={node} />;
}

function NodeRunner({ node }: { node: PathNode }) {
  const theme = useTheme();
  const { state, addWord, completeNode } = useStore();
  const words = node.kind === 'words' ? packWords(node.lvl, node.pack ?? 0) : [];
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'done'>(node.kind === 'check' ? 'quiz' : 'learn');
  const [questions, setQuestions] = useState<Question[]>(() =>
    node.kind === 'check'
      ? checkQuestions(node)
      : wordQuestions(
          words,
          (PATH_WORDS[node.lvl] ?? []).slice(0, 80).map((w) => ({ w, tr: shortTr(GLOSSARY[w] ?? '') })),
          `${node.id}-${Math.random()}`,
        ),
  );
  const [result, setResult] = useState<QuizResult | null>(null);
  const wasDone = isNodeDone(node, state);

  const finish = (r: QuizResult) => {
    setResult(r);
    setPhase('done');
    if (r.correct / r.total >= PASS) completeNode(node.id);
  };

  const retry = () => {
    setQuestions(node.kind === 'check' ? checkQuestions(node) : shuffle(questions));
    setResult(null);
    setPhase('quiz');
  };

  if (phase === 'done' && result) {
    const passed = result.correct / result.total >= PASS;
    return (
      <Screen tabBar={false}>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 54 }}>{passed ? (node.kind === 'check' ? '🏆' : '⭐') : '💪'}</Text>
          <Text style={{ color: theme.text, fontSize: 24, fontWeight: '900' }}>
            {result.correct}/{result.total} doğru
          </Text>
          <Body muted>
            {passed
              ? node.kind === 'check'
                ? `${node.lvl} bölümünü tamamladın! Bir sonraki seviyenin kapısı açık.`
                : 'Durak tamamlandı! Haritada bir adım ilerledin.'
              : `Geçmek için en az %${PASS * 100} gerekiyor. Bir kez daha dene!`}
          </Body>
        </Card>
        {passed ? (
          <Button label="Haritaya dön" onPress={() => (router.canGoBack() ? router.back() : router.replace(ROUTES.path))} />
        ) : (
          <Button label="Tekrar dene" onPress={retry} />
        )}
        {node.kind === 'words' ? (
          <Button label="Kelimelere tekrar bak" variant="secondary" onPress={() => setPhase('learn')} />
        ) : null}
      </Screen>
    );
  }

  if (phase === 'quiz') {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.path} label="← Haritaya dön" />
        <Row style={{ gap: 8 }}>
          <LevelBadge level={node.lvl} />
          <Body muted>{node.kind === 'check' ? 'Gramer ve kelime karışık' : 'Kelime testi'}</Body>
        </Row>
        <Title>{node.title}</Title>
        <QuizRunner questions={questions} onFinish={finish} />
      </Screen>
    );
  }

  const allInDeck = words.every((w) => state.words[w.w]);
  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.path} label="← Haritaya dön" />
      <Row style={{ gap: 8 }}>
        <LevelBadge level={node.lvl} />
        {wasDone ? <Text style={{ color: theme.success, fontWeight: '800' }}>✓ Tamamlandı</Text> : null}
      </Row>
      <Title sub="Kitaplarda en sık karşılaşacağın kelimelerden 8 tane. Dokununca dinlersin.">{node.title}</Title>
      <Card>
        {words.map((w) => (
          <View key={w.w} style={[styles.row, { borderBottomColor: theme.border }]}>
            <Pressable onPress={() => speak(w.w)} style={{ flex: 1 }} hitSlop={4}>
              <Text style={[styles.word, { color: theme.text }]}>🔊 {w.w}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 15 }}>{w.tr}</Text>
            </Pressable>
            <Pressable onPress={() => router.push({ pathname: '/word/[w]', params: { w: w.w } })} hitSlop={6}>
              <Text style={{ color: theme.tint, fontWeight: '700' }}>Ayrıntı ›</Text>
            </Pressable>
          </View>
        ))}
      </Card>
      {!allInDeck ? (
        <Button
          label="➕ Hepsini kelime defterime ekle"
          variant="secondary"
          onPress={() => words.forEach((w) => addWord(w.w, GLOSSARY[w.w] ?? w.tr))}
        />
      ) : (
        <Body muted>Bu kelimelerin hepsi defterinde; tekrar zamanı gelince karşına çıkacaklar.</Body>
      )}
      <SectionTitle>Hazır mısın?</SectionTitle>
      <Button label={`Teste geç (${questions.length} soru)`} onPress={() => setPhase('quiz')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  word: { fontSize: 18, fontWeight: '800' },
});
