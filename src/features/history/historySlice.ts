import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { load } from '../../services/storage';
import type { SavedSession } from '../../types';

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
      const ended = i >= 0 ? state.sessions[i].ended : undefined;
      if (i >= 0) state.sessions.splice(i, 1);
      state.sessions.unshift({ ...action.payload, ended: action.payload.ended ?? ended });
      state.sessions = state.sessions.slice(0, MAX_SESSIONS);
    },
    markSessionEnded: (state, action: PayloadAction<string>) => {
      const found = state.sessions.find((s) => s.id === action.payload);
      if (found) found.ended = true;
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

export const { upsertSession, markSessionEnded, removeSession, removeSessions } = historySlice.actions;
export default historySlice.reducer;
