import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { LessonRunner, type LessonSummary } from '@/components/lesson-runner';
import { BackLink, Body, Button, Card, LevelBadge, Mascot, Row, Screen, Title } from '@/components/ui';
import { shuffle } from '@/lib/games/pool';
import { GRAMMAR_LEVELS } from '@/lib/grammar';
import type { Step } from '@/lib/lesson';
import { getNode, wordQuestions, type PathNode } from '@/lib/path';
import { ROUTES } from '@/lib/routes';
import { useStore } from '@/lib/store';
import { TIER_WORDS, tierForLevel } from '@/lib/vocab';

const PASS = 0.75;

/** Seviye sınavı: o seviyenin gramer konularından ve kelimelerinden karışık 12 soru */
function checkSteps(node: PathNode): Step[] {
  const lessons = GRAMMAR_LEVELS.find((g) => g.lvl === node.lvl)?.lessons ?? [];
  const grammar = shuffle(lessons)
    .slice(0, 8)
    .map((l) => l.qs[Math.floor(Math.random() * l.qs.length)]);
  const pool = TIER_WORDS[tierForLevel(node.lvl)].slice(0, 400);
  const words = shuffle(pool).slice(0, 4);
  const qs = shuffle([...grammar, ...wordQuestions(words, pool, `${node.id}-${Math.random()}`)]);
  return qs.map((q, i) => ({ t: 'quiz', id: `${node.id}-${i}`, q, tag: 'Seviye sınavı' }));
}

export default function NodeScreen() {
  const { node: nodeId } = useLocalSearchParams<{ node: string }>();
  const node = getNode(nodeId);
  if (!node || node.kind !== 'check') {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.path} />
        <Title>Durak bulunamadı</Title>
      </Screen>
    );
  }
  return <CheckRunner key={node.id} node={node} />;
}

function CheckRunner({ node }: { node: PathNode }) {
  const { completeNode } = useStore();
  const [run, setRun] = useState(0);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [result, setResult] = useState<LessonSummary | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace(ROUTES.path));

  if (steps) {
    return (
      <LessonRunner
        key={run}
        steps={steps}
        finishLabel="Sonucu gör"
        onExit={() => setSteps(null)}
        onDone={(s) => {
          setSteps(null);
          setResult(s);
          if (s.score >= PASS) completeNode(node.id);
        }}
      />
    );
  }

  const passed = !!result && result.score >= PASS;
  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.path} label="← Haritaya dön" />
      <Row style={{ gap: 8 }}>
        <LevelBadge level={node.lvl} large />
      </Row>
      <Title sub="Bu seviyenin gramer konularından ve kelimelerinden karışık 12 soru. Geçmek için ilk denemede %75 doğru gerekir.">
        {node.title} 🏆
      </Title>
      {result ? (
        <Card style={{ gap: 12 }}>
          <Mascot
            emoji={passed ? '🏆' : '💪'}
            text={
              passed
                ? `Tebrikler! ${node.lvl} bölümünü bitirdin. İlk denemede %${Math.round(result.score * 100)} doğru.`
                : `İlk denemede %${Math.round(result.score * 100)} doğru. Geçmek için %75 gerekiyor, bir kez daha dene!`
            }
          />
        </Card>
      ) : (
        <Mascot text="Hazır mısın? Bu sınavı geçersen bölümün kupası senin! 💪" />
      )}
      {passed ? (
        <Button label="Haritaya dön" variant="success" onPress={back} />
      ) : (
        <Button
          label={result ? 'Tekrar dene' : 'Sınava başla'}
          onPress={() => {
            setResult(null);
            setRun(run + 1);
            setSteps(checkSteps(node));
          }}
        />
      )}
      <Body muted>Sınavdan önce bölümdeki derslere tekrar göz atmak istersen haritadaki duraklara dokunabilirsin.</Body>
    </Screen>
  );
}
