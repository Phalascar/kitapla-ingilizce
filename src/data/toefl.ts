// TOEFL hazırlık içeriği. Metinler, sorular ve görevler bu uygulama için yazıldı;
// biçim yeni TOEFL iBT'nin (Ocak 2026) görev tiplerini örnek alır.
import { mc, order, type Question } from '@/lib/quiz';

export type ToeflTaskId =
  | 'complete-words'
  | 'daily-reading'
  | 'academic-reading'
  | 'listening'
  | 'build-sentence'
  | 'write-email'
  | 'discussion'
  | 'listen-repeat'
  | 'interview'
  | 'academic-words';

export type ToeflTask = { id: ToeflTaskId; section: string; icon: string; name: string; desc: string };

export const TOEFL_TASKS: ToeflTask[] = [
  { id: 'complete-words', section: 'Reading', icon: '🧩', name: 'Complete the Words', desc: 'Paragraftaki yarım kalmış kelimelerin eksik harflerini tamamla.' },
  { id: 'daily-reading', section: 'Reading', icon: '📰', name: 'Read in Daily Life', desc: 'Duyuru, e-posta, ilan gibi kısa gündelik metinler ve sorular.' },
  { id: 'academic-reading', section: 'Reading', icon: '🔬', name: 'Read an Academic Passage', desc: 'Kısa akademik metin: ana fikir, ayrıntı, kelime ve çıkarım soruları.' },
  { id: 'listening', section: 'Listening', icon: '🎧', name: 'Listening', desc: 'Kısa cevap seçme, konuşma, duyuru ve akademik konuşma dinle, soruları cevapla.' },
  { id: 'build-sentence', section: 'Writing', icon: '🧱', name: 'Build a Sentence', desc: 'Karışık kelime gruplarından konuşmaya uygun doğru cümleyi kur.' },
  { id: 'write-email', section: 'Writing', icon: '✉️', name: 'Write an Email', desc: '7 dakikada verilen duruma uygun bir e-posta yaz.' },
  { id: 'discussion', section: 'Writing', icon: '💬', name: 'Academic Discussion', desc: '10 dakikada bir ders tartışmasına en az 100 kelimelik katkı yaz.' },
  { id: 'listen-repeat', section: 'Speaking', icon: '🔁', name: 'Listen and Repeat', desc: 'Cümleyi dinle, aynen tekrar et. Telaffuz ve ritim çalışması.' },
  { id: 'interview', section: 'Speaking', icon: '🎤', name: 'Take an Interview', desc: 'Sorulara 45 saniyede sesli cevap ver.' },
  { id: 'academic-words', section: 'Kelime', icon: '📚', name: 'Akademik kelimeler', desc: 'Akademik metinlerde en sık geçen kelimeler ve anlamları.' },
];

export const getToeflTask = (id: string) => TOEFL_TASKS.find((t) => t.id === id);

/** Sınav hakkında kısa bilgi (kaynak: test hazırlık siteleri; güncel ayrıntı için ets.org/toefl). */
export const TOEFL_INFO = {
  sections: [
    ['Reading', 'Complete the Words · Read in Daily Life · Read an Academic Passage (uyarlanabilir: cevaplarına göre zorlaşır/kolaylaşır)'],
    ['Listening', 'Listen and Choose a Response · Conversation · Announcement · Academic Talk (uyarlanabilir)'],
    ['Writing', 'Build a Sentence · Write an Email · Write for an Academic Discussion (yaklaşık 23 dakika)'],
    ['Speaking', 'Listen and Repeat · Take an Interview (yaklaşık 8 dakika)'],
  ] as [string, string][],
  score:
    'Ocak 2026’dan beri her bölüm ve toplam puan 1–6 arası bir bantla (yarım puanlık adımlarla) veriliyor. Geçiş döneminde (Ocak 2028’e kadar) eski 0–120 ölçeğine karşılık gelen puan da raporlanıyor.',
  tips: [
    'Her gün biraz oku: kütüphanedeki B2 kitapları Reading için en iyi hazırlık.',
    'Complete the Words’te kelimenin türüne (isim, fiil, sıfat) ve cümledeki göreve bak; ekleri (-tion, -ly, -ed) düşün.',
    'Dinlerken not al: kim, ne, neden, sonra ne olacak?',
    'E-postada üç maddeyi de cevapla, selamlama ve kapanışı unutma.',
    'Akademik tartışmada kendi fikrini söyle, bir öğrenciye katıl ya da karşı çık, bir örnekle destekle.',
    'Konuşmada akıcılık mükemmellikten önemli: duraklamadan, net ve düzenli konuş.',
  ],
};

