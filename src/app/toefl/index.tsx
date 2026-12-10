import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BackLink, Body, Card, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { TOEFL_INFO, TOEFL_TASKS } from '@/data/toefl';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

export default function ToeflScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const sections = [...new Set(TOEFL_TASKS.map((t) => t.section))];

  return (
    <Screen tabBar={false}>
      <BackLink fallback="/study" />
      <Title sub="Yeni TOEFL iBT (Ocak 2026) görev tiplerine göre alıştırmalar.">TOEFL hazırlık 🎓</Title>

      {sections.map((sec) => (
        <View key={sec} style={{ gap: 10 }}>
          <SectionTitle>{sec}</SectionTitle>
          {TOEFL_TASKS.filter((t) => t.section === sec).map((t) => {
            const stats = state.games[`toefl-${t.id}`];
            return (
              <Pressable
                key={t.id}
                onPress={() => router.push({ pathname: '/toefl/[task]', params: { task: t.id } })}
                style={({ pressed }) => [
                  styles.task,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  pressed && { opacity: 0.7 },
                ]}>
                <Text style={{ fontSize: 30 }}>{t.icon}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.name, { color: theme.text }]}>{t.name}</Text>
                  <Text style={{ color: theme.textSecondary, fontSize: 14, lineHeight: 19 }}>{t.desc}</Text>
                  {stats ? (
                    <Text style={{ color: theme.tint, fontSize: 13, fontWeight: '700' }}>
                      {stats.plays} kez · en iyi %{stats.best}
                    </Text>
                  ) : null}
                </View>
                <Text style={{ color: theme.textSecondary, fontSize: 20 }}>›</Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      <Card>
        <SectionTitle>Sınav hakkında</SectionTitle>
        {TOEFL_INFO.sections.map(([name, desc]) => (
          <Row key={name} style={{ alignItems: 'flex-start', gap: 8 }}>
            <Text style={{ color: theme.text, fontWeight: '800', width: 82 }}>{name}</Text>
            <Body style={{ flex: 1 }}>{desc}</Body>
          </Row>
        ))}
        <Body muted>{TOEFL_INFO.score}</Body>
        <Body muted style={{ fontSize: 13 }}>Sınav biçimi değişebilir; kayıt olmadan önce güncel bilgiyi ets.org/toefl adresinden kontrol et.</Body>
      </Card>

      <Card>
        <SectionTitle>İpuçları</SectionTitle>
        {TOEFL_INFO.tips.map((t) => (
          <Body key={t}>• {t}</Body>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  task: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, padding: 14 },
  name: { fontSize: 17, fontWeight: '800' },
});
