import { router } from 'expo-router';
import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Row, SectionTitle } from '@/components/ui';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import type { PoolWord } from '@/lib/games/pool';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

/** Günlük oyun bugün oynandı mı */
export function playedToday(daily: Record<string, string>, id: string, today: string): boolean {
  return daily[id] === today;
}

export function closeGame() {
  if (router.canGoBack()) router.back();
  else router.replace('/games');
}

/** Oyun ekranı iskeleti: üstte kapat düğmesi, başlık ve skor; altta içerik. */
export function GameScreen({
  title,
  right,
  children,
  scroll = false,
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
}) {
  const theme = useTheme();
  const body = <View style={[styles.body, scroll && { flex: undefined }]}>{children}</View>;
  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={closeGame} hitSlop={10} accessibilityLabel="Oyunu kapat">
          <Text style={{ fontSize: 22, color: theme.text }}>✕</Text>
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ minWidth: 60, alignItems: 'flex-end' }}>{right}</View>
      </View>
      {scroll ? (
        <ScrollView contentContainerStyle={{ alignItems: 'center', paddingBottom: Spacing.five }}>{body}</ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

/** Üst çubuktaki küçük puan rozeti */
export function ScorePill({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: theme.tintSoft }]}>
      <Text style={{ color: theme.tint, fontWeight: '800', fontSize: 14 }}>{label}</Text>
    </View>
  );
}

type KeyHandlers = { onKey: (letter: string) => void; onDelete: () => void; onEnter?: () => void };

/** Bilgisayarda (web) fiziksel klavyeyle de harf yazılabilsin. */
export function useHardwareKeys(handlers: KeyHandlers, enabled = true) {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || !enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (/^[a-z]$/.test(k)) {
        e.preventDefault();
        ref.current.onKey(k);
      } else if (k === 'backspace') {
        e.preventDefault();
        ref.current.onDelete();
      } else if (k === 'enter') {
        ref.current.onEnter?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}

export type KeyState = 'hit' | 'near' | 'miss';
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Ekran klavyesi (A-Z). Telefon klavyesi açılmadan oyun oynanır. */
export function LetterKeyboard({
  onKey,
  onDelete,
  onEnter,
  enterLabel = 'Tamam',
  states,
}: {
  onKey: (letter: string) => void;
  onDelete: () => void;
  onEnter?: () => void;
  enterLabel?: string;
  states?: Record<string, KeyState>;
}) {
  const theme = useTheme();
  const bg = (k: string) => {
    const s = states?.[k];
    if (s === 'hit') return theme.success;
    if (s === 'near') return theme.warning;
    if (s === 'miss') return theme.backgroundSelected;
    return theme.backgroundElement;
  };
  return (
    <View style={styles.keyboard}>
      {ROWS.map((row, i) => (
        <View key={row} style={styles.keyRow}>
          {i === 2 && onEnter ? (
            <Key label={enterLabel} wide onPress={onEnter} bg={theme.tint} color={theme.onTint} />
          ) : null}
          {[...row].map((k) => (
            <Key
              key={k}
              label={k.toUpperCase()}
              onPress={() => onKey(k)}
              bg={bg(k)}
              color={states?.[k] === 'hit' || states?.[k] === 'near' ? '#FFFFFF' : states?.[k] === 'miss' ? theme.textSecondary : theme.text}
            />
          ))}
          {i === 2 ? <Key label="⌫" wide onPress={onDelete} bg={theme.backgroundSelected} color={theme.text} /> : null}
        </View>
      ))}
    </View>
  );
}

function Key({ label, onPress, bg, color, wide }: { label: string; onPress: () => void; bg: string; color: string; wide?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label === '⌫' ? 'Sil' : label}
      style={({ pressed }) => [styles.key, wide && styles.keyWide, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
      <Text style={[styles.keyText, wide && { fontSize: 13 }, { color }]}>{label}</Text>
    </Pressable>
  );
}

/** Kelimeyi telaffuz eden küçük satır; istenirse deftere ekler. */
export function WordRow({ word, ok }: { word: PoolWord; ok?: boolean }) {
  const theme = useTheme();
  const { state, addWord } = useStore();
  const inDeck = !!state.words[word.w];
  return (
    <Row style={[styles.wordRow, { borderTopColor: theme.border }]}>
      <Pressable onPress={() => speak(word.w)} hitSlop={6} style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>
          {ok === undefined ? '' : ok ? '✅ ' : '❌ '}🔊 {word.w}
        </Text>
        <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{word.tr}</Text>
      </Pressable>
      {inDeck ? (
        <Text style={{ color: theme.success, fontWeight: '700', fontSize: 13 }}>Defterde ✓</Text>
      ) : (
        <Button label="+ Deftere" small variant="secondary" onPress={() => addWord(word.w, word.tr)} />
      )}
    </Row>
  );
}

/** Oyun sonu ekranı */
export function GameResult({
  emoji,
  title,
  score,
  best,
  xp,
  words,
  onAgain,
  againLabel = 'Tekrar oyna',
  children,
}: {
  emoji: string;
  title: string;
  score: number;
  /** oyundan önceki en iyi skor */
  best: number;
  xp: number;
  words?: { word: PoolWord; ok?: boolean }[];
  onAgain: () => void;
  againLabel?: string;
  children?: ReactNode;
}) {
  const theme = useTheme();
  const record = score > best && best > 0;
  useEffect(() => {
    sfx(record ? 'chest' : 'complete');
  }, [record]);
  return (
    <View style={{ gap: Spacing.three, width: '100%' }}>
      <Card style={{ alignItems: 'center', paddingVertical: 24, gap: 6 }}>
        <Text style={{ fontSize: 52 }}>{emoji}</Text>
        <Text style={[styles.resultTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.resultScore, { color: theme.tint }]}>{score} puan</Text>
        <Body muted>{record ? '🏆 Yeni rekor!' : best > 0 ? `En iyi skorun: ${Math.max(best, score)}` : 'İlk skorun kaydedildi'}</Body>
        <Body muted>+{xp} XP</Body>
      </Card>
      {children}
      {words && words.length > 0 && (
        <Card>
          <SectionTitle>Bu oyundaki kelimeler</SectionTitle>
          <Body muted>Dokununca okunuşunu duyarsın. Bilmediklerini defterine ekle, tekrar edelim.</Body>
          {words.map(({ word, ok }) => (
            <WordRow key={word.w} word={word} ok={ok} />
          ))}
        </Card>
      )}
      <Button label={againLabel} onPress={onAgain} />
      <Button label="Oyunlara dön" variant="secondary" onPress={closeGame} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '800' },
  body: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  keyboard: { gap: 6, width: '100%', maxWidth: 520, alignSelf: 'center' },
  keyRow: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  key: { flex: 1, maxWidth: 46, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  keyWide: { flex: 1.6, maxWidth: 74 },
  keyText: { fontSize: 17, fontWeight: '800' },
  wordRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, justifyContent: 'space-between' },
  resultTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  resultScore: { fontSize: 30, fontWeight: '900' },
});
