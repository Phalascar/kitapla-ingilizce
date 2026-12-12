// Kitaplar: resimli kapaklarla raflar ve kısa hikâyeler. Arama ve seviye düğmeleri yok;
// yalnızca çocuklara uygun raflar ve kolay (A1–A2) hikâyeler görünür.
import { FlatList, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { Body, SectionTitle, Title } from '@/components/ui';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { BOOKS, CLASSICS, STORY_BOOKS, type Book } from '@/lib/data';
import { useStore, type BookProgress } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const SHELVES: { grp: NonNullable<Book['grp']>; title: string; sub: string }[] = [
  { grp: 'pic', title: '🐰 Resimli kitaplar', sub: 'Peter Rabbit, ezop masalları…' },
  { grp: 'tale', title: '🧚 Masallar', sub: 'Grimm, Andersen, Binbir Gece' },
  { grp: 'novel', title: '🏰 Çocuk klasikleri', sub: 'Oz Büyücüsü, Alice…' },
];

/** Kısa hikâyelerden yalnızca kolay olanlar */
const EASY_STORIES = STORY_BOOKS.filter((b) => b.lvl === 'A1' || b.lvl === 'A2');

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
          <BookCover key={b.id} book={b} progress={progress[b.id]} width={140} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function LibraryScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const { width } = useWindowDimensions();
  const inner = Math.min(width, MaxContentWidth) - Spacing.three * 2;
  const cols = inner >= 520 ? 3 : 2;
  const coverWidth = Math.floor((inner - 14 * (cols - 1)) / cols);

  // yarım kalanlar önce, okunmuşlar en sonda
  const rank = (b: Book) => {
    const p = state.books[b.id];
    if (p?.finished) return 2;
    if (p) return 0;
    return 1;
  };
  const reading = BOOKS.filter((b) => state.books[b.id] && !state.books[b.id].finished && state.books[b.id].page > 0);
  const shelves = SHELVES.map((s) => ({
    ...s,
    books: CLASSICS.filter((b) => b.grp === s.grp).sort((a, b) => rank(a) - rank(b)),
  }));
  const stories = [...EASY_STORIES].sort((a, b) => rank(a) - rank(b));
  // hikâyeleri satır satır (2 ya da 3 kapak yan yana) göster
  const rows: Book[][] = [];
  for (let i = 0; i < stories.length; i += cols) rows.push(stories.slice(i, i + cols));

  const header = (
    <View style={{ gap: Spacing.four, paddingTop: Spacing.three, paddingBottom: Spacing.two }}>
      <View style={styles.pad}>
        <Title sub="Resimli kitaplar, masallar ve kısa hikâyeler">Kitaplar 📚</Title>
      </View>
      <Shelf title="📖 Okumaya devam et" books={reading} progress={state.books} />
      {shelves.map((s) => (
        <Shelf key={s.grp} title={s.title} sub={s.sub} books={s.books} progress={state.books} />
      ))}
      <View style={styles.pad}>
        <SectionTitle>🌈 Kısa hikâyeler</SectionTitle>
        <Body muted>{stories.length} kolay hikâye</Body>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        data={rows}
        keyExtractor={(r) => r[0].id}
        renderItem={({ item }) => (
          <View style={[styles.pad, styles.row]}>
            {item.map((b) => (
              <BookCover key={b.id} book={b} progress={state.books[b.id]} width={coverWidth} />
            ))}
          </View>
        )}
        contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.five }}
        initialNumToRender={6}
        ListHeaderComponent={header}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pad: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.three },
  shelf: { gap: 14, paddingHorizontal: Spacing.three },
  row: { flexDirection: 'row', gap: 14, marginBottom: 18 },
});
