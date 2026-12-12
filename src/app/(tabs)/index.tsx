// Ana sayfa (çocuklar için sade): selam, tek büyük "Günün dersi" kartı ve dört resimli kutu.
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Button, MASCOT, Pill, PicTile, Row, Screen, SectionTitle, TileGrid } from '@/components/ui';
import { Pastel } from '@/constants/theme';
import { CARTOONS } from '@/data/cartoons';
import { VIDEOS } from '@/data/grammar-videos';
import { useTheme } from '@/hooks/use-theme';
import { nextAction } from '@/lib/next';
import { sfx } from '@/lib/sfx';
import { currentStreak, useStore } from '@/lib/store';

export default function HomeScreen() {
  const theme = useTheme();
  const { state, markDailyShown, openChest } = useStore();
  const streak = currentStreak(state);
  const t = state.today;
  const action = nextAction(state, 'vocab');

  // ilk açılışta kısa tanışma
  const needsWelcome = !state.onboarded;
  useEffect(() => {
    if (needsWelcome) router.push('/welcome');
  }, [needsWelcome]);

  // günün ilk açılışında ders doğrudan karşına çıkar
  const autoOpen = state.onboarded && state.testDone && !t.completed && state.dailyShown !== t.date;
  useEffect(() => {
    if (!autoOpen) return;
    markDailyShown();
    router.push('/daily');
  }, [autoOpen, markDailyShown]);

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın!' : hour < 18 ? 'Merhaba!' : 'İyi akşamlar!';
  const done = t.completed;
  const tone = done ? Pastel.mint : Pastel.sky;

  const press = () => {
    if (action.chest) {
      openChest(action.chest);
      sfx('chest');
      return;
    }
    action.go();
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pressable
          onPress={() => router.navigate('/me')}
          accessibilityRole="button"
          accessibilityLabel="Benim sayfam"
          style={({ pressed }) => [styles.me, pressed && { opacity: 0.7 }]}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: Pastel.mint.bg,
                borderColor: Pastel.mint.edge,
              },
            ]}>
            <Text style={{ fontSize: 30 }}>{MASCOT}</Text>
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text style={[styles.hello, { color: theme.text }]}>{hello}</Text>
            <Text style={[styles.helloSub, { color: theme.textSecondary }]}>Bugün ne yapalım?</Text>
          </View>
        </Pressable>
        <Row style={{ gap: 6 }}>
          <Pill icon="🔥" label={streak} color={streak ? theme.fire : theme.textSecondary} />
          <Pill icon="⭐" label={state.xp} color={theme.gold} />
        </Row>
      </Row>

      <Animated.View entering={FadeInDown.duration(300)}>
        <View style={[styles.hero, { backgroundColor: tone.bg, borderColor: tone.edge }]}>
          <View style={[styles.sun, { backgroundColor: '#FFFFFF66' }]} />
          <Animated.View entering={ZoomIn.delay(150).springify()}>
            <Pressable
              onPress={press}
              accessibilityRole="button"
              accessibilityLabel={action.title}
              style={({ pressed }) => [styles.heroArt, { borderColor: tone.edge }, pressed && { transform: [{ scale: 0.95 }] }]}>
              <Text style={{ fontSize: 72 }}>{action.icon}</Text>
            </Pressable>
          </Animated.View>
          {done ? <Text style={[styles.kicker, { color: tone.ink }]}>BUGÜNKÜ DERS TAMAM 🎉</Text> : null}
          <Text style={[styles.heroTitle, { color: theme.text }]}>{action.title}</Text>
          <Text style={[styles.heroSub, { color: theme.textSecondary }]}>{action.sub}</Text>
          <Button label={`${action.cta}  ▶`} variant={done ? 'success' : 'primary'} onPress={press} style={styles.heroButton} />
        </View>
      </Animated.View>

      <SectionTitle>Ne yapmak istersin?</SectionTitle>
      <Animated.View entering={FadeInDown.delay(120).duration(320)}>
        <TileGrid>
          <PicTile
            emoji="🎬"
            title="Çizgi Dersler"
            sub={`${CARTOONS.length} ders`}
            tone="pink"
            onPress={() => router.push('/cartoons')}
          />
          <PicTile
            emoji="🍎"
            title="Kelime Yolu"
            sub="Adım adım kelimeler"
            tone="mint"
            onPress={() => router.push({ pathname: '/path', params: { lane: 'vocab' } })}
          />
          <PicTile
            emoji="📺"
            title="Videolar"
            sub={`${VIDEOS.length} kısa video`}
            tone="grape"
            onPress={() => router.push('/videos')}
          />
          <PicTile emoji="📚" title="Hikâyeler" sub="Resimli kitaplar" tone="sun" onPress={() => router.navigate('/library')} />
        </TileGrid>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: { fontSize: 24, fontWeight: '900' },
  helloSub: { fontSize: 14, fontWeight: '800' },
  hero: {
    borderRadius: 32,
    borderWidth: 2,
    borderBottomWidth: 7,
    paddingTop: 22,
    paddingBottom: 18,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  sun: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -90,
    right: -70,
  },
  heroArt: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 4,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  kicker: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { fontSize: 26, fontWeight: '900', textAlign: 'center' },
  heroSub: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    textAlign: 'center',
  },
  heroButton: { alignSelf: 'stretch', marginTop: 10 },
});
