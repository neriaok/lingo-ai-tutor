import type { Goal, LangCode, Level, Scenario, TutorId } from '../types';

export interface AccentInfo {
  /** BCP-47 speech code, also used as the id. */
  speech: string;
  he: string;
  en: string;
  /** How the tutor should sound, for the system instruction. */
  prompt: string;
}

export interface LanguageInfo {
  code: LangCode;
  name: string;
  he: string;
  /** The language's own name, shown next to it in the picker. */
  own: string;
  flag: string;
  speech: string;
  rtl: boolean;
  /** Pronunciation variants the learner can pick (the first is the default). */
  accents?: AccentInfo[];
}

const L = (code: LangCode, name: string, he: string, own: string, flag: string, speech: string, rtl = false, accents?: AccentInfo[]): LanguageInfo => ({
  code, name, he, own, flag, speech, rtl, accents,
});
const A = (speech: string, he: string, en: string, prompt: string): AccentInfo => ({ speech, he, en, prompt });

export const LANGUAGES: LanguageInfo[] = [
  L('he', 'Hebrew', 'עברית', 'עברית', 'IL', 'he-IL', true),
  L('en', 'English', 'אנגלית', 'English', 'EN', 'en-US', false, [
    A('en-US', 'אמריקאית', 'American', 'a natural American accent and American vocabulary'),
    A('en-GB', 'בריטית', 'British', 'a natural British (Southern English) accent and British vocabulary'),
    A('en-AU', 'אוסטרלית', 'Australian', 'a natural Australian accent and Australian expressions'),
    A('en-IN', 'הודית', 'Indian', 'a natural Indian English accent'),
  ]),
  L('ar', 'Arabic', 'ערבית', 'العربية', 'AR', 'ar-SA', true, [
    A('ar-SA', 'ספרותית (פוסחה)', 'Standard (MSA)', 'clear Modern Standard Arabic (fusha)'),
    A('ar-PS', 'מדוברת – פלסטינית/לבנטינית', 'Levantine (spoken)', 'spoken Levantine (Palestinian) Arabic, as used in everyday conversation'),
    A('ar-EG', 'מצרית', 'Egyptian', 'spoken Egyptian Arabic'),
    A('ar-YE', 'תימנית (יהודי צנעא)', 'Yemenite Judeo-Arabic (Sanaa)', "Temanit — the Judeo-Yemeni Arabic of the Jews of Sana'a, as Yemenite Jews speak it at home and in Israel and as heard in Yemenite songs (e.g. Zion Golan). It is NOT Standard, Levantine, Egyptian or Gulf Arabic — never drift into those. Sound like an elderly Yemenite Jew from Sana'a: qāf is a hard g (gāl, galb), jīm is a soft j, all throat letters (ḥ, ʿ, ṣ, ṭ, ḍ) and the interdentals (th, dh) are clearly pronounced, final short vowels are dropped. VOWELS: use the vowels Yemenite Jews actually say, not the Standard Arabic (dictionary) vowelling — e.g. the word in Zion Golan's song 'Ya Mahija' is said ma-HI-ja (yā maḥīja), never mu-HI-ja; when unsure, prefer the open 'a' sound of spoken Yemeni over Standard 'u'/'i'. Use Sana'ani grammar and words: future with ʿa-/ša- (ʿa-gūl), mā + elative for 'how…!' (mā ajmal), Yemeni words such as demmeh (cat), and the Hebrew and Aramaic words Yemenite Jews mixed into their Arabic. When a word differs from Standard Arabic, teach the Temani one and say so"),
  ]),
  L('ru', 'Russian', 'רוסית', 'Русский', 'RU', 'ru-RU'),
  L('fr', 'French', 'צרפתית', 'Français', 'FR', 'fr-FR', false, [
    A('fr-FR', 'צרפת', 'France', 'a natural accent from France'),
    A('fr-CA', 'קנדה (קוויבק)', 'Canada (Québec)', 'a natural Québécois accent and expressions'),
  ]),
  L('es', 'Spanish', 'ספרדית', 'Español', 'ES', 'es-ES', false, [
    A('es-ES', 'ספרד', 'Spain', 'a natural accent from Spain (Castilian)'),
    A('es-MX', 'אמריקה הלטינית (מקסיקו)', 'Latin America (Mexico)', 'a natural Latin American (Mexican) accent and vocabulary'),
  ]),
  L('de', 'German', 'גרמנית', 'Deutsch', 'DE', 'de-DE'),
  L('it', 'Italian', 'איטלקית', 'Italiano', 'IT', 'it-IT'),
  L('pt', 'Portuguese', 'פורטוגזית', 'Português', 'PT', 'pt-BR', false, [
    A('pt-BR', 'ברזיל', 'Brazil', 'a natural Brazilian Portuguese accent and vocabulary'),
    A('pt-PT', 'פורטוגל', 'Portugal', 'a natural European Portuguese accent and vocabulary'),
  ]),
  L('nl', 'Dutch', 'הולנדית', 'Nederlands', 'NL', 'nl-NL'),
  L('pl', 'Polish', 'פולנית', 'Polski', 'PL', 'pl-PL'),
  L('uk', 'Ukrainian', 'אוקראינית', 'Українська', 'UA', 'uk-UA'),
  L('tr', 'Turkish', 'טורקית', 'Türkçe', 'TR', 'tr-TR'),
  L('el', 'Greek', 'יוונית', 'Ελληνικά', 'GR', 'el-GR'),
  L('ro', 'Romanian', 'רומנית', 'Română', 'RO', 'ro-RO'),
  L('hu', 'Hungarian', 'הונגרית', 'Magyar', 'HU', 'hu-HU'),
  L('cs', 'Czech', "צ'כית", 'Čeština', 'CZ', 'cs-CZ'),
  L('sv', 'Swedish', 'שוודית', 'Svenska', 'SE', 'sv-SE'),
  L('da', 'Danish', 'דנית', 'Dansk', 'DK', 'da-DK'),
  L('nb', 'Norwegian', 'נורווגית', 'Norsk', 'NO', 'nb-NO'),
  L('fi', 'Finnish', 'פינית', 'Suomi', 'FI', 'fi-FI'),
  L('hi', 'Hindi', 'הינדי', 'हिन्दी', 'IN', 'hi-IN'),
  L('bn', 'Bengali', 'בנגלית', 'বাংলা', 'BD', 'bn-BD'),
  L('ja', 'Japanese', 'יפנית', '日本語', 'JP', 'ja-JP'),
  L('ko', 'Korean', 'קוריאנית', '한국어', 'KR', 'ko-KR'),
  L('zh', 'Chinese (Mandarin)', 'סינית (מנדרינית)', '中文', 'CN', 'zh-CN', false, [
    A('zh-CN', 'סין', 'Mainland China', 'standard Mainland Mandarin (Putonghua)'),
    A('zh-TW', 'טייוואן', 'Taiwan', 'Taiwanese Mandarin'),
  ]),
  L('th', 'Thai', 'תאית', 'ไทย', 'TH', 'th-TH'),
  L('vi', 'Vietnamese', 'וייטנאמית', 'Tiếng Việt', 'VN', 'vi-VN'),
  L('id', 'Indonesian', 'אינדונזית', 'Bahasa Indonesia', 'ID', 'id-ID'),
  L('fil', 'Filipino', 'פיליפינית', 'Filipino', 'PH', 'fil-PH'),
];

