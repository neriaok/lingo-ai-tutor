import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from './useAppDispatch';
import { updateProfile } from '../features/profile/profileSlice';
import { resumeSession } from '../features/session/sessionSlice';
import type { SavedSession } from '../types';

/** Continue a saved conversation with the tutor and language it was held in. */
export const useContinueSession = (): ((session: SavedSession) => void) => {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((st) => st.profile.data);
  return useCallback(
    (session: SavedSession) => {
      if (session.target !== profile.target) {
        dispatch(
          updateProfile({
            target: session.target,
            tutor: session.tutor,
            accent: undefined,
            levels: { ...profile.levels, [profile.target]: profile.level },
            level: profile.levels?.[session.target] ?? session.settings?.level ?? session.level,
          }),
        );
      } else if (session.tutor !== profile.tutor) {
        dispatch(updateProfile({ tutor: session.tutor }));
      }
      dispatch(resumeSession(session));
    },
    [dispatch, profile],
  );
};
