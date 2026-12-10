import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { QuizRunner, type QuizResult } from '@/components/quiz-runner';
import { BackLink, Body, Button, Card, LevelBadge, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { getBook } from '@/lib/data';
import { getLesson, lessonExamples, LESSONS } from '@/lib/grammar';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';
import { ROUTES } from '@/lib/routes';

type Phase = 'learn' | 'quiz' | 'done';

export default function LessonScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLesson(id);
  const { state, finishLesson } = useStore();
  const [phase, setPhase] = useState<Phase>('learn');
  const [result, setResult] = useState<QuizResult | null>(null);

  if (!lesson) {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.grammar} />
        <Title>Ders bulunamadı</Title>
      </Screen>
    );
  }

  const progress = state.grammar[lesson.id];
  const examples = lessonExamples(lesson.id);
  const idx = LESSONS.indexOf(lesson);
  const nextLesson = LESSONS[idx + 1];

  const finish = (r: QuizResult) => {
    setResult(r);
    setPhase('done');
    finishLesson(lesson.id, r.correct / r.total);
  };

  if (phase === 'quiz') {
    return (
      <Screen tabBar={false}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable onPress={() => setPhase('learn')} hitSlop={8}>
            <Text style={{ color: theme.tint, fontWeight: '700', fontSize: 16 }}>← Notlara dön</Text>
          </Pressable>
          <LevelBadge level={lesson.lvl} />
        </Row>
        <Title sub={lesson.en}>{lesson.title}</Title>
        <QuizRunner questions={lesson.qs} onFinish={finish} />
      </Screen>
    );
  }

  if (phase === 'done' && result) {
    const pct = Math.round((result.correct / result.total) * 100);
    return (
      <Screen tabBar={false}>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 54 }}>{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</Text>
          <Text style={[styles.big, { color: theme.text }]}>
            {result.correct}/{result.total} doğru
          </Text>
          <Body muted>
            {pct >= 80
              ? 'Harika! Bu konuyu önümüzdeki günlerde kısa sorularla hatırlatacağız.'
              : 'Fena değil. Notlara bir göz atıp tekrar deneyebilirsin; konu tekrar listene eklendi.'}
          </Body>
        </Card>
        {result.wrong.length > 0 ? (
          <Card>
            <SectionTitle>Yanlış yaptıkların</SectionTitle>
            {result.wrong.map((q, i) => (
              <Body key={i} muted>
                • {q.k === 'order' ? q.a : q.q}
              </Body>
            ))}
          </Card>
        ) : null}
        {nextLesson ? (
          <Button
            label={`Sıradaki ders: ${nextLesson.title}`}
            onPress={() => {
              setPhase('learn');
              setResult(null);
              router.replace({ pathname: '/grammar/[id]', params: { id: nextLesson.id } });
            }}
          />
        ) : null}
        <Button
          label="Dersi tekrar çöz"
          variant="secondary"
          onPress={() => {
            setResult(null);
            setPhase('quiz');
          }}
        />
        <Button label="Gramer listesine dön" variant="ghost" onPress={() => router.replace(ROUTES.grammar)} />
      </Screen>
    );
  }

  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.grammar} />
      <Row style={{ gap: 8 }}>
        <LevelBadge level={lesson.lvl} />
        {progress?.done ? (
          <Text style={{ color: theme.success, fontWeight: '800' }}>✓ Tamamlandı · en iyi %{Math.round(progress.best * 100)}</Text>
        ) : null}
      </Row>
      <Title sub={lesson.en}>{lesson.title}</Title>
      <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
        <Body>{lesson.sum}</Body>
      </Card>

      {lesson.notes.map((n, i) => (
        <Card key={i}>
          <SectionTitle>{n.h}</SectionTitle>
          {n.b.split('\n').map((line, j) => (
            <Body key={j}>{line}</Body>
          ))}
          {n.ex?.length ? (
            <View style={{ gap: 8, marginTop: 4 }}>
              {n.ex.map(([en, tr]) => (
                <Pressable
                  key={en}
                  onPress={() => speak(en)}
                  style={({ pressed }) => [styles.example, { borderLeftColor: theme.tint }, pressed && { opacity: 0.6 }]}>
                  <Text style={[styles.exEn, { color: theme.text }]}>🔊 {en}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 15 }}>{tr}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </Card>
      ))}

      {lesson.tips?.length ? (
        <Card style={{ backgroundColor: theme.warningSoft, borderColor: theme.warning }}>
          <SectionTitle>⚠️ Sık yapılan hatalar</SectionTitle>
          {lesson.tips.map((t) => (
            <Body key={t}>• {t}</Body>
          ))}
        </Card>
      ) : null}

      {examples.length ? (
        <Card>
          <SectionTitle>📚 Kitaplardan örnekler</SectionTitle>
          <Body muted>Kütüphanedeki kitaplarda bu yapı böyle geçiyor. Dokununca dinlersin.</Body>
          {examples.map((ex) => (
            <Pressable
              key={ex.s}
              onPress={() => speak(ex.s)}
              style={({ pressed }) => [styles.example, { borderLeftColor: theme.success }, pressed && { opacity: 0.6 }]}>
              <Text style={[styles.exEn, { color: theme.text }]}>{ex.s}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>— {getBook(ex.b)?.t ?? 'Kütüphane'}</Text>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <Button label={`Sorulara geç (${lesson.qs.length} soru)`} onPress={() => setPhase('quiz')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 26, fontWeight: '900' },
  example: { borderLeftWidth: 3, paddingLeft: 10, gap: 2, paddingVertical: 2 },
  exEn: { fontSize: 17, fontWeight: '600', lineHeight: 24 },
});