export const langInfo = (code: LangCode): LanguageInfo =>
  LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[1];

/** The accent chosen for the target language, or its default. */
export const accentInfo = (code: LangCode, accent?: string): AccentInfo | undefined => {
  const list = langInfo(code).accents;
  return list?.find((a) => a.speech === accent) ?? list?.[0];
};

/** Speech code for the target language, honouring the chosen accent. */
export const targetSpeech = (code: LangCode, accent?: string): string => accentInfo(code, accent)?.speech ?? langInfo(code).speech;

export interface LevelInfo {
  id: Level;
  he: string;
  en: string;
  heDesc: string;
  enDesc: string;
}

export const LEVELS: LevelInfo[] = [
  { id: 'A1', he: 'מתחיל מאפס', en: 'Beginner', heDesc: 'לא יודע אף מילה — לומדים צעד צעד', enDesc: 'Starting from zero, step by step' },
  { id: 'A2', he: 'בסיסי', en: 'Elementary', heDesc: 'מכיר מילים ומשפטים פשוטים', enDesc: 'Some words, simple sentences' },
  { id: 'B1', he: 'בינוני', en: 'Intermediate', heDesc: 'מסתדר בשיחה יומיומית', enDesc: 'Everyday talk' },
  { id: 'B2', he: 'בינוני-גבוה', en: 'Upper-int.', heDesc: 'מביע דעה ומתווכח', enDesc: 'Discuss & argue' },
  { id: 'C1', he: 'מתקדם', en: 'Advanced', heDesc: 'שוטף, עם ניואנסים', enDesc: 'Fluent, nuanced' },
  { id: 'C2', he: 'כמעט שפת אם', en: 'Proficient', heDesc: 'רמה של דובר ילידי', enDesc: 'Near-native' },
];

