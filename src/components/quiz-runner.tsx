// Soru çözme bileşeni: çoktan seçmeli, boşluk doldurma ve kelime sıralama.
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, ProgressBar, Row } from '@/components/ui';
import { shuffle } from '@/lib/games/pool';
import { correctText, isCorrect, type Question } from '@/lib/quiz';
import { sfx } from '@/lib/sfx';
import { speak } from '@/lib/speech';
import { useTheme } from '@/hooks/use-theme';

export type QuizResult = { correct: number; total: number; wrong: Question[] };

/**
 * Soruları sırayla sorar. Her cevaptan sonra doğru/yanlış ve açıklama gösterir.
 * onAnswer her soruda, onFinish en sonda çağrılır.
 */
export function QuizRunner({
  questions,
  onAnswer,
  onFinish,
  label,
}: {
  questions: Question[];
  onAnswer?: (index: number, correct: boolean) => void;
  onFinish: (result: QuizResult) => void;
  /** soru üstünde küçük etiket (ör. ders adı) */
  label?: (index: number) => ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [answered, setAnswered] = useState<boolean | null>(null);

  const q = questions[index];
  if (!q) return null;

  const answer = (value: string | number) => {
    if (answered !== null) return;
    const ok = isCorrect(q, value);
    sfx(ok ? 'correct' : 'wrong');
    setAnswered(ok);
    if (ok) setCorrect(correct + 1);
    else setWrong([...wrong, q]);
    onAnswer?.(index, ok);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      onFinish({ correct, total: questions.length, wrong });
      return;
    }
    setIndex(index + 1);
    setAnswered(null);
  };

  return (
    <View style={{ gap: 14 }}>
      <Row style={{ gap: 10 }}>
        <View style={{ flex: 1 }}>
          <ProgressBar value={(index + (answered !== null ? 1 : 0)) / questions.length} />
        </View>
        <Body muted>
          {index + 1}/{questions.length}
        </Body>
      </Row>
      {label ? label(index) : null}
      {/* soru değişince içerik baştan kurulsun */}
      <QuestionView key={index} q={q} answered={answered} onAnswer={answer} />
      {answered !== null ? <Feedback q={q} ok={answered} onNext={next} last={index + 1 >= questions.length} /> : null}
    </View>
  );
}

export function QuestionView({ q, answered, onAnswer }: { q: Question; answered: boolean | null; onAnswer: (v: string | number) => void }) {
  if (q.k === 'mc') return <McView q={q} answered={answered} onAnswer={onAnswer} />;
  if (q.k === 'fill') return <FillView q={q} answered={answered} onAnswer={onAnswer} />;
  return <OrderView q={q} answered={answered} onAnswer={onAnswer} />;
}

/** "___" boşluklarını vurgulu gösterir */
function Prompt({ text }: { text: string }) {
  const theme = useTheme();
  const parts = text.split('___');
  return (
    <Text style={[styles.prompt, { color: theme.text }]}>
      {parts.map((p, i) => (
        <Text key={i}>
          {p}
          {i < parts.length - 1 ? <Text style={{ color: theme.tint, fontWeight: '900' }}>_____</Text> : null}
        </Text>
      ))}
    </Text>
  );
}

