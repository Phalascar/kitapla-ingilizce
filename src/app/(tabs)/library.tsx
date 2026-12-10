import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCover, CoverArt } from '@/components/book-cover';
import { Body, Card, Chip, LevelBadge, ProgressBar, Row, SectionTitle, Title } from '@/components/ui';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { BOOKS, CLASSICS, LEVELS, SOURCE_NAMES, STORY_BOOKS, type Book, type Level } from '@/lib/data';
import { useStore, type BookProgress } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const FILTER_LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
type Filter = 'mine' | 'all' | Level;

const SHELVES: { grp: NonNullable<Book['grp']>; title: string; sub: string }[] = [
  { grp: 'pic', title: 'Resimli çocuk kitapları', sub: 'Beatrix Potter, Leslie Brooke, Aesop…' },
  { grp: 'tale', title: 'Masallar', sub: 'Grimm, Andersen, Oscar Wilde, Kipling, Binbir Gece' },
  { grp: 'novel', title: 'Çocuk klasikleri', sub: 'Oz Büyücüsü, Alice, Anne of Green Gables, Little Women…' },
  { grp: 'world', title: 'Dünya klasikleri', sub: 'Don Kişot, Sherlock Holmes, Jane Eyre, Dracula, Odysseia…' },
];

function BookRow({ book, progress }: { book: Book; progress?: BookProgress }) {
  const theme = useTheme();
  const open = () => router.push({ pathname: '/book/[id]', params: { id: book.id } });
  const reading = progress && !progress.finished && progress.page > 0;
  return (
    <Card onPress={open} style={styles.card}>
      <Row style={{ alignItems: 'flex-start' }}>
        {book.cls ? <CoverArt book={book} width={46} height={60} /> : null}
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {book.t}
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }} numberOfLines={1}>
            {book.cls ? `${book.by} · ${book.p} sayfa` : `${book.p} sayfa · ${book.w} kelime · ${SOURCE_NAMES[book.src]}`}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <LevelBadge level={book.lvl} />
          {progress?.finished ? <Text style={{ color: theme.success, fontWeight: '700' }}>✓ Okundu</Text> : null}
        </View>
      </Row>
      {reading && book.p ? <ProgressBar value={(progress.page + 1) / book.p} /> : null}
    </Card>
  );
}

function Shelf({ title, sub, books, progress }: { title: string; sub?: string; books: Book[]; progress: Record<string, BookProgress> }) {
  if (books.length === 0) return null;
  return (
    <View style={{ gap: Spacing.two }}>
      <View style={styles.pad}>
        <SectionTitle>{title}</SectionTitle>
        {sub ? <Body muted>{sub}</Body> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {books.map((b) => (
          <BookCover key={b.id} book={b} progress={progress[b.id]} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function LibraryScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>(state.level ? 'mine' : 'all');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const levelOk = (b: Book) => {
    if (filter === 'all') return true;
    if (filter === 'mine') return b.lvl === (state.level ?? 'A1');
    return b.lvl === filter;
  };

  // yarım kalanlar en üstte, okunmuşlar en altta
  const rank = (b: Book) => {
    const p = state.books[b.id];
    if (p?.finished) return 2;
    if (p) return 0;
    return 1;
  };

  const reading = BOOKS.filter((b) => state.books[b.id] && !state.books[b.id].finished && state.books[b.id].page > 0);

  const shelves = SHELVES.map((s) => ({
    ...s,
    books: CLASSICS.filter((b) => b.grp === s.grp && levelOk(b)).sort((a, b) => rank(a) - rank(b)),
  }));

  // aynı eserin farklı seviyelerdeki baskıları: eser eser, kolaydan zora
  const editions = CLASSICS.filter((b) => b.work && levelOk(b)).sort(
    (a, b) => (a.work ?? '').localeCompare(b.work ?? '') || LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl),
  );

  // (React Compiler bu hesapları kendisi önbelleğe alıyor)
  const list = (q ? BOOKS : STORY_BOOKS)
    .filter((b) => levelOk(b) && (!q || `${b.t} ${b.by ?? ''}`.toLowerCase().includes(q)))
    .sort((a, b) => rank(a) - rank(b));

  const filters: { key: Filter; label: string }[] = [
    ...(state.level ? [{ key: 'mine' as Filter, label: `Senin seviyen (${state.level})` }] : []),
    { key: 'all', label: 'Hepsi' },
    ...FILTER_LEVELS.map((l) => ({ key: l as Filter, label: l })),
  ];

  const header = (
    <View style={{ gap: Spacing.four, paddingTop: Spacing.three, paddingBottom: Spacing.two }}>
      <View style={[styles.pad, { gap: Spacing.three }]}>
        <Title sub={`${CLASSICS.length} klasik ve ${STORY_BOOKS.length} kısa hikâye, hepsi ücretsiz`}>Kütüphane</Title>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Kitap ya da yazar ara…"
          placeholderTextColor={theme.textSecondary}
          style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.shelf, { gap: 8 }]}>
        {filters.map((f) => (
          <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ScrollView>

      {!q && (
        <>
          <Shelf title="Okumaya devam et" books={reading} progress={state.books} />
          {shelves.map((s) => (
            <Shelf key={s.grp} title={s.title} sub={s.sub} books={s.books} progress={state.books} />
          ))}
          <Shelf
            title="Aynı kitap, farklı seviyeler"
            sub="Robinson Crusoe, Alice, Don Kişot, Odysseia… kolay sürümle başla, orijinaline geç"
            books={editions}
            progress={state.books}
          />
          {shelves.every((s) => s.books.length === 0) && (
            <View style={styles.pad}>
              <Card>
                <Body muted>Bu seviyede klasik yok. “Hepsi”ne dokunarak bütün rafları görebilirsin.</Body>
              </Card>
            </View>
          )}
        </>
      )}

      <View style={styles.pad}>
        <SectionTitle>{q ? 'Arama sonuçları' : 'Kısa hikâyeler'}</SectionTitle>
        <Body muted>
          {q ? `${list.length} kitap` : `${list.length} hikâye · StoryWeaver ve African Storybook`}
        </Body>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => (
          <View style={styles.pad}>
            <BookRow book={item} progress={state.books[item.id]} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.five }}
        initialNumToRender={10}
        ListHeaderComponent={header}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pad: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.three },
  shelf: { gap: 14, paddingHorizontal: Spacing.three },
  card: { marginBottom: Spacing.two },
  title: { fontSize: 17, fontWeight: '700' },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
});
