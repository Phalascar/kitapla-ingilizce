import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CartoonStrip } from '@/components/cartoon-strip';
import { VideoStrip } from '@/components/video-strip';
import { Body, Card, Chip, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { CASES } from '@/data/cases';
import { DAILY_GAMES, GAMES } from '@/lib/games/list';
import { playDeck, playLevel, wordPool } from '@/lib/games/pool';
import { LEVELS, type Level } from '@/lib/data';
import { TIERS, tierForLevel } from '@/lib/vocab';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

export default function GamesScreen() {
  const theme = useTheme();
  const { state, setSettings } = useStore();
  const { width } = useWindowDimensions();
  const cols = width >= 600 ? 3 : 2;
  const cardWidth = Math.floor((Math.min(width, MaxContentWidth) - Spacing.three * 2 - Spacing.three * (cols - 1)) / cols);
  const level = playLevel(state);
  const pool = wordPool(level, playDeck(state));
  const mine = pool.filter((p) => p.mine).length;
  const tier = TIERS.find((t) => t.id === tierForLevel(level)) ?? TIERS[0];
  const choices: Level[] = LEVELS.slice(0, 5);
  const dailyDone = DAILY_GAMES.filter((g) => state.daily[g.id] === state.today.date).length;
  // dedektif vakaları tek tek kaydedilir: kartta çözülen vaka sayısı görünsün
  const solvedCases = CASES.filter((c) => state.games[`case-${c.id}`]).length;

  return (
    <Screen>
      <Title sub="Okuduğun kelimeleri oynayarak pekiştir.">Oyunlar 🎮</Title>

      <View style={{ gap: 6 }}>
        <SectionTitle>🎬 Çizgi dersler</SectionTitle>
        <Body muted>Kıpır resimlerle anlatıyor, sonunda küçük bir oyun var.</Body>
        <CartoonStrip />
      </View>

      {state.settings.kid ? null : (
        <View style={{ gap: 6 }}>
          <SectionTitle>🎞️ Gramer videoları</SectionTitle>
          <Body muted>1 dakikada bir gramer konusu: hareketli örnekler ve iki hızlı soru.</Body>
          <VideoStrip />
        </View>
      )}

      <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>🎚️ Bulmaca seviyesi</Text>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip
            label={`Benim seviyem (${state.level ?? 'A1'})`}
            active={state.settings.gameLevel === null}
            onPress={() => setSettings({ gameLevel: null })}
          />
          {choices.map((l) => (
            <Chip key={l} label={l} active={state.settings.gameLevel === l} onPress={() => setSettings({ gameLevel: l })} />
          ))}
        </Row>
        <Body>
          Bulmacalar <Text style={{ fontWeight: '900' }}>{level}</Text> kelimelerinden soruluyor
          {level === 'C1' || level === 'C2' ? '' : ` (Kelime Kulesi · ${tier.name} listesi)`}: {pool.length} kelime.
          {mine > 0
            ? ` Öğrendiğin ve defterine eklediğin ${mine} kelimeye öncelik veriliyor.`
            : ' Kelime Kulesi’nde öğrendiğin kelimeler de oyunlara girer.'}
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
          const label =
            g.id === 'detective'
              ? solvedCases
                ? `🕵️ ${solvedCases}/${CASES.length} vaka çözüldü`
                : 'Henüz vaka çözülmedi'
              : stats
                ? `🏆 En iyi: ${stats.best}`
                : 'Henüz oynanmadı';
          const played = g.id === 'detective' ? solvedCases > 0 : !!stats;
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
              <Text style={{ color: played ? theme.tint : theme.textSecondary, fontSize: 13, fontWeight: '700', marginTop: 'auto' }}>
                {label}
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
