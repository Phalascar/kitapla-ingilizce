import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LevelBadge } from '@/components/ui';
import { type GrammarVideo, VIDEOS, videoKey } from '@/data/grammar-videos';
import { videoLength } from '@/lib/narrator';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';

export function openVideo(id: string) {
  router.push({ pathname: '/video/[id]', params: { id } });
}

/** Videonun küçük kapağı: açık zemin, köşede oynat düğmesi */
export function VideoThumb({ v, watched, wide }: { v: GrammarVideo; watched: boolean; wide?: boolean }) {
  return (
    <Pressable
      onPress={() => openVideo(v.id)}
      accessibilityRole="button"
      accessibilityLabel={`Gramer videosu: ${v.en}`}
      style={({ pressed }) => [styles.thumb, wide && styles.wide, { borderColor: `${v.color}66` }, pressed && { transform: [{ scale: 0.97 }] }]}>
      <View style={[styles.glow, { backgroundColor: `${v.color}22` }]} />
      <Text style={{ fontSize: wide ? 40 : 34 }}>{v.emoji}</Text>
      <View style={[styles.play, { backgroundColor: v.color }]}>
        <Text style={styles.playText}>▶</Text>
      </View>
      <Text style={styles.en} numberOfLines={2}>
        {v.en}
      </Text>
      <Text style={styles.tr} numberOfLines={1}>
        {v.title}
      </Text>
      <View style={styles.meta}>
        <LevelBadge level={v.lvl} />
        <Text style={styles.time}>{watched ? '✓ izlendi' : videoLength(v)}</Text>
      </View>
    </Pressable>
  );
}

/** Yatay kaydırılan gramer videoları listesi */
export function VideoStrip() {
  const { state } = useStore();
  const theme = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
      {VIDEOS.map((v) => (
        <VideoThumb key={v.id} v={v} watched={!!state.games[videoKey(v.id)]} />
      ))}
      <View style={[styles.more, { borderColor: theme.border }]}>
        <Text style={{ color: theme.textSecondary, fontWeight: '800', textAlign: 'center' }}>Yeni videolar yolda 🎬</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  thumb: {
    width: 150,
    height: 190,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 10,
    overflow: 'hidden',
  },
  wide: { width: '100%', height: 170 },
  glow: { position: 'absolute', width: 140, height: 140, borderRadius: 70, top: -30, right: -40 },
  play: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  playText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', marginLeft: 2 },
  en: { color: '#3B2E5A', fontSize: 14, fontWeight: '900', textAlign: 'center', lineHeight: 18 },
  tr: { color: '#7F749C', fontSize: 13, fontWeight: '700' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  time: { color: '#7F749C', fontSize: 12, fontWeight: '800' },
  more: { width: 120, height: 190, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', padding: 10 },
});
