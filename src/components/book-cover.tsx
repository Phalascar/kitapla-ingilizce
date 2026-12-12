import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ProgressBar } from '@/components/ui';
import { imageSource, type Book, type PageImage } from '@/lib/data';
import { hashString } from '@/lib/seed';
import type { BookProgress } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

/** Resmi olmayan kitaplar için pastel kapak renkleri: [zemin, yazı rengi, süs] */
const BINDINGS: [string, string, string][] = [
  ['#FFE3EE', '#B8326B', '🌸'],
  ['#DDF1FF', '#1C6FA8', '🐳'],
  ['#FFF1C7', '#8F5F00', '🌻'],
  ['#D9F6E6', '#1B7A4B', '🍀'],
  ['#EDE5FF', '#5B3BB5', '🦄'],
  ['#FFE7D9', '#AE4C17', '🦊'],
  ['#DFF7F4', '#16756C', '🐢'],
  ['#FCE4F8', '#8A2C80', '🦋'],
];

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
  const [bg, ink, mark] = BINDINGS[hashString(book.id) % BINDINGS.length];
  const small = width < 110;
  const title = book.t.replace(/\s*\((orijinal metin|in Words of One Syllable)\)$/, '');
  return (
    <View style={[styles.art, { width, height, backgroundColor: bg, borderColor: bg }]}>
      <View style={[styles.frame, { borderColor: `${ink}44` }]}>
        <Text style={styles.mark}>{mark}</Text>
        <Text
          style={[styles.coverTitle, { color: ink, fontSize: small ? 12 : 16, lineHeight: small ? 15 : 20 }]}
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
        {progress?.finished ? (
          <View style={[styles.done, { backgroundColor: theme.success }]}>
            <Text style={styles.doneText}>✓</Text>
          </View>
        ) : null}
      </View>
      {reading && book.p ? <ProgressBar value={(progress.page + 1) / book.p} /> : null}
      {/* resimsiz kapakta başlık zaten kapağın üstünde yazıyor */}
      {book.cover ? (
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {book.t}
        </Text>
      ) : null}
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
    borderRadius: 18,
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
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  mark: { fontSize: 30 },
  coverTitle: { fontWeight: '900', textAlign: 'center' },
  rule: { width: 28, height: 3, borderRadius: 2, opacity: 0.5 },
  coverBy: { fontSize: 11, fontWeight: '700', textAlign: 'center', opacity: 0.8 },
  done: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  title: { fontSize: 15, fontWeight: '800', lineHeight: 19 },
  caption: { fontSize: 13, lineHeight: 18, fontStyle: 'italic', textAlign: 'center' },
});