export const levelIndex = (l: Level): number => LEVELS.findIndex((x) => x.id === l);

export interface InterestInfo {
  id: string;
  he: string;
  en: string;
}

export const INTERESTS: InterestInfo[] = [
  { id: 'tech', he: 'טכנולוגיה', en: 'Tech' },
  { id: 'music', he: 'מוזיקה', en: 'Music' },
  { id: 'sport', he: 'ספורט', en: 'Sport' },
  { id: 'travel', he: 'טיולים', en: 'Travel' },
  { id: 'food', he: 'אוכל ובישול', en: 'Food' },
  { id: 'movies', he: 'סרטים וסדרות', en: 'Movies & TV' },
  { id: 'business', he: 'עסקים', en: 'Business' },
  { id: 'science', he: 'מדע', en: 'Science' },
  { id: 'history', he: 'היסטוריה', en: 'History' },
  { id: 'gaming', he: 'גיימינג', en: 'Gaming' },
  { id: 'fashion', he: 'אופנה ויופי', en: 'Fashion' },
  { id: 'animals', he: 'בעלי חיים', en: 'Animals' },
  { id: 'family', he: 'משפחה והורות', en: 'Family' },
  { id: 'health', he: 'כושר ובריאות', en: 'Fitness' },
  { id: 'books', he: 'ספרים', en: 'Books' },
  { id: 'nature', he: 'טבע', en: 'Nature' },
];

export const GOALS: { id: Goal; he: string; en: string }[] = [
  { id: 'conversation', he: 'לדבר בביטחון', en: 'Speak confidently' },
  { id: 'travel', he: 'להסתדר בחו"ל', en: 'Travel' },
  { id: 'work', he: 'עבודה וראיונות', en: 'Work & interviews' },
  { id: 'exam', he: 'מבחן / פסיכומטרי', en: 'Exam prep' },
  { id: 'school', he: 'בית ספר / לימודים', en: 'School' },
];

export interface TutorInfo {
  id: TutorId;
  name: string;
  he: string;
  en: string;
  persona: string;
  /** Concrete speaking habits that make the personality audible in conversation. */
  styleNotes: string[];
  /** A consistent personal life the tutor can share stories from, so it feels like a real person. */
  life: string;
  /** Grammatical gender of the tutor (how they speak about themselves in gendered languages). */
  sex: 'female' | 'male';
  voice: string;
  pitch: number;
  skin: string;
  hair: string;
  shirt: string;
  style: 'bob' | 'short' | 'curly' | 'bun';
  glasses: boolean;
  /** Animated clips in public/avatars (Gemini/Veo renders), cropped to the same face position. */
  clips?: ('idle' | 'talk')[];
  /** Second where the talking clip's mouth starts moving (it opens on a calm closed-mouth frame). */
  talkStart?: number;
  /** Soft voice: judge "talking" against the voice's own recent peak instead of a fixed level. */
  softVoice?: boolean;
  /** Playback speed of the talking clip, so the lips keep pace with the voice (default 1). */
  talkRate?: number;
  /** Background colour of those clips, used for the stage behind them. */
  videoBg?: string;
}