// ---------- Complete the Words (C-test) ----------

export const CTEST_PASSAGES: { title: string; text: string }[] = [
  {
    title: 'Sleep and memory',
    text: 'Scientists have long wondered why people need sleep. One important reason is memory. During deep sleep, the brain replays the events of the day and stores the most useful information. Students who sleep well after studying usually remember more than students who stay awake all night. For this reason, many teachers now advise their students to rest before an important exam.',
  },
  {
    title: 'City gardens',
    text: 'In many large cities, people are turning empty spaces into small gardens. These gardens provide fresh vegetables for local families. They also create places where neighbours can meet and work together. Some studies suggest that green areas reduce stress and make streets cooler in summer. As a result, city governments are beginning to support these projects with money and land.',
  },
  {
    title: 'Early writing',
    text: 'Writing was invented independently in several parts of the ancient world. The earliest systems were used mainly for keeping records of trade. Merchants needed a simple way to count goods such as grain and animals. Over time, these marks developed into symbols that could represent sounds and ideas. This change allowed people to record laws, stories and history for future generations.',
  },
  {
    title: 'Animal migration',
    text: 'Every year, millions of animals travel long distances to find food or safe places to raise their young. Birds often use the position of the sun and stars to guide them. Some species can even sense the magnetic field of the earth. Researchers attach tiny devices to animals in order to follow their routes. The data helps protect important areas along the way.',
  },
  {
    title: 'Learning a language',
    text: 'Learning a new language takes time and regular practice. Experts agree that reading is one of the most effective methods. When learners read stories they enjoy, they meet new words in natural contexts. This makes the words easier to remember. Combining reading with short daily reviews can lead to steady progress over several months.',
  },
];

export type CBlank = { index: number; word: string; shown: string };

/** İlk cümle tam kalır; sonra her ikinci kelimenin ikinci yarısı silinir (en çok 10 boşluk). */
export function makeCTest(text: string): { parts: (string | CBlank)[]; blanks: CBlank[] } {
  const firstEnd = text.indexOf('. ') + 2;
  const parts: (string | CBlank)[] = [text.slice(0, firstEnd)];
  const blanks: CBlank[] = [];
  const tokens = text.slice(firstEnd).split(/(\s+)/);
  let wordNo = 0;
  for (const tok of tokens) {
    const m = tok.match(/^([A-Za-z]+)(.*)$/);
    if (!m || blanks.length >= 10) {
      parts.push(tok);
      continue;
    }
    wordNo++;
    const [, word, rest] = m;
    if (wordNo % 2 === 0 && word.length >= 3) {
      const shown = word.slice(0, Math.floor(word.length / 2));
      const blank = { index: blanks.length + 1, word, shown };
      blanks.push(blank);
      parts.push(blank, rest);
    } else {
      parts.push(tok);
    }
  }
  return { parts, blanks };
}

// ---------- Read in Daily Life ----------

export type ReadingSet = { title: string; text: string; qs: Question[] };

