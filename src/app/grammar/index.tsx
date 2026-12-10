import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackLink, Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { LevelColors } from '@/constants/theme';
import { dueLessonCount, GRAMMAR_LEVELS, LESSONS, nextLesson } from '@/lib/grammar';
import { isGrammarDay, WEEKDAYS } from '@/lib/quests';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

export default function GrammarScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const done = LESSONS.filter((l) => state.grammar[l.id]?.done).length;
  const due = dueLessonCount(state.grammar);
  const next = nextLesson(state.grammar, state.level);
  const today = isGrammarDay(state.settings.grammarDay);
  const open = (id: string) => router.push({ pathname: '/grammar/[id]', params: { id } });

  return (
    <Screen tabBar={false}>
      <BackLink fallback="/study" />
      <Title sub={`${LESSONS.length} ders · A1'den C1'e konu konu İngilizce gramer`}>Gramer 📘</Title>

      <Card style={{ backgroundColor: today ? theme.successSoft : theme.tintSoft, borderColor: today ? theme.success : theme.tint }}>
        <SectionTitle>{today ? '🎉 Bugün gramer günü!' : `📅 Gramer günü: ${WEEKDAYS[state.settings.grammarDay]}`}</SectionTitle>
        <Body>
          {today
            ? 'Bugün yeni bir konu öğren ve sorularını çöz. Diğer günlerde bu konuyu kısa sorularla hatırlatacağız.'
            : 'Haftada bir gün yeni konu öğreniyoruz; diğer günlerde öğrendiklerini kısa hatırlatma sorularıyla tekrar ediyoruz. Günü Profil’den değiştirebilirsin.'}
        </Body>
        {next ? <Button label={`${done ? 'Sıradaki ders' : 'İlk ders'}: ${next.title}`} onPress={() => open(next.id)} /> : null}
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <SectionTitle>Hatırlatma soruları</SectionTitle>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {done}/{LESSONS.length} ders
          </Text>
        </Row>
        <ProgressBar value={done / LESSONS.length} />
        <Body muted>
          {done === 0
            ? 'Bir ders bitirince o konunun soruları zaman zaman karşına çıkar.'
            : due > 0
              ? `${due} konunun hatırlatma zamanı geldi.`
              : 'Şu an zamanı gelen konu yok; yine de pratik yapabilirsin.'}
        </Body>
        {done > 0 ? (
          <Button label={due > 0 ? `Hatırlat (${due} konu)` : 'Pratik yap'} variant={due > 0 ? 'primary' : 'secondary'} onPress={() => router.push('/grammar/review')} />
        ) : null}
      </Card>

      {GRAMMAR_LEVELS.map((lv) => {
        const doneHere = lv.lessons.filter((l) => state.grammar[l.id]?.done).length;
        return (
          <View key={lv.lvl} style={{ gap: 10 }}>
            <Row style={{ gap: 10, marginTop: 8 }}>
              <LevelBadge level={lv.lvl} large />
              <Text style={[styles.levelTitle, { color: theme.text }]}>{lv.title}</Text>
              <Text style={{ color: theme.textSecondary, marginLeft: 'auto', fontWeight: '700' }}>
                {doneHere}/{lv.lessons.length}
              </Text>
            </Row>
            {lv.lessons.map((l, i) => {
              const p = state.grammar[l.id];
              return (
                <Pressable
                  key={l.id}
                  onPress={() => open(l.id)}
                  style={({ pressed }) => [
                    styles.row,
                    { backgroundColor: theme.backgroundElement, borderColor: p?.done ? LevelColors[lv.lvl] : theme.border },
                    pressed && { opacity: 0.7 },
                  ]}>
                  <View style={[styles.num, { backgroundColor: p?.done ? LevelColors[lv.lvl] : theme.backgroundSelected }]}>
                    <Text style={{ color: p?.done ? '#fff' : theme.text, fontWeight: '900' }}>{p?.done ? '✓' : i + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.lessonTitle, { color: theme.text }]}>{l.title}</Text>
                    <Text style={{ color: theme.textSecondary, fontSize: 13 }} numberOfLines={1}>
                      {l.en}
                    </Text>
                  </View>
                  {p?.done ? <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>%{Math.round(p.best * 100)}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        );
      })}
      <Body muted style={{ fontSize: 13, marginTop: 8 }}>
        Konu sırası yaygın gramer müfredatlarını izler; anlatımlar, örnekler ve sorular bu uygulama için yazıldı.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  levelTitle: { fontSize: 20, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 14, padding: 12 },
  num: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  lessonTitle: { fontSize: 16, fontWeight: '800' },
});
