import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, LevelColors, MaxContentWidth, Pastel, Spacing, type PastelName } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Sayfa iskeleti: güvenli alan, ortalanmış içerik, isteğe bağlı kaydırma. */
export function Screen({
  children,
  scroll = true,
  tabBar = true,
  edges = ['top'],
}: {
  children: ReactNode;
  scroll?: boolean;
  tabBar?: boolean;
  edges?: ('top' | 'bottom')[];
}) {
  const theme = useTheme();
  const inner = (
    <View style={[styles.content, { paddingBottom: (tabBar ? BottomTabInset : 0) + Spacing.five }]}>{children}</View>
  );
  return (
    <SafeAreaView edges={edges} style={[styles.screen, { backgroundColor: theme.background }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {inner}
        </ScrollView>
      ) : (
        <View style={styles.scrollContent}>{inner}</View>
      )}
    </SafeAreaView>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.one, marginBottom: Spacing.two }}>
      <Text style={[styles.title, { color: theme.text }]}>{children}</Text>
      {sub ? <Text style={[styles.sub, { color: theme.textSecondary }]}>{sub}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return <Text style={[styles.section, { color: theme.text }]}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: object }) {
  const theme = useTheme();
  return <Text style={[styles.body, { color: muted ? theme.textSecondary : theme.text }, style]}>{children}</Text>;
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const theme = useTheme();
  const base = [styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && styles.cardPressed]}>
      {children}
    </Pressable>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'gold';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  small,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  const bg: Record<ButtonVariant, string> = {
    primary: theme.tint,
    secondary: theme.backgroundElement,
    ghost: 'transparent',
    success: theme.success,
    danger: theme.danger,
    gold: theme.gold,
  };
  const edge: Record<ButtonVariant, string> = {
    primary: theme.tintDark,
    secondary: theme.border,
    ghost: 'transparent',
    success: theme.successDark,
    danger: '#C9284A',
    gold: '#D99600',
  };
  const fg: Record<ButtonVariant, string> = {
    primary: theme.onTint,
    secondary: theme.tint,
    ghost: theme.tint,
    success: theme.onTint,
    danger: '#FFFFFF',
    gold: '#3A2500',
  };
  const flat = variant === 'ghost';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        {
          backgroundColor: bg[variant],
          borderColor: edge[variant],
          borderWidth: variant === 'secondary' ? 2 : 0,
          borderBottomWidth: flat ? 0 : pressed && !disabled ? 1 : small ? 3 : 5,
          marginTop: flat ? 0 : pressed && !disabled ? (small ? 2 : 4) : 0,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}>
      <Text style={[styles.buttonText, small && { fontSize: 14 }, { color: fg[variant] }]}>{label}</Text>
    </Pressable>
  );
}

