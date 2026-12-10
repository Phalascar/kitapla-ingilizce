import { useLocalSearchParams } from 'expo-router';

import {
  AcademicWordsTask,
  BuildSentenceTask,
  CompleteWordsTask,
  InterviewTask,
  ListeningTask,
  ListenRepeatTask,
  ReadingTask,
  WritingTask,
} from '@/components/toefl-tasks';
import { BackLink, Body, Screen, Title } from '@/components/ui';
import { getToeflTask, type ToeflTaskId } from '@/data/toefl';
import { ROUTES } from '@/lib/routes';

function TaskBody({ id }: { id: ToeflTaskId }) {
  switch (id) {
    case 'complete-words':
      return <CompleteWordsTask />;
    case 'daily-reading':
    case 'academic-reading':
      return <ReadingTask kind={id} />;
    case 'listening':
      return <ListeningTask />;
    case 'build-sentence':
      return <BuildSentenceTask />;
    case 'write-email':
    case 'discussion':
      return <WritingTask kind={id} />;
    case 'listen-repeat':
      return <ListenRepeatTask />;
    case 'interview':
      return <InterviewTask />;
    case 'academic-words':
      return <AcademicWordsTask />;
  }
}

export default function ToeflTaskScreen() {
  const { task } = useLocalSearchParams<{ task: string }>();
  const info = getToeflTask(task);
  return (
    <Screen tabBar={false}>
      <BackLink fallback={ROUTES.toefl} label="← TOEFL" />
      {info ? (
        <>
          <Title sub={info.desc}>
            {info.icon} {info.name}
          </Title>
          <TaskBody id={info.id} />
        </>
      ) : (
        <>
          <Title>Alıştırma bulunamadı</Title>
          <Body muted>Listeye dönüp başka bir alıştırma seç.</Body>
        </>
      )}
    </Screen>
  );
}
