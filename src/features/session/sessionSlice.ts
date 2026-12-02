import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ChatMessage, SavedSession, SessionSettings, SessionSummary, TutorId, View } from '../../types';

export interface SessionState {
  view: View;
  id: string;
  scenarioId: string;
  messages: ChatMessage[];
  startedAt: number;
  /** When the conversation first began (kept when resuming). */
  createdAt: number;
  summary: SessionSummary | null;
  /** True when the current conversation was reopened from history. */
  resumed: boolean;
  /** The last call's summary, prepared in the background after hanging up. */
  pendingSummary: PendingSummary | null;
  /** Settings of a continued conversation (name, gender, level…) that apply for this call only. */
  overrides: SessionSettings | null;
}

export interface PendingSummary {
  sessionId: string;
  scenarioId: string;
  tutor: TutorId;
  minutes: number;
  newWords: number;
  status: 'loading' | 'ready' | 'failed';
  summary?: SessionSummary;
}

const newId = (): string => `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const initialState: SessionState = {
  view: 'home',
  id: '',
  scenarioId: 'free',
  messages: [],
  startedAt: 0,
  createdAt: 0,
  summary: null,
  resumed: false,
  pendingSummary: null,
  overrides: null,
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setView: (state, action: PayloadAction<View>) => {
      state.view = action.payload;
    },
    startSession: (state, action: PayloadAction<string>) => {
      state.id = newId();
      state.scenarioId = action.payload;
      state.messages = [];
      state.summary = null;
      state.startedAt = Date.now();
      state.createdAt = state.startedAt;
      state.resumed = false;
      state.overrides = null;
      state.view = 'call';
    },
    resumeSession: (state, action: PayloadAction<SavedSession>) => {
      const s = action.payload;
      state.id = s.id;
      state.scenarioId = s.scenarioId;
      state.messages = s.messages.map((m) => ({ ...m, pending: false }));
      state.summary = null;
      state.startedAt = Date.now();
      state.createdAt = s.startedAt;
      state.resumed = true;
      state.overrides = s.settings ?? null;
      state.view = 'call';
    },
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload);
    },
    updateMessage: (state, action: PayloadAction<{ id: string; patch: Partial<ChatMessage> }>) => {
      const m = state.messages.find((x) => x.id === action.payload.id);
      if (m) Object.assign(m, action.payload.patch);
    },
    setSummary: (state, action: PayloadAction<SessionSummary>) => {
      state.summary = action.payload;
      state.view = 'summary';
    },
    summaryPending: (state, action: PayloadAction<Omit<PendingSummary, 'status'>>) => {
      state.pendingSummary = { ...action.payload, status: 'loading' };
    },
    summaryArrived: (state, action: PayloadAction<{ sessionId: string; summary: SessionSummary | null }>) => {
      const p = state.pendingSummary;
      if (!p || p.sessionId !== action.payload.sessionId) return;
      p.status = action.payload.summary ? 'ready' : 'failed';
      if (action.payload.summary) p.summary = action.payload.summary;
    },
    openPendingSummary: (state) => {
      const p = state.pendingSummary;
      if (!p?.summary) return;
      state.summary = p.summary;
      state.scenarioId = p.scenarioId;
      state.pendingSummary = null;
      state.view = 'summary';
    },
    dismissPendingSummary: (state) => {
      state.pendingSummary = null;
    },
  },
});

export const {
  setView,
  startSession,
  resumeSession,
  addMessage,
  updateMessage,
  setSummary,
  summaryPending,
  summaryArrived,
  openPendingSummary,
  dismissPendingSummary,
} = sessionSlice.actions;
export default sessionSlice.reducer;