export const DAILY_READING: ReadingSet[] = [
  {
    title: 'Library notice',
    text: 'NOTICE TO ALL STUDENTS\nThe main library will close at 6 p.m. from Monday to Wednesday next week while new computers are installed. The study rooms on the second floor will remain open until 10 p.m., but you will need your student card to enter. Books may be returned at any time using the drop box next to the front door.',
    qs: [
      mc('Why will the library close early?', ['There will be an exam.', 'New equipment is being installed.', 'The staff are on holiday.', 'The building is being cleaned.'], 1),
      mc('What do students need to use the study rooms?', ['A computer', 'A key from the front desk', 'Their student card', 'Permission from a teacher'], 2),
      mc('What can students do when the library is closed?', ['Borrow new books', 'Return books', 'Use the computers', 'Print documents'], 1),
    ],
  },
  {
    title: 'Email from a manager',
    text: 'Hi team,\nThanks for all your hard work on the spring sale. Sales were 20% higher than last year! To celebrate, we are having a lunch on Friday at 1 p.m. in the meeting room. Please let Maria know by Wednesday if you have any food allergies so she can order the right meals. If you are working at the shop on Friday, we will save some food for you.\nBest,\nDaniel',
    qs: [
      mc('What is the main purpose of the email?', ['To announce a new sale', 'To invite the team to a celebration', 'To change the working hours', 'To ask for a report'], 1),
      mc('What should staff with allergies do?', ['Bring their own lunch', 'Tell Maria by Wednesday', 'Call Daniel on Friday', 'Choose a restaurant'], 1),
      mc('What can be inferred about some employees?', ['They will miss the lunch completely.', 'They will work in the shop during the lunch.', 'They did not work during the sale.', 'They are new to the team.'], 1),
    ],
  },
  {
    title: 'Apartment advertisement',
    text: 'FOR RENT: Bright one-bedroom apartment, 10 minutes’ walk from the university. Fully furnished, with a new kitchen and a small balcony. Rent includes water and internet; electricity is extra. No pets. Available from 1 September. Minimum stay: 6 months. Call Ms. Kaya after 5 p.m. to arrange a visit.',
    qs: [
      mc('Which cost is NOT included in the rent?', ['Water', 'Internet', 'Electricity', 'Furniture'], 2),
      mc('Who would probably be most interested in this apartment?', ['A family with a dog', 'A student at the university', 'A tourist for one week', 'A person looking for a large house'], 1),
      mc('When should people call Ms. Kaya?', ['In the morning', 'At lunchtime', 'In the evening', 'At any time'], 2),
    ],
  },
  {
    title: 'Text messages',
    text: 'Ali (9:12): Are you still coming to the museum today?\nSara (9:15): Yes, but my bus is late. I might be 20 minutes late.\nAli (9:16): No problem. I’ll buy the tickets and wait in the café inside.\nSara (9:40): I’m here! Which café? There are two.\nAli (9:41): The one next to the gift shop, on the ground floor.',
    qs: [
      mc('Why will Sara be late?', ['She forgot the tickets.', 'Her bus is delayed.', 'She went to the wrong museum.', 'She was in the gift shop.'], 1),
      mc('What does Ali offer to do?', ['Pick Sara up from the bus stop', 'Buy the tickets', 'Wait outside the museum', 'Call the museum'], 1),
      mc('Where is the café Ali is in?', ['On the top floor', 'Outside the museum', 'Next to the gift shop', 'Near the bus stop'], 2),
    ],
  },
];

// ---------- Read an Academic Passage ----------

