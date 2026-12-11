// Gramer dersi: uzun konu anlatımı yerine küçük adımlar. Kısa bir bilgi kartı,
// hemen ardından 2–3 soru, araya "dikkat, tuzak!" kartı ve sonda bir konuşma adımı.
// İstersen "Konu özeti" ile bütün notları tek sayfada görebilirsin.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { LessonRunner, type LessonSummary } from '@/components/lesson-runner';
import { VideoThumb } from '@/components/video-strip';
import { BackLink, Body, Button, Card, LevelBadge, Mascot, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { videoForLesson, videoKey } from '@/data/grammar-videos';
import { getBook } from '@/lib/data';
import { getLesson, lessonExamples, LESSONS, type GrammarLesson } from '@/lib/grammar';
import { grammarSession } from '@/lib/lesson';
import { lessonStars } from '@/lib/path';
import { ROUTES } from '@/lib/routes';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

type Phase = 'intro' | 'run' | 'after' | 'summary';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = getLesson(id);
  if (!lesson) {
    return (
      <Screen tabBar={false}>
        <BackLink fallback={ROUTES.grammar} />
        <Title>Ders bulunamadı</Title>
      </Screen>
    );
  }
  return <Lesson key={lesson.id} lesson={lesson} />;
}

function Stars({ n, size = 28 }: { n: number; size?: number }) {
  return (
    <Text style={{ fontSize: size, color: '#FFB800', letterSpacing: 2 }}>
      {'★'.repeat(n)}
      <Text style={{ opacity: 0.25 }}>{'★'.repeat(3 - n)}</Text>
    </Text>
  );
}

function Lesson({ lesson }: { lesson: GrammarLesson }) {
  const theme = useTheme();
  const { state, finishLesson } = useStore();
  const [phase, setPhase] = useState<Phase>('intro');
  const [steps, setSteps] = useState(() => grammarSession(lesson, state.settings.speakOff));
  const [result, setResult] = useState<LessonSummary | null>(null);
  const progress = state.grammar[lesson.id];
  const stars = lessonStars(progress);
  const video = videoForLesson(lesson.id);
  const next = LESSONS[LESSONS.indexOf(lesson) + 1];
  const notes = steps.filter((s) => s.t === 'note').length;
  const questions = steps.filter((s) => s.t === 'quiz').length;

  if (phase === 'run') {
    return (
      <LessonRunner
        steps={steps}
        onExit={() => setPhase('intro')}
        onDone={(s) => {
          finishLesson(lesson.id, s.score);
          setResult(s);
          setPhase('after');
        }}
      />
    );
  }

  if (phase === 'summary') return <SummaryView lesson={lesson} onBack={() => setPhase('intro')} />;

  if (phase === 'after' && result) {
    const earned = result.score >= 0.9 ? 3 : result.score >= 0.7 ? 2 : 1;
    return (
      <Screen tabBar={false}>
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
          <Animated.View entering={ZoomIn.springify()}>
            <Stars n={earned} size={44} />
          </Animated.View>
          <Text style={[styles.big, { color: theme.text }]}>{lesson.title}</Text>
          <Body muted style={{ textAlign: 'center' }}>
            İlk denemede %{Math.round(result.score * 100)} doğru.{' '}
            {earned < 3 ? 'Üç yıldız için %90 gerekiyor; istediğin zaman tekrar çözebilirsin.' : 'Üç yıldız! 🎉'}
          </Body>
        </Card>
        <Mascot text="Bu konuyu önümüzdeki günlerde günün dersinde kısa sorularla hatırlatacağım. 😉" />
        {next ? (
          <Button
            label={`Sıradaki: ${next.title} →`}
            variant="success"
            onPress={() => router.replace({ pathname: '/grammar/[id]', params: { id: next.id } })}
          />
        ) : null}
        <Button
          label="Tekrar çöz"
          variant="secondary"
          onPress={() => {
            setSteps(grammarSession(lesson, state.settings.speakOff));
            setResult(null);
            setPhase('run');
          }}
        />
        <Button label="Gramer Yolu’na dön" variant="ghost" onPress={() => router.replace(ROUTES.grammar)} />
      </Screen>
    );
  }

  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.grammar} />
      <Row style={{ gap: 10 }}>
        <LevelBadge level={lesson.lvl} large />
        {stars ? <Stars n={stars} size={22} /> : null}
      </Row>
      <Title sub={lesson.en}>{lesson.title}</Title>
      <Mascot text={lesson.sum} />
      {video ? (
        <View style={{ gap: 6 }}>
          <SectionTitle>🎬 Önce 1 dakikalık videoyu izle</SectionTitle>
          <VideoThumb v={video} watched={!!state.games[videoKey(video.id)]} wide />
        </View>
      ) : null}
      <Card style={{ gap: 12 }}>
        <SectionTitle>Bu derste</SectionTitle>
        <Row style={{ gap: 10, flexWrap: 'wrap' }}>
          <View style={[styles.badge, { backgroundColor: theme.tintSoft }]}>
            <Text style={{ color: theme.tint, fontWeight: '900' }}>💡 {notes} mini bilgi</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: theme.successSoft }]}>
            <Text style={{ color: theme.successDark, fontWeight: '900' }}>🧩 {questions} soru</Text>
          </View>
          {steps.some((s) => s.t === 'speak') ? (
            <View style={[styles.badge, { backgroundColor: theme.warningSoft }]}>
              <Text style={{ color: theme.warning, fontWeight: '900' }}>🗣️ konuşma</Text>
            </View>
          ) : null}
        </Row>
        <Body muted>Uzun anlatım yok: önce kısa bir bilgi, hemen ardından onu deneyeceğin sorular. Yanlış yaptığın soru sonda bir kez daha gelir.</Body>
        <Button label={progress?.done ? 'Tekrar çöz' : 'Derse başla'} onPress={() => setPhase('run')} />
        <Button label="📄 Konu özeti" variant="secondary" onPress={() => setPhase('summary')} />
      </Card>
    </Screen>
  );
}

/** Bütün notlar tek sayfada (isteyene) */
function SummaryView({ lesson, onBack }: { lesson: GrammarLesson; onBack: () => void }) {
  const theme = useTheme();
  const examples = lessonExamples(lesson.id);
  return (
    <Screen tabBar={false}>
      <Pressable onPress={onBack} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
        <Text style={{ color: theme.tint, fontWeight: '800', fontSize: 16 }}>← Derse dön</Text>
      </Pressable>
      <Title sub={lesson.en}>📄 {lesson.title}</Title>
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
      <Button label="Derse dön" onPress={onBack} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  big: { fontSize: 26, fontWeight: '900', textAlign: 'center' },
  badge: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  example: { borderLeftWidth: 3, paddingLeft: 10, gap: 2, paddingVertical: 2 },
  exEn: { fontSize: 17, fontWeight: '600', lineHeight: 24 },
});
