import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { BOOKS, getBook, type Book } from '@/lib/data';
import { isDue } from '@/lib/srs';
import { currentStreak, GOALS, useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

function Quest({ icon, label, value, goal }: { icon: string; label: string; value: number; goal: number }) {
  const theme = useTheme();
  const done = value >= goal;
  return (
    <View style={styles.quest}>
      <Text style={styles.questIcon}>{done ? '✅' : icon}</Text>
      <View style={{ flex: 1, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={[styles.questLabel, { color: theme.text }]}>{label}</Text>
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {Math.min(value, goal)}/{goal}
          </Text>
        </Row>
        <ProgressBar value={value / goal} color={done ? theme.success : undefined} />
      </View>
    </View>
  );
}

export default function TodayScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const streak = currentStreak(state);
  const t = state.today;
  const dueCount = Object.values(state.words).filter((c) => isDue(c)).length;

  const lastBook = state.lastBookId ? getBook(state.lastBookId) : undefined;
  const lastProgress = lastBook ? state.books[lastBook.id] : undefined;
  const continueBook = lastBook && lastProgress && !lastProgress.finished ? lastBook : undefined;
  const suggestion: Book | undefined =
    continueBook ??
    BOOKS.find((b) => !b.locked && b.lvl === (state.level ?? 'A1') && !state.books[b.id]?.finished && b.id !== lastBook?.id);

  const openBook = (id: string) => router.push({ pathname: '/book/[id]', params: { id } });

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Title sub="Bugün de biraz İngilizce okuyalım.">Merhaba! 👋</Title>
      </Row>

      <Row style={{ gap: 12 }}>
        <Card style={styles.stat}>
          <Text style={[styles.statBig, { color: theme.text }]}>🔥 {streak}</Text>
          <Body muted style={styles.statLabel}>günlük seri</Body>
        </Card>
        <Card style={styles.stat}>
          <Text style={[styles.statBig, { color: theme.text }]}>⭐ {state.xp}</Text>
          <Body muted style={styles.statLabel}>toplam XP</Body>
        </Card>
        <Card style={styles.stat}>
          <View style={{ height: 34, justifyContent: 'center' }}>
            {state.level ? (
              <LevelBadge level={state.level} large />
            ) : (
              <Text style={[styles.statBig, { color: theme.text }]}>?</Text>
            )}
          </View>
          <Body muted style={styles.statLabel}>seviye</Body>
        </Card>
      </Row>

      {!state.testDone && (
        <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
          <SectionTitle>Seviyeni bulalım 🎯</SectionTitle>
          <Body>3 dakikalık kısa bir kelime testiyle sana uygun kitaplardan başlayalım.</Body>
          <Button label="Teste başla" onPress={() => router.push('/test')} />
        </Card>
      )}

      <SectionTitle>Bugünün görevleri</SectionTitle>
      <Card>
        <Quest icon="📖" label={`${GOALS.pages} sayfa oku`} value={t.pages} goal={GOALS.pages} />
        <Quest icon="➕" label={`Defterine ${GOALS.words} kelime ekle`} value={t.words} goal={GOALS.words} />
        <Quest icon="🧠" label={`${GOALS.reviews} kelime tekrar et`} value={t.reviews} goal={GOALS.reviews} />
        {t.completed ? (
          <View style={[styles.done, { backgroundColor: theme.successSoft }]}>
            <Text style={[styles.doneText, { color: theme.success }]}>Bugünü tamamladın! 🎉 +20 XP</Text>
          </View>
        ) : (
          <Body muted>Üçünü de bitirince serin bir gün uzar.</Body>
        )}
      </Card>

      {suggestion && (
        <>
          <SectionTitle>{continueBook ? 'Okumaya devam et' : 'Sana önerilen kitap'}</SectionTitle>
          <Card onPress={() => openBook(suggestion.id)}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={[styles.bookTitle, { color: theme.text }]} numberOfLines={2}>
                {suggestion.t}
              </Text>
              <LevelBadge level={suggestion.lvl} />
            </Row>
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
            <Button label={continueBook ? 'Devam et' : 'Okumaya başla'} onPress={() => openBook(suggestion.id)} />
          </Card>
        </>
      )}

      <SectionTitle>Kelime tekrarı</SectionTitle>
      <Card>
        {Object.keys(state.words).length === 0 ? (
          <Body muted>Kitap okurken bilmediğin kelimelere dokun ve defterine ekle. Burada tekrar edeceğiz.</Body>
        ) : (
          <>
            <Body>
              {dueCount > 0
                ? `${dueCount} kelime tekrar zamanı geldi.`
                : 'Şu an tekrar zamanı gelen kelime yok. İstersen pratik yapabilirsin.'}
            </Body>
            <Button
              label={dueCount > 0 ? `Tekrar et (${dueCount})` : 'Pratik yap'}
              variant={dueCount > 0 ? 'primary' : 'secondary'}
              onPress={() => router.push('/review')}
            />
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14 },
  statBig: { fontSize: 24, fontWeight: "800" },
  statLabel: { fontSize: 13, textAlign: "center" },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  questIcon: { fontSize: 24, width: 32, textAlign: 'center' },
  questLabel: { fontSize: 16, fontWeight: '600' },
  done: { borderRadius: 12, padding: 12, alignItems: 'center' },
  doneText: { fontWeight: '800', fontSize: 16 },
  bookTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
});
