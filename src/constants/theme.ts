/**
 * Uygulamanın renkleri. Uygulama çocuklar için: her zaman açık, krem zeminli pastel tema
 * (telefon koyu moddayken de). Renk adları eski tema ile aynı kaldı, ekranlar değişmeden kullanır.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#3B2E5A',
    background: '#FFF8EE',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#FFF0DC',
    textSecondary: '#8A7FA6',
    tint: '#FF5E97',
    /** düğmelerin alt gölgesi (3B görünüm) */
    tintDark: '#E0447C',
    tintSoft: '#FFE3EE',
    onTint: '#FFFFFF',
    success: '#2DBE7A',
    successDark: '#1E9A60',
    successSoft: '#DAF6E7',
    warning: '#FFA51F',
    warningSoft: '#FFF0D4',
    highlight: '#FFF08A',
    danger: '#FF5470',
    dangerSoft: '#FFE3E8',
    /** seri ve yıldız için sıcak renkler */
    fire: '#FF7F2A',
    gold: '#FFC12E',
    sky: '#38A9F2',
    /** büyük renkli kartlar (beyaz yazı) */
    hero: '#38A9F2',
    heroDark: '#1D8AD3',
    border: '#F3E4D2',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

/** Büyük resimli kutuların pastel tonları: zemin, kenar ve yazı/vurgu rengi */
export type PastelName = 'pink' | 'sky' | 'sun' | 'mint' | 'grape' | 'peach';
export const Pastel: Record<PastelName, { bg: string; edge: string; ink: string }> = {
  pink: { bg: '#FFE3EE', edge: '#F9C4D8', ink: '#F0488A' },
  sky: { bg: '#DDF1FF', edge: '#B5DDF8', ink: '#1F94E0' },
  sun: { bg: '#FFF1C7', edge: '#F6DC93', ink: '#D99100' },
  mint: { bg: '#D9F6E6', edge: '#AAE6C7', ink: '#18A465' },
  grape: { bg: '#EDE5FF', edge: '#D3C3FA', ink: '#7C55EE' },
  peach: { bg: '#FFE7D9', edge: '#F8C8AA', ink: '#EE6F2D' },
};

/** CEFR seviye rozetlerinin renkleri */
export const LevelColors: Record<string, string> = {
  A1: '#1FB574',
  A2: '#14A8B8',
  B1: '#2F7BFF',
  B2: '#8A4DFF',
  C1: '#FF8A00',
  C2: '#FF4D6D',
};


export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
