// TOEFL alıştırma ekranlarının parçaları.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { QuizRunner, type QuizResult } from '@/components/quiz-runner';
import { Body, Button, Card, Chip, Row, SectionTitle } from '@/components/ui';
import {
  ACADEMIC_READING,
  ACADEMIC_WORDS,
  BUILD_SENTENCE,
  CTEST_PASSAGES,
  DAILY_READING,
  DISCUSSION_PHRASES,
  DISCUSSION_PROMPTS,
  EMAIL_PHRASES,
  EMAIL_PROMPTS,
  INTERVIEW_SETS,
  LISTENING,
  makeCTest,
  REPEAT_SETS,
  type CBlank,
  type ReadingSet,
} from '@/data/toefl';
import { GLOSSARY } from '@/lib/data';
import { useDictEntry, entryMeaning } from '@/lib/dictionary';
import { shortTr } from '@/lib/path';
import { normalizeAnswer } from '@/lib/quiz';
import { speak, stopSpeaking } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { useTheme } from '@/hooks/use-theme';

/** Basit geri sayım: running true iken saniyede bir azalır. */
function useCountdown(total: number, running: boolean) {
  const [left, setLeft] = useState(total);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  return [left, setLeft] as const;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Picker({ items, value, onChange }: { items: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <View style={styles.chips}>
      {items.map((t, i) => (
        <Chip key={t} label={t} active={value === i} onPress={() => onChange(i)} />
      ))}
    </View>
  );
}

function ResultCard({ score, text, onAgain }: { score: number; text: string; onAgain: () => void }) {
  const theme = useTheme();
  return (
    <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}>
      <Text style={{ fontSize: 46 }}>{score >= 80 ? '🏆' : score >= 50 ? '👍' : '💪'}</Text>
      <Text style={{ color: theme.text, fontSize: 24, fontWeight: '900' }}>%{score}</Text>
      <Body muted style={{ textAlign: 'center' }}>
        {text}
      </Body>
      <Button label="Başka bir set" onPress={onAgain} />
    </Card>
  );
}

// ---------- Complete the Words ----------

export function CompleteWordsTask() {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);
  const passage = CTEST_PASSAGES[idx];
  const { parts, blanks } = makeCTest(passage.text);
  const ok = (b: CBlank) => normalizeAnswer(b.shown + (answers[b.index] ?? '')) === b.word.toLowerCase();
  const score = Math.round((blanks.filter(ok).length / blanks.length) * 100);

  const check = () => {
    setChecked(true);
    recordToefl('complete-words', score);
  };
  const choose = (i: number) => {
    setIdx(i);
    setAnswers({});
    setChecked(false);
  };

  return (
    <>
      <Picker items={CTEST_PASSAGES.map((p) => p.title)} value={idx} onChange={choose} />
      <Card>
        <Text style={[styles.passage, { color: theme.text }]}>
          {parts.map((p, i) =>
            typeof p === 'string' ? (
              <Text key={i}>{p}</Text>
            ) : (
              <Text key={i} style={{ fontWeight: '800', color: checked ? (ok(p) ? theme.success : theme.danger) : theme.tint }}>
                {p.shown}
                {checked ? p.word.slice(p.shown.length) : answers[p.index] || '___'}
                <Text style={{ fontSize: 11 }}>{` (${p.index})`}</Text>
              </Text>
            ),
          )}
        </Text>
      </Card>
      <Card>
        <SectionTitle>Eksik harfleri yaz</SectionTitle>
        {blanks.map((b) => (
          <Row key={b.index} style={{ gap: 8 }}>
            <Text style={{ color: theme.textSecondary, width: 28, fontWeight: '700' }}>{b.index}.</Text>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: '800' }}>{b.shown}</Text>
            <TextInput
              value={answers[b.index] ?? ''}
              editable={!checked}
              onChangeText={(v) => setAnswers({ ...answers, [b.index]: v.replace(/\s/g, '') })}
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.smallInput,
                {
                  color: theme.text,
                  borderColor: checked ? (ok(b) ? theme.success : theme.danger) : theme.border,
                  backgroundColor: theme.background,
                },
              ]}
            />
            {checked && !ok(b) ? <Text style={{ color: theme.success, fontWeight: '800' }}>{b.word}</Text> : null}
          </Row>
        ))}
      </Card>
      {checked ? (
        <ResultCard
          score={score}
          text="İpucu: Boşluğun önündeki ve arkasındaki kelimelere bak; kelimenin türünü (isim, fiil, sıfat) düşün."
          onAgain={() => choose((idx + 1) % CTEST_PASSAGES.length)}
        />
      ) : (
        <Button label="Kontrol et" onPress={check} />
      )}
    </>
  );
}

