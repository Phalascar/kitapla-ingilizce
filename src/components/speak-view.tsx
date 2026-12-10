// Konuşma alıştırması: cümleyi dinle, mikrofona söyle; telefon söyleneni yazıya
// çevirir ve kelime kelime kontrol ederiz. Konuşma tanıma yoksa ya da çalışmazsa
// "dinle ve sesli tekrar et" moduna geçilir.
import { useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { Body, Button, Row } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import {
  abortListening,
  askMicPermission,
  checkSpeech,
  recognitionAvailable,
  SPEECH_PASS,
  startListening,
  stopListening,
  type SpeechCheck,
} from '@/lib/listen';
import { speak } from '@/lib/speech';

type Phase = 'idle' | 'listening' | 'checked' | 'manual';

export function SpeakView({ text, tr, onResult }: { text: string; tr?: string; onResult: (ok: boolean) => void }) {
  const theme = useTheme();
  const [phase, setPhase] = useState<Phase>(() => (recognitionAvailable() ? 'idle' : 'manual'));
  const [heard, setHeard] = useState<string[]>([]);
  const [check, setCheck] = useState<SpeechCheck | null>(null);
  const [tries, setTries] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // olaylar art arda gelebilir: son duyulanı ve dinleme durumunu ref'te de tut
  const heardRef = useRef<string[]>([]);
  const listeningRef = useRef(false);

  useEffect(() => {
    speak(text);
    return () => abortListening();
  }, [text]);

  useSpeechRecognitionEvent('result', (e) => {
    heardRef.current = e.results.map((r) => r.transcript);
    setHeard(heardRef.current);
  });
  useSpeechRecognitionEvent('end', () => {
    if (!listeningRef.current) return;
    listeningRef.current = false;
    const c = checkSpeech(text, heardRef.current);
    setCheck(c);
    setTries(tries + 1);
    setPhase('checked');
    if (c.score >= SPEECH_PASS) onResult(true);
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (e.error === 'aborted') return;
    listeningRef.current = false;
    if (e.error === 'no-speech' || e.error === 'speech-timeout') {
      setError('Sesini duyamadım. Mikrofona biraz daha yakın konuş.');
      setPhase('idle');
      return;
    }
    if (e.error === 'not-allowed') setError('Mikrofon izni verilmedi. Telefon ayarlarından izin verebilirsin.');
    else setError('Konuşma tanıma şu an çalışmıyor. Dinle ve sesli tekrar et.');
    setPhase('manual');
  });

  const listen = async () => {
    setError(null);
    setHeard([]);
    heardRef.current = [];
    setCheck(null);
    if (!(await askMicPermission())) {
      setError('Mikrofon izni verilmedi. Telefon ayarlarından izin verebilirsin.');
      setPhase('manual');
      return;
    }
    setPhase('listening');
    listeningRef.current = true;
    try {
      startListening();
    } catch {
      listeningRef.current = false;
      setPhase('manual');
    }
  };

  const passed = !!check && check.score >= SPEECH_PASS;

  return (
    <View style={{ gap: 16 }}>
      <Text style={[styles.tag, { color: theme.sky }]}>🗣️ Sesli söyle</Text>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.sky }]}>
        <Pressable onPress={() => speak(text)} hitSlop={6}>
          {check ? (
            <Text style={styles.sentence}>
              {check.words.map((w, i) => (
                <Text key={i} style={{ color: w.ok ? theme.success : theme.danger }}>
                  {w.w}{' '}
                </Text>
              ))}
            </Text>
          ) : (
            <Text style={[styles.sentence, { color: theme.text }]}>🔊 {text}</Text>
          )}
        </Pressable>
        {tr ? <Body muted>{tr}</Body> : null}
        <Row style={{ gap: 14 }}>
          <Pressable onPress={() => speak(text)} hitSlop={6}>
            <Text style={{ color: theme.tint, fontWeight: '800' }}>🔊 Dinle</Text>
          </Pressable>
          <Pressable onPress={() => speak(text, 0.55)} hitSlop={6}>
            <Text style={{ color: theme.tint, fontWeight: '800' }}>🐢 Yavaş</Text>
          </Pressable>
        </Row>
      </View>

      {phase === 'manual' ? (
        <View style={{ gap: 12 }}>
          <Body>Önce dinle, sonra cümleyi yüksek sesle tekrar et. Söyleyince düğmeye dokun.</Body>
          {error ? <Body muted>{error}</Body> : null}
          <Button label="🗣️ Söyledim" variant="success" onPress={() => onResult(true)} />
        </View>
      ) : (
        <View style={{ alignItems: 'center', gap: 12 }}>
          {phase === 'listening' ? (
            <Animated.View entering={ZoomIn}>
              <Pressable
                onPress={stopListening}
                accessibilityRole="button"
                accessibilityLabel="Dinlemeyi bitir"
                style={[styles.mic, { backgroundColor: theme.danger, borderColor: '#C9284A' }]}>
                <Text style={styles.micIcon}>⏹️</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <Pressable
              onPress={listen}
              disabled={passed}
              accessibilityRole="button"
              accessibilityLabel="Konuşmaya başla"
              style={({ pressed }) => [
                styles.mic,
                { backgroundColor: theme.sky, borderColor: '#1C86D1', opacity: passed ? 0.5 : 1 },
                pressed && { borderBottomWidth: 2, marginTop: 4 },
              ]}>
              <Text style={styles.micIcon}>🎤</Text>
            </Pressable>
          )}
          <Text style={{ color: theme.textSecondary, fontWeight: '700', textAlign: 'center' }}>
            {phase === 'listening'
              ? heard[0]
                ? `“${heard[0]}”`
                : 'Dinliyorum… Şimdi söyle!'
              : check && !passed
                ? `%${Math.round(check.score * 100)} doğru. Kırmızı kelimelere dikkat edip bir daha dene!`
                : 'Mikrofona dokun ve cümleyi söyle'}
          </Text>
          {error ? <Body muted>{error}</Body> : null}
        </View>
      )}

      {phase !== 'manual' && tries >= 2 && !passed ? (
        <Button label="Geç, sonra denerim" variant="secondary" onPress={() => onResult(false)} />
      ) : null}
      {phase !== 'manual' && tries < 2 ? (
        <Button label="Şu an konuşamıyorum" variant="ghost" onPress={() => onResult(false)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { fontSize: 15, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { borderWidth: 3, borderRadius: 24, padding: 18, gap: 10 },
  sentence: { fontSize: 24, fontWeight: '800', lineHeight: 33 },
  mic: { width: 104, height: 104, borderRadius: 52, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6 },
  micIcon: { fontSize: 46 },
});
