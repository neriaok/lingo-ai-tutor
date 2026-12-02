import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { load } from '../../services/storage';
import type { SavedSession, SessionSettings, SessionSummary } from '../../types';

export interface HistoryState {
  sessions: SavedSession[];
}

const MAX_SESSIONS = 40;

const initialState: HistoryState = { sessions: [], ...load<HistoryState>('history') };

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    upsertSession: (state, action: PayloadAction<SavedSession>) => {
      const i = state.sessions.findIndex((s) => s.id === action.payload.id);
      const prev = i >= 0 ? state.sessions[i] : undefined;
      if (i >= 0) state.sessions.splice(i, 1);
      state.sessions.unshift({ ...action.payload, ended: action.payload.ended ?? prev?.ended, topic: action.payload.topic ?? prev?.topic });
      // Personal topics are never dropped; only ordinary conversations are capped.
      let kept = 0;
      state.sessions = state.sessions.filter((x) => x.topic || (kept += 1) <= MAX_SESSIONS);
    },
    markSessionEnded: (state, action: PayloadAction<string>) => {
      const found = state.sessions.find((s) => s.id === action.payload);
      if (found) found.ended = true;
    },
    setTopic: (state, action: PayloadAction<{ id: string; topic: string | null }>) => {
      const found = state.sessions.find((x) => x.id === action.payload.id);
      if (!found) return;
      const name = action.payload.topic?.trim();
      if (name) found.topic = name.slice(0, 60);
      else delete found.topic;
    },
    setSessionSummary: (state, action: PayloadAction<{ id: string; summary: SessionSummary }>) => {
      const found = state.sessions.find((x) => x.id === action.payload.id);
      if (found) found.summary = action.payload.summary;
    },
    setSessionSettings: (state, action: PayloadAction<{ id: string; settings: SessionSettings }>) => {
      const found = state.sessions.find((x) => x.id === action.payload.id);
      if (!found) return;
      found.settings = action.payload.settings;
      found.level = action.payload.settings.level;
    },
    removeSession: (state, action: PayloadAction<string>) => {
      state.sessions = state.sessions.filter((s) => s.id !== action.payload);
    },
    removeSessions: (state, action: PayloadAction<string[]>) => {
      const drop = new Set(action.payload);
      state.sessions = state.sessions.filter((s) => !drop.has(s.id));
    },
  },
});

export const { upsertSession, markSessionEnded, setTopic, setSessionSummary, setSessionSettings, removeSession, removeSessions } = historySlice.actions;
export default historySlice.reducer;
