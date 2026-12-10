import type { Href } from 'expo-router';

// Klasör içindeki index sayfaları. Windows'ta Expo'nun tip üreticisi bunları
// "/grammar/index" diye yazıyor; çalışma anındaki gerçek yol "/grammar".
export const ROUTES = {
  grammar: '/grammar' as Href,
  path: '/path' as Href,
  toefl: '/toefl' as Href,
};
