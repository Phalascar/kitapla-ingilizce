// Günün sözü: İngilizcesini oku/dinle, Türkçesini görmek için dokun.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Row } from '@/components/ui';
import { QUOTES } from '@/data/quotes';
import { useTheme } from '@/hooks/use-theme';
import { pickForDay } from '@/lib/seed';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

export function QuoteCard({ date }: { date: string }) {
  const theme = useTheme();
  const { state } = useStore();
  const kid = state.settings.kid;
  const pool = kid ? QUOTES.filter((q) => q.kid) : QUOTES;
  const quote = pickForDay(pool, date, 'quote');
  const [open, setOpen] = useState(false);
  if (!quote) return null;
  return (
    <Card style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={[styles.kicker, { color: theme.textSecondary }]}>💬 GÜNÜN SÖZÜ</Text>
        <Pressable
          onPress={() => speak(quote.en, 0.85)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Sözü dinle"
          style={({ pressed }) => [styles.listen, { backgroundColor: theme.tintSoft }, pressed && { opacity: 0.6 }]}>
          <Text style={{ fontSize: 18 }}>🔊</Text>
        </Pressable>
      </Row>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityLabel="Türkçesini göster">
        <Text style={[styles.en, { color: theme.text }]}>“{quote.en}”</Text>
        <Text style={[styles.by, { color: theme.tint }]}>— {quote.by}</Text>
        {open ? (
          <View style={{ gap: 6, marginTop: 8 }}>
            <Text style={[styles.tr, { color: theme.text }]}>{quote.tr}</Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13, lineHeight: 18 }}>{quote.who}</Text>
          </View>
        ) : (
          <Text style={{ color: theme.textSecondary, fontSize: 13, fontWeight: '700', marginTop: 6 }}>
            Türkçesi ve kim söylemiş? Dokun 👆
          </Text>
        )}
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 0.6 },
  listen: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  en: { fontSize: 19, fontWeight: '800', lineHeight: 26, fontStyle: 'italic' },
  by: { fontSize: 14, fontWeight: '900', marginTop: 4 },
  tr: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
});
