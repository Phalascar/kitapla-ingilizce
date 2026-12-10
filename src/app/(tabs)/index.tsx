import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CoverArt } from '@/components/book-cover';
import { Body, Button, Card, LevelBadge, Mascot, Pill, ProgressBar, Row, Screen, SectionTitle } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { BOOKS, getBook, type Book } from '@/lib/data';
import { useDictEntry } from '@/lib/dictionary';
import { nextLesson } from '@/lib/grammar';
import { QUESTS, type QuestKey } from '@/lib/quests';
import { pickForDay } from '@/lib/seed';
import { speak } from '@/lib/speech';
import { currentStreak, questProgress, useStore, XP } from '@/lib/store';
import { dueCount, TIER_WORDS, TIERS, tierForLevel, tierStats } from '@/lib/vocab';

function Quest({ k, value, goal }: { k: QuestKey; value: number; goal: number }) {
  const theme = useTheme();
  const info = QUESTS[k];
  const done = value >= goal;
  return (
    <Pressable onPress={() => router.push(info.href)} style={({ pressed }) => [styles.quest, pressed && { opacity: 0.6 }]}>
      <Text style={styles.questIcon}>{done ? '✅' : info.icon}</Text>
      <View style={{ flex: 1, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={[styles.questLabel, { color: theme.text }]}>{info.label}</Text>
          <Text style={{ color: theme.textSecondary, fontWeight: '800' }}>
            {Math.min(value, goal)}/{goal}
          </Text>
        </Row>
        <ProgressBar value={value / goal} color={done ? theme.success : theme.gold} />
      </View>
    </Pressable>
  );
}

function WordOfTheDay({ date }: { date: string }) {
  const theme = useTheme();
  const { state } = useStore();
  // kullanıcının katının bir üstünden, her gün başka bir kelime
  const tierIdx = Math.min(TIERS.findIndex((t) => t.id === tierForLevel(state.level)) + 1, TIERS.length - 1);
  const list = TIER_WORDS[TIERS[tierIdx].id].slice(0, 600);
  const word = pickForDay(list, date, 'wotd') ?? list[0];
  const { entry } = useDictEntry(word.w);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <SectionTitle>🌟 Günün kelimesi</SectionTitle>
        <LevelBadge level={word.lvl} />
      </Row>
      <Pressable onPress={() => speak(word.w)} hitSlop={6}>
        <Text style={[styles.wotd, { color: theme.text }]}>🔊 {word.w}</Text>
        {entry?.i ? <Text style={{ color: theme.textSecondary, fontSize: 15 }}>/{entry.i}/</Text> : null}
      </Pressable>
      <Text style={{ color: theme.tint, fontSize: 18, fontWeight: '800' }}>{word.more}</Text>
      {word.ex ? (
        <Pressable onPress={() => speak(word.ex)}>
          <Body muted>“{word.ex}”</Body>
        </Pressable>
      ) : null}
      <Button label="Ayrıntılar" variant="secondary" onPress={() => router.push({ pathname: '/word/[w]', params: { w: word.w } })} />
    </Card>
  );
}

export default function TodayScreen() {
  const theme = useTheme();
  const { state, markDailyShown } = useStore();
  const streak = currentStreak(state);
  const t = state.today;
  const quests = questProgress(t);
  const due = dueCount(state.vocab);
  const tier = TIERS.find((x) => x.id === tierForLevel(state.level)) ?? TIERS[0];
  const ts = tierStats(tier.id, state.vocab);
  const lesson = nextLesson(state.grammar, state.level);

  // Duolingo gibi: günün ilk açılışında ders doğrudan karşına çıkar
  const autoOpen = state.testDone && !t.completed && state.dailyShown !== t.date;
  useEffect(() => {
    if (!autoOpen) return;
    markDailyShown();
    router.push('/daily');
  }, [autoOpen, markDailyShown]);

  const lastBook = state.lastBookId ? getBook(state.lastBookId) : undefined;
  const lastProgress = lastBook ? state.books[lastBook.id] : undefined;
  const continueBook = lastBook && lastProgress && !lastProgress.finished ? lastBook : undefined;
  const suggestion: Book | undefined =
    continueBook ?? BOOKS.find((b) => b.lvl === (state.level ?? 'A1') && !state.books[b.id]?.finished && b.id !== lastBook?.id);
  const openBook = (id: string) => router.push({ pathname: '/book/[id]', params: { id } });

  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın' : hour < 18 ? 'Merhaba' : 'İyi akşamlar';

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ gap: 8 }}>
          <Pill icon="🔥" label={streak} color={streak ? theme.fire : theme.textSecondary} />
          <Pill icon="⭐" label={state.xp} color={theme.gold} />
          {state.level ? <LevelBadge level={state.level} large /> : null}
        </Row>
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Profil ve ayarlar"
          style={({ pressed }) => [styles.profileBtn, { backgroundColor: theme.backgroundElement, borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 22 }}>👤</Text>
        </Pressable>
      </Row>

      <Animated.View entering={FadeInDown.duration(350)}>
        <Mascot
          text={
            t.completed
              ? `${hello}! Bugünkü dersi bitirdin, ${streak} günlük serin güvende. 🔥`
              : `${hello}! Günün dersi hazır: yeni kelimeler, cümle kurma ve biraz konuşma.`
          }
        />
      </Animated.View>

      {!state.testDone ? (
        <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
          <SectionTitle>Önce seviyeni bulalım 🎯</SectionTitle>
          <Body>3 dakikalık kısa bir kelime testiyle sana uygun kelimelerden ve kitaplardan başlayalım.</Body>
          <Button label="Teste başla" onPress={() => router.push('/test')} />
        </Card>
      ) : null}

      <Animated.View entering={FadeInDown.delay(100).duration(350)}>
        <Card
          style={[styles.hero, { backgroundColor: t.completed ? theme.successDark : theme.hero, borderColor: t.completed ? '#0E6B46' : theme.heroDark }]}>
          <Text style={styles.heroTitle}>{t.completed ? 'Günün dersi tamam! 🎉' : 'Günün dersi ☀️'}</Text>
          <Text style={styles.heroSub}>
            {t.completed
              ? 'İstersen bir ders daha yap ya da haritada ilerle.'
              : `${state.settings.newPerDay} yeni kelime · cümle kurma · dinleme · konuşma · +${XP.day} XP`}
          </Text>
          <Button label={t.completed ? 'Bir ders daha' : 'Derse başla!'} variant="gold" onPress={() => router.push('/daily')} />
        </Card>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(350)}>
        <Row style={{ gap: 12, alignItems: 'stretch' }}>
          <Card style={styles.lane} onPress={() => router.navigate({ pathname: '/study', params: { lane: 'vocab' } })}>
            <Text style={{ fontSize: 30 }}>{tier.emoji}</Text>
            <Text style={[styles.laneTitle, { color: theme.text }]}>Kelime Yolu</Text>
            <Text style={{ color: theme.textSecondary, fontWeight: '700', fontSize: 13 }}>
              {tier.id} · {tier.name}
            </Text>
            <ProgressBar value={ts.seen / ts.total} color={tier.color} />
            <Text style={{ color: theme.textSecondary, fontWeight: '800', fontSize: 13 }}>
              {ts.seen}/{ts.total} kelime
            </Text>
          </Card>
          <Card style={styles.lane} onPress={() => router.navigate({ pathname: '/study', params: { lane: 'grammar' } })}>
            <Text style={{ fontSize: 30 }}>✍️</Text>
            <Text style={[styles.laneTitle, { color: theme.text }]}>Gramer Yolu</Text>
            <Text style={{ color: theme.textSecondary, fontWeight: '700', fontSize: 13 }} numberOfLines={2}>
              {lesson ? `Sıradaki: ${lesson.title}` : 'Hepsi bitti! 🏆'}
            </Text>
            <Text style={{ color: theme.tint, fontWeight: '900', marginTop: 'auto' }}>Haritayı aç ›</Text>
          </Card>
        </Row>
      </Animated.View>

      {due > 0 ? (
        <Card style={{ borderColor: theme.warning }} onPress={() => router.push({ pathname: '/vocab/[tier]', params: { tier: tier.id, review: '1' } })}>
          <Row style={{ gap: 12 }}>
            <Text style={{ fontSize: 30 }}>🔁</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.laneTitle, { color: theme.text }]}>{due} kelime tekrar bekliyor</Text>
              <Body muted>Unutmadan önce kısa bir tekrar yapalım.</Body>
            </View>
            <Text style={{ color: theme.tint, fontWeight: '900' }}>Başla ›</Text>
          </Row>
        </Card>
      ) : null}

      <Row style={{ justifyContent: 'space-between' }}>
        <SectionTitle>🎯 Ek görevler</SectionTitle>
        <Text style={{ color: t.bonus ? theme.success : theme.textSecondary, fontWeight: '900' }}>
          {t.bonus ? '🎁 Alındı' : `🎁 +${XP.bonus} XP`}
        </Text>
      </Row>
      <Card>
        {quests.map((q) => (
          <Quest key={q.key} k={q.key} value={q.value} goal={q.goal} />
        ))}
        <Body muted>Hepsini bitirince ödül sandığı açılır. Göreve dokununca ilgili yere gidersin.</Body>
      </Card>

      <WordOfTheDay date={t.date} />

      {suggestion ? (
        <>
          <SectionTitle>{continueBook ? '📖 Okumaya devam et' : '📖 Sana önerilen kitap'}</SectionTitle>
          <Card onPress={() => openBook(suggestion.id)}>
            <Row style={{ alignItems: 'flex-start', gap: 14 }}>
              {suggestion.cover ? <CoverArt book={suggestion} width={84} height={110} /> : null}
              <View style={{ flex: 1, gap: 6 }}>
                <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Text style={[styles.bookTitle, { color: theme.text }]} numberOfLines={3}>
                    {suggestion.t}
                  </Text>
                  <LevelBadge level={suggestion.lvl} />
                </Row>
                {suggestion.by ? <Body muted>{suggestion.by}</Body> : null}
                {continueBook && lastProgress ? (
                  <>
                    <Body muted>
                      Sayfa {lastProgress.page + 1} / {suggestion.p}
                    </Body>
                    <ProgressBar value={(lastProgress.page + 1) / (suggestion.p ?? 1)} />
                  </>
                ) : (
                  <Body muted>
                    {suggestion.p} sayfa · {suggestion.w} kelime
                  </Body>
                )}
              </View>
            </Row>
            <Button label={continueBook ? 'Devam et' : 'Okumaya başla'} variant="secondary" onPress={() => openBook(suggestion.id)} />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  hero: { gap: 10, paddingVertical: 20 },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '900' },
  heroSub: { color: '#FFFFFFDD', fontSize: 15, fontWeight: '700', lineHeight: 21 },
  lane: { flex: 1, gap: 6 },
  laneTitle: { fontSize: 17, fontWeight: '900' },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  questIcon: { fontSize: 24, width: 32, textAlign: 'center' },
  questLabel: { fontSize: 16, fontWeight: '700', flexShrink: 1 },
  bookTitle: { fontSize: 18, fontWeight: '800', flex: 1 },
  wotd: { fontSize: 30, fontWeight: '900' },
});
