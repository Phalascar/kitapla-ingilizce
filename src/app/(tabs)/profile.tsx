import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Body, Button, Card, LevelBadge, Row, Screen, SectionTitle, Title, confirmAsync } from '@/components/ui';
import { currentStreak, useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

function StatRow({ label, value }: { label: string; value: string | number }) {
  const theme = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Body muted>{label}</Body>
      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>{value}</Text>
    </Row>
  );
}

export default function ProfileScreen() {
  const { state, resetAll } = useStore();
  const finished = Object.values(state.books).filter((b) => b.finished).length;

  async function reset() {
    if (await confirmAsync('İlerlemeyi sıfırla', 'Seviyen, serin, XP ve kelime defterin silinecek. Emin misin?')) {
      resetAll();
    }
  }

  return (
    <Screen>
      <Title>Profil</Title>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <SectionTitle>Seviyem</SectionTitle>
          {state.level ? <LevelBadge level={state.level} large /> : <Body muted>Henüz belli değil</Body>}
        </Row>
        <Button
          label={state.testDone ? 'Seviye testini tekrar yap' : 'Seviye testine başla'}
          variant="secondary"
          onPress={() => router.push('/test')}
        />
      </Card>

      <Card>
        <SectionTitle>İstatistikler</SectionTitle>
        <StatRow label="Toplam XP" value={`⭐ ${state.xp}`} />
        <StatRow label="Günlük seri" value={`🔥 ${currentStreak(state)} gün`} />
        <StatRow label="En uzun seri" value={`${state.bestStreak} gün`} />
        <StatRow label="Bitirilen kitap" value={finished} />
        <StatRow label="Defterdeki kelime" value={Object.keys(state.words).length} />
      </Card>

      <Card>
        <SectionTitle>Kitaplar ve lisanslar</SectionTitle>
        <Body muted style={styles.small}>
          Hikayeler StoryWeaver (Pratham Books, CC BY 4.0) ve African Storybook (CC BY 3.0/4.0) koleksiyonlarından
          alınmıştır. Her kitabın yazar, çizer ve çevirmen bilgisi kitabın giriş sayfasında yer alır. Klasikler Project
          Gutenberg’den (kamu malı).
        </Body>
        <Body muted style={styles.small}>
          Kelime seviyeleri: The CEFR-J Wordlist Version 1.5, Yukio Tono, Tokyo University of Foreign Studies;
          Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0).
        </Body>
      </Card>

      <Button label="İlerlemeyi sıfırla" variant="ghost" onPress={reset} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  small: { fontSize: 13, lineHeight: 19 },
});
