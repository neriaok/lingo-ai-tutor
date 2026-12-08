import type { FC } from 'react';
import clsx from 'clsx';
import { PATH_UNITS, SCENARIOS, langInfo, levelIndex, tutorInfo } from '../../data/catalog';
import { learnerId } from '../../features/profile/profileSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { useStrings } from '../../hooks/useStrings';
import { dayKey } from '../../features/progress/progressSlice';
import { dismissPendingSummary, openPendingSummary, resumeSession, setView, startSession } from '../../features/session/sessionSlice';
import TutorPortrait from '../TutorPortrait';
import Avatar from '../Avatar';
import { useContinueSession } from '../../hooks/useContinueSession';
import Icon from '../Icon';
import LearnerSwitcher from '../LearnerSwitcher';
import ui from '../ui.module.css';
import styles from './Home.module.css';

const Home: FC = () => {
  const dispatch = useAppDispatch();
  const s = useStrings();
  const profile = useAppSelector((st) => st.profile.data);
  const { xp, streak, cards, minutesByDay } = useAppSelector((st) => st.progress);
  const sessions = useAppSelector((st) => st.history.sessions);
  const topics = sessions.filter((x) => x.topic);
  const pending = useAppSelector((st) => st.session.pendingSummary);
  const pathUnits = useAppSelector((st) => st.progress.pathUnit);
  const unit = pathUnits?.[learnerId(profile)] ?? 0;
  const stickers = useAppSelector((st) => st.progress.stickers?.[learnerId(profile)]) ?? [];
  const isKid = (profile.ageGroup ?? 'adult') !== 'adult';
  const showPath = profile.level === 'A1' || profile.level === 'A2' || (profile.ageGroup ?? 'adult') !== 'adult';
  const continueSession = useContinueSession();
  // Offer to pick up a call with the current tutor that was cut off in the last 24 hours.
  const unfinished = sessions.find(
    (x) => !x.summary && !x.ended && x.target === profile.target && x.tutor === profile.tutor && Date.now() - x.updatedAt < 86_400_000 && x.messages.some((m) => m.role === 'user'),
  );
  const isHe = profile.native === 'he';
  const tutor = tutorInfo(profile.tutor);
  const target = langInfo(profile.target);
  const myCards = cards.filter((c) => c.lang === profile.target);
  const due = myCards.filter((c) => c.due <= Date.now()).length;
  const today = minutesByDay[dayKey()] ?? 0;
  const pct = Math.min(100, Math.round((today / profile.dailyMinutes) * 100));

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div>
          <p className={ui.label}>
            {isHe ? target.he : target.name} · {profile.level}
          </p>
          <h1 className={styles.hello}>
            {s.hello}{profile.name ? `, ${profile.name}` : ''}
          </h1>
        </div>
        <button type="button" className={ui.iconBtn} aria-label={s.settings} onClick={() => dispatch(setView('settings'))}>
          <Icon name="gear" />
        </button>
      </header>

      <LearnerSwitcher />

      {isKid && (
        <section className={clsx(ui.card, styles.album)}>
          <div className={styles.pathHead}>
            <strong>🌟 {s.stickerAlbum}</strong>
            <small>{stickers.length}</small>
          </div>
          {stickers.length ? (
            <div className={styles.stickers}>
              {stickers.map((em) => (
                <span key={em} className={styles.sticker}>{em}</span>
              ))}
            </div>
          ) : (
            <p className={styles.albumHint}>{s.stickerHint}</p>
          )}
        </section>
      )}

      {showPath && (
        <section className={clsx(ui.card, styles.path)}>
          <div className={styles.pathHead}>
            <strong>🗺️ {s.myPath}</strong>
            <small>
              {Math.min(unit, PATH_UNITS.length)}/{PATH_UNITS.length}
            </small>
          </div>
          <div className={styles.pathBar} aria-hidden="true">
            {PATH_UNITS.map((u, i) => (
              <span key={u.en} className={clsx(styles.pathDot, i < unit && styles.pathDone, i === unit && styles.pathNow)} />
            ))}
          </div>
          {unit < PATH_UNITS.length ? (
            <button type="button" className={clsx(ui.btn, ui.pink)} onClick={() => dispatch(startSession(`path:${unit}`))}>
              {s.unitLabel(unit + 1)}: {isHe ? PATH_UNITS[unit].he : PATH_UNITS[unit].en}
            </button>
          ) : (
            <p className={styles.pathDoneText}>{s.pathComplete}</p>
          )}
          <select
            className={styles.pathPick}
            value=""
            aria-label={s.pickUnit}
            onChange={(e) => e.target.value && dispatch(startSession(`path:${e.target.value}`))}
          >
            <option value="">{s.pickUnit}</option>
            {PATH_UNITS.map((u, i) => (
              <option key={u.en} value={i}>
                {i < unit ? '✓ ' : ''}
                {s.unitLabel(i + 1)}: {isHe ? u.he : u.en}
              </option>
            ))}
          </select>
        </section>
      )}

      <section className={styles.hero}>
        <div className={styles.portrait}>
          <TutorPortrait tutor={profile.tutor} size={170} mood="encouraging" className={styles.homeVideo} />
        </div>
        <div className={styles.heroText}>
          <div className={styles.stats}>
            <span><Icon name="flame" size={18} /> <b>{streak}</b> {s.streak}</span>
            <span><Icon name="star" size={18} /> <b>{xp}</b> {s.xp}</span>
            <span><Icon name="cards" size={18} /> <b>{myCards.length}</b> {s.words}</span>
          </div>
          <div className={styles.goal}>
            <div className={styles.goalTop}>
              <span>{s.todayGoal}</span>
              <b>{Math.round(today)}/{profile.dailyMinutes} {s.minutes}</b>
            </div>
            <div className={styles.bar}><span style={{ width: `${pct}%` }} /></div>
          </div>
          <button type="button" className={clsx(ui.btn, ui.pink)} onClick={() => dispatch(startSession('free'))}>
            <Icon name="phone" size={20} /> {s.callTutor}{tutor.name}
          </button>
        </div>
      </section>

      {pending && (
        <div className={clsx(ui.card, styles.summaryCard)} role="status" aria-live="polite">
          <button
            type="button"
            className={styles.summaryOpen}
            onClick={() => dispatch(openPendingSummary())}
            disabled={pending.status !== 'ready'}
          >
            <Avatar tutor={pending.tutor} size={44} />
            <span className={styles.reviewText}>
              <strong>📝 {s.summaryWith}{tutorInfo(pending.tutor).name}</strong>
              <small>
                {pending.minutes} {s.minutesShort}
                {pending.newWords > 0 ? ` · ${pending.newWords} ${s.newWordsShort}` : ''} ·{' '}
                {pending.status === 'loading' ? s.preparingSummary : pending.status === 'failed' ? s.summaryFailed : s.tapToView}
              </small>
            </span>
            {pending.status === 'ready' && pending.summary && <span className={styles.badge}>{pending.summary.score}</span>}
            {pending.status === 'loading' && <span className={styles.spinner} aria-hidden="true" />}
          </button>
          <button type="button" className={styles.summaryClose} onClick={() => dispatch(dismissPendingSummary())} aria-label={s.closeChat}>
            ✕
          </button>
        </div>
      )}

      {unfinished && (
        <button type="button" className={styles.resume} onClick={() => dispatch(resumeSession(unfinished))}>
          <Icon name="phone" />
          <span>
            <strong>{s.continueWith}{tutorInfo(unfinished.tutor).name}</strong>
            <small dir="auto">{unfinished.messages[unfinished.messages.length - 1]?.text.slice(0, 70)}…</small>
          </span>
        </button>
      )}

      {topics.length > 0 && (
        <section className={styles.topics}>
          <h2 className={styles.sectionTitle}>{s.myTopics}</h2>
          {topics.map((x) => (
            <button key={x.id} type="button" className={clsx(ui.card, styles.topic)} onClick={() => continueSession(x)}>
              <Avatar tutor={x.tutor} size={44} />
              <span className={styles.reviewText}>
                <strong dir="auto">📌 {x.topic}</strong>
                <small>
                  {tutorInfo(x.tutor).name} · {isHe ? langInfo(x.target).he : langInfo(x.target).name}
                </small>
              </span>
              <Icon name="phone" size={20} />
            </button>
          ))}
        </section>
      )}

      <button type="button" className={clsx(ui.card, styles.review)} onClick={() => dispatch(setView('vocab'))}>
        <span className={styles.reviewIcon}><Icon name="cards" /></span>
        <span className={styles.reviewText}>
          <strong>{s.review}</strong>
          <small>{due} {s.dueNow} · {myCards.length} {s.totalWords}</small>
        </span>
        {due > 0 && <span className={styles.badge}>{due}</span>}
      </button>

      <button type="button" className={clsx(ui.card, styles.review)} onClick={() => dispatch(setView('history'))}>
        <span className={clsx(styles.reviewIcon, styles.historyIcon)}><Icon name="chat" /></span>
        <span className={styles.reviewText}>
          <strong>{s.history}</strong>
          <small>{sessions.length}</small>
        </span>
      </button>

      <h2 className={styles.sectionTitle}>{s.pickScenario}</h2>
      <div className={styles.grid}>
        {SCENARIOS.slice(1).filter((sc) => (sc.id !== 'words' && sc.id !== 'drill') || myCards.length >= 3).map((sc) => {
          const locked = !!sc.minLevel && levelIndex(profile.level) < levelIndex(sc.minLevel);
          return (
            <button
              key={sc.id}
              type="button"
              className={clsx(styles.scenario, sc.id === 'placement' && styles.placement)}
              onClick={() => dispatch(startSession(sc.id))}
            >
              <span className={styles.scIcon}><Icon name={sc.icon} /></span>
              <strong>{sc.title[isHe ? 'he' : 'en']}</strong>
              {locked && <small>{sc.minLevel}+</small>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
