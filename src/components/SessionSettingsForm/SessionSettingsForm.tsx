import { useState, type FC } from 'react';
import clsx from 'clsx';
import { LEVELS, langInfo } from '../../data/catalog';
import { useStrings } from '../../hooks/useStrings';
import type { CorrectionStyle, LangCode, Level, SessionSettings } from '../../types';
import ui from '../ui.module.css';
import styles from './SessionSettingsForm.module.css';

interface SessionSettingsFormProps {
  initial: SessionSettings;
  target: LangCode;
  isHe: boolean;
  onSave: (settings: SessionSettings) => void;
  onCancel: () => void;
}

/** Edit who the learner is in one saved conversation (name, gender, level, accent, corrections). */
const SessionSettingsForm: FC<SessionSettingsFormProps> = ({ initial, target, isHe, onSave, onCancel }) => {
  const s = useStrings();
  const [draft, setDraft] = useState<SessionSettings>(initial);
  const patch = (p: Partial<SessionSettings>): void => setDraft((d) => ({ ...d, ...p }));
  const accents = langInfo(target).accents;
  const isLevel = (v: string): v is Level => LEVELS.some((l) => l.id === v);

  return (
    <div className={styles.form}>
      <strong className={styles.title}>{s.editSessionSettings}</strong>

      <label className={styles.field}>
        <span className={ui.label}>{s.stepName}</span>
        <input className={styles.input} value={draft.name} maxLength={30} onChange={(e) => patch({ name: e.target.value })} />
      </label>

      <div className={styles.field}>
        <span className={ui.label}>{s.genderLabel}</span>
        <div className={styles.row}>
          {(['male', 'female'] as const).map((g) => (
            <button key={g} type="button" className={clsx(ui.chip, draft.gender === g && ui.chipOn)} onClick={() => patch({ gender: g })}>
              {g === 'male' ? s.genderMale : s.genderFemale}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.ageLabel}</span>
        <div className={styles.row}>
          {(['adult', 'child', 'toddler'] as const).map((a) => (
            <button key={a} type="button" className={clsx(ui.chip, (draft.ageGroup ?? 'adult') === a && ui.chipOn)} onClick={() => patch({ ageGroup: a })}>
              {a === 'adult' ? s.ageAdult : a === 'child' ? s.ageChild : s.ageToddler}
            </button>
          ))}
        </div>
      </div>

      <label className={styles.field}>
        <span className={ui.label}>{s.stepLevel}</span>
        <select
          className={styles.input}
          value={draft.level}
          onChange={(e) => {
            if (isLevel(e.target.value)) patch({ level: e.target.value });
          }}
        >
          {LEVELS.map((lv) => (
            <option key={lv.id} value={lv.id}>
              {lv.id} · {isHe ? lv.he : lv.en}
            </option>
          ))}
        </select>
      </label>

      {accents && accents.length > 1 && (
        <label className={styles.field}>
          <span className={ui.label}>{s.accentLabel}</span>
          <select className={styles.input} value={draft.accent ?? accents[0].speech} onChange={(e) => patch({ accent: e.target.value })}>
            {accents.map((a) => (
              <option key={a.speech} value={a.speech}>
                {isHe ? a.he : a.en}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className={styles.field}>
        <span className={ui.label}>{s.correction}</span>
        <div className={styles.row}>
          {([['instant', s.corrInstant], ['gentle', s.corrGentle], ['none', s.corrNone]] as [CorrectionStyle, string][]).map(([id, label]) => (
            <button key={id} type="button" className={clsx(ui.chip, draft.correction === id && ui.chipOn)} onClick={() => patch({ correction: id })}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.row}>
        <button type="button" className={clsx(ui.btn, ui.pink)} onClick={() => onSave(draft)}>
          {s.save}
        </button>
        <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={onCancel}>
          {s.cancelSelect}
        </button>
      </div>
    </div>
  );
};

export default SessionSettingsForm;
