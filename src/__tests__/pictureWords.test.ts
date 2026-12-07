import { describe, expect, it } from 'vitest';
import { lastPictureWord } from '../data/pictureWords';

describe('lastPictureWord', () => {
  it('finds the word being taught inside a Hebrew sentence', () => {
    expect(lastPictureWord('יופי! עכשיו נלמד חיה: dog. תגידי dog!')).toEqual({ word: 'dog', emoji: '🐶' });
  });
  it('prefers the last word mentioned', () => {
    expect(lastPictureWord('We said cat, now say: blue')?.word).toBe('blue');
  });
  it('matches whole words only', () => {
    expect(lastPictureWord('category')).toBeNull();
  });
});