// ---------- Okuma (günlük ve akademik) ----------

export function ReadingTask({ kind }: { kind: 'daily-reading' | 'academic-reading' }) {
  const theme = useTheme();
  const sets: ReadingSet[] = kind === 'daily-reading' ? DAILY_READING : ACADEMIC_READING;
  const { recordToefl } = useStore();
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  const set = sets[idx];
  const choose = (i: number) => {
    setIdx(i);
    setResult(null);
    setRound(round + 1);
  };
  return (
    <>
      <Picker items={sets.map((s) => s.title)} value={idx} onChange={choose} />
      <Card>
        <SectionTitle>{set.title}</SectionTitle>
        {set.text.split('\n').map((line, i) => (
          <Text key={i} style={[styles.passage, { color: theme.text }]}>
            {line}
          </Text>
        ))}
      </Card>
      {result ? (
        <ResultCard
          score={Math.round((result.correct / result.total) * 100)}
          text={`${result.correct}/${result.total} doğru. Yanlışlarda metne dönüp cevabın geçtiği cümleyi bul.`}
          onAgain={() => choose((idx + 1) % sets.length)}
        />
      ) : (
        <QuizRunner
          key={`${idx}-${round}`}
          questions={set.qs}
          onFinish={(r) => {
            setResult(r);
            recordToefl(kind, Math.round((r.correct / r.total) * 100));
          }}
        />
      )}
    </>
  );
}

// ---------- Dinleme ----------

export function ListeningTask() {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const [idx, setIdx] = useState(0);
  const [plays, setPlays] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  const set = LISTENING[idx];
  const choose = (i: number) => {
    stopSpeaking();
    setIdx(i);
    setPlays(0);
    setResult(null);
    setRound(round + 1);
  };
  const play = () => {
    setPlays(plays + 1);
    speak(set.script, 0.85);
  };
  return (
    <>
      <Picker items={LISTENING.map((s) => s.title)} value={idx} onChange={choose} />
      <Card>
        <Body muted>{set.kind}</Body>
        <SectionTitle>{set.title}</SectionTitle>
        <Body>Önce dinle, sonra soruları cevapla. Sınavda yalnızca bir kez dinlersin; burada iki kez dinleyebilirsin.</Body>
        <Button label={plays === 0 ? '▶ Dinle' : plays < 2 ? '▶ Bir kez daha dinle' : 'Dinleme hakkın bitti'} disabled={plays >= 2} onPress={play} />
      </Card>
      {plays > 0 && !result ? (
        <QuizRunner
          key={`${idx}-${round}`}
          questions={set.qs}
          onFinish={(r) => {
            setResult(r);
            recordToefl('listening', Math.round((r.correct / r.total) * 100));
          }}
        />
      ) : null}
      {result ? (
        <>
          <Card>
            <SectionTitle>Metin</SectionTitle>
            <Text style={[styles.passage, { color: theme.text }]}>{set.script}</Text>
          </Card>
          <ResultCard
            score={Math.round((result.correct / result.total) * 100)}
            text="Metni okuyup kaçırdığın yerleri bul; sonra bir kez daha dinle."
            onAgain={() => choose((idx + 1) % LISTENING.length)}
          />
        </>
      ) : null}
    </>
  );
}

