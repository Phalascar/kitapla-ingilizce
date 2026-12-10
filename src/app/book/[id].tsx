import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CoverArt, PageImageView } from '@/components/book-cover';
import { Body, Button, Card, LevelBadge, ProgressBar, Row, Screen, SectionTitle, Title } from '@/components/ui';
import { WordSheet } from '@/components/word-sheet';
import { Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { getBook, lookupWord, otherEditions, sentenceWith, SOURCE_NAMES, type Book, type Page } from '@/lib/data';
import { splitWords } from '@/lib/lemma';
import { speak, stopSpeaking } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { usePages } from '@/hooks/use-pages';
import { useTheme } from '@/hooks/use-theme';

type Phase = 'intro' | 'read' | 'done';

function Credits({ book }: { book: Book }) {
  const theme = useTheme();
  const parts = [
    book.by && `Yazı: ${book.by}`,
    book.il && `Resim: ${book.il}`,
    book.tr && `Çeviri: ${book.tr}`,
    `Lisans: ${book.lic}`,
    `Kaynak: ${SOURCE_NAMES[book.src]}`,
  ].filter(Boolean);
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 19 }}>{parts.join(' · ')}</Text>
      {book.url ? (
        <Pressable onPress={() => Linking.openURL(book.url!)}>
          <Text style={{ color: theme.tint, fontSize: 13, fontWeight: '600' }}>
            {book.cls ? 'Project Gutenberg’deki orijinal baskıyı aç ↗' : 'Resimli orijinal kitabı aç ↗'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Aynı eserin başka seviyelerdeki baskıları */
function Editions({ book }: { book: Book }) {
  const theme = useTheme();
  const others = otherEditions(book);
  if (!others.length) return null;
  return (
    <Card>
      <SectionTitle>📚 Bu kitabın diğer seviyeleri</SectionTitle>
      <Body muted>Aynı hikâye; daha kolay ya da daha zor bir dille. Seviyene uygun olanı seç.</Body>
      {others.map((b) => (
        <Pressable
          key={b.id}
          onPress={() => router.replace({ pathname: '/book/[id]', params: { id: b.id } })}
          style={({ pressed }) => [styles.chapterRow, { borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
          <LevelBadge level={b.lvl} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontSize: 15, fontWeight: '700' }} numberOfLines={2}>
              {b.t}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              {b.p} sayfa · {b.w} kelime
            </Text>
          </View>
          <Text style={{ color: theme.tint, fontWeight: '800' }}>›</Text>
        </Pressable>
      ))}
    </Card>
  );
}

export default function BookScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = getBook(id);
  const loadedPages = usePages(id);
  const pages = useMemo(() => loadedPages ?? [], [loadedPages]);
  const { state, openBook, turnPage, finishBook, addWord, removeWord } = useStore();
  const saved = state.books[id];
  const startPage = saved && !saved.finished ? Math.min(saved.page, Math.max(0, pages.length - 1)) : 0;

  const [phase, setPhase] = useState<Phase>('intro');
  const [pageIdx, setPageIdx] = useState(startPage);
  const [selected, setSelected] = useState<{ raw: string; index: number } | null>(null);
  const [sheetHeight, setSheetHeight] = useState(300);
  const scrollRef = useRef<ScrollViewInstance>(null);

  // bölüm listesi (romanlar ve masal derlemeleri için)
  const chapters = useMemo(
    () => pages.flatMap((p, i) => (p.h ? [{ title: p.h, page: i }] : [])),
    [pages],
  );

  useEffect(() => {
    if (book) openBook(book.id);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const warmup = useMemo(
    () =>
      (book?.pre ?? [])
        .map((w) => ({ w, info: lookupWord(w) }))
        .filter((x) => x.info.meaning)
        .slice(0, 6),
    [book],
  );

  if (book && !loadedPages) {
    return (
      <Screen tabBar={false}>
        <View style={{ paddingTop: 80, alignItems: 'center', gap: 12 }}>
          <ActivityIndicator color={theme.tint} />
          <Body muted>Kitap açılıyor…</Body>
        </View>
      </Screen>
    );
  }

  if (!book || pages.length === 0) {
    return (
      <Screen tabBar={false}>
        <Title>Kitap bulunamadı</Title>
        <Button label="Geri dön" onPress={() => router.back()} />
      </Screen>
    );
  }

  const page: Page = pages[pageIdx] ?? { t: '' };
  const parts = splitWords(page.t);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/library'));
  // resimli çocuk kitaplarında iri, romanlarda rahat okunur yazı
  const textStyle = !book.cls
    ? styles.textLarge
    : book.lvl === 'A1' || book.lvl === 'A2'
      ? styles.textMedium
      : styles.textNovel;

  const goTo = (idx: number) => {
    setPageIdx(idx);
    turnPage(book.id, idx);
    setPhase('read');
  };

  // ---------- Giriş ----------
  if (phase === 'intro') {
    return (
      <Screen tabBar={false}>
        <Button label="← Geri" variant="ghost" small style={{ alignSelf: 'flex-start' }} onPress={close} />
        {book.cover ? (
          <View style={{ alignItems: 'center' }}>
            <CoverArt book={book} width={200} height={260} />
          </View>
        ) : null}
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Title sub={[book.by, `${pages.length} sayfa · ${book.w} kelime`].filter(Boolean).join(' · ')}>{book.t}</Title>
          </View>
          <LevelBadge level={book.lvl} large />
        </Row>

        {warmup.length > 0 && (
          <Card>
            <SectionTitle>Önce bu kelimelere bir bak 👀</SectionTitle>
            <Body muted>Hikayede geçiyorlar. Dokununca okunuşunu duyarsın.</Body>
            {warmup.map(({ w, info }) => (
              <Pressable key={w} onPress={() => speak(w)} style={[styles.warmRow, { borderColor: theme.border }]}>
                <Text style={[styles.warmWord, { color: theme.text }]}>🔊 {w}</Text>
                <Text style={{ color: theme.textSecondary, flex: 1, textAlign: 'right' }} numberOfLines={2}>
                  {info.meaning}
                </Text>
              </Pressable>
            ))}
          </Card>
        )}

        <Card>
          <Body>💡 Okurken bilmediğin bir kelimeye dokun: anlamını gösterir, sesli okur, istersen defterine ekler.</Body>
        </Card>

        <Button
          label={startPage > 0 ? `Kaldığın yerden devam et (sayfa ${startPage + 1})` : 'Okumaya başla'}
          onPress={() => setPhase('read')}
        />
        {startPage > 0 && <Button label="Baştan başla" variant="ghost" onPress={() => goTo(0)} />}
        {chapters.length >= 3 && (
          <Card>
            <SectionTitle>Bölümler</SectionTitle>
            {chapters.map((c) => (
              <Pressable
                key={c.page}
                onPress={() => goTo(c.page)}
                style={({ pressed }) => [styles.chapterRow, { borderColor: theme.border }, pressed && { opacity: 0.6 }]}>
                <Text style={{ color: theme.text, fontSize: 15, flex: 1 }} numberOfLines={2}>
                  {c.title}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 13 }}>s. {c.page + 1}</Text>
              </Pressable>
            ))}
          </Card>
        )}
        <Editions book={book} />
        <Credits book={book} />
      </Screen>
    );
  }

  // ---------- Bitiş ----------
  if (phase === 'done') {
    const learned = Object.values(state.words).filter((c) => c.bookId === book.id);
    return (
      <Screen tabBar={false}>
        <Title sub="Harika iş! Bir kitabı daha bitirdin.">Tebrikler! 🎉</Title>
        <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
          <Text style={{ fontSize: 48 }}>📖✨</Text>
          <Text style={[styles.doneTitle, { color: theme.text }]}>{book.t}</Text>
          <Body muted>+10 XP kitap bonusu</Body>
        </Card>
        {learned.length > 0 && (
          <Card>
            <SectionTitle>Bu kitaptan eklediğin kelimeler</SectionTitle>
            {learned.map((c) => (
              <Row key={c.lemma} style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>{c.lemma}</Text>
                <Text style={{ color: theme.textSecondary, flex: 1, textAlign: 'right' }} numberOfLines={1}>
                  {c.meaning}
                </Text>
              </Row>
            ))}
            <Button label="Bu kelimeleri tekrar et" onPress={() => router.replace('/review')} />
          </Card>
        )}
        <Button label="Kütüphaneye dön" variant="secondary" onPress={() => router.replace('/library')} />
        <Credits book={book} />
      </Screen>
    );
  }

  // ---------- Okuma ----------
  const next = () => {
    setSelected(null);
    stopSpeaking();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (pageIdx < pages.length - 1) {
      turnPage(book.id, pageIdx + 1);
      setPageIdx(pageIdx + 1);
    } else {
      finishBook(book.id);
      setPhase('done');
    }
  };
  const prev = () => {
    setSelected(null);
    stopSpeaking();
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    if (pageIdx > 0) {
      turnPage(book.id, pageIdx - 1);
      setPageIdx(pageIdx - 1);
    }
  };

  const selInfo = selected ? lookupWord(selected.raw) : null;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={close} hitSlop={10}>
          <Text style={{ fontSize: 22, color: theme.text }}>✕</Text>
        </Pressable>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ color: theme.textSecondary, fontSize: 13, textAlign: 'center' }} numberOfLines={1}>
            {book.t} · Sayfa {pageIdx + 1}/{pages.length}
          </Text>
          <ProgressBar value={(pageIdx + 1) / pages.length} />
        </View>
        <Pressable onPress={() => speak(page.t, 0.85)} hitSlop={10} accessibilityLabel="Sayfayı dinle">
          <Text style={{ fontSize: 22 }}>🔊</Text>
        </Pressable>
      </View>

      <View style={styles.flex}>
      <ScrollView ref={scrollRef} style={styles.flex} contentContainerStyle={styles.pageWrap}>
        {page.h ? <Text style={[styles.chapter, { color: theme.text }]}>{page.h}</Text> : null}
        {page.img ? <PageImageView img={page.img} /> : null}
        <Text style={[styles.pageText, textStyle, { color: theme.text }]}>
          {parts.map((p, i) => {
            if (!p.isWord) return p.text;
            const lemma = lookupWord(p.text).lemma;
            const isSel = selected?.index === i;
            const inDeck = !!state.words[lemma];
            return (
              <Text
                key={i}
                onPress={() => setSelected(isSel ? null : { raw: p.text, index: i })}
                style={[
                  inDeck && { backgroundColor: theme.highlight },
                  isSel && { backgroundColor: theme.tint, color: theme.onTint },
                ]}>
                {p.text}
              </Text>
            );
          })}
        </Text>
        <View style={{ height: selected ? sheetHeight + 24 : 40 }} />
      </ScrollView>

      {/* kelime paneli metin alanının altında açılır, sayfa düğmeleri görünür kalır */}
      {selected && selInfo && (
        <WordSheet
          key={`${pageIdx}-${selected.index}`}
          info={selInfo}
          raw={selected.raw}
          sentence={sentenceWith(page.t, selected.raw)}
          level={state.level ?? undefined}
          inDeck={!!state.words[selInfo.lemma]}
          onAdd={(meaning) => addWord(selInfo.lemma, meaning, sentenceWith(page.t, selected.raw), book.id)}
          onRemove={() => removeWord(selInfo.lemma)}
          onClose={() => setSelected(null)}
          onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
        />
      )}
      </View>

      <View style={[styles.footer, { borderTopColor: theme.border }]}>
        <Button label="◀ Önceki" variant="secondary" disabled={pageIdx === 0} onPress={prev} style={styles.flex} />
        <Button
          label={pageIdx === pages.length - 1 ? 'Bitir ✓' : 'Sonraki ▶'}
          variant={pageIdx === pages.length - 1 ? 'success' : 'primary'}
          onPress={next}
          style={styles.flex}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pageWrap: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.four,
  },
  pageText: { fontFamily: Fonts?.serif },
  textLarge: { fontSize: 26, lineHeight: 42 },
  textMedium: { fontSize: 23, lineHeight: 37 },
  textNovel: { fontSize: 20, lineHeight: 33 },
  chapter: { fontSize: 22, fontWeight: '800', fontFamily: Fonts?.serif, textAlign: 'center' },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: Spacing.three,
    borderTopWidth: StyleSheet.hairlineWidth,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  warmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  warmWord: { fontSize: 17, fontWeight: '700' },
  doneTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center' },
});
