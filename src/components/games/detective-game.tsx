// Dedektif Kıpır: kısa İngilizce gizemleri oku, ipuçlarını topla, suçluyu bul.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { GameScreen, ScorePill } from '@/components/game-ui';
import { Body, Button, Card, LevelBadge, Mascot, Row, SectionTitle } from '@/components/ui';
import { CASES, type DetectiveCase, type Line } from '@/data/cases';
import { useTheme } from '@/hooks/use-theme';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';
import { useStore } from '@/lib/store';

const caseKey = (c: DetectiveCase) => `case-${c.id}`;

/** Dokununca Türkçesi açılan, 🔊 ile okunan İngilizce cümle */
function Sentence({ line, big }: { line: Line; big?: boolean }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <Pressable
      onPress={() => {
        setOpen(!open);
        if (!open) speak(line[0], 0.9);
      }}
      accessibilityRole="button"
      accessibilityLabel={line[0]}
      style={({ pressed }) => [styles.sentence, pressed && { opacity: 0.7 }]}>
      <Text style={[big ? styles.big : styles.en, { color: theme.text }]}>{line[0]}</Text>
      {open ? <Text style={{ color: theme.tint, fontSize: 14, fontWeight: '700' }}>🇹🇷 {line[1]}</Text> : null}
    </Pressable>
  );
}

function CaseView({ c, onBack }: { c: DetectiveCase; onBack: () => void }) {
  const theme = useTheme();
  const { state, recordGame } = useStore();
  const [shown, setShown] = useState(1);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState<number | null>(null);
  const allClues = shown >= c.clues.length;

  const accuse = (id: string) => {
    if (solved !== null || wrong.includes(id)) return;
    if (id === c.answer) {
      const score = Math.max(10, 100 - wrong.length * 30);
      const first = !state.games[caseKey(c)];
      recordGame(caseKey(c), score, first ? 12 : 4);
      setSolved(score);
      sfx('chest');
      speak(c.why[0], 0.9);
      return;
    }
    setWrong([...wrong, id]);
    sfx('wrong');
  };

  return (
    <GameScreen title={`${c.emoji} ${c.title}`} right={<LevelBadge level={c.lvl} />} scroll>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={{ color: theme.tint, fontWeight: '800' }}>← Bütün vakalar</Text>
      </Pressable>

      <Card style={{ gap: 6 }}>
        <SectionTitle>📜 Olay</SectionTitle>
        <Body muted>Cümleye dokun: sesli okunur ve Türkçesi açılır.</Body>
        {c.story.map((l) => (
          <Sentence key={l[0]} line={l} big />
        ))}
      </Card>

      <SectionTitle>🧑‍🤝‍🧑 Şüpheliler</SectionTitle>
      <View style={{ gap: 10 }}>
        {c.suspects.map((s) => (
          <View
            key={s.id}
            style={[
              styles.suspect,
              {
                backgroundColor: wrong.includes(s.id) ? theme.dangerSoft : theme.backgroundElement,
                borderColor: solved !== null && s.id === c.answer ? theme.success : theme.border,
                opacity: wrong.includes(s.id) ? 0.6 : 1,
              },
            ]}>
            <Text style={{ fontSize: 40 }}>{s.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: theme.text }]}>
                {s.name} {wrong.includes(s.id) ? '❌' : solved !== null && s.id === c.answer ? '✅' : ''}
              </Text>
              <Sentence line={s.about} />
            </View>
          </View>
        ))}
      </View>

      <SectionTitle>
        🔍 İpuçları ({shown}/{c.clues.length})
      </SectionTitle>
      <View style={{ gap: 8 }}>
        {c.clues.slice(0, shown).map((l, i) => (
          <Animated.View key={l[0]} entering={FadeInDown.duration(300)}>
            <Card style={{ borderColor: theme.gold, paddingVertical: 12 }}>
              <Row style={{ alignItems: 'flex-start' }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: theme.gold }}>{i + 1}.</Text>
                <View style={{ flex: 1 }}>
                  <Sentence line={l} />
                </View>
              </Row>
            </Card>
          </Animated.View>
        ))}
      </View>
      {!allClues && solved === null ? (
        <Button label="🔍 Bir ipucu daha bul" variant="secondary" onPress={() => setShown(shown + 1)} />
      ) : null}

      {solved === null ? (
        <Card style={{ gap: 10 }}>
          <SectionTitle>🕵️ Suçlu kim?</SectionTitle>
          <Body muted>
            Emin olunca seç. Her yanlış tahmin 30 puan götürür; ipucu açmak puan götürmez.
          </Body>
          {c.suspects.map((s) => (
            <Button
              key={s.id}
              label={`${s.emoji} ${s.name}`}
              variant={wrong.includes(s.id) ? 'danger' : 'primary'}
              disabled={wrong.includes(s.id)}
              onPress={() => accuse(s.id)}
            />
          ))}
          {wrong.length ? <Body muted>Hayır, o değil! İpuçlarını bir daha oku. 🤔</Body> : null}
        </Card>
      ) : (
        <Animated.View entering={ZoomIn.springify()} style={{ gap: 10 }}>
          <Card style={{ backgroundColor: theme.successSoft, borderColor: theme.success, alignItems: 'center' }}>
            <Text style={{ fontSize: 48 }}>🕵️🎉</Text>
            <Text style={[styles.solved, { color: theme.successDark }]}>Vaka çözüldü! {solved} puan</Text>
            <Sentence line={c.why} big />
          </Card>
          <Button label="Başka bir vaka" onPress={onBack} />
        </Animated.View>
      )}
    </GameScreen>
  );
}

export function DetectiveGame() {
  const theme = useTheme();
  const { state } = useStore();
  const [open, setOpen] = useState<DetectiveCase | null>(null);
  const solved = CASES.filter((c) => state.games[caseKey(c)]).length;

  if (open) return <CaseView key={open.id} c={open} onBack={() => setOpen(null)} />;

  return (
    <GameScreen title="🕵️ Dedektif Kıpır" right={<ScorePill label={`${solved}/${CASES.length}`} />} scroll>
      <Mascot
        emoji="🕵️"
        text="Merhaba dedektif! Olayı oku, ipuçlarını topla ve suçluyu bul. Bilmediğin cümleye dokun, Türkçesini göstereyim."
      />
      <View style={{ gap: 10 }}>
        {CASES.map((c) => {
          const done = state.games[caseKey(c)];
          return (
            <Card key={c.id} onPress={() => setOpen(c)} style={done ? { borderColor: theme.success } : undefined}>
              <Row>
                <Text style={{ fontSize: 34 }}>{c.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.name, { color: theme.text }]}>{c.title}</Text>
                  <Text style={{ color: theme.textSecondary }}>{c.titleTr}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <LevelBadge level={c.lvl} />
                  <Text style={{ color: done ? theme.success : theme.tint, fontWeight: '800' }}>
                    {done ? `✓ ${done.best} puan` : 'Çöz ›'}
                  </Text>
                </View>
              </Row>
            </Card>
          );
        })}
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  sentence: { gap: 2, paddingVertical: 3 },
  en: { fontSize: 16, fontWeight: '700', lineHeight: 22 },
  big: { fontSize: 18, fontWeight: '800', lineHeight: 25 },
  name: { fontSize: 17, fontWeight: '900' },
  suspect: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderBottomWidth: 4, borderRadius: 18, padding: 12 },
  solved: { fontSize: 22, fontWeight: '900' },
});