// ---------- Build a Sentence ----------

export function BuildSentenceTask() {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [round, setRound] = useState(0);
  if (result) {
    return (
      <ResultCard
        score={Math.round((result.correct / result.total) * 100)}
        text="Cümlede önce özne ve fiili bul; zaman ifadeleri ve yer bildirenler genelde sona gelir."
        onAgain={() => {
          setResult(null);
          setRound(round + 1);
        }}
      />
    );
  }
  return (
    <QuizRunner
      key={round}
      questions={BUILD_SENTENCE.map((b) => b.q)}
      label={(i) => (
        <Card style={{ backgroundColor: theme.tintSoft, borderColor: theme.tint }}>
          <Text style={{ color: theme.text, fontSize: 17, fontWeight: '700' }}>{BUILD_SENTENCE[i].context}</Text>
          <Body muted>B’nin cevabını kur:</Body>
        </Card>
      )}
      onFinish={(r) => {
        setResult(r);
        recordToefl('build-sentence', Math.round((r.correct / r.total) * 100));
      }}
    />
  );
}

// ---------- Yazma: e-posta ve akademik tartışma ----------

export function WritingTask({ kind }: { kind: 'write-email' | 'discussion' }) {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const isEmail = kind === 'write-email';
  const prompts = isEmail ? EMAIL_PROMPTS : DISCUSSION_PROMPTS;
  const target = isEmail ? 80 : 100;
  const seconds = isEmail ? 7 * 60 : 10 * 60;
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [left, setLeft] = useCountdown(seconds, started && !finished);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const timeUp = started && left === 0;

  const choose = (i: number) => {
    setIdx(i);
    setText('');
    setStarted(false);
    setFinished(false);
    setLeft(seconds);
  };
  const finish = () => {
    setFinished(true);
    recordToefl(kind, Math.min(100, Math.round((words / target) * 100)));
  };

  const email = isEmail ? EMAIL_PROMPTS[idx] : null;
  const disc = !isEmail ? DISCUSSION_PROMPTS[idx] : null;

  return (
    <>
      <Picker items={prompts.map((p) => p.title)} value={idx} onChange={choose} />
      <Card>
        {email ? (
          <>
            <Text style={[styles.passage, { color: theme.text }]}>{email.situation}</Text>
            <Body muted>E-postanda şunları yap:</Body>
            {email.points.map((p) => (
              <Body key={p}>• {p}</Body>
            ))}
          </>
        ) : disc ? (
          <>
            <Body muted>Profesör:</Body>
            <Text style={[styles.passage, { color: theme.text }]}>{disc.professor}</Text>
            {disc.posts.map(([name, post]) => (
              <View key={name} style={[styles.post, { borderLeftColor: theme.tint }]}>
                <Text style={{ color: theme.text, fontWeight: '800' }}>{name}</Text>
                <Text style={{ color: theme.text, fontSize: 15, lineHeight: 22 }}>{post}</Text>
              </View>
            ))}
          </>
        ) : null}
      </Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ color: timeUp ? theme.danger : theme.text, fontWeight: '900', fontSize: 20 }}>⏱ {mmss(left)}</Text>
        <Text style={{ color: words >= target ? theme.success : theme.textSecondary, fontWeight: '800' }}>
          {words} kelime {isEmail ? '' : `(hedef ${target}+)`}
        </Text>
      </Row>
      {!started ? (
        <Button label="Süreyi başlat ve yaz" onPress={() => setStarted(true)} />
      ) : (
        <TextInput
          value={text}
          onChangeText={setText}
          editable={!finished}
          multiline
          placeholder={isEmail ? 'Dear …,' : 'In my opinion, …'}
          placeholderTextColor={theme.textSecondary}
          style={[styles.textarea, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
        />
      )}
      {started && !finished ? <Button label={timeUp ? 'Süre doldu, bitir' : 'Bitirdim'} onPress={finish} /> : null}
      <Card>
        <SectionTitle>{finished ? 'Kendini kontrol et' : 'İşine yarayacak kalıplar'}</SectionTitle>
        {(finished
          ? isEmail
            ? ['Selamlama ve kapanış var mı?', 'Üç maddenin hepsini cevapladın mı?', 'Kibar ifadeler kullandın mı (Could you…? Would it be possible…?)', 'Zamanlar ve noktalama doğru mu?']
            : ['Kendi fikrini açıkça söyledin mi?', 'Öğrencilerden birinin fikrine değindin mi?', 'Bir örnek ya da sebep verdin mi?', 'En az 100 kelime yazdın mı?']
          : isEmail
            ? EMAIL_PHRASES
            : DISCUSSION_PHRASES
        ).map((p) => (
          <Body key={p}>• {p}</Body>
        ))}
        {finished ? <Button label="Başka bir görev" variant="secondary" onPress={() => choose((idx + 1) % prompts.length)} /> : null}
      </Card>
    </>
  );
}

