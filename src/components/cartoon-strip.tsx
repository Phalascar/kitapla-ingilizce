import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CARTOONS, cartoonKey } from '@/data/cartoons';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';

/** 4 sorudan kaçı ilk denemede bildi → yıldız (puan = doğru × 25) */
export function cartoonStars(best: number | undefined): number {
  if (!best) return 0;
  return best >= 100 ? 3 : best >= 75 ? 2 : 1;
}

/** Yatay kaydırılan Çizgi Dersler listesi */
export function CartoonStrip() {
  const theme = useTheme();
  const { state } = useStore();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
      {CARTOONS.map((c) => {
        const stars = cartoonStars(state.games[cartoonKey(c.id)]?.best);
        return (
          <Pressable
            key={c.id}
            onPress={() => router.push({ pathname: '/cartoon/[id]', params: { id: c.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Çizgi ders: ${c.title}`}
            style={({ pressed }) => [
              styles.card,
              { backgroundColor: theme.backgroundElement, borderColor: c.color },
              pressed && { transform: [{ scale: 0.96 }] },
            ]}>
            <View style={[styles.bubble, { backgroundColor: `${c.color}33` }]}>
              <Text style={{ fontSize: 40 }}>{c.emoji}</Text>
            </View>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {c.title}
            </Text>
            <Text style={{ fontSize: 14, letterSpacing: 2 }}>
              {[0, 1, 2].map((i) => (i < stars ? '⭐' : '☆')).join('')}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { width: 118, borderRadius: 20, borderWidth: 2, borderBottomWidth: 5, padding: 10, alignItems: 'center', gap: 6 },
  bubble: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: '900', textAlign: 'center', minHeight: 36 },
});
