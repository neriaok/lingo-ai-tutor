import { describe, expect, it } from 'vitest';
import { cleanTranscript } from '../services/gemini/transcript';

describe('cleanTranscript', () => {
  it('collapses a looping phrase', () => {
    expect(cleanTranscript(`${'What is '.repeat(40)}your name?`)).toBe('What is your name?');
  });
  it('collapses a repeated single word', () => {
    expect(cleanTranscript('I I I I I like it')).toBe('I like it');
  });
  it('keeps natural repetition', () => {
    expect(cleanTranscript('very very good, no no')).toBe('very very good, no no');
  });
  it('caps very long text', () => {
    const long = Array.from({ length: 400 }, (_, k) => `w${k}`).join(' ');
    expect(cleanTranscript(long, 100).length).toBeLessThanOrEqual(101);
  });
});

import { endsWithAnnouncement } from '../services/gemini/liveTutor';

describe('endsWithAnnouncement', () => {
  it('spots a set-up with nothing after it', () => {
    expect(endsWithAnnouncement("Great job! Now let's try a sentence.")).toBe(true);
    expect(endsWithAnnouncement('Translate this:')).toBe(true);
    expect(endsWithAnnouncement('מעולה! בוא נגיד משפט')).toBe(true);
  });
  it('ignores turns that include the sentence', () => {
    expect(endsWithAnnouncement("Let's try a sentence: I like coffee. Can you say it?")).toBe(false);
    expect(endsWithAnnouncement('How was your day?')).toBe(false);
  });
});
