// "Öğren" sekmesi: tek büyük Devam düğmesi, ek görevler, günün sözü ve
// üç ayrı ilerleme haritası (Kelime, Gramer, Kalıplar).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { CartoonStrip } from '@/components/cartoon-strip';
import { VideoStrip } from '@/components/video-strip';
import { LearningMap } from '@/components/learning-map';
import { QuoteCard } from '@/components/quote-card';
import { Button, Card, LevelBadge, Mascot, Pill, Row, Screen, SectionTitle } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { nextAction, type Lane } from '@/lib/next';
import { QUESTS } from '@/lib/quests';
import { sfx } from '@/lib/sfx';
import { currentStreak, questProgress, useStore, XP } from '@/lib/store';

const LANES: Lane[] = ['vocab', 'grammar', 'phrases'];

function QuestStrip() {
  const theme = useTheme();
  const { state } = useStore();
  const t = state.today;
  const quests = questProgress(t);
  if (!quests.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={[styles.stripTitle, { color: theme.text }]}>🎯 Ek görevler</Text>
        <Text style={{ color: t.bonus ? theme.success : theme.textSecondary, fontWeight: '900' }}>
          {t.bonus ? '🎁 Ödül alındı' : `🎁 Hepsi = +${XP.bonus} XP`}
        </Text>
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {quests.map((q) => {
          const info = QUESTS[q.key];
          return (
            <Pressable
              key={q.key}
              onPress={() => router.navigate(info.href)}
              accessibilityRole="button"
              accessibilityLabel={`${info.label}, ${Math.min(q.value, q.goal)} / ${q.goal}`}
              style={({ pressed }) => [
                styles.quest,
                {
                  backgroundColor: q.done ? theme.successSoft : theme.backgroundElement,
                  borderColor: q.done ? theme.success : theme.border,
                },
                pressed && { borderBottomWidth: 2, marginTop: 2 },
              ]}>
              <Text style={{ fontSize: 24 }}>{q.done ? '✅' : info.icon}</Text>
              <View style={{ flexShrink: 1 }}>
                <Text style={[styles.questLabel, { color: theme.text }]} numberOfLines={2}>
                  {info.label}
                </Text>
                <Text style={{ color: q.done ? theme.successDark : theme.textSecondary, fontWeight: '900', fontSize: 13 }}>
                  {Math.min(q.value, q.goal)}/{q.goal}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function LearnScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ lane?: string }>();
  const { state, markDailyShown, openChest } = useStore();
  const kid = state.settings.kid;
  const asked = LANES.includes(params.lane as Lane) ? (params.lane as Lane) : 'vocab';
  // çocuk modunda Kalıplar yolu yok
  const lane: Lane = kid && asked === 'phrases' ? 'vocab' : asked;
  const streak = currentStreak(state);
  const t = state.today;
  const action = nextAction(state, lane);

  // ilk açılışta: kim öğreniyor, günlük hedef…
  const needsWelcome = !state.onboarded;
  useEffect(() => {
    if (needsWelcome) router.push('/welcome');
  }, [needsWelcome]);

  // Duolingo gibi: günün ilk açılışında ders doğrudan karşına çıkar
  const autoOpen = state.onboarded && state.testDone && !t.completed && state.dailyShown !== t.date;
  useEffect(() => {
    if (!autoOpen) return;
    markDailyShown();
    router.push('/daily');
  }, [autoOpen, markDailyShown]);

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın' : hour < 18 ? 'Merhaba' : 'İyi akşamlar';
  const greeting = t.completed
    ? `${hello}! Bugünkü dersi bitirdin, serin güvende. 🔥 İstersen yolda biraz daha ilerle.`
    : kid
      ? `${hello}! Bugün yeni kelimeler öğreneceğiz. Hazır mısın? 🎈`
      : `${hello}! Tek yapman gereken aşağıdaki büyük düğmeye basmak.`;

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
        <Row style={{ gap: 8 }}>
          <Pill icon="🔥" label={streak} color={streak ? theme.fire : theme.textSecondary} />
          <Pill icon="⭐" label={state.xp} color={theme.gold} />
          {state.level && !kid ? <LevelBadge level={state.level} large /> : null}
        </Row>
        <Pressable
          onPress={() => router.navigate('/me')}
          accessibilityRole="button"
          accessibilityLabel="Profilim"
          style={({ pressed }) => [styles.round, { backgroundColor: theme.backgroundElement, borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 22 }}>{kid ? '🧸' : '👤'}</Text>
        </Pressable>
      </Row>

      <Animated.View entering={FadeInDown.duration(300)}>
        <Mascot text={greeting} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(320)}>
        <Card
          onPress={press}
          style={[
            styles.hero,
            {
              backgroundColor: t.completed ? theme.successDark : theme.hero,
              borderColor: t.completed ? '#0E6B46' : theme.heroDark,
            },
          ]}>
          <Row style={{ gap: 14 }}>
            <Animated.View entering={ZoomIn.delay(200).springify()} style={styles.heroIcon}>
              <Text style={{ fontSize: 40 }}>{action.icon}</Text>
            </Animated.View>
            <View style={{ flex: 1, gap: 4 }}>
              {t.completed ? <Text style={styles.heroKicker}>GÜNÜN DERSİ TAMAM ✓ · SIRADAKİ</Text> : null}
              <Text style={styles.heroTitle}>{action.title}</Text>
              <Text style={styles.heroSub}>{action.sub}</Text>
            </View>
          </Row>
          <Button label={`${action.cta}  ▶`} variant="gold" onPress={press} />
        </Card>
      </Animated.View>

      <View style={{ gap: 6 }}>
        <SectionTitle>{kid ? '🎬 Çizgi dersler' : '🎞️ Gramer videoları'}</SectionTitle>
        {kid ? <CartoonStrip /> : <VideoStrip />}
      </View>

      <QuestStrip />

      <QuoteCard date={t.date} />

      <LearningMap compact lane={lane} onLane={(l) => router.setParams({ lane: l })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  round: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  hero: { gap: 16, paddingVertical: 20 },
  heroIcon: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroKicker: { color: '#FFFFFFCC', fontSize: 12, fontWeight: '900', letterSpacing: 0.6 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '900' },
  heroSub: { color: '#FFFFFFE0', fontSize: 15, fontWeight: '700', lineHeight: 21 },
  stripTitle: { fontSize: 18, fontWeight: '900' },
  quest: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    width: 200,
  },
  questLabel: { fontSize: 14, fontWeight: '800' },
});
