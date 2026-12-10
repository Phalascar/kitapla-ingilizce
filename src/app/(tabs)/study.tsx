import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { dueLessonCount, LESSONS, nextLesson } from '@/lib/grammar';
import { ALL_NODES, currentNode, isNodeDone, NODE_ICON, openNode } from '@/lib/path';
import { isGrammarDay, WEEKDAYS } from '@/lib/quests';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';
import { ROUTES } from '@/lib/routes';

export default function StudyScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const node = currentNode(state);
  const nodesDone = ALL_NODES.filter((n) => isNodeDone(n, state)).length;
  const lessonsDone = LESSONS.filter((l) => state.grammar[l.id]?.done).length;
  const due = dueLessonCount(state.grammar);
  const lesson = nextLesson(state.grammar, state.level);
  const gDay = isGrammarDay(state.settings.grammarDay);
  const toeflPlays = Object.entries(state.games)
    .filter(([k]) => k.startsWith('toefl-'))
    .reduce((n, [, g]) => n + g.plays, 0);

  return (
    <Screen>
      <Title sub="Harita, gramer ve sınav hazırlığı bir arada.">Çalış 🎓</Title>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <SectionTitle>🗺️ Öğrenme haritası</SectionTitle>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {nodesDone}/{ALL_NODES.length}
          </Text>
        </Row>
        <ProgressBar value={nodesDone / ALL_NODES.length} />
        {node ? (
          <Row style={{ gap: 10 }}>
            <Text style={{ fontSize: 28 }}>{NODE_ICON[node.kind]}</Text>
            <View style={{ flex: 1 }}>
              <Body muted>Sıradaki durak</Body>
              <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800' }}>{node.title}</Text>
            </View>
            <LevelBadge level={node.lvl} />
          </Row>
        ) : (
          <Body>Bütün haritayı bitirdin! 🏆</Body>
        )}
        {node ? <Button label="Devam et" onPress={() => openNode(node)} /> : null}
        <Button label="Haritayı aç" variant="secondary" onPress={() => router.push(ROUTES.path)} />
      </Card>

      <Card style={gDay ? { backgroundColor: theme.successSoft, borderColor: theme.success } : undefined}>
        <Row style={{ justifyContent: 'space-between' }}>
          <SectionTitle>📘 Gramer</SectionTitle>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {lessonsDone}/{LESSONS.length} ders
          </Text>
        </Row>
        <Body>
          {gDay
            ? 'Bugün gramer günü! Yeni bir konu öğren, sorularını çöz.'
            : `Gramer günün ${WEEKDAYS[state.settings.grammarDay]}. Diğer günlerde öğrendiklerini kısa sorularla hatırlıyoruz.`}
        </Body>
        {lesson ? (
          <Button
            label={`${gDay ? 'Bugünün dersi' : 'Sıradaki ders'}: ${lesson.title}`}
            variant={gDay ? 'success' : 'primary'}
            onPress={() => router.push({ pathname: '/grammar/[id]', params: { id: lesson.id } })}
          />
        ) : null}
        {lessonsDone > 0 ? (
          <Button
            label={due > 0 ? `Hatırlatma soruları (${due} konu)` : 'Hatırlatma soruları'}
            variant="secondary"
            onPress={() => router.push('/grammar/review')}
          />
        ) : null}
        <Button label="Bütün konular" variant="ghost" onPress={() => router.push(ROUTES.grammar)} />
      </Card>

      <Card>
        <SectionTitle>🎓 TOEFL hazırlık</SectionTitle>
        <Body>
          Yeni TOEFL iBT (Ocak 2026) görev tiplerine göre alıştırmalar: kelime tamamlama, okuma, dinleme, cümle kurma, e-posta ve
          akademik tartışma yazma, konuşma pratiği ve akademik kelimeler.
        </Body>
        {toeflPlays > 0 ? <Body muted>{toeflPlays} alıştırma yaptın.</Body> : null}
        <Button label="TOEFL bölümünü aç" onPress={() => router.push(ROUTES.toefl)} />
      </Card>
    </Screen>
  );
}
