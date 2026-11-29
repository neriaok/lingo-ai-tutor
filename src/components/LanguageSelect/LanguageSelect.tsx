import type { FC } from 'react';
import { LANGUAGES, langInfo } from '../../data/catalog';
import type { LangCode } from '../../types';
import styles from './LanguageSelect.module.css';

interface LanguageSelectProps {
  label: string;
  value: LangCode;
  isHe: boolean;
  onChange: (code: LangCode) => void;
  /** A language to leave out (e.g. the native one when picking what to learn). */
  exclude?: LangCode;
  /** Pronunciation variant of the selected language, if it has any. */
  accent?: string;
  accentLabel?: string;
  onAccentChange?: (speech: string) => void;
}

/** Compact dropdown for picking a language (and its accent) instead of a long row of chips. */
const LanguageSelect: FC<LanguageSelectProps> = ({ label, value, isHe, onChange, exclude, accent, accentLabel, onAccentChange }) => {
  const options = LANGUAGES.filter((l) => l.code !== exclude);
  const accents = onAccentChange ? langInfo(value).accents : undefined;
  const isLang = (v: string): v is LangCode => options.some((l) => l.code === v);

  return (
    <div className={styles.wrap}>
      <label className={styles.field}>
        <span className={styles.label}>{label}</span>
        <select
          className={styles.select}
          value={value}
          onChange={(e) => {
            if (isLang(e.target.value)) onChange(e.target.value);
          }}
        >
          {options.map((l) => (
            <option key={l.code} value={l.code}>
              {isHe ? l.he : l.name}
              {l.own !== l.he && l.own !== l.name ? ` · ${l.own}` : ''}
            </option>
          ))}
        </select>
      </label>
      {accents && accents.length > 1 && (
        <label className={styles.field}>
          <span className={styles.label}>{accentLabel}</span>
          <select className={styles.select} value={accent ?? accents[0].speech} onChange={(e) => onAccentChange?.(e.target.value)}>
            {accents.map((a) => (
              <option key={a.speech} value={a.speech}>
                {isHe ? a.he : a.en}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
};

export default LanguageSelect;