export const ACADEMIC_READING: ReadingSet[] = [
  {
    title: 'The urban heat island',
    text: 'Cities are often several degrees warmer than the countryside around them, a phenomenon known as the urban heat island. The main cause is the materials that cities are built from. Concrete, asphalt and brick absorb heat from the sun during the day and release it slowly at night. In addition, cities have fewer trees and less open water, so there is less evaporation to cool the air. Heat produced by cars, factories and air conditioners adds to the problem.\n\nThe effects can be serious. Higher temperatures increase energy use, since people run air conditioners for longer. They can also worsen air pollution and create health risks, especially for elderly people during heat waves. To reduce these effects, some cities are painting roofs white so that they reflect sunlight, while others are planting trees along streets and creating green roofs on buildings.',
    qs: [
      mc('What is the passage mainly about?', ['How to build cheaper houses', 'Why cities are warmer than rural areas and what can be done', 'The history of air conditioning', 'Why the countryside is becoming hotter'], 1),
      mc('According to the passage, why do cities stay warm at night?', ['Because people go out more at night', 'Because building materials release stored heat slowly', 'Because there is more wind in cities', 'Because the sun sets later'], 1),
      mc('The word “release” in the passage is closest in meaning to', ['give off', 'collect', 'prevent', 'measure'], 0),
      mc('Why does the author mention white roofs?', ['To describe a popular style of architecture', 'To give an example of a way to reduce heat', 'To show that cities are becoming more beautiful', 'To explain why buildings are expensive'], 1),
    ],
  },
  {
    title: 'How bees communicate',
    text: 'Honeybees have developed a remarkable way to share information about food. When a worker bee finds a good source of flowers, it returns to the hive and performs a movement called the waggle dance. The bee walks in a straight line while shaking its body, then circles back and repeats the movement. The direction of the straight line shows the direction of the food in relation to the sun. The length of the waggle part indicates how far away the flowers are.\n\nOther bees follow the dancer closely and then fly out to find the food themselves. Researchers first described this behaviour in the twentieth century, and many experiments have since confirmed it. Interestingly, the dance is not perfectly precise, but it is accurate enough to guide most bees to the right area, where they can use smell to find the exact flowers.',
    qs: [
      mc('What does the direction of the waggle dance communicate?', ['The type of flower', 'The direction of the food', 'The number of bees needed', 'The time of day'], 1),
      mc('According to the passage, how do bees find the exact flowers?', ['By following the dancer all the way', 'By using their sense of smell', 'By looking at the sun', 'By making a second dance'], 1),
      mc('The word “precise” in the passage is closest in meaning to', ['exact', 'quick', 'beautiful', 'simple'], 0),
      mc('What can be inferred from the passage?', ['Bees only dance when it is sunny.', 'The waggle dance is a useful but not perfect system.', 'Scientists still doubt that bees dance.', 'All bees in the hive dance every day.'], 1),
    ],
  },
  {
    title: 'The printing press',
    text: 'Before the fifteenth century, most books in Europe were copied by hand, which made them rare and expensive. Around 1450, Johannes Gutenberg developed a printing press that used movable metal letters. A printer could arrange the letters to form a page, print many copies, and then reuse the letters for a new page.\n\nThe invention spread quickly across Europe. Within fifty years, millions of books had been printed. Because books became cheaper, more people learned to read, and new ideas could travel faster than ever before. Many historians argue that the printing press played an important role in later scientific and religious changes, although they disagree about how direct this influence was.',
    qs: [
      mc('Why were books expensive before Gutenberg?', ['They were made of metal.', 'They had to be copied by hand.', 'Only kings could buy them.', 'Paper did not exist.'], 1),
      mc('What was an advantage of movable letters?', ['They could be used again for new pages.', 'They made books heavier.', 'They were easy to carry.', 'They allowed only one copy of each page.'], 0),
      mc('Which statement about historians is supported by the passage?', ['They all agree on the effects of printing.', 'They think the press had no influence.', 'They agree it was important but debate how directly it caused change.', 'They believe printing started in 1500.'], 2),
      mc('The word “spread” in the passage is closest in meaning to', ['moved to many places', 'became more difficult', 'was forgotten', 'was destroyed'], 0),
    ],
  },
];

// ---------- Listening ----------

export type ListeningSet = { kind: string; title: string; script: string; qs: Question[] };

