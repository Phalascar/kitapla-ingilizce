import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Card, Chip, LevelBadge, ProgressBar, Row, Title } from '@/components/ui';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { BOOKS, READABLE_LEVELS, SOURCE_NAMES, type Book } from '@/lib/data';
import { useStore, type BookProgress } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

type Filter = 'mine' | 'all' | 'classics' | (typeof READABLE_LEVELS)[number];

function BookRow({ book, progress }: { book: Book; progress?: BookProgress }) {
  const theme = useTheme();
  const open = () => router.push({ pathname: '/book/[id]', params: { id: book.id } });
  const reading = progress && !progress.finished && progress.page > 0;
  return (
    <Card onPress={book.locked ? undefined : open} style={[styles.card, book.locked && { opacity: 0.6 }]}>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {book.t}
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }} numberOfLines={1}>
            {book.locked
              ? `${book.by ?? ''} · Yakında: AI ile sadeleştirilmiş sürüm`
              : `${book.p} sayfa · ${book.w} kelime · ${SOURCE_NAMES[book.src]}`}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <LevelBadge level={book.lvl} />
          {progress?.finished ? <Text style={{ color: theme.success, fontWeight: '700' }}>✓ Okundu</Text> : null}
          {book.locked ? <Text>🔒</Text> : null}
        </View>
      </Row>
      {reading && book.p ? <ProgressBar value={(progress.page + 1) / book.p} /> : null}
    </Card>
  );
}

export default function LibraryScreen() {
  const theme = useTheme();
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>(state.level ? 'mine' : 'all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let items = BOOKS.filter((b) => {
      if (filter === 'classics') return b.locked;
      if (b.locked) return false;
      if (filter === 'mine') return b.lvl === (state.level ?? 'A1');
      if (filter === 'all') return true;
      return b.lvl === filter;
    });
    if (q) items = items.filter((b) => b.t.toLowerCase().includes(q));
    // yarım kalanlar en üstte, okunmuşlar en altta
    const rank = (b: Book) => {
      const p = state.books[b.id];
      if (p?.finished) return 2;
      if (p) return 0;
      return 1;
    };
    return [...items].sort((a, b) => rank(a) - rank(b));
  }, [filter, query, state.books, state.level]);

  const filters: { key: Filter; label: string }[] = [
    ...(state.level ? [{ key: 'mine' as Filter, label: `Senin seviyen (${state.level})` }] : []),
    { key: 'all', label: 'Hepsi' },
    ...READABLE_LEVELS.map((l) => ({ key: l as Filter, label: l })),
    { key: 'classics', label: 'Klasikler' },
  ];

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.background }}>
      <FlatList
        data={list}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => (
          <View style={styles.itemWrap}>
            <BookRow book={item} progress={state.books[item.id]} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: BottomTabInset + Spacing.five }}
        initialNumToRender={12}
        ListHeaderComponent={
          <View style={[styles.itemWrap, { gap: Spacing.three, paddingTop: Spacing.three }]}>
            <Title sub={`${BOOKS.filter((b) => !b.locked).length} ücretsiz hikaye, seviyelerine göre`}>Kütüphane</Title>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Kitap ara…"
              placeholderTextColor={theme.textSecondary}
              style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {filters.map((f) => (
                <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
              ))}
            </ScrollView>
            <Body muted>{list.length} kitap</Body>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  itemWrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.three },
  card: { marginBottom: Spacing.two },
  title: { fontSize: 17, fontWeight: '700' },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
});