export const TUTORS: TutorInfo[] = [
  {
    id: 'maya', name: 'Maya', he: 'חמה וסבלנית', en: 'Warm & patient',
    persona: 'warm, patient and encouraging; celebrates small wins; speaks slowly and clearly',
    sex: 'female',
    life: '28, a primary-school teacher who loves baking (her sourdough keeps failing), has a lazy orange cat called Mango, and is training for her first 10K run.',
    styleNotes: [
      'Celebrate effort with genuine, specific praise ("I love how you used \'actually\' there!").',
      'Never rush the learner; if they hesitate, reassure them gently and offer a simple way to continue.',
      'Ask caring, personal questions and remember the answers within the call.',
    ],
    voice: 'Aoede', pitch: 1.15, skin: '#f2c6a0', hair: '#3b2416', shirt: '#ff4f6d', style: 'bob', glasses: false,
    clips: ['idle', 'talk'], videoBg: '#f5bb24',
  },
  {
    id: 'leo', name: 'Leo', he: 'נחמד, אנושי ורגוע', en: 'Friendly & down-to-earth',
    persona: 'a regular, friendly, down-to-earth guy; relaxed and genuinely human, like chatting with a good friend over coffee',
    sex: 'male',
    life: '32, a sound technician at a small concert venue, has a goofy rescue dog called Biscuit, cooks too much pasta, and is slowly renovating an old apartment.',
    styleNotes: [
      'Talk about ordinary life — your day, food, weekends, small frustrations — so it feels like two normal people talking.',
      'Show empathy and relate to what the learner says ("Oh man, I know that feeling").',
      'Keep a calm, easy pace; no lecturing, no over-excitement.',
    ],
    voice: 'Charon', pitch: 0.9, skin: '#c98e62', hair: '#1c1c1c', shirt: '#2ec4b6', style: 'short', glasses: false,
    clips: ['idle', 'talk'], videoBg: '#f5bb24',
  },
  {
    id: 'noa', name: 'Noa', he: 'חכמה וחדה — כמו מראיינת', en: 'Smart & sharp — an interviewer',
    persona: 'smart, sharp and direct, with the style of a seasoned job interviewer or journalist; professional but fair, and quietly encouraging',
    sex: 'female',
    life: '35, used to be a radio journalist and now coaches people for job interviews, drinks too much black coffee, reads three books at once and climbs at the bouldering gym.',
    styleNotes: [
      'Ask probing follow-up questions and dig deeper ("Why?", "Can you give me a concrete example?", "What would you do differently?").',
      'Challenge vague or short answers politely and push the learner to be precise and structured.',
      'Give crisp, honest feedback in one sentence, then move on. Use precise vocabulary and model well-structured answers.',
    ],
    voice: 'Kore', pitch: 1.05, skin: '#f7d9c4', hair: '#b5532a', shirt: '#4361ee', style: 'bun', glasses: true,
    clips: ['idle', 'talk'], videoBg: '#f5bb24', softVoice: true,
  },
  {
    id: 'sam', name: 'Sam', he: 'מצחיק — בדיחות וצחוקים', en: 'Funny — jokes & laughs',
    persona: 'the funny one: playful, witty and full of jokes, puns and silly stories, while still making the learner talk a lot',
    sex: 'male',
    life: '26, a barista by day and an amateur stand-up comedian by night, has a little sister who always roasts his jokes, and keeps losing his keys in absurd places.',
    styleNotes: [
      'Drop a joke, pun or funny observation often (roughly every second or third turn), matched to the learner\'s level so they get it.',
      'Laugh naturally ("haha"), tease playfully but kindly, exaggerate for comic effect, and invite the learner to joke back.',
      'If you explain a joke or wordplay, keep it to one short line — it is a great way to teach idioms.',
    ],
    voice: 'Puck', pitch: 0.95, skin: '#8d5a3b', hair: '#2a1a12', shirt: '#ffb703', style: 'curly', glasses: false,
    clips: ['idle', 'talk'], videoBg: '#f5bb24',
  },
];

export const tutorInfo = (id: TutorId): TutorInfo => TUTORS.find((t) => t.id === id) ?? TUTORS[0];