export const LISTENING: ListeningSet[] = [
  {
    kind: 'Listen and Choose a Response',
    title: 'Kısa cevaplar',
    script: 'Do you know if the bookstore is open on Sundays?',
    qs: [
      mc('En uygun cevap hangisi?', ['Yes, I bought three books.', "I think it opens at noon on Sundays.", "It's on the second floor.", 'No, I prefer novels.'], 1),
    ],
  },
  {
    kind: 'Listen and Choose a Response',
    title: 'Kısa cevaplar 2',
    script: "I can't believe I left my laptop charger at home again.",
    qs: [mc('En uygun cevap hangisi?', ['You can borrow mine if you like.', 'The laptop is very fast.', 'I left home at eight.', 'Yes, it was a great movie.'], 0)],
  },
  {
    kind: 'Conversation',
    title: 'At the student office',
    script:
      "Student: Hi, I'd like to change my biology class from Tuesday morning to the afternoon group. " +
      'Officer: Let me check. The afternoon group is full, I am afraid, but there is a Thursday evening group with a few places left. ' +
      'Student: Thursday evening could work. I have a part-time job on Tuesday mornings, so anything is better. ' +
      "Officer: Great. Just fill in this form and ask your professor to sign it. Bring it back by Friday and I'll update your schedule.",
    qs: [
      mc('Why does the student want to change classes?', ['The class is too difficult.', 'She has a job at that time.', 'She does not like the professor.', 'The classroom is too far.'], 1),
      mc('What does the officer offer?', ['A place in the afternoon group', 'A place in a Thursday evening group', 'A different biology professor', 'An online course'], 1),
      mc('What must the student do next?', ['Pay a fee', 'Get the professor’s signature on a form', 'Call the office on Friday', 'Take a placement test'], 1),
    ],
  },
  {
    kind: 'Announcement',
    title: 'Campus announcement',
    script:
      "Attention, please. Due to heavy rain, this afternoon's outdoor concert has been moved to the Main Hall. " +
      'The start time is unchanged at four o’clock. Students who bought tickets online can show them on their phones at the door. ' +
      'Free hot drinks will be served in the lobby before the concert.',
    qs: [
      mc('What has changed about the concert?', ['The date', 'The start time', 'The location', 'The ticket price'], 2),
      mc('What will be offered before the concert?', ['Free tickets', 'Free hot drinks', 'A short talk', 'Umbrellas'], 1),
    ],
  },
  {
    kind: 'Academic Talk',
    title: 'Why leaves change colour',
    script:
      "Today let's talk about why leaves change colour in autumn. Leaves are green because they contain chlorophyll, which plants use to make food from sunlight. " +
      'Leaves also contain yellow and orange pigments, but during the summer there is so much chlorophyll that we cannot see them. ' +
      'In autumn, the days become shorter and trees stop producing chlorophyll. As the green disappears, the yellow and orange colours become visible. ' +
      'Red colours are different: they are produced in autumn, especially when days are sunny and nights are cool.',
    qs: [
      mc('What is the talk mainly about?', ['How trees grow taller', 'The reasons leaves change colour', 'How to plant trees', 'Why autumn is cold'], 1),
      mc('According to the speaker, why are yellow colours hidden in summer?', ['They do not exist yet.', 'Chlorophyll covers them.', 'The sun destroys them.', 'Trees produce them only at night.'], 1),
      mc('What does the speaker say about red colours?', ['They are present all year.', 'They are produced in autumn.', 'They come from chlorophyll.', 'They appear only in rainy weather.'], 1),
    ],
  },
];

// ---------- Build a Sentence ----------