export function LevelBadge({ level, large }: { level: string; large?: boolean }) {
  return (
    <View style={[styles.badge, large && styles.badgeLarge, { backgroundColor: LevelColors[level] ?? '#888' }]}>
      <Text style={[styles.badgeText, large && { fontSize: 16 }]}>{level}</Text>
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={[
        styles.chip,
        { backgroundColor: active ? theme.tint : theme.backgroundElement, borderColor: active ? theme.tint : theme.border },
      ]}>
      <Text style={{ color: active ? theme.onTint : theme.text, fontWeight: '800', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}>
      <View
        style={[
          styles.progressFill,
          { width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, backgroundColor: color ?? theme.tint },
        ]}>
        <View style={styles.progressShine} />
      </View>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

/** Üstte "← Geri" bağlantısı; geçmiş yoksa ana sayfaya döner. */
export function BackLink({ label = '← Geri', fallback = '/' }: { label?: string; fallback?: Href }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={label.replace('← ', '')}
      style={({ pressed }) => [
        styles.back,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && { borderBottomWidth: 1, marginTop: 2 },
      ]}>
      <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

/** Küçük, dokunulabilir kelime etiketleri (eş anlamlılar vb.). */
export function WordChips({ words, onPress }: { words: { key: string; label: string }[]; onPress: (key: string) => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {words.map((w) => (
        <Pressable
          key={w.key}
          onPress={() => onPress(w.key)}
          style={({ pressed }) => [
            styles.wordChip,
            { backgroundColor: theme.tintSoft, opacity: pressed ? 0.7 : 1 },
          ]}>
          <Text style={{ color: theme.tint, fontWeight: '700', fontSize: 15 }}>{w.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Uygulamanın maskotu: kitap kurdu Kıpır. */
export const MASCOT = '🐛';

/** Maskot ve konuşma balonu */
export function Mascot({ text, emoji = MASCOT, size = 56 }: { text?: ReactNode; emoji?: string; size?: number }) {
  const theme = useTheme();
  return (
    <View style={styles.mascotRow}>
      <View
        style={[
          styles.mascot,
          { width: size + 18, height: size + 18, borderRadius: (size + 18) / 2, backgroundColor: theme.tintSoft, borderColor: theme.tint },
        ]}>
        <Text style={{ fontSize: size * 0.72 }}>{emoji}</Text>
      </View>
      {text ? (
        <View style={[styles.bubble, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <View style={[styles.bubbleTail, { borderRightColor: theme.border }]} />
          {typeof text === 'string' ? <Text style={[styles.bubbleText, { color: theme.text }]}>{text}</Text> : text}
        </View>
      ) : null}
    </View>
  );
}

/** Küçük renkli sayaç hapı (🔥 3, ⭐ 120 …) */
export function Pill({ icon, label, color }: { icon: string; label: ReactNode; color?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Text style={{ fontSize: 16 }}>{icon}</Text>
      <Text style={{ color: color ?? theme.text, fontWeight: '900', fontSize: 15 }}>{label}</Text>
    </View>
  );
}

/**
 * Büyük resimli kutu: ortada kocaman bir resim (emoji), altında kısa bir başlık.
 * Renk ya pastel tonlardan biri (tone) ya da kendi rengi (color) olur.
 */
export function PicTile({
  emoji,
  title,
  sub,
  tone = 'sky',
  color,
  onPress,
  wide,
  badge,
}: {
  emoji: string;
  title: string;
  sub?: string;
  tone?: PastelName;
  color?: string;
  onPress: () => void;
  /** satırın tamamını kaplar, resim solda durur */
  wide?: boolean;
  /** sağ üst köşedeki küçük etiket (⭐ 2, Yeni! …) */
  badge?: string;
}) {
  const theme = useTheme();
  const p = color ? { bg: `${color}22`, edge: `${color}55`, ink: color } : Pastel[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={sub ? `${title}, ${sub}` : title}
      style={({ pressed }) => [
        styles.tile,
        wide ? styles.tileWide : styles.tileHalf,
        { backgroundColor: theme.backgroundElement, borderColor: p.edge },
        pressed && styles.tilePressed,
      ]}>
      <View style={[styles.tileArt, wide && styles.tileArtWide, { backgroundColor: p.bg }]}>
        <Text style={{ fontSize: wide ? 54 : 58 }}>{emoji}</Text>
      </View>
      <View style={[{ gap: 2 }, wide ? { flex: 1 } : { alignItems: 'center' }]}>
        <Text style={[styles.tileTitle, { color: theme.text }, !wide && { textAlign: 'center' }]} numberOfLines={2}>
          {title}
        </Text>
        {sub ? (
          <Text style={[styles.tileSub, { color: p.ink }, !wide && { textAlign: 'center' }]} numberOfLines={2}>
            {sub}
          </Text>
        ) : null}
      </View>
      {badge ? (
        <View style={[styles.tileBadge, { backgroundColor: p.ink }]}>
          <Text style={styles.tileBadgeText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** PicTile'ları ikişer ikişer dizer (tek kalan satırın tamamını kaplar). */
export function TileGrid({ children }: { children: ReactNode }) {
  return <View style={styles.tileGrid}>{children}</View>;
}

/** Web'de window.confirm, mobilde Alert ile onay ister. */
export async function confirmAsync(title: string, message: string): Promise<boolean> {
  if (Platform.OS === 'web') return window.confirm(`${title}\n\n${message}`);
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Vazgeç', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Evet', style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  title: { fontSize: 32, fontWeight: '900', letterSpacing: -0.5 },
  sub: { fontSize: 16, lineHeight: 22 },
  section: { fontSize: 20, fontWeight: '900', marginTop: Spacing.two },
  body: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 26, padding: Spacing.three, borderWidth: 2, borderBottomWidth: 5, gap: Spacing.two },
  cardPressed: { borderBottomWidth: 2, marginTop: 3 },
  button: { borderRadius: 20, paddingVertical: 15, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  buttonText: { fontSize: 17, fontWeight: '900', letterSpacing: 0.3 },
  badge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeLarge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 2 },
  progressTrack: { height: 14, borderRadius: 7, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 7, justifyContent: 'flex-start', paddingTop: 3, paddingHorizontal: 6 },
  progressShine: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  mascotRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mascot: { alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14 },
  bubbleTail: {
    position: 'absolute',
    left: -10,
    top: '50%',
    marginTop: -8,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderRightWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  bubbleText: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  wordChip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  back: { alignSelf: 'flex-start', borderWidth: 2, borderBottomWidth: 3, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  tile: { borderRadius: 28, borderWidth: 2, borderBottomWidth: 6, padding: 12, gap: 10 },
  tileHalf: { flexBasis: '40%', flexGrow: 1, alignItems: 'stretch' },
  tileWide: { flexBasis: '100%', flexDirection: 'row', alignItems: 'center', gap: 14 },
  tilePressed: { borderBottomWidth: 2, marginTop: 4, transform: [{ scale: 0.98 }] },
  tileArt: { height: 112, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tileArtWide: { width: 104, height: 96 },
  tileTitle: { fontSize: 18, fontWeight: '900', lineHeight: 23 },
  tileSub: { fontSize: 14, fontWeight: '800' },
  tileBadge: { position: 'absolute', top: 8, right: 8, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  tileBadgeText: { color: '#FFFFFF', fontWeight: '900', fontSize: 12 },
});
