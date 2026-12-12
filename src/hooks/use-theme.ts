import { Colors } from '@/constants/theme';

/** Uygulama her zaman açık, pastel temada: telefonun koyu modu renkleri değiştirmez. */
export function useTheme() {
  return Colors.light;
}