function McView({
  q,
  answered,
  onAnswer,
}: {
  q: Extract<Question, { k: 'mc' }>;
  answered: boolean | null;
  onAnswer: (v: number) => void;
}) {
  const theme = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <Card>
      <Prompt text={q.q} />
      <View style={{ gap: 8 }}>
        {q.o.map((opt, i) => {
          const isAnswer = i === q.a;
          const show = answered !== null;
          const bg = show && isAnswer ? theme.successSoft : show && picked === i ? theme.dangerSoft : theme.backgroundElement;
          const border = show && isAnswer ? theme.success : show && picked === i ? theme.danger : theme.border;
          return (
            <Pressable
              key={i}
              disabled={show}
              onPress={() => {
                setPicked(i);
                onAnswer(i);
              }}
              accessibilityRole="button"
              accessibilityLabel={opt}
              style={({ pressed }) => [styles.option, { backgroundColor: bg, borderColor: border }, pressed && { opacity: 0.7 }]}>
              <Text style={[styles.optionText, { color: theme.text }]}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

function FillView({
  q,
  answered,
  onAnswer,
}: {
  q: Extract<Question, { k: 'fill' }>;
  answered: boolean | null;
  onAnswer: (v: string) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState('');
  return (
    <Card>
      <Prompt text={q.q} />
      <TextInput
        value={text}
        onChangeText={setText}
        editable={answered === null}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Cevabını yaz…"
        placeholderTextColor={theme.textSecondary}
        onSubmitEditing={() => text.trim() && onAnswer(text)}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.background,
            borderColor: answered === null ? theme.border : answered ? theme.success : theme.danger,
          },
        ]}
      />
      {answered === null ? <Button label="Kontrol et" disabled={!text.trim()} onPress={() => onAnswer(text)} /> : null}
    </Card>
  );
}

function OrderView({
  q,
  answered,
  onAnswer,
}: {
  q: Extract<Question, { k: 'order' }>;
  answered: boolean | null;
  onAnswer: (v: string) => void;
}) {
  // çeviri sorusu: Türkçe cümle başlıkta, kelimeler altta (Duolingo tarzı)
  const theme = useTheme();
  // her kelimenin kendi sırası (aynı kelime iki kez geçebilir)
  const [pool] = useState(() => shuffle(q.w.map((w, i) => ({ w, i }))));
  const [chosen, setChosen] = useState<number[]>([]);
  const sentence = chosen.map((i) => q.w[i]).join(' ');
  const done = answered !== null;
  return (
    <Card>
      <Text style={[styles.prompt, { color: theme.text }]}>{q.tr ? 'Bu cümleyi İngilizce kur' : 'Kelimeleri doğru sıraya koy'}</Text>
      {q.tr ? <Text style={[styles.trPrompt, { color: theme.text, borderColor: theme.border }]}>💬 {q.tr}</Text> : null}
      <View style={[styles.answerRow, { borderColor: done ? (answered ? theme.success : theme.danger) : theme.border }]}>
        {chosen.length === 0 ? <Body muted>Aşağıdaki kelimelere sırayla dokun</Body> : null}
        {chosen.map((i) => (
          <Pressable
            key={i}
            disabled={done}
            onPress={() => setChosen(chosen.filter((x) => x !== i))}
            accessibilityRole="button"
            accessibilityLabel={`${q.w[i]} (geri al)`}
            style={[styles.chip, { backgroundColor: theme.tintSoft, borderColor: theme.tint }]}>
            <Text style={[styles.chipText, { color: theme.text }]}>{q.w[i]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.chips}>
        {pool.map(({ w, i }) =>
          chosen.includes(i) ? (
            <View key={i} style={[styles.chip, styles.chipGhost, { borderColor: theme.border }]}>
              <Text style={[styles.chipText, { color: 'transparent' }]}>{w}</Text>
            </View>
          ) : (
            <Pressable
              key={i}
              disabled={done}
              onPress={() => setChosen([...chosen, i])}
              accessibilityRole="button"
              accessibilityLabel={w}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                pressed && { opacity: 0.6 },
              ]}>
              <Text style={[styles.chipText, { color: theme.text }]}>{w}</Text>
            </Pressable>
          ),
        )}
      </View>
      {!done ? (
        <Button label="Kontrol et" disabled={chosen.length < q.w.length} onPress={() => onAnswer(sentence)} />
      ) : null}
    </Card>
  );
}

function Feedback({ q, ok, onNext, last }: { q: Question; ok: boolean; onNext: () => void; last: boolean }) {
  const theme = useTheme();
  const right = correctText(q);
  // yalnızca boşluklu İngilizce cümlelerde ve sıralama sorularında "dinle" göster
  const english = q.k === 'order' ? right : q.q.includes('___') ? q.q.replace('___', right) : '';
  return (
    <View style={[styles.feedback, { backgroundColor: ok ? theme.successSoft : theme.warningSoft }]}>
      <Text style={[styles.feedbackTitle, { color: ok ? theme.success : theme.warning }]}>
        {ok ? 'Doğru! 🎉' : 'Olmadı. Doğrusu:'}
      </Text>
      {!ok ? <Text style={[styles.feedbackAnswer, { color: theme.text }]}>{right}</Text> : null}
      {q.e ? <Body>{q.e}</Body> : null}
      {/* İngilizce cümleyi dinlemek için (yalnızca İngilizce cümlelerde) */}
      {!/[çğıöşüÇĞİÖŞÜ"]/.test(english) && english.includes(' ') ? (
        <Pressable onPress={() => speak(english.replace(/\s*\([^)]*\)/g, ''))} hitSlop={6}>
          <Text style={{ color: theme.tint, fontWeight: '700' }}>🔊 Cümleyi dinle</Text>
        </Pressable>
      ) : null}
      <Button label={last ? 'Sonucu gör' : 'Devam'} variant={ok ? 'success' : 'primary'} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  prompt: { fontSize: 19, fontWeight: '700', lineHeight: 28 },
  option: { borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, paddingVertical: 13, paddingHorizontal: 16 },
  trPrompt: { fontSize: 18, fontWeight: '700', borderWidth: 2, borderRadius: 16, padding: 12, lineHeight: 25 },
  optionText: { fontSize: 17, fontWeight: '600' },
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 18 },
  answerRow: {
    minHeight: 56,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 2, borderBottomWidth: 4, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  chipGhost: { borderStyle: 'dashed' },
  chipText: { fontSize: 17, fontWeight: '700' },
  feedback: { borderRadius: 16, padding: 16, gap: 8 },
  feedbackTitle: { fontSize: 18, fontWeight: '900' },
  feedbackAnswer: { fontSize: 18, fontWeight: '800' },
});
