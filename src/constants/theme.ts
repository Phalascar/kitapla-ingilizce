/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#2B2640',
    background: '#FFF8EF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#F0E9FF',
    textSecondary: '#6D6685',
    tint: '#7C4DFF',
    /** düğmelerin alt gölgesi (3B görünüm) */
    tintDark: '#5A2FD9',
    tintSoft: '#EFE7FF',
    onTint: '#FFFFFF',
    success: '#1FB574',
    successDark: '#14885A',
    successSoft: '#DCF7EA',
    warning: '#FF9500',
    warningSoft: '#FFF0D9',
    highlight: '#FFE58A',
    danger: '#FF4D6D',
    dangerSoft: '#FFE4EA',
    /** seri ve XP için sıcak renkler */
    fire: '#FF7A1A',
    gold: '#FFB800',
    sky: '#2FA8FF',
    /** büyük renkli kartlar (beyaz yazı) */
    hero: '#7C4DFF',
    heroDark: '#5A2FD9',
    border: '#ECE4F6',
  },
  dark: {
    text: '#F4F1FF',
    background: '#16122A',
    backgroundElement: '#221C3B',
    backgroundSelected: '#2E2652',
    textSecondary: '#B2AACF',
    tint: '#A88BFF',
    tintDark: '#7552F0',
    tintSoft: '#2E2553',
    onTint: '#16122A',
    success: '#3DDC97',
    successDark: '#22A872',
    successSoft: '#163828',
    warning: '#FFB547',
    warningSoft: '#3A2A0E',
    highlight: '#6B5512',
    danger: '#FF6B85',
    dangerSoft: '#3D1A26',
    fire: '#FF8C3A',
    gold: '#FFC933',
    sky: '#5BBCFF',
    hero: '#6A43EC',
    heroDark: '#4B27C4',
    border: '#342C55',
  },
} as const;

/** Çocuk modu: şeker pembesi ve gök mavisi pastel tema */
export const KidColors: { light: Record<ThemeColor, string>; dark: Record<ThemeColor, string> } = {
  light: {
    text: '#22304A',
    background: '#EAF6FF',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#FFE6F2',
    textSecondary: '#5C6B86',
    tint: '#FF5FA2',
    tintDark: '#D93F80',
    tintSoft: '#FFE3F0',
    onTint: '#FFFFFF',
    success: '#2CC784',
    successDark: '#1A9A63',
    successSoft: '#DDF8EA',
    warning: '#FFA21A',
    warningSoft: '#FFF1DA',
    highlight: '#FFF07A',
    danger: '#FF5470',
    dangerSoft: '#FFE3E9',
    fire: '#FF7A1A',
    gold: '#FFB800',
    sky: '#29A9F5',
    hero: '#29A9F5',
    heroDark: '#0D84CC',
    border: '#D3EAFA',
  },
  dark: {
    text: '#F3F8FF',
    background: '#10233A',
    backgroundElement: '#1A3352',
    backgroundSelected: '#4A2440',
    textSecondary: '#A9BEDA',
    tint: '#FF7DB5',
    tintDark: '#D9558F',
    tintSoft: '#46223D',
    onTint: '#10233A',
    success: '#45DD9C',
    successDark: '#24A86F',
    successSoft: '#163C2D',
    warning: '#FFB547',
    warningSoft: '#3A2A0E',
    highlight: '#6B5D12',
    danger: '#FF6B85',
    dangerSoft: '#3D1A26',
    fire: '#FF8C3A',
    gold: '#FFC933',
    sky: '#5BC2FF',
    hero: '#1E8FD6',
    heroDark: '#0F6AA6',
    border: '#2A4A70',
  },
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
