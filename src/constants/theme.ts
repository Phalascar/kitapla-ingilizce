/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1B1F24',
    background: '#FFFFFF',
    backgroundElement: '#F3F4F7',
    backgroundSelected: '#E4E7EE',
    textSecondary: '#5F6672',
    tint: '#2E6BE6',
    tintSoft: '#E6EEFF',
    onTint: '#FFFFFF',
    success: '#1E9E5A',
    successSoft: '#E3F6EC',
    warning: '#D97F00',
    warningSoft: '#FFF3DC',
    highlight: '#FFE58A',
    danger: '#D64545',
    border: '#E3E6EC',
  },
  dark: {
    text: '#F2F4F7',
    background: '#0E1116',
    backgroundElement: '#1A1F27',
    backgroundSelected: '#262C36',
    textSecondary: '#A2A9B4',
    tint: '#6E9BFF',
    tintSoft: '#1C2A4A',
    onTint: '#0E1116',
    success: '#3CCB7F',
    successSoft: '#14301F',
    warning: '#FFB547',
    warningSoft: '#3A2A0E',
    highlight: '#6B5512',
    danger: '#FF6B6B',
    border: '#2A303A',
  },
} as const;

/** CEFR seviye rozetlerinin renkleri */
export const LevelColors: Record<string, string> = {
  A1: '#1E9E5A',
  A2: '#0E9AA7',
  B1: '#2E6BE6',
  B2: '#7B4DE0',
  C1: '#D97F00',
  C2: '#D64545',
};

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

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
