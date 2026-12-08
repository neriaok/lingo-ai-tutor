import { useState, type FC } from 'react';
import clsx from 'clsx';
import { useTranslateWordMutation } from '../../features/ai/aiApi';
import { useStrings } from '../../hooks/useStrings';
import type { NewWord, Profile } from '../../types';
import styles from './TappableCaption.module.css';

interface TappableCaptionProps {
  text: string;
  profile: Profile;
  rtl: boolean;
  className?: string;
  savedWords: string[];
  onSpeak: (word: string) => void;
  onSave: (word: NewWord) => void;
}

/** Splits into word / non-word runs; letters in any script count as a word. */
const TOKEN = /(\p{L}[\p{L}\p{M}'’-]*)/u;

const TappableCaption: FC<TappableCaptionProps> = ({ text, profile, rtl, className, savedWords, onSpeak, onSave }) => {
  const s = useStrings();
  const [translate, { isLoading }] = useTranslateWordMutation();
  const [picked, setPicked] = useState<{ index: number; word: string } | null>(null);
  const [cache, setCache] = useState<Record<string, NewWord | 'error'>>({});

  const parts = text.split(TOKEN);
  const key = picked?.word.toLowerCase() ?? '';
  const info = key ? cache[key] : undefined;

  const handlePick = (index: number, word: string): void => {
    if (picked?.index === index) {
      setPicked(null);
      return;
    }
    setPicked({ index, word });
    const k = word.toLowerCase();
    if (cache[k]) return;
    void translate({ profile, word, context: text }).then((res) => {
      setCache((c) => ({ ...c, [k]: 'data' in res && res.data ? res.data : 'error' }));
    });
  };

  const saved = info && info !== 'error' && savedWords.includes(info.word.toLowerCase());

  return (
    <div className={styles.wrap}>
      <p className={className} dir={rtl ? 'rtl' : 'ltr'}>
        {parts.map((part, i) =>
          i % 2 === 1 ? (
            <button
              key={i}
              type="button"
              className={clsx(styles.word, picked?.index === i && styles.active)}
              onClick={() => handlePick(i, part)}
            >
              {part}
            </button>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </p>
      {picked && (
        <div className={styles.tip} role="status">
          <strong dir={rtl ? 'rtl' : 'ltr'}>{info && info !== 'error' ? info.word : picked.word}</strong>
          <span className={styles.meaning}>
            {info === 'error' ? s.wordTipError : info ? info.meaning : isLoading ? '…' : ''}
          </span>
          <button type="button" className={styles.act} aria-label={s.speakWord} onClick={() => onSpeak(info && info !== 'error' ? info.word : picked.word)}>
            🔊
          </button>
          {info && info !== 'error' && (
            <button type="button" className={styles.act} disabled={saved} aria-label={s.saveWord} onClick={() => onSave(info)}>
              {saved ? '✓' : '＋'}
            </button>
          )}
          <button type="button" className={styles.act} aria-label={s.closeChat} onClick={() => setPicked(null)}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default TappableCaption;
