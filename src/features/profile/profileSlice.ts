import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { load } from '../../services/storage';
import { DEFAULT_LIVE_MODEL, DEFAULT_TEXT_MODEL } from '../../services/gemini/models';
import type { LearnerEntry, Profile } from '../../types';

export interface ProfileState {
  data: Profile;
  onboarded: boolean;
  /** Set once the one-time corrections migration has run. */
  correctionsV2?: boolean;
  /** Saved learners (name + language), so nobody has to re-enter their details. */
  learners: LearnerEntry[];
}

export const learnerId = (p: Pick<Profile, 'name' | 'target'>): string => `${p.name.trim().toLowerCase()}|${p.target}`;

const toEntry = (p: Profile): LearnerEntry => ({
  id: learnerId(p),
  lastUsed: Date.now(),
  name: p.name.trim(),
  gender: p.gender,
  ageGroup: p.ageGroup,
  native: p.native,
  target: p.target,
  accent: p.accent,
  level: p.level,
  tutor: p.tutor,
  explainMode: p.explainMode,
  correction: p.correction,
  interests: p.interests,
  goal: p.goal,
});

/** Keep the current person+language saved (newest first). */
const remember = (state: ProfileState): void => {
  if (!state.data.name.trim()) return;
  const entry = toEntry(state.data);
  state.learners = [entry, ...state.learners.filter((l) => l.id !== entry.id)].slice(0, 20);
};

export const defaultProfile: Profile = {
  name: '',
  native: 'he',
  target: 'en',
  level: 'A2',
  interests: [],
  goal: 'conversation',
  tutor: 'maya',
  correction: 'instant',
  explainMode: 'target',
  turnMode: 'auto',
  backgroundCall: true,
  reminderOn: false,
  reminderTime: '20:00',
  thinkTime: 'normal',
  videoAvatar: true,
  dailyMinutes: 10,
  speechRate: 0.95,
  autoSpeak: true,
  apiKey: '',
  liveModel: DEFAULT_LIVE_MODEL,
  textModel: DEFAULT_TEXT_MODEL,
};

const saved = load<ProfileState>('profile');
// v2: explicit corrections became the default (the goal is learning) — move "gentle" users up once.
const migrated = saved && !saved.correctionsV2 && saved.data?.correction === 'gentle' ? { ...saved.data, correction: 'instant' as const } : saved?.data;
const initialData = saved ? { ...defaultProfile, ...migrated } : defaultProfile;
const initialState: ProfileState = {
  onboarded: saved?.onboarded ?? false,
  data: initialData,
  correctionsV2: true,
  learners: saved?.learners ?? (initialData.name.trim() ? [toEntry(initialData)] : []),
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateProfile: (state, action: PayloadAction<Partial<Profile>>) => {
      state.data = { ...state.data, ...action.payload };
      remember(state);
    },
    completeOnboarding: (state, action: PayloadAction<Profile>) => {
      state.data = action.payload;
      state.onboarded = true;
      remember(state);
    },
    /** Switch to a saved learner: their name, gender, age, languages, level, tutor… */
    switchLearner: (state, action: PayloadAction<string>) => {
      const l = state.learners.find((x) => x.id === action.payload);
      if (!l) return;
      state.data = {
        ...state.data,
        name: l.name,
        gender: l.gender,
        ageGroup: l.ageGroup,
        native: l.native,
        target: l.target,
        accent: l.accent,
        level: l.level,
        tutor: l.tutor,
        explainMode: l.explainMode,
        correction: l.correction,
        interests: l.interests,
        goal: l.goal,
      };
      remember(state);
    },
    removeLearner: (state, action: PayloadAction<string>) => {
      state.learners = state.learners.filter((x) => x.id !== action.payload);
    },
  },
});

export const { updateProfile, completeOnboarding, switchLearner, removeLearner } = profileSlice.actions;
export default profileSlice.reducer;
