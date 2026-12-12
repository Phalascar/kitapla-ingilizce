import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { Colors } from '@/constants/theme';
import { syncReminders } from '@/lib/reminders';
import { configureFeedback } from '@/lib/sfx';
import { StoreProvider, useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync();

// her zaman açık tema: ekran geçişlerinde de krem zemin görünsün
const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: Colors.light.background, card: Colors.light.background, primary: Colors.light.tint },
};

function AppStack() {
  const { ready, state } = useStore();
  const { reminder, hour, minute, grammarDay, sound, haptics } = state.settings;
  const completed = state.today.completed;

  // kayıtlı ilerleme yüklenince açılış ekranını kapat
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // ses efektleri ve titreşim ayarı
  useEffect(() => {
    configureFeedback({ sound, haptics });
  }, [sound, haptics]);

  // hatırlatma bildirimlerini her açılışta ve ayar değişince yeniden kur
  useEffect(() => {
    if (!ready) return;
    syncReminders({ reminder, hour, minute, grammarDay }, completed).catch(() => {});
  }, [ready, reminder, hour, minute, grammarDay, completed]);

  if (!ready) return null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="book/[id]" />
      <Stack.Screen name="review" />
      <Stack.Screen name="test" />
      <Stack.Screen name="games/[game]" />
      <Stack.Screen name="cartoons" />
      <Stack.Screen name="cartoon/[id]" />
      <Stack.Screen name="videos" />
      <Stack.Screen name="video/[id]" />
      <Stack.Screen name="word/[w]" />
      <Stack.Screen name="grammar/index" />
      <Stack.Screen name="grammar/[id]" />
      <Stack.Screen name="grammar/review" />
      <Stack.Screen name="path/index" />
      <Stack.Screen name="path/[node]" />
      <Stack.Screen name="toefl/index" />
      <Stack.Screen name="toefl/[task]" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="daily" />
      <Stack.Screen name="vocab/[tier]" />
      <Stack.Screen name="vocab/list" />
      <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider value={NAV_THEME}>
      <StoreProvider>
        <AppStack />
      </StoreProvider>
    </ThemeProvider>
  );
}