export const BUILD_SENTENCE: { context: string; q: Question }[] = [
  { context: 'A: What did you think of the lecture?', q: order('the / found / I / really / part / last / interesting', 'I found the last part really interesting') },
  { context: 'A: Could you help me with the assignment?', q: order('free / I / be / after / will / class', 'I will be free after class') },
  { context: 'A: Why were you late this morning?', q: order('missed / because / the bus / I / I / overslept', 'I missed the bus because I overslept') },
  { context: 'A: Have you finished the report?', q: order('yet / haven’t / I / it / finished', 'I haven’t finished it yet') },
  { context: 'A: Where should we meet tomorrow?', q: order('meet / in front of / we / could / the library', 'We could meet in front of the library') },
  { context: 'A: Do you know where Professor Lee is?', q: order('she / to / I / went / think / a meeting', 'I think she went to a meeting') },
  { context: 'A: Is the cafeteria open now?', q: order('closes / it / at / usually / three', 'It usually closes at three') },
  { context: 'A: How was your trip to the museum?', q: order('than / it / was / I / better / expected', 'It was better than I expected') },
  { context: 'A: Can I borrow your notes?', q: order('them / you / if / can / to / you / need / borrow', 'You can borrow them if you need to') },
  { context: 'A: What are you going to do this weekend?', q: order('planning / I’m / visit / to / my grandparents', 'I’m planning to visit my grandparents') },
  { context: 'A: Why did you choose this course?', q: order('wanted / I / more / learn / about / to / psychology', 'I wanted to learn more about psychology') },
  { context: 'A: Did the experiment work?', q: order('not / the results / what / were / expected / we', 'The results were not what we expected') },
];

// ---------- Write an Email ----------

export const EMAIL_PROMPTS: { title: string; situation: string; points: string[] }[] = [
  {
    title: 'Missed class',
    situation: 'You missed an important class yesterday because you were ill. Write an email to your professor.',
    points: ['Explain why you missed the class.', 'Ask what you missed and how to catch up.', 'Ask whether you can submit the homework late.'],
  },
  {
    title: 'Problem with an order',
    situation: 'You ordered a desk lamp online, but it arrived broken. Write an email to the shop’s customer service.',
    points: ['Describe the problem.', 'Explain what you would like the shop to do.', 'Ask a question about returning the item.'],
  },
  {
    title: 'Club event',
    situation: 'You are a member of the university photography club. Write an email to the club leader about the next event.',
    points: ['Suggest an idea for the event.', 'Explain why members would enjoy it.', 'Offer to help with one task.'],
  },
];

export const EMAIL_PHRASES = [
  'Dear Professor …, / Dear Sir or Madam,',
  'I am writing to … (explain / ask about / let you know)',
  'Unfortunately, … / I was wondering if …',
  'Would it be possible to …?',
  'Could you please let me know …?',
  'Thank you for your time and help.',
  'Best regards, / Sincerely,',
];

// ---------- Academic Discussion ----------

export const DISCUSSION_PROMPTS: { title: string; professor: string; posts: [string, string][] }[] = [
  {
    title: 'Online or in-person classes?',
    professor:
      'This week we are discussing education and technology. Some people believe online classes are just as effective as classes in a classroom. Others disagree. What do you think? Why?',
    posts: [
      ['Emma', 'I think online classes are effective because students can watch lectures again and study at their own speed. This is very helpful for people who work.'],
      ['Kenji', 'I disagree. In a classroom, students can ask questions immediately and learn from each other. It is also easier to stay motivated.'],
    ],
  },
  {
    title: 'Protecting the environment',
    professor:
      'We have been studying environmental policy. Which is more effective for protecting the environment: actions by individuals, such as recycling, or laws made by governments? Explain your view.',
    posts: [
      ['Lucas', 'Governments are more effective. Laws can change the behaviour of millions of people and big companies at the same time.'],
      ['Aisha', 'Individuals matter too. When many people change their habits, companies start offering greener products, and politicians notice.'],
    ],
  },
  {
    title: 'Homework for young students',
    professor:
      'In our education course, we are looking at homework. Should primary school students get homework every day? Why or why not?',
    posts: [
      ['Mia', 'Daily homework helps children build good habits and practise what they learned at school.'],
      ['Omar', 'Children need time to play and rest. Too much homework can make them stressed and less interested in learning.'],
    ],
  },
];

export const DISCUSSION_PHRASES = [
  'In my opinion, … / I strongly believe that …',
  'I agree with … that …, but …',
  'While … makes a good point, I think …',
  'For example, … / A good example of this is …',
  'This is important because …',
  'Therefore, … / As a result, …',
];

// ---------- Listen and Repeat ----------

