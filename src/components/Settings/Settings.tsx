import { useState, type FC } from 'react';
import clsx from 'clsx';
import { INTERESTS, LEVELS, TUTORS, langInfo } from '../../data/catalog';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { useStrings } from '../../hooks/useStrings';
import { updateProfile } from '../../features/profile/profileSlice';
import { setView } from '../../features/session/sessionSlice';
import { createBackup, restoreBackup } from '../../services/backup';
import { lastConnection } from '../../services/gemini/liveTutor';
import { isAndroidApp } from '../../services/nativeCall';
import { clearAll } from '../../services/storage';
import type { CorrectionStyle, LangCode, Profile, ThinkTime, TurnMode } from '../../types';
import ApiKeyForm from '../ApiKeyForm';
import ExplainToggle from '../ExplainToggle';
import LanguageSelect from '../LanguageSelect';
import UpdateCheck from '../UpdateCheck';
import { removeLearner } from '../../features/profile/profileSlice';
import ReminderSetting from '../ReminderSetting';
import TutorPortrait from '../TutorPortrait';
import Icon from '../Icon';
import ui from '../ui.module.css';
import styles from './Settings.module.css';

const VOICE_ENGINES: [string, 'engineNew' | 'engineStable'][] = [
  ['gemini-3.1-flash-live-preview', 'engineNew'],
  ['gemini-2.5-flash-native-audio-preview-12-2025', 'engineStable'],
];

const APK_URL = 'https://github.com/neriaok/lingo-ai-tutor/releases/latest/download/Lingo.apk';

