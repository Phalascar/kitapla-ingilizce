import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LevelBadge, ProgressBar } from '@/components/ui';
import { Fonts } from '@/constants/theme';
import { imageSource, type Book, type PageImage } from '@/lib/data';
import { hashString } from '@/lib/seed';
import type { BookProgress } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

/** Resmi olmayan kitaplar için klasik cilt renkleri: [zemin, süs ve yazı rengi] */
const BINDINGS: [string, string][] = [
  ['#1F3A5F', '#E9D8A6'], // lacivert / altın
  ['#6B1E2E', '#F1D6A0'], // bordo
  ['#24493A', '#E6D3A3'], // orman yeşili
  ['#4A2C5A', '#EBD5B3'], // mürdüm
  ['#7A4A1E', '#F6E7C8'], // taba
  ['#1E5257', '#EADBB8'], // petrol
  ['#2F2F35', '#D9C38A'], // kömür
  ['#8C3B2A', '#F3E1C0'], // kiremit
];
const GROUP_MARK: Record<string, string> = { pic: '✿', tale: '✦', novel: '❦', world: '❧' };

/** Kitabın kapak resmi; resmi yoksa eski cilt kapaklarını andıran bir kapak çizer. */
export function CoverArt({ book, width, height }: { book: Book; width: number; height: number }) {
  const theme = useTheme();
  const src = book.cover ? imageSource(book.cover) : undefined;
  if (src) {
    return (
      <View style={[styles.art, { width, height, backgroundColor: theme.backgroundSelected, borderColor: theme.border }]}>
        <Image source={src} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={150} />
      </View>
    );
  }
  const [bg, ink] = BINDINGS[hashString(book.id) % BINDINGS.length];
  const small = width < 110;
  const title = book.t.replace(/\s*\((orijinal metin|in Words of One Syllable)\)$/, '');
  return (
    <View style={[styles.art, { width, height, backgroundColor: bg, borderColor: bg }]}>
      <View style={[styles.frame, { borderColor: ink }]}>
        <Text style={[styles.mark, { color: ink }]}>{GROUP_MARK[book.grp ?? ''] ?? '❦'}</Text>
        <Text
          style={[styles.coverTitle, { color: ink, fontSize: small ? 12 : 15, lineHeight: small ? 15 : 19 }]}
          numberOfLines={small ? 4 : 5}
          adjustsFontSizeToFit
          minimumFontScale={0.7}>
          {title}
        </Text>
        <View style={[styles.rule, { backgroundColor: ink }]} />
        {book.by ? (
          <Text style={[styles.coverBy, { color: ink }]} numberOfLines={2}>
            {book.by.replace(/\s*\(.*\)$/, '')}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Raf görünümündeki kapak kartı. */
export function BookCover({ book, progress, width = 132 }: { book: Book; progress?: BookProgress; width?: number }) {
  const theme = useTheme();
  const height = Math.round(width * 1.3);
  const reading = progress && !progress.finished && progress.page > 0;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/book/[id]', params: { id: book.id } })}
      style={({ pressed }) => [{ width, gap: 6 }, pressed && { opacity: 0.75 }]}
      accessibilityRole="button"
      accessibilityLabel={`${book.t}, seviye ${book.lvl}`}>
      <View>
        <CoverArt book={book} width={width} height={height} />
        <View style={styles.badge}>
          <LevelBadge level={book.lvl} />
        </View>
        {progress?.finished ? (
          <View style={[styles.done, { backgroundColor: theme.success }]}>
            <Text style={styles.doneText}>✓</Text>
          </View>
        ) : null}
      </View>
      {reading && book.p ? <ProgressBar value={(progress.page + 1) / book.p} /> : null}
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
        {book.t}
      </Text>
      <Text style={{ color: theme.textSecondary, fontSize: 12 }} numberOfLines={1}>
        {book.by}
      </Text>
    </Pressable>
  );
}

/** Okuyucudaki sayfa resmi: oranını korur, çok uzun resimleri sınırlar. */
export function PageImageView({ img, maxHeight = 420 }: { img: PageImage; maxHeight?: number }) {
  const theme = useTheme();
  const src = imageSource(img);
  if (!src) return null;
  return (
    <View style={{ gap: 6, alignItems: 'center' }}>
      <Image
        source={src}
        style={{ width: '100%', aspectRatio: img.w / img.h, maxHeight, borderRadius: 12 }}
        contentFit="contain"
        transition={150}
        accessibilityLabel={img.c ?? 'Kitap resmi'}
      />
      {img.c ? (
        <Text style={[styles.caption, { color: theme.textSecondary }]} selectable>
          {img.c}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  art: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  frame: {
    position: 'absolute',
    top: 7,
    right: 7,
    bottom: 7,
    left: 7,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  mark: { fontSize: 16, opacity: 0.85 },
  coverTitle: { fontFamily: Fonts.serif, fontWeight: '700', textAlign: 'center' },
  rule: { width: 28, height: 1, opacity: 0.7 },
  coverBy: { fontFamily: Fonts.serif, fontSize: 11, fontStyle: 'italic', textAlign: 'center', opacity: 0.9 },
  badge: { position: 'absolute', top: 6, left: 6 },
  done: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  title: { fontSize: 14, fontWeight: '700', lineHeight: 18 },
  caption: { fontSize: 13, lineHeight: 18, fontStyle: 'italic', textAlign: 'center' },
});