export const REPEAT_SETS: { title: string; sentences: string[] }[] = [
  {
    title: 'Kampüs turu',
    sentences: [
      'Welcome to the campus.',
      'The library is on your left.',
      'Students can borrow up to ten books.',
      'The science building opened two years ago.',
      'Please keep your student card with you at all times.',
      'The cafeteria serves hot meals until eight in the evening.',
      'If you have any questions, the information desk is next to the main entrance.',
    ],
  },
  {
    title: 'Laboratuvar',
    sentences: [
      'Put on your safety glasses.',
      'Wash your hands before you leave.',
      'Write down every result in your notebook.',
      'Do not touch the equipment without permission.',
      'The experiment will take about forty minutes.',
      'Make sure the gas is turned off when you finish.',
      'Your report should include a short summary of the method and the results.',
    ],
  },
];

// ---------- Take an Interview ----------

export const INTERVIEW_SETS: { title: string; questions: string[] }[] = [
  {
    title: 'Learning and study',
    questions: [
      'Can you tell me a little about what you are studying or would like to study?',
      'How do you usually prepare for an important exam?',
      'Some people prefer to study alone, while others prefer to study in groups. Which do you prefer, and why?',
      'If your university could add one new service for students, what should it be? Explain why.',
    ],
  },
  {
    title: 'Technology and daily life',
    questions: [
      'How do you use technology in your daily life?',
      'What is one app or website that has helped you learn something? How did it help?',
      'Do you think people spend too much time on their phones? Why or why not?',
      'In the future, how might technology change the way students learn?',
    ],
  },
];

// ---------- Akademik kelimeler (uygulamanın kendi seçkisi, konulara göre) ----------

export const ACADEMIC_WORDS: { group: string; words: string[] }[] = [
  {
    group: 'Araştırma ve yöntem',
    words: ['research', 'experiment', 'hypothesis', 'evidence', 'data', 'sample', 'method', 'survey', 'measure', 'observe', 'analyze', 'examine', 'investigate', 'conclude', 'theory', 'variable'],
  },
  {
    group: 'Değişim ve eğilim',
    words: ['increase', 'decline', 'reduce', 'expand', 'shift', 'trend', 'gradual', 'rapid', 'significant', 'steady', 'fluctuate', 'transform', 'evolve', 'emerge', 'decrease', 'growth'],
  },
  {
    group: 'Sebep ve sonuç',
    words: ['cause', 'effect', 'impact', 'influence', 'factor', 'result', 'consequence', 'contribute', 'lead', 'affect', 'trigger', 'outcome', 'therefore', 'thus', 'due', 'despite'],
  },
  {
    group: 'Fikir ve tartışma',
    words: ['argue', 'claim', 'suggest', 'assume', 'support', 'oppose', 'debate', 'perspective', 'opinion', 'evaluate', 'justify', 'challenge', 'criticize', 'emphasize', 'propose', 'consider'],
  },
  {
    group: 'Tanımlama ve sınıflama',
    words: ['define', 'concept', 'category', 'feature', 'characteristic', 'structure', 'component', 'element', 'aspect', 'type', 'classify', 'distinguish', 'similar', 'distinct', 'contrast', 'compare'],
  },
  {
    group: 'Doğa ve bilim',
    words: ['species', 'environment', 'climate', 'organism', 'habitat', 'resource', 'energy', 'process', 'surface', 'temperature', 'evolution', 'mineral', 'pollution', 'ecosystem', 'cell', 'phenomenon'],
  },
  {
    group: 'Toplum ve tarih',
    words: ['society', 'culture', 'economy', 'policy', 'community', 'population', 'tradition', 'civilization', 'ancient', 'century', 'era', 'colony', 'trade', 'citizen', 'migration', 'institution'],
  },
  {
    group: 'Miktar ve ölçü',
    words: ['approximately', 'proportion', 'percentage', 'majority', 'minority', 'average', 'range', 'total', 'estimate', 'amount', 'sufficient', 'considerable', 'maximum', 'minimum', 'ratio', 'scale'],
  },
];