// ---------- Listen and Repeat ----------

export function ListenRepeatTask() {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const [setIdx, setSetIdx] = useState(0);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [good, setGood] = useState(0);
  const set = REPEAT_SETS[setIdx];
  const sentence = set.sentences[i];
  const done = i >= set.sentences.length;

  const choose = (k: number) => {
    setSetIdx(k);
    setI(0);
    setShown(false);
    setGood(0);
  };
  const grade = (ok: boolean) => {
    const g = good + (ok ? 1 : 0);
    setGood(g);
    setShown(false);
    if (i + 1 >= set.sentences.length) recordToefl('listen-repeat', Math.round((g / set.sentences.length) * 100));
    setI(i + 1);
  };

  return (
    <>
      <Picker items={REPEAT_SETS.map((s) => s.title)} value={setIdx} onChange={choose} />
      {done ? (
        <ResultCard
          score={Math.round((good / set.sentences.length) * 100)}
          text="Cümleler uzadıkça kelimeleri anlam gruplarına bölerek hatırla."
          onAgain={() => choose((setIdx + 1) % REPEAT_SETS.length)}
        />
      ) : (
        <Card>
          <Body muted>
            Cümle {i + 1}/{set.sentences.length}: dinle, sonra yüksek sesle aynen tekrar et.
          </Body>
          <Button label="▶ Dinle" onPress={() => speak(sentence, 0.9)} />
          <Button label="🐢 Yavaş dinle" variant="secondary" onPress={() => speak(sentence, 0.6)} />
          {shown ? (
            <Text style={[styles.passage, { color: theme.text, fontWeight: '700' }]}>{sentence}</Text>
          ) : (
            <Button label="Metni göster" variant="ghost" onPress={() => setShown(true)} />
          )}
          <Row style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button label="Zorlandım" variant="secondary" onPress={() => grade(false)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Tekrarladım ✓" variant="success" onPress={() => grade(true)} />
            </View>
          </Row>
        </Card>
      )}
    </>
  );
}

// ---------- Take an Interview ----------

export function InterviewTask() {
  const theme = useTheme();
  const { recordToefl } = useStore();
  const [setIdx, setSetIdx] = useState(0);
  const [i, setI] = useState(0);
  const [talking, setTalking] = useState(false);
  const [left, setLeft] = useCountdown(45, talking);
  const set = INTERVIEW_SETS[setIdx];
  const q = set.questions[i];
  const done = i >= set.questions.length;

  const choose = (k: number) => {
    setSetIdx(k);
    setI(0);
    setTalking(false);
    setLeft(45);
  };
  const next = () => {
    setTalking(false);
    setLeft(45);
    if (i + 1 >= set.questions.length) recordToefl('interview', 100);
    setI(i + 1);
  };

  return (
    <>
      <Picker items={INTERVIEW_SETS.map((s) => s.title)} value={setIdx} onChange={choose} />
      {done ? (
        <Card style={{ alignItems: 'center', gap: 8 }}>
          <Text style={{ fontSize: 46 }}>🎤</Text>
          <Body>Röportaj bitti! Kendini kaydedip dinlemek en hızlı gelişme yoludur.</Body>
          <Button label="Diğer set" onPress={() => choose((setIdx + 1) % INTERVIEW_SETS.length)} />
        </Card>
      ) : (
        <Card>
          <Body muted>
            Soru {i + 1}/{set.questions.length}
          </Body>
          <Text style={[styles.passage, { color: theme.text, fontWeight: '700' }]}>{q}</Text>
          <Button label="▶ Soruyu dinle" variant="secondary" onPress={() => speak(q, 0.9)} />
          <Text style={{ color: left === 0 ? theme.danger : theme.text, fontSize: 30, fontWeight: '900', textAlign: 'center' }}>
            ⏱ {mmss(left)}
          </Text>
          {!talking ? (
            <Button label="Konuşmaya başla (45 sn)" onPress={() => setTalking(true)} />
          ) : (
            <Button label={left === 0 ? 'Sonraki soru' : 'Bitirdim, sonraki soru'} onPress={next} />
          )}
          <Body muted>Plan: 1) doğrudan cevap ver 2) bir sebep söyle 3) kısa bir örnek ver.</Body>
        </Card>
      )}
    </>
  );
}

