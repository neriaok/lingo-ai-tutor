import { describe, expect, it } from 'vitest';
import { PATH_UNITS, SCENARIOS, findScenario } from '../data/catalog';
import { defaultProfile } from '../features/profile/profileSlice';
import progress, { addSticker, setPathUnit } from '../features/progress/progressSlice';
import { buildFeedbackPrompt, buildSummaryPrompt, buildWordPrompt } from '../services/tutorPrompt';

const empty = progress(undefined, { type: 'init' });

describe('findScenario', () => {
  it('builds a lesson scenario for path units', () => {
    const sc = findScenario('path:2');
    expect(sc.id).toBe('path:2');
    expect(sc.brief).toContain(PATH_UNITS[2].topic);
  });
  it('reviews the previous unit from the second lesson on', () => {
    expect(findScenario('path:3').brief).toContain(PATH_UNITS[2].topic);
  });
  it('returns known scenarios and falls back to the first one', () => {
    expect(findScenario('drill').id).toBe('drill');
    expect(findScenario('nope')).toBe(SCENARIOS[0]);
  });
});

describe('progress reducers', () => {
  it('keeps a path unit per learner', () => {
    let st = progress(empty, setPathUnit({ learner: 'a', unit: 3 }));
    st = progress(st, setPathUnit({ learner: 'b', unit: 1 }));
    expect(st.pathUnit).toEqual({ a: 3, b: 1 });
  });
  it('never stores the same sticker twice', () => {
    let st = progress(empty, addSticker({ learner: 'kid', emoji: '🐶' }));
    st = progress(st, addSticker({ learner: 'kid', emoji: '🐶' }));
    st = progress(st, addSticker({ learner: 'kid', emoji: '🍎' }));
    expect(st.stickers?.kid).toEqual(['🐶', '🍎']);
  });
});

describe('prompts', () => {
  const ar = { ...defaultProfile, target: 'ar' as const, native: 'he' as const };
  it('asks for a picture only when requested', () => {
    expect(buildFeedbackPrompt(ar, 'hi', 'kalb', [], true)).toContain('"picture"');
    expect(buildFeedbackPrompt(ar, 'hi', 'kalb')).not.toContain('"picture"');
  });
  it('asks the summary to grade a path lesson', () => {
    expect(buildSummaryPrompt(ar, [], 'colours')).toContain('lessonPassed');
  });
  it('translates a tapped word in context', () => {
    const p = buildWordPrompt(ar, 'كلب', 'هذا كلب');
    expect(p).toContain('كلب');
    expect(p).toContain('Hebrew');
  });
});
