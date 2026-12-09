import * as Speech from 'expo-speech';

/** Telefonun/tarayıcının kendi İngilizce sesiyle okur. */
export function speak(text: string, rate = 0.9) {
  Speech.stop();
  Speech.speak(text, { language: 'en-US', rate });
}

export function stopSpeaking() {
  Speech.stop();
}
