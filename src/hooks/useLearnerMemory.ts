import { useMemo } from 'react';
import type { LearnerMemory } from '../types';
import { useAppSelector } from './useAppDispatch';

/**
 * What the current tutor knows about the learner. Learning progress (words, mistakes) is shared by
 * all tutors, like a shared student file; personal things the learner told a tutor stay with that
 * tutor, so each one has its own relationship with the learner — and with the person by that name
 * (a call under a different name is a different person and starts fresh).
 */
export const useLearnerMemory = (): LearnerMemory => {
  const target = useAppSelector((s) => s.profile.data.target);
  const tutor = useAppSelector((s) => s.profile.data.tutor);
  const baseName = useAppSelector((s) => s.profile.data.name);
  const overrideName = useAppSelector((s) => s.session.overrides?.name);
  const name = (overrideName ?? baseName).trim().toLowerCase();
  const baseAge = useAppSelector((s) => s.profile.data.ageGroup);
  const overrideAge = useAppSelector((s) => s.session.overrides?.ageGroup);
  const age = overrideAge ?? baseAge ?? 'adult';
  const { cards, mistakes } = useAppSelector((s) => s.progress);
  const sessions = useAppSelector((s) => s.history.sessions);
  const scenarioId = useAppSelector((s) => s.session.scenarioId);
  return useMemo(() => {
    const now = Date.now();
    const words = cards
      .filter((c) => c.lang === target)
      .sort((a, b) => Number(b.due <= now) - Number(a.due <= now) || a.box - b.box)
      .slice(0, 10)
      .map((c) => c.word);
    const drill = cards
      .filter((c) => c.lang === target)
      .sort((a, b) => Number(b.due <= now) - Number(a.due <= now) || a.box - b.box)
      .slice(0, 8)
      .map((c) => `${c.word} = ${c.meaning}`);
    const errs = mistakes
      .filter((m) => m.lang === target && !m.fixed)
      .slice(0, 5)
      .map((m) => `"${m.original}" → "${m.corrected}"`);
    const recaps = sessions
      .filter(
        (x) =>
          x.target === target &&
          x.tutor === tutor &&
          !!x.summary?.recap &&
          // A personal topic is its own thread: what was said there stays there.
          !x.topic &&
          (x.settings?.name ?? '').trim().toLowerCase() === name &&
          (x.settings?.ageGroup ?? 'adult') === age,
      )
      .slice(0, 3)
      .map((x) => x.summary?.recap ?? '');
    return { words, mistakes: errs, recaps, drill: scenarioId === 'drill' ? drill : undefined };
  }, [cards, mistakes, sessions, target, tutor, name, age, scenarioId]);
};
