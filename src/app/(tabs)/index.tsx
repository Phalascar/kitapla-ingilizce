import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CoverArt } from '@/components/book-cover';
import { Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { BOOKS, getBook, GLOSSARY, LEVELS, type Book } from '@/lib/data';
import { useDictEntry } from '@/lib/dictionary';
import { LESSONS, lessonExamples } from '@/lib/grammar';
import { currentNode, NODE_ICON, openNode, PATH_WORDS, shortTr } from '@/lib/path';
import { isGrammarDay, QUESTS, type QuestKey } from '@/lib/quests';
import { pickForDay } from '@/lib/seed';
import { speak } from '@/lib/speech';
import { isDue } from '@/lib/srs';
import { currentStreak, questProgress, XP, useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';
import { ROUTES } from '@/lib/routes';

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
          <Text style={{ color: theme.textSecondary, fontWeight: '700' }}>
            {Math.min(value, goal)}/{goal} ›
          </Text>
        </Row>
        <ProgressBar value={value / goal} color={done ? theme.success : undefined} />
      </View>
    </Pressable>
  );
}

function WordOfTheDay({ date }: { date: string }) {
  const theme = useTheme();
  const { state, addWord } = useStore();
  // kullanıcının seviyesinin bir üstünden, her gün başka bir kelime
  const lvlIdx = Math.min(LEVELS.indexOf(state.level ?? 'A1') + 1, 4);
  const list = (PATH_WORDS[LEVELS[lvlIdx]] ?? []).slice(40, 400);
  const word = pickForDay(list, date, 'wotd') ?? 'curious';
  const { entry } = useDictEntry(word);
  const meaning = GLOSSARY[word] ?? '';
  const inDeck = !!state.words[word];
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <SectionTitle>🌟 Günün kelimesi</SectionTitle>
        <LevelBadge level={entry?.l ?? LEVELS[lvlIdx]} />
      </Row>
      <Pressable onPress={() => speak(word)} hitSlop={6}>
        <Text style={[styles.wotd, { color: theme.text }]}>🔊 {word}</Text>
        {entry?.i ? <Text style={{ color: theme.textSecondary, fontSize: 15 }}>/{entry.i}/</Text> : null}
      </Pressable>
      <Body>{shortTr(meaning) || meaning}</Body>
      {entry?.x?.[0] ? <Body muted>“{entry.x[0]}”</Body> : null}
      <Row style={{ gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Button label="Ayrıntılar" variant="secondary" onPress={() => router.push({ pathname: '/word/[w]', params: { w: word } })} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label={inDeck ? 'Defterde ✓' : '➕ Deftere ekle'} disabled={inDeck} onPress={() => addWord(word, meaning)} />
        </View>
      </Row>
    </Card>
  );
}

export default function TodayScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const streak = currentStreak(state);
  const t = state.today;
  const quests = questProgress(t);
  const dueCount = Object.values(state.words).filter((c) => isDue(c)).length;
  const node = currentNode(state);
  const gDay = isGrammarDay(state.settings.grammarDay);

  const lastBook = state.lastBookId ? getBook(state.lastBookId) : undefined;
  const lastProgress = lastBook ? state.books[lastBook.id] : undefined;
  const continueBook = lastBook && lastProgress && !lastProgress.finished ? lastBook : undefined;
  const suggestion: Book | undefined =
    continueBook ??
    // önce resimli klasikler (BOOKS listesinin başında), sonra kısa hikâyeler
    BOOKS.find((b) => b.lvl === (state.level ?? 'A1') && !state.books[b.id]?.finished && b.id !== lastBook?.id);

  // öğrenilmiş bir gramer konusundan kitaplarda geçen bir örnek
  const learned = LESSONS.filter((l) => state.grammar[l.id]?.done && lessonExamples(l.id).length);
  const reminderLesson = pickForDay(learned, t.date, 'gram');
  const reminderEx = reminderLesson ? pickForDay(lessonExamples(reminderLesson.id), t.date, 'ex') : undefined;

  const openBook = (id: string) => router.push({ pathname: '/book/[id]', params: { id } });

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Title sub={gDay ? 'Bugün gramer günü! ✍️' : 'Bugün de biraz İngilizce okuyalım.'}>Merhaba! 👋</Title>
        <Pressable
          onPress={() => router.push('/profile')}
          accessibilityRole="button"
          accessibilityLabel="Profil ve ayarlar"
          style={({ pressed }) => [styles.profileBtn, { backgroundColor: theme.backgroundElement }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 22 }}>👤</Text>
        </Pressable>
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
        {quests.map((q) => (
          <Quest key={q.key} k={q.key} value={q.value} goal={q.goal} />
        ))}
        {t.completed ? (
          <View style={[styles.done, { backgroundColor: theme.successSoft }]}>
            <Text style={[styles.doneText, { color: theme.success }]}>Bugünü tamamladın! 🎉 +{XP.day} XP</Text>
          </View>
        ) : (
          <Body muted>Hepsini bitirince serin bir gün uzar. Göreve dokununca ilgili yere gidersin.</Body>
        )}
      </Card>

      {node ? (
        <Card onPress={() => openNode(node)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <SectionTitle>🗺️ Haritada sıradaki durak</SectionTitle>
            <LevelBadge level={node.lvl} />
          </Row>
          <Row style={{ gap: 12 }}>
            <View style={[styles.nodeDot, { borderColor: theme.tint, backgroundColor: theme.tintSoft }]}>
              <Text style={{ fontSize: 26 }}>{NODE_ICON[node.kind]}</Text>
            </View>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '800', flex: 1 }}>{node.title}</Text>
          </Row>
          <Row style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button label="Devam et" onPress={() => openNode(node)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Haritayı aç" variant="secondary" onPress={() => router.push(ROUTES.path)} />
            </View>
          </Row>
        </Card>
      ) : null}

      <WordOfTheDay date={t.date} />

      {suggestion && (
        <>
          <SectionTitle>{continueBook ? 'Okumaya devam et' : 'Sana önerilen kitap'}</SectionTitle>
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
              </View>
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

      {reminderLesson && reminderEx ? (
        <Card>
          <SectionTitle>✍️ Kitaplardan gramer hatırlatması</SectionTitle>
          <Pressable onPress={() => speak(reminderEx.s)}>
            <Text style={[styles.quote, { color: theme.text, borderLeftColor: theme.success }]}>🔊 {reminderEx.s}</Text>
          </Pressable>
          <Body muted>
            “{getBook(reminderEx.b)?.t ?? 'Kütüphane'}” kitabından. Bu cümlede öğrendiğin konu var: {reminderLesson.title} (
            {reminderLesson.en}).
          </Body>
          <Button
            label="Konuyu hatırla"
            variant="secondary"
            onPress={() => router.push({ pathname: '/grammar/[id]', params: { id: reminderLesson.id } })}
          />
        </Card>
      ) : null}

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
  statBig: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 13, textAlign: 'center' },
  quest: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  questIcon: { fontSize: 24, width: 32, textAlign: 'center' },
  questLabel: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  done: { borderRadius: 12, padding: 12, alignItems: 'center' },
  doneText: { fontWeight: '800', fontSize: 16 },
  bookTitle: { fontSize: 18, fontWeight: '700', flex: 1 },
  profileBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  nodeDot: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  wotd: { fontSize: 28, fontWeight: '900' },
  quote: { fontSize: 17, lineHeight: 25, fontWeight: '600', borderLeftWidth: 3, paddingLeft: 10 },
});
