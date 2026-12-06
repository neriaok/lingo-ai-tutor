import { useState, type FC } from 'react';
import clsx from 'clsx';
import { GOALS, INTERESTS, LEVELS, TUTORS, langInfo } from '../../data/catalog';
import LanguageSelect from '../LanguageSelect';
import { getStrings } from '../../data/strings';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { completeOnboarding } from '../../features/profile/profileSlice';
import { startSession } from '../../features/session/sessionSlice';
import type { CorrectionStyle, LangCode, Profile } from '../../types';
import ApiKeyForm from '../ApiKeyForm';
import ExplainToggle from '../ExplainToggle';
import TutorPortrait from '../TutorPortrait';
import ui from '../ui.module.css';
import styles from './Onboarding.module.css';

const STEPS = 8;
const DAILY = [5, 10, 15, 20, 30];

const Onboarding: FC = () => {
  const dispatch = useAppDispatch();
  const initial = useAppSelector((s) => s.profile.data);
  const [draft, setDraft] = useState<Profile>(initial);
  const [step, setStep] = useState(0);
  const [placement, setPlacement] = useState(false);
  const s = getStrings(draft.native);
  const isHe = draft.native === 'he';

  const patch = (p: Partial<Profile>): void => setDraft((d) => ({ ...d, ...p }));

  const handleNative = (code: LangCode): void => {
    patch({ native: code, target: code === draft.target ? (code === 'en' ? 'he' : 'en') : draft.target });
  };

  const toggleInterest = (id: string): void =>
    patch({ interests: draft.interests.includes(id) ? draft.interests.filter((i) => i !== id) : [...draft.interests, id] });

  const canNext =
    (step !== 1 || draft.native !== draft.target) && (step !== 3 || draft.interests.length >= 3);

  const handleFinish = (): void => {
    // Beginners get more time to think before the tutor takes the turn.
    const thinkTime = draft.level === 'A1' || draft.level === 'A2' ? 'long' : draft.thinkTime;
    dispatch(completeOnboarding({ ...draft, thinkTime }));
    dispatch(startSession(placement ? 'placement' : 'free'));
  };

  return (
    <div className={styles.wrap} dir={isHe || langInfo(draft.native).rtl ? 'rtl' : 'ltr'}>
      <div className={styles.progress} aria-hidden="true">
        <span style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
      </div>

      {step === 0 && (
        <section className={styles.hero}>
          <div className={styles.stamp}>
            <TutorPortrait tutor="maya" size={210} className={styles.heroPic} />
          </div>
          <h1 className={styles.brand}>{s.appName}</h1>
          <p className={styles.lead}>{s.tagline}</p>
          <div className={styles.langPick}>
            <LanguageSelect label={s.nativeLang} value={draft.native} isHe={isHe} onChange={handleNative} />
          </div>
        </section>
      )}

      {step === 1 && (
        <section className={styles.step}>
          <h2>{s.stepLangs}</h2>
          <LanguageSelect label={s.nativeLang} value={draft.native} isHe={isHe} onChange={handleNative} />
          <LanguageSelect
            label={s.targetLang}
            value={draft.target}
            exclude={draft.native}
            isHe={isHe}
            onChange={(code) => patch({ target: code, accent: undefined })}
            accent={draft.accent}
            accentLabel={s.accentLabel}
            onAccentChange={(accent) => patch({ accent })}
          />
        </section>
      )}

      {step === 2 && (
        <section className={styles.step}>
          <h2>{s.stepLevel}</h2>
          <div className={styles.levels}>
            {LEVELS.map((lv) => (
              <button
                key={lv.id}
                type="button"
                className={clsx(styles.level, !placement && draft.level === lv.id && styles.bigOn)}
                onClick={() => { patch({ level: lv.id }); setPlacement(false); }}
              >
                <b>{lv.id}</b>
                <span>
                  <strong>{isHe ? lv.he : lv.en}</strong>
                  <small>{isHe ? lv.heDesc : lv.enDesc}</small>
                </span>
              </button>
            ))}
          </div>
          <button type="button" className={clsx(styles.placement, placement && styles.bigOn)} onClick={() => setPlacement(true)}>
            {s.notSure}
          </button>
        </section>
      )}

      {step === 3 && (
        <section className={styles.step}>
          <h2>{s.stepInterests}</h2>
          <p className={ui.label}>{s.interestsHint} · {draft.interests.length}</p>
          <div className={styles.row}>
            {INTERESTS.map((i) => (
              <button key={i.id} type="button" className={clsx(ui.chip, draft.interests.includes(i.id) && ui.chipOn)} onClick={() => toggleInterest(i.id)}>
                {isHe ? i.he : i.en}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className={styles.step}>
          <h2>{s.stepGoal}</h2>
          <div className={styles.row}>
            {GOALS.map((g) => (
              <button key={g.id} type="button" className={clsx(ui.chip, draft.goal === g.id && ui.chipOn)} onClick={() => patch({ goal: g.id })}>
                {isHe ? g.he : g.en}
              </button>
            ))}
          </div>
          <p className={ui.label}>{s.correction}</p>
          <div className={styles.stack}>
            {([['instant', s.corrInstant], ['gentle', s.corrGentle], ['none', s.corrNone]] as [CorrectionStyle, string][]).map(([id, label]) => (
              <button key={id} type="button" className={clsx(styles.bigOption, styles.wide, draft.correction === id && styles.bigOn)} onClick={() => patch({ correction: id })}>
                {label}
              </button>
            ))}
          </div>
          <p className={ui.label}>{s.explainLabel}</p>
          <div className={styles.explain}>
            <ExplainToggle value={draft.explainMode} native={draft.native} target={draft.target} label={s.explainLabel} onChange={(explainMode) => patch({ explainMode })} />
          </div>
          <p className={ui.label}>{s.daily}</p>
          <div className={styles.row}>
            {DAILY.map((m) => (
              <button key={m} type="button" className={clsx(ui.chip, draft.dailyMinutes === m && ui.chipOn)} onClick={() => patch({ dailyMinutes: m })}>
                {m} {s.minutes}
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 5 && (
        <section className={styles.step}>
          <h2>{s.stepTutor}</h2>
          <div className={styles.tutors}>
            {TUTORS.map((t) => (
              <button key={t.id} type="button" className={clsx(styles.tutor, draft.tutor === t.id && styles.bigOn)} onClick={() => patch({ tutor: t.id })}>
                <TutorPortrait tutor={t.id} size={110} mood={draft.tutor === t.id ? 'encouraging' : 'happy'} className={styles.pick} />
                <strong>{t.name}</strong>
                <small>{isHe ? t.he : t.en}</small>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 6 && (
        <section className={styles.step}>
          <div className={styles.stampSmall}>
            <TutorPortrait tutor={draft.tutor} size={150} mood="encouraging" className={styles.pickBig} />
          </div>
          <h2>{s.stepName}</h2>
          <input
            className={styles.input}
            value={draft.name}
            maxLength={30}
            placeholder={s.namePlaceholder}
            onChange={(e) => patch({ name: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && setStep(7)}
          />
          <p className={ui.label}>{s.genderLabel}</p>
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
          <p className={ui.label}>{s.ageLabel}</p>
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
        </section>
      )}

      {step === 7 && (
        <section className={styles.step}>
          <h2>{s.stepKey}</h2>
          <ApiKeyForm initialKey={draft.apiKey} onValid={(apiKey) => patch({ apiKey })} />
        </section>
      )}

      <footer className={styles.footer}>
        {step > 0 && (
          <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => setStep(step - 1)}>
            {s.back}
          </button>
        )}
        {step < STEPS - 1 ? (
          <button type="button" className={clsx(ui.btn, styles.grow)} disabled={!canNext} onClick={() => setStep(step + 1)}>
            {step === 0 ? s.start : s.next}
          </button>
        ) : (
          <button type="button" className={clsx(ui.btn, ui.pink, styles.grow)} onClick={handleFinish}>
            {s.finish}
          </button>
        )}
      </footer>
    </div>
  );
};

export default Onboarding;
