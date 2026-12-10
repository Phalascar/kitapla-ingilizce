import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Body, Card, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { DAILY_GAMES, GAMES } from '@/lib/games/list';
import { wordPool } from '@/lib/games/pool';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

export default function GamesScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const { width } = useWindowDimensions();
  const cols = width >= 600 ? 3 : 2;
  const cardWidth = Math.floor((Math.min(width, MaxContentWidth) - Spacing.three * 2 - Spacing.three * (cols - 1)) / cols);
  const pool = wordPool(state.level, state.words);
  const mine = pool.filter((p) => p.mine).length;
  const dailyDone = DAILY_GAMES.filter((g) => state.daily[g.id] === state.today.date).length;

  return (
    <Screen>
      <Title sub="Okuduğun kelimeleri oynayarak pekiştir.">Oyunlar 🎮</Title>

      <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
        <Body>
          Oyunlar <Text style={{ fontWeight: '800' }}>{state.level ?? 'A1'}</Text> seviyene uygun {pool.length} kelimeden
          seçiliyor.
          {mine > 0
            ? ` Defterindeki ${mine} kelimeye öncelik veriliyor.`
            : ' Kitap okurken defterine eklediğin kelimeler de oyunlara girer.'}
        </Body>
      </Card>

      <Row style={{ justifyContent: 'space-between' }}>
        <SectionTitle>📅 Günün oyunları</SectionTitle>
        <Text style={{ color: dailyDone === DAILY_GAMES.length ? theme.success : theme.textSecondary, fontWeight: '800' }}>
          {dailyDone}/{DAILY_GAMES.length}
        </Text>
      </Row>
      <Body muted>Her gün yenilenir, herkes için aynıdır. Günde bir kez oynanır, ekstra XP kazandırır.</Body>
      <View style={{ gap: 10 }}>
        {DAILY_GAMES.map((g) => {
          const done = state.daily[g.id] === state.today.date;
          return (
            <Pressable
              key={g.id}
              onPress={() => router.push({ pathname: '/games/[game]', params: { game: g.id } })}
              accessibilityRole="button"
              accessibilityLabel={g.name}
              style={({ pressed }) => [
                styles.daily,
                { backgroundColor: theme.backgroundElement, borderColor: done ? theme.success : g.color },
                pressed && { opacity: 0.75 },
              ]}>
              <View style={[styles.dailyIcon, { backgroundColor: g.color }]}>
                <Text style={{ fontSize: 24 }}>{g.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: theme.text, fontSize: 16 }]}>{g.name}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{g.desc}</Text>
              </View>
              <Text style={{ color: done ? theme.success : theme.tint, fontWeight: '800' }}>{done ? '✓ Bitti' : 'Oyna ›'}</Text>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle>🎮 Bütün oyunlar</SectionTitle>
      <View style={styles.grid}>
        {GAMES.map((g) => {
          const stats = state.games[g.id];
          return (
            <Pressable
              key={g.id}
              onPress={() => router.push({ pathname: '/games/[game]', params: { game: g.id } })}
              accessibilityRole="button"
              accessibilityLabel={g.name}
              style={({ pressed }) => [
                styles.card,
                { width: cardWidth },
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                pressed && { opacity: 0.75 },
              ]}>
              <View style={[styles.icon, { backgroundColor: g.color }]}>
                <Text style={{ fontSize: 30 }}>{g.emoji}</Text>
              </View>
              <Text style={[styles.name, { color: theme.text }]}>{g.name}</Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 18 }}>{g.desc}</Text>
              <Text style={{ color: stats ? theme.tint : theme.textSecondary, fontSize: 13, fontWeight: '700', marginTop: 'auto' }}>
                {stats ? `🏆 En iyi: ${stats.best}` : 'Henüz oynanmadı'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  card: {
    minHeight: 190,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: 6,
  },
  icon: { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  name: { fontSize: 17, fontWeight: '800' },
  daily: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1.5, padding: 12 },
  dailyIcon: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
