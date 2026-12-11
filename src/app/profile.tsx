import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { BackLink, Body, Button, Card, Chip, LevelBadge, Row, Screen, SectionTitle, Title, confirmAsync } from '@/components/ui';
import { VOICE } from '@/data/voice';
import { LESSONS } from '@/lib/grammar';
import { ALL_NODES, isNodeDone } from '@/lib/path';
import { WEEKDAYS } from '@/lib/quests';
import { REMINDERS_SUPPORTED, requestReminderPermission } from '@/lib/reminders';
import { sfx } from '@/lib/sfx';
import { checkVoices, openTtsSettings, openTtsStore, speak, TTS_HELP, type VoiceStatus } from '@/lib/speech';
import { currentStreak, useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

const TIMES: [number, number][] = [
  [8, 0],
  [12, 30],
  [18, 0],
  [20, 0],
  [21, 30],
];
const pad = (n: number) => String(n).padStart(2, '0');

function StatRow({ label, value }: { label: string; value: string | number }) {
  const theme = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Body muted>{label}</Body>
      <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>{value}</Text>
    </Row>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { state, resetAll, setSettings } = useStore();
  const [permMsg, setPermMsg] = useState('');
  const [voice, setVoice] = useState<VoiceStatus | null>(null);
  const finished = Object.values(state.books).filter((b) => b.finished).length;
  const s = state.settings;

  function soundTest() {
    speak('Hello! This is a sound test. Can you hear me?');
    void checkVoices().then(setVoice);
  }

  async function reset() {
    if (await confirmAsync('İlerlemeyi sıfırla', 'Seviyen, serin, XP ve kelime defterin silinecek. Emin misin?')) {
      resetAll();
    }
  }

  async function toggleReminder() {
    if (s.reminder) {
      setSettings({ reminder: false });
      return;
    }
    const ok = await requestReminderPermission();
    if (ok) {
      setSettings({ reminder: true });
      setPermMsg('');
    } else {
      setPermMsg('Bildirim izni verilmedi. Telefonun ayarlarından bu uygulamaya bildirim izni verebilirsin.');
    }
  }

  return (
    <Screen tabBar={false}>
      <BackLink fallback="/" />
      <Title>Profil ve ayarlar</Title>

      <Card>
        <SectionTitle>🧒 Kim kullanıyor?</SectionTitle>
        <Body muted>Çocuk modunda renkler tatlılaşır, sorular resimli olur, dersler kısalır ve TOEFL gizlenir.</Body>
        <View style={styles.chips}>
          <Chip label="🧒 Çocuk modu" active={s.kid} onPress={() => setSettings({ kid: true })} />
          <Chip label="🧑 Genç / yetişkin" active={!s.kid} onPress={() => setSettings({ kid: false })} />
        </View>
      </Card>

      <Card>
        <SectionTitle>🔊 Ses ve titreşim</SectionTitle>
        <Body muted>Kelimeleri telefonun kendi İngilizce sesi okur. Ses gelmiyorsa önce medya sesini aç, sonra buradan dene.</Body>
        <Button label="🔊 Ses testi" variant="secondary" onPress={soundTest} />
        {voice ? (
          voice.english ? (
            <Body muted>
              ✅ Telefonunda {voice.english} İngilizce ses var{voice.voice ? ` (kullanılan: ${voice.voice})` : ''}. Duymadıysan medya
              sesini kontrol et.
            </Body>
          ) : (
            <View style={{ gap: 8 }}>
              <Body>⚠️ {voice.total ? 'Telefonunda İngilizce ses yok.' : 'Telefonunda okuma motoru bulunamadı.'}</Body>
              <Body muted>{TTS_HELP}</Body>
              {Platform.OS === 'android' ? (
                <Row style={{ gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Button small label="Google Play" variant="secondary" onPress={openTtsStore} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button small label="Ayarları aç" onPress={openTtsSettings} />
                  </View>
                </Row>
              ) : null}
            </View>
          )
        ) : null}
        <View style={styles.chips}>
          <Chip
            label={s.sound ? '🔔 Efekt sesleri açık' : '🔕 Efekt sesleri kapalı'}
            active={s.sound}
            onPress={() => {
              setSettings({ sound: !s.sound });
              if (!s.sound) setTimeout(() => sfx('correct'), 50);
            }}
          />
          {Platform.OS !== 'web' ? (
            <Chip label={s.haptics ? '📳 Titreşim açık' : '📴 Titreşim kapalı'} active={s.haptics} onPress={() => setSettings({ haptics: !s.haptics })} />
          ) : null}
        </View>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <SectionTitle>Seviyem</SectionTitle>
          {state.level ? <LevelBadge level={state.level} large /> : <Body muted>Henüz belli değil</Body>}
        </Row>
        <Button
          label={state.testDone ? 'Seviye testini tekrar yap' : 'Seviye testine başla'}
          variant="secondary"
          onPress={() => router.push('/test')}
        />
      </Card>

      <Card>
        <SectionTitle>🔔 Günlük hatırlatma</SectionTitle>
        {REMINDERS_SUPPORTED ? (
          <>
            <Body muted>Seçtiğin saatte “Hadi gel, günlük görevlerini yap!” diye bildirim gönderir. Görevlerini bitirdiğin gün göndermez.</Body>
            <Button
              label={s.reminder ? 'Hatırlatmayı kapat' : 'Hatırlatmayı aç'}
              variant={s.reminder ? 'secondary' : 'primary'}
              onPress={toggleReminder}
            />
            {permMsg ? <Text style={{ color: theme.danger }}>{permMsg}</Text> : null}
            {s.reminder ? (
              <View style={styles.chips}>
                {TIMES.map(([h, m]) => (
                  <Chip
                    key={`${h}:${m}`}
                    label={`${pad(h)}:${pad(m)}`}
                    active={s.hour === h && s.minute === m}
                    onPress={() => setSettings({ hour: h, minute: m })}
                  />
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <Body muted>Bildirimler telefonda çalışır. Uygulamayı telefonda açınca buradan hatırlatma saatini seçebilirsin.</Body>
        )}
      </Card>

      <Card>
        <SectionTitle>☀️ Günün dersi</SectionTitle>
        <Body muted>Her derste kaç yeni kelime öğrenmek istersin?</Body>
        <View style={styles.chips}>
          {[3, 5, 8, 10].map((n) => (
            <Chip key={n} label={`${n} kelime`} active={s.newPerDay === n} onPress={() => setSettings({ newPerDay: n })} />
          ))}
        </View>
        <Body muted>Konuşma alıştırmaları mikrofonla söylediğin cümleyi kontrol eder. Sessiz bir yerde değilsen kapatabilirsin.</Body>
        <View style={styles.chips}>
          <Chip label="🗣️ Konuşma açık" active={!s.speakOff} onPress={() => setSettings({ speakOff: false })} />
          <Chip label="🔇 Konuşma kapalı" active={s.speakOff} onPress={() => setSettings({ speakOff: true })} />
        </View>
      </Card>

      <Card>
        <SectionTitle>✍️ Gramer günü</SectionTitle>
        <Body muted>Bu gün ek görevlerde yeni bir gramer dersi bitirmen istenir; diğer günlerde öğrendiklerini kısa sorularla hatırlatırız.</Body>
        <View style={styles.chips}>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <Chip key={d} label={WEEKDAYS[d]} active={s.grammarDay === d} onPress={() => setSettings({ grammarDay: d })} />
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle>İstatistikler</SectionTitle>
        <StatRow label="Toplam XP" value={`⭐ ${state.xp}`} />
        <StatRow label="Günlük seri" value={`🔥 ${currentStreak(state)} gün`} />
        <StatRow label="En uzun seri" value={`${state.bestStreak} gün`} />
        <StatRow label="Bitirilen kitap" value={finished} />
        <StatRow label="Kelime Kulesi’nde öğrenilen" value={Object.keys(state.vocab).length} />
        <StatRow label="Defterdeki kelime" value={Object.keys(state.words).length} />
        <StatRow label="Gramer dersi" value={`${LESSONS.filter((l) => state.grammar[l.id]?.done).length}/${LESSONS.length}`} />
        <StatRow label="Gramer Yolu durağı" value={`${ALL_NODES.filter((n) => isNodeDone(n, state)).length}/${ALL_NODES.length}`} />
      </Card>

      <Card>
        <SectionTitle>Kaynaklar ve lisanslar</SectionTitle>
        <Body muted style={styles.small}>
          Hikayeler StoryWeaver (Pratham Books, CC BY 4.0) ve African Storybook (CC BY 3.0/4.0) koleksiyonlarından
          alınmıştır. Her kitabın yazar, çizer ve çevirmen bilgisi kitabın giriş sayfasında yer alır. Klasikler Project
          Gutenberg’den (kamu malı).
        </Body>
        <Body muted style={styles.small}>
          Sözlük: Vikisözlük ve English Wiktionary verileri (CC BY-SA 4.0, kaynak: kaikki.org / wiktextract), Open English
          WordNet 2025 (CC BY 4.0).
        </Body>
        <Body muted style={styles.small}>
          Kelime seviyeleri: The CEFR-J Wordlist Version 1.5, Yukio Tono, Tokyo University of Foreign Studies;
          Octanove Vocabulary Profile C1/C2 (CC BY-SA 4.0).
        </Body>
        <Body muted style={styles.small}>
          Gramer dersleri ve videoları, TOEFL alıştırmaları, sorular, dedektif vakaları ve çizgi ders anlatımları bu uygulama için
          yazılmıştır. TOEFL, ETS’nin tescilli markasıdır; bu uygulama ETS ile bağlantılı değildir.
        </Body>
        {Object.keys(VOICE).length > 0 ? (
          <Body muted style={styles.small}>
            Gramer videolarının anlatımı ve diğer kayıtlı sesler ElevenLabs (elevenlabs.io) ile üretilmiştir. Kaydı olmayan
            metinleri telefonun kendi okuma motoru okur.
          </Body>
        ) : null}
      </Card>

      <Button label="İlerlemeyi sıfırla" variant="ghost" onPress={reset} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  small: { fontSize: 13, lineHeight: 19 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