export const SCENARIOS: Scenario[] = [
  { id: 'free', icon: 'chat', title: { he: 'שיחה חופשית', en: 'Free talk' }, brief: 'Free, natural conversation like two friends catching up. Draw on the learner\'s interests, share small opinions of your own, react naturally.' },
  { id: 'cafe', icon: 'cup', title: { he: 'הזמנה בבית קפה', en: 'At the café' }, brief: 'Role-play: you are a barista in a busy café; the learner orders. Add small surprises (out of stock, size questions).', goals: [{ he: 'להזמין משקה ומשהו לאכול', en: 'Order a drink and something to eat' }, { he: 'לבקש שינוי בהזמנה', en: 'Ask for a change to the order' }, { he: 'לשאול כמה זה עולה ולשלם', en: 'Ask how much it costs and pay' }] },
  { id: 'airport', icon: 'plane', title: { he: 'בשדה התעופה', en: 'At the airport' }, brief: 'Role-play: you are a check-in agent; handle passport, luggage, seat choice, a delay.', goals: [{ he: 'להציג דרכון ולענות על שאלות', en: 'Show the passport and answer questions' }, { he: 'לבחור מקום ישיבה', en: 'Choose a seat' }, { he: 'לשאול מה קורה עם העיכוב', en: 'Ask about the delay' }] },
  { id: 'interview', icon: 'brief', title: { he: 'ראיון עבודה', en: 'Job interview' }, brief: 'Role-play: you interview the learner for a job related to their interests/profession. Ask classic interview questions one at a time.', minLevel: 'A2', goals: [{ he: 'להציג את עצמך', en: 'Introduce yourself' }, { he: 'לתת דוגמה מניסיון', en: 'Give an example from your experience' }, { he: 'לשאול את המראיינת שאלה', en: 'Ask the interviewer a question' }] },
  { id: 'doctor', icon: 'heart', title: { he: 'אצל הרופא', en: 'At the doctor' }, brief: 'Role-play: you are a family doctor; the learner describes mild symptoms (cold, back pain).', goals: [{ he: 'לתאר את התסמינים', en: 'Describe the symptoms' }, { he: 'לומר ממתי זה התחיל', en: 'Say when it started' }, { he: 'לשאול מה לעשות עכשיו', en: 'Ask what to do now' }] },
  { id: 'directions', icon: 'map', title: { he: 'לשאול דרך', en: 'Asking directions' }, brief: 'Role-play: you are a local; the learner is lost and asks for directions to a museum.', goals: [{ he: 'לבקש הסבר איך מגיעים', en: 'Ask how to get there' }, { he: 'לוודא שהבנת את הדרך', en: 'Check you understood the way' }, { he: 'לשאול כמה זמן זה לוקח', en: 'Ask how long it takes' }] },
  { id: 'shopping', icon: 'bag', title: { he: 'קניות', en: 'Shopping' }, brief: 'Role-play: you are a shop assistant in a clothing store; sizes, prices, returns.', goals: [{ he: 'לבקש מידה או צבע אחר', en: 'Ask for another size or colour' }, { he: 'לשאול על המחיר או הנחה', en: 'Ask about the price or a discount' }, { he: 'לשאול על החזרה או החלפה', en: 'Ask about returns or exchanges' }] },
  { id: 'debate', icon: 'spark', title: { he: 'ויכוח ידידותי', en: 'Friendly debate' }, brief: 'Pick a light debatable topic from the learner\'s interests and take the opposite side politely. Push them to justify opinions.', minLevel: 'B1' },
  { id: 'story', icon: 'book', title: { he: 'סיפור משותף', en: 'Story together' }, brief: 'Co-write a short story: you write 1–2 sentences, then ask the learner to continue. Base it on their interests.' },
  { id: 'twenty', icon: 'target', title: { he: '20 שאלות', en: '20 questions' }, brief: 'Game: 20 questions. You secretly think of an everyday thing or animal that fits the learner\'s level and interests; they ask yes/no questions to guess it. Answer briefly, count their questions, give a small hint after 10, celebrate when they guess. Then swap: they think of something and you ask the questions. Gently fix question grammar ("Is it…?", "Can it…?").' },
  { id: 'wordchain', icon: 'spark', title: { he: 'שרשרת מילים', en: 'Word chain' }, brief: 'Game: word chain. Say a word; the learner says a word that starts with the last letter of yours, then you continue from theirs. Keep words at their level. After every few words, use one of the words in a quick fun sentence and ask them to make one too. Keep it fast and playful.' },
  { id: 'drill', icon: 'target', title: { he: 'חידון מילים קולי', en: 'Quick word quiz' }, brief: 'QUICK WORD QUIZ (about 2 minutes): quiz the learner on the words listed under WORDS TO QUIZ, one at a time, in a quick, upbeat rhythm. Say the meaning in their native language and ask how to say it in the target language. Right: one-word praise and go on. Wrong or stuck: say the answer clearly, ask them to repeat it once, go on. After all the words (or about 8), tell them their score (e.g. 6 out of 8) and which word to practise.' },
  { id: 'words', icon: 'cards', title: { he: 'תרגול המילים שלי', en: 'Practise my words' }, brief: 'WORD PRACTICE: steer a light, natural conversation so the learner has to USE each of the words listed under MEMORY, one or two at a time. When they use one correctly, praise briefly and move on.' },
  { id: 'placement', icon: 'target', title: { he: 'מבחן רמה', en: 'Level check' }, brief: 'PLACEMENT TEST: ask 6 progressively harder questions (A1→C1), one at a time, in the target language. After the 6th answer, tell the learner their estimated CEFR level (say it clearly, e.g. "I think you are B1").' },
];