const Settings: FC = () => {
  const dispatch = useAppDispatch();
  const s = useStrings();
  const profile = useAppSelector((st) => st.profile.data);
  const learners = useAppSelector((st) => st.profile.learners);
  const [draft, setDraft] = useState<Profile>(profile);
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupMsg, setBackupMsg] = useState('');
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const isHe = profile.native === 'he';
  const conn = lastConnection();

  const patch = (p: Partial<Profile>): void => setDraft((d) => ({ ...d, ...p }));

  /** Each target language keeps its own level; a new language starts at A1 with native-language help. */
  const targetPatch = (code: LangCode): Partial<Profile> => {
    if (code === draft.target) return {};
    const levels = { ...draft.levels, [draft.target]: draft.level };
    const known = levels[code];
    return { target: code, accent: undefined, levels, level: known ?? 'A1', ...(known ? {} : { explainMode: 'mixed' as const }) };
  };

  const handleNative = (code: LangCode): void =>
    patch({ native: code, ...(code === draft.target ? targetPatch(code === 'en' ? 'he' : 'en') : {}) });

  const toggleInterest = (id: string): void =>
    patch({ interests: draft.interests.includes(id) ? draft.interests.filter((i) => i !== id) : [...draft.interests, id] });

  const handleSave = (): void => {
    dispatch(updateProfile(draft));
    dispatch(setView('home'));
  };

  const handleCopyBackup = async (): Promise<void> => {
    const text = createBackup();
    try {
      await navigator.clipboard.writeText(text);
      setBackupMsg(s.backupCopied);
    } catch {
      setRestoreOpen(true);
      setRestoreText(text);
      setBackupMsg(s.backupManual);
    }
  };

  const handleRestore = (): void => {
    if (restoreBackup(restoreText)) {
      window.location.reload();
    } else {
      setBackupMsg(s.backupInvalid);
    }
  };

  const handleReset = (): void => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearAll();
    window.location.reload();
  };

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <button type="button" className={ui.iconBtn} aria-label={s.back} onClick={() => dispatch(setView('home'))}>
          <span className={styles.backIcon}><Icon name="back" /></span>
        </button>
        <h1>{s.settings}</h1>
      </header>

      <div className={styles.field}>
        <span className={ui.label}>{s.apiKey}</span>
        <ApiKeyForm initialKey={draft.apiKey} onValid={(apiKey) => { patch({ apiKey }); dispatch(updateProfile({ apiKey })); }} />
      </div>

      <label className={styles.field}>
        <span className={ui.label}>{s.stepName}</span>
        <input className={styles.input} value={draft.name} maxLength={30} onChange={(e) => patch({ name: e.target.value })} />
      </label>

      {learners.length > 0 && (
        <div className={styles.field}>
          <span className={ui.label}>{s.savedLearners}</span>
          <div className={styles.row}>
            {learners.map((l) => (
              <span key={l.id} className={clsx(ui.chip, styles.learnerChip)}>
                {l.name} – {isHe ? langInfo(l.target).he : langInfo(l.target).name}
                <button type="button" className={styles.learnerX} aria-label={s.deleteSession} onClick={() => dispatch(removeLearner(l.id))}>
                  ✕
                </button>
              </span>
            ))}
          </div>
          <small className={styles.hint}>{s.savedLearnersHint}</small>
        </div>
      )}

      <div className={styles.field}>
        <span className={ui.label}>{s.genderLabel}</span>
        <div className={styles.genderRow} role="radiogroup" aria-label={s.genderLabel}>
          {(['male', 'female'] as const).map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={draft.gender === g}
              className={clsx(ui.chip, draft.gender === g && ui.chipOn)}
              onClick={() => patch({ gender: g })}
            >
              {g === 'male' ? s.genderMale : s.genderFemale}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.ageLabel}</span>
        <div className={styles.genderRow} role="radiogroup" aria-label={s.ageLabel}>
          {(['adult', 'child', 'toddler'] as const).map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={(draft.ageGroup ?? 'adult') === a}
              className={clsx(ui.chip, (draft.ageGroup ?? 'adult') === a && ui.chipOn)}
              onClick={() => patch({ ageGroup: a })}
            >
              {a === 'adult' ? s.ageAdult : a === 'child' ? s.ageChild : s.ageToddler}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <LanguageSelect label={s.nativeLang} value={draft.native} isHe={isHe} onChange={handleNative} />
      </div>

      <div className={styles.field}>
        <LanguageSelect
          label={s.targetLang}
          value={draft.target}
          exclude={draft.native}
          isHe={isHe}
          onChange={(code) => patch(targetPatch(code))}
          accent={draft.accent}
          accentLabel={s.accentLabel}
          onAccentChange={(accent) => patch({ accent })}
        />
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.stepLevel}</span>
        <div className={styles.row}>
          {LEVELS.map((lv) => (
            <button key={lv.id} type="button" className={clsx(ui.chip, draft.level === lv.id && ui.chipOn)} onClick={() => patch({ level: lv.id })}>
              {lv.id} · {isHe ? lv.he : lv.en}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.stepInterests}</span>
        <div className={styles.row}>
          {INTERESTS.map((i) => (
            <button key={i.id} type="button" className={clsx(ui.chip, draft.interests.includes(i.id) && ui.chipOn)} onClick={() => toggleInterest(i.id)}>
              {isHe ? i.he : i.en}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.stepTutor}</span>
        <div className={styles.tutors}>
          {TUTORS.map((t) => (
            <button key={t.id} type="button" className={clsx(styles.tutor, draft.tutor === t.id && styles.tutorOn)} onClick={() => patch({ tutor: t.id })}>
              <TutorPortrait tutor={t.id} size={64} className={styles.pick} />
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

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

      <div className={styles.field}>
        <span className={ui.label}>{s.explainLabel}</span>
        <ExplainToggle value={draft.explainMode} native={draft.native} target={draft.target} label={s.explainLabel} onChange={(explainMode) => patch({ explainMode })} />
      </div>

      <div className={styles.field}>
        <span className={ui.label}>{s.turnModeLabel}</span>
        <div className={styles.row}>
          {([['auto', s.turnAuto], ['tap', s.turnTap]] as [TurnMode, string][]).map(([id, label]) => (
            <button key={id} type="button" className={clsx(ui.chip, draft.turnMode === id && ui.chipOn)} onClick={() => patch({ turnMode: id })}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {draft.turnMode === 'auto' && (
        <div className={styles.field}>
          <span className={ui.label}>{s.thinkTimeLabel}</span>
          <div className={styles.row}>
            {([['short', s.thinkShort], ['normal', s.thinkNormal], ['long', s.thinkLong]] as [ThinkTime, string][]).map(([id, label]) => (
              <button key={id} type="button" className={clsx(ui.chip, draft.thinkTime === id && ui.chipOn)} onClick={() => patch({ thinkTime: id })}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <label className={styles.field}>
        <span className={ui.label}>{s.speechRate} · {draft.speechRate.toFixed(2)}×</span>
        <input
          type="range"
          min={0.7}
          max={1.3}
          step={0.05}
          value={draft.speechRate}
          className={styles.range}
          onChange={(e) => patch({ speechRate: Number(e.target.value) })}
        />
      </label>

      <ReminderSetting />

      {isAndroidApp() ? (
        <label className={styles.toggle}>
          <input type="checkbox" checked={draft.backgroundCall} onChange={(e) => patch({ backgroundCall: e.target.checked })} />
          <span>
            {s.backgroundCall}
            <small className={styles.toggleHint}>{s.backgroundCallHint}</small>
          </span>
        </label>
      ) : (
        <div className={styles.field}>
          <span className={ui.label}>{s.backgroundCall}</span>
          <p className={styles.help}>{s.backgroundWebOnly}</p>
          <a className={clsx(ui.btn, ui.ghost)} href={APK_URL} target="_blank" rel="noreferrer">{s.getAndroidApp}</a>
        </div>
      )}

      <label className={styles.toggle}>
        <input type="checkbox" checked={draft.videoAvatar} onChange={(e) => patch({ videoAvatar: e.target.checked })} />
        <span>{s.videoAvatar}</span>
      </label>

      <label className={styles.toggle}>
        <input type="checkbox" checked={draft.tutorInitiative === true} onChange={(e) => patch({ tutorInitiative: e.target.checked })} />
        <span>{s.tutorInitiative}</span>
      </label>

      <label className={styles.toggle}>
        <input type="checkbox" checked={draft.songHints === true} onChange={(e) => patch({ songHints: e.target.checked })} />
        <span>{s.songHints}</span>
      </label>

      <label className={styles.toggle}>
        <input type="checkbox" checked={draft.autoSpeak} onChange={(e) => patch({ autoSpeak: e.target.checked })} />
        <span>{s.autoSpeak}</span>
      </label>

      <div className={styles.field}>
        <span className={ui.label}>{s.voiceEngine}</span>
        <div className={styles.row}>
          {VOICE_ENGINES.map(([id, label]) => (
            <button key={id} type="button" className={clsx(ui.chip, draft.liveModel === id && ui.chipOn)} onClick={() => patch({ liveModel: id })}>
              {s[label]}
            </button>
          ))}
        </div>
        <p className={styles.help}>{s.voiceEngineHint}</p>
      </div>

      <details className={styles.advanced}>
        <summary>{s.advanced}</summary>
        <label className={styles.field}>
          <span className={ui.label}>{s.liveModel}</span>
          <input className={styles.input} dir="ltr" value={draft.liveModel} onChange={(e) => patch({ liveModel: e.target.value.trim() })} />
        </label>
        <label className={styles.field}>
          <span className={ui.label}>{s.textModel}</span>
          <input className={styles.input} dir="ltr" value={draft.textModel} onChange={(e) => patch({ textModel: e.target.value.trim() })} />
        </label>
      </details>

      <div className={styles.field}>
        <span className={ui.label}>{s.backupTitle}</span>
        <p className={styles.help}>{s.backupHelp}</p>
        <div className={styles.row}>
          <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => void handleCopyBackup()}>{s.backupCopy}</button>
          <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => setRestoreOpen((v) => !v)}>{s.backupRestore}</button>
        </div>
        {restoreOpen && (
          <>
            <textarea
              className={styles.backupBox}
              dir="ltr"
              rows={4}
              value={restoreText}
              placeholder={s.backupPaste}
              onChange={(e) => setRestoreText(e.target.value)}
            />
            <button type="button" className={ui.btn} disabled={!restoreText.trim()} onClick={handleRestore}>{s.backupRestoreNow}</button>
          </>
        )}
        {backupMsg && <p className={styles.help}>{backupMsg}</p>}
      </div>

      <div className={styles.actions}>
        <button type="button" className={clsx(ui.btn, ui.pink)} onClick={handleSave}>{s.save}</button>
        <button type="button" className={clsx(ui.btn, ui.ghost, confirmReset && styles.danger)} onClick={handleReset}>
          {confirmReset ? `${s.resetAll}?` : s.resetAll}
        </button>
      </div>

      <UpdateCheck />
      <p className={styles.version} dir="ltr">Lingo · {__APP_VERSION__}</p>
      {conn && (
        <p className={styles.version}>
          {s.lastConn}: <span dir="ltr">{conn.model}</span>
        </p>
      )}
    </div>
  );
};

export default Settings;
