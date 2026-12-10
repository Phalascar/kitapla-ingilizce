import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, LevelColors, MaxContentWidth, Spacing } from '@/constants/theme';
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
    <Pressable onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.75 }]}>
      {children}
    </Pressable>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger';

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
    secondary: theme.tintSoft,
    ghost: 'transparent',
    success: theme.success,
    danger: theme.danger,
  };
  const fg: Record<ButtonVariant, string> = {
    primary: theme.onTint,
    secondary: theme.tint,
    ghost: theme.tint,
    success: theme.onTint,
    danger: '#FFFFFF',
  };
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: bg[variant], opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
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
      style={[
        styles.chip,
        { backgroundColor: active ? theme.tint : theme.backgroundElement, borderColor: active ? theme.tint : theme.border },
      ]}>
      <Text style={{ color: active ? theme.onTint : theme.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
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
        ]}
      />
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
      style={{ alignSelf: 'flex-start' }}>
      <Text style={{ color: theme.tint, fontWeight: '700', fontSize: 16 }}>{label}</Text>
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
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 16, lineHeight: 22 },
  section: { fontSize: 20, fontWeight: '700', marginTop: Spacing.two },
  body: { fontSize: 16, lineHeight: 23 },
  card: { borderRadius: 18, padding: Spacing.three, borderWidth: StyleSheet.hairlineWidth, gap: Spacing.two },
  button: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  buttonSmall: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  badgeLarge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  progressTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  wordChip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
});
