export type LangCode =
  | 'he' | 'en' | 'ar' | 'ru' | 'fr' | 'es' | 'de' | 'it' | 'pt' | 'nl' | 'pl' | 'uk' | 'tr' | 'el'
  | 'ro' | 'hu' | 'cs' | 'sv' | 'da' | 'nb' | 'fi' | 'hi' | 'bn' | 'ja' | 'ko' | 'zh' | 'th' | 'vi'
  | 'id' | 'fil';
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type CorrectionStyle = 'instant' | 'gentle' | 'none';
/** 'target': everything in the learned language. 'mixed': explanations in the native language. */
export type ExplainMode = 'target' | 'mixed';
/** 'auto': the tutor detects when you finished. 'tap': you tap to talk and tap again when done. */
export type TurnMode = 'auto' | 'tap';
/** How long a pause counts as "finished speaking" in auto mode. */
export type ThinkTime = 'short' | 'normal' | 'long';
export type Goal = 'conversation' | 'travel' | 'work' | 'exam' | 'school';
export type Mood = 'happy' | 'thinking' | 'surprised' | 'encouraging';
export type TutorId = 'maya' | 'leo' | 'noa' | 'sam';
export type View = 'onboarding' | 'home' | 'call' | 'vocab' | 'summary' | 'settings' | 'history';

export interface Profile {
  name: string;
  /** How the tutor addresses the learner grammatically (Hebrew, Arabic, French… are gendered). */
  gender?: 'male' | 'female';
  /** Tutor brings up its own stories and new topics (off = follows the learner's lead). */
  tutorInitiative?: boolean;
  /** Tutor mentions now and then that you can ask for a song about the topic. */
  songHints?: boolean;
  /** Age group: changes how the tutor teaches (toddlers and children learn differently). */
  ageGroup?: AgeGroup;
  native: LangCode;
  target: LangCode;
  level: Level;
  /** Last level used for each target language, so switching languages doesn't carry one level over. */
  levels?: Partial<Record<LangCode, Level>>;
  /** Chosen accent/variant of the target language (its speech code, e.g. 'en-GB'); default = first. */
  accent?: string;
  interests: string[];
  goal: Goal;
  tutor: TutorId;
  correction: CorrectionStyle;
  explainMode: ExplainMode;
  turnMode: TurnMode;
  /** Keep the call going when the app is in the background, like a real phone call. */
  backgroundCall: boolean;
  /** Daily practice reminder. */
  reminderOn: boolean;
  /** "HH:MM" local time. */
  reminderTime: string;
  thinkTime: ThinkTime;
  /** Use the animated video tutor when the tutor has clips. */
  videoAvatar: boolean;
  dailyMinutes: number;
  speechRate: number;
  autoSpeak: boolean;
  apiKey: string;
  liveModel: string;
  textModel: string;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export interface NewWord {
  word: string;
  meaning: string;
  example?: string;
}

export interface TutorTurn {
  reply: string;
  translation: string;
  correction: Correction | null;
  newWords: NewWord[];
  suggestions: string[];
  mood: Mood;
  assessedLevel?: Level | null;
  /** A song the learner asked for (or the tutor suggested), shown as an "open on YouTube" card. */
  song?: { query: string; why: string } | null;
  /** Indexes of mission goals achieved in this exchange (role-plays with a checklist). */
  goalsDone?: number[];
  /** A concrete word from the tutor's reply to show as a picture card (non-English targets). */
  picture?: { word: string; emoji: string } | null;
  /** The learner's line with speech-recognition errors fixed (their own mistakes kept). */
  heard?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  via: 'voice' | 'text';
  turn?: TutorTurn;
  /** True while feedback (translation, corrections, words) is being generated. */
  pending?: boolean;
}

export interface Scenario {
  id: string;
  icon: string;
  title: Record<'he' | 'en', string>;
  brief: string;
  minLevel?: Level;
  /** Mission checklist for role-plays: things the learner should manage to do in the call. */
  goals?: Record<'he' | 'en', string>[];
}

export interface SessionSummary {
  score: number;
  headline: string;
  strengths: string[];
  mistakes: Correction[];
  tip: string;
  xp: number;
  /** Short English note of what the learner shared, so the tutor can remember it next time. */
  recap?: string;
  /** Beginner-path lessons: did the learner get through this unit? */
  lessonPassed?: boolean;
}

export interface VocabCard {
  id: string;
  word: string;
  meaning: string;
  example?: string;
  lang: LangCode;
  box: number;
  due: number;
  added: number;
}

export interface MistakeEntry extends Correction {
  id: string;
  lang: LangCode;
  added: number;
  count: number;
  fixed: boolean;
}

/** What the tutor should remember from earlier lessons. */
export interface LearnerMemory {
  /** Saved words due for review, as "word = meaning" (for the word quiz). */
  drill?: string[];
  words: string[];
  mistakes: string[];
  recaps: string[];
}

export interface SavedSession {
  id: string;
  scenarioId: string;
  tutor: TutorId;
  target: LangCode;
  level: Level;
  startedAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  summary: SessionSummary | null;
  /** The learner hung up (even if no summary came back), so it isn't offered for resuming. */
  ended?: boolean;
  /** Saved as one of the learner's personal topics (their name for it), to come back to any time. */
  topic?: string;
  /** Who the learner was in this conversation (name, gender, level…), restored when continuing it. */
  settings?: SessionSettings;
}

/** Per-conversation learner settings, remembered with a saved conversation. */
export type SessionSettings = Pick<Profile, 'name' | 'gender' | 'ageGroup' | 'level' | 'accent' | 'correction'>;

export type AgeGroup = 'adult' | 'child' | 'toddler';

/** A saved learner (a person + the language they learn), switchable from the home screen. */
export type LearnerEntry = Pick<
  Profile,
  'name' | 'gender' | 'ageGroup' | 'native' | 'target' | 'accent' | 'level' | 'tutor' | 'explainMode' | 'correction' | 'interests' | 'goal'
> & { id: string; lastUsed: number };