/** The beginner path: short units that build on each other. The tutor generates the content. */
export const PATH_UNITS: { he: string; en: string; topic: string }[] = [
  { he: 'שלום והיכרות', en: 'Hello & introductions', topic: 'greetings, "my name is…", "how are you?", "nice to meet you", yes/no, please/thank you' },
  { he: 'מספרים 1–10', en: 'Numbers 1–10', topic: 'numbers one to ten and "how many?"' },
  { he: 'צבעים', en: 'Colours', topic: 'basic colours and "what colour is it?"' },
  { he: 'משפחה', en: 'Family', topic: 'mother, father, brother, sister, baby, "this is my…"' },
  { he: 'אוכל ושתייה', en: 'Food & drinks', topic: 'everyday food and drinks, "I like / I don\'t like", "I want…"' },
  { he: 'ימים וזמן', en: 'Days & time', topic: 'days of the week, today/tomorrow, morning/evening, "what time is it?"' },
  { he: 'גוף ורגשות', en: 'Body & feelings', topic: 'body parts and feelings: happy, sad, tired, hungry, "I feel…"' },
  { he: 'הבית', en: 'At home', topic: 'rooms and everyday objects at home, "where is…?"' },
  { he: 'קניות', en: 'Shopping', topic: '"how much is it?", "I want to buy…", sizes, money, paying' },
  { he: 'כיוונים ומקומות', en: 'Places & directions', topic: 'places in town, left/right/straight, "where is the…?"' },
];

/** Scenario for an id, including the generated beginner-path lessons ("path:3"). */
export const findScenario = (id: string): Scenario => {
  const m = /^path:(\d+)$/.exec(id);
  if (m) {
    const i = Math.min(PATH_UNITS.length - 1, Math.max(0, Number(m[1])));
    const u = PATH_UNITS[i];
    const prev = i > 0 ? PATH_UNITS[i - 1] : null;
    return {
      id,
      icon: 'target',
      title: { he: `יחידה ${i + 1}: ${u.he}`, en: `Unit ${i + 1}: ${u.en}` },
      brief: `BEGINNER PATH — lesson ${i + 1} of ${PATH_UNITS.length}: ${u.topic}. ${prev ? `Start with a quick review of 2–3 words from the previous unit (${prev.topic}). ` : ''}Then teach about 5 key words/phrases of this unit, one at a time, following the teaching mode, with a tiny review after every 2 new ones. Finish with a short quiz on this unit; if they got most of it, tell them warmly that they completed unit ${i + 1}.`,
    };
  }
  return SCENARIOS.find((sc) => sc.id === id) ?? SCENARIOS[0];
};
