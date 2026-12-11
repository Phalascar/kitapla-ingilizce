/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors, KidColors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useKidMode } from '@/lib/store';

export function useTheme() {
  const scheme = useColorScheme();
  const kid = useKidMode();
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return kid ? KidColors[theme] : Colors[theme];
}