// ---------- Akademik kelimeler ----------

function AcademicWordRow({ w }: { w: string }) {
  const theme = useTheme();
  const { state, addWord } = useStore();
  const local = GLOSSARY[w];
  const { entry } = useDictEntry(local ? null : w);
  const meaning = local ?? (entry ? entryMeaning(entry) : '');
  const inDeck = !!state.words[w];
  return (
    <View style={[styles.wordRow, { borderBottomColor: theme.border }]}>
      <Pressable onPress={() => speak(w)} style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontSize: 17, fontWeight: '800' }}>🔊 {w}</Text>
        <Text style={{ color: theme.textSecondary }}>{shortTr(meaning) || '…'}</Text>
      </Pressable>
      <Pressable onPress={() => router.push({ pathname: '/word/[w]', params: { w } })} hitSlop={6}>
        <Text style={{ color: theme.tint, fontWeight: '700' }}>Ayrıntı</Text>
      </Pressable>
      <Pressable disabled={inDeck || !meaning} onPress={() => addWord(w, meaning)} hitSlop={6}>
        <Text style={{ color: inDeck ? theme.success : theme.tint, fontWeight: '800', fontSize: 18 }}>{inDeck ? '✓' : '＋'}</Text>
      </Pressable>
    </View>
  );
}

export function AcademicWordsTask() {
  const [g, setG] = useState(0);
  const group = ACADEMIC_WORDS[g];
  return (
    <>
      <Picker items={ACADEMIC_WORDS.map((x) => x.group)} value={g} onChange={setG} />
      <Card>
        <SectionTitle>{group.group}</SectionTitle>
        <Body muted>Okuma ve dinleme metinlerinde çok geçen kelimeler. ＋ ile defterine ekle, oyunlarda ve tekrarlarda karşına çıksın.</Body>
        {group.words.map((w) => (
          <AcademicWordRow key={w} w={w} />
        ))}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  passage: { fontSize: 17, lineHeight: 27 },
  smallInput: { flex: 1, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, fontSize: 17 },
  textarea: { minHeight: 220, borderWidth: 1.5, borderRadius: 12, padding: 12, fontSize: 16, lineHeight: 23, textAlignVertical: 'top' },
  post: { borderLeftWidth: 3, paddingLeft: 10, gap: 2 },
  wordRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
});
