import { useState, type FC } from 'react';
import clsx from 'clsx';
import { SCENARIOS, TUTORS, langInfo, tutorInfo } from '../../data/catalog';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { useStrings } from '../../hooks/useStrings';
import { removeSession, removeSessions, setSessionSettings, setTopic } from '../../features/history/historySlice';
import { setView } from '../../features/session/sessionSlice';
import { useContinueSession } from '../../hooks/useContinueSession';
import SessionSettingsForm from '../SessionSettingsForm';
import type { LangCode, TutorId } from '../../types';
import Avatar from '../Avatar';
import Icon from '../Icon';
import ui from '../ui.module.css';
import styles from './History.module.css';

const History: FC = () => {
  const dispatch = useAppDispatch();
  const s = useStrings();
  const profile = useAppSelector((st) => st.profile.data);
  const native = profile.native;
  const allSessions = useAppSelector((st) => st.history.sessions);
  // Default view: the language you're learning now, all tutors.
  const langsInHistory = [...new Set(allSessions.map((x) => x.target))];
  const [langFilter, setLangFilter] = useState<LangCode | 'all'>(langsInHistory.includes(profile.target) ? profile.target : 'all');
  const [tutorFilter, setTutorFilter] = useState<TutorId | 'all'>('all');
  const sessions = allSessions.filter(
    (x) => (langFilter === 'all' || x.target === langFilter) && (tutorFilter === 'all' || x.tutor === tutorFilter),
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const isHe = native === 'he';

  const dayLabel = (t: number): string => {
    const d = new Date(t);
    const today = new Date();
    const y = new Date(Date.now() - 86_400_000);
    const same = (a: Date, b: Date): boolean => a.toDateString() === b.toDateString();
    const time = d.toLocaleTimeString(isHe ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    if (same(d, today)) return `${s.today} · ${time}`;
    if (same(d, y)) return `${s.yesterday} · ${time}`;
    return `${d.toLocaleDateString(isHe ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short' })} · ${time}`;
  };

  const handleContinue = useContinueSession();
  const [topicDraft, setTopicDraft] = useState<{ id: string; name: string } | null>(null);
  const [editingSettings, setEditingSettings] = useState<string | null>(null);

  const handleSaveTopic = (): void => {
    if (!topicDraft?.name.trim()) return;
    dispatch(setTopic({ id: topicDraft.id, topic: topicDraft.name }));
    setTopicDraft(null);
  };

  const toggleSelecting = (): void => {
    setSelecting((v) => !v);
    setSelected(new Set());
    setConfirming(false);
    setOpenId(null);
  };

  const toggleOne = (id: string): void => {
    setConfirming(false);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected = sessions.length > 0 && selected.size === sessions.length;
  const handleSelectAll = (): void => {
    setConfirming(false);
    setSelected(allSelected ? new Set() : new Set(sessions.map((x) => x.id)));
  };

  // Two taps to delete: the first arms the button, the second deletes.
  const handleDeleteSelected = (): void => {
    if (selected.size === 0) return;
    if (!confirming) {
      setConfirming(true);
      return;
    }
    dispatch(removeSessions([...selected]));
    setSelected(new Set());
    setConfirming(false);
    setSelecting(false);
  };

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <button type="button" className={ui.iconBtn} aria-label={s.back} onClick={() => dispatch(setView('home'))}>
          <span className={styles.flip}><Icon name="back" /></span>
        </button>
        <h1>{s.history}</h1>
        {sessions.length > 0 && (
          <button type="button" className={clsx(ui.btn, ui.ghost, styles.selectBtn)} onClick={toggleSelecting}>
            {selecting ? s.cancelSelect : s.selectSessions}
          </button>
        )}
      </header>

      {selecting && (
        <div className={styles.selectBar}>
          <span>{s.nSelected(selected.size)}</span>
          <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={handleSelectAll}>
            {allSelected ? s.clearSelection : s.selectAll}
          </button>
          <button
            type="button"
            className={clsx(ui.btn, ui.pink, confirming && styles.armed)}
            onClick={handleDeleteSelected}
            disabled={selected.size === 0}
          >
            <Icon name="trash" size={18} /> {confirming ? s.confirmDeleteSelected(selected.size) : s.deleteSelected(selected.size)}
          </button>
        </div>
      )}

      {allSessions.length > 0 && (
        <div className={styles.filters}>
          <select
            className={styles.filter}
            value={langFilter}
            aria-label={s.filterLang}
            onChange={(e) => {
              const v = e.target.value;
              setLangFilter(v === 'all' ? 'all' : (langsInHistory.find((l) => l === v) ?? 'all'));
              setSelected(new Set());
            }}
          >
            <option value="all">{s.allLanguages}</option>
            {langsInHistory.map((l) => (
              <option key={l} value={l}>{isHe ? langInfo(l).he : langInfo(l).name}</option>
            ))}
          </select>
          <select
            className={styles.filter}
            value={tutorFilter}
            aria-label={s.filterTutor}
            onChange={(e) => {
              const v = e.target.value;
              setTutorFilter(v === 'all' ? 'all' : (TUTORS.find((t) => t.id === v)?.id ?? 'all'));
              setSelected(new Set());
            }}
          >
            <option value="all">{s.allTutors}</option>
            {TUTORS.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      )}

      {sessions.length === 0 && <p className={clsx(ui.card, styles.empty)}>{allSessions.length ? s.noHistoryFiltered : s.noHistory}</p>}

      <ul className={styles.list}>
        {sessions.map((x) => {
          const sc = SCENARIOS.find((v) => v.id === x.scenarioId) ?? SCENARIOS[0];
          const turns = x.messages.filter((m) => m.role === 'user').length;
          const open = openId === x.id;
          const tRtl = langInfo(x.target).rtl;
          return (
            <li key={x.id} className={clsx(ui.card, styles.item, selecting && selected.has(x.id) && styles.picked)}>
              <button
                type="button"
                className={styles.row}
                onClick={() => (selecting ? toggleOne(x.id) : setOpenId(open ? null : x.id))}
                aria-expanded={selecting ? undefined : open}
                aria-pressed={selecting ? selected.has(x.id) : undefined}
              >
                {selecting && (
                  <span className={clsx(styles.check, selected.has(x.id) && styles.checkOn)} aria-hidden="true">
                    {selected.has(x.id) && <Icon name="check" size={16} />}
                  </span>
                )}
                <Avatar tutor={x.tutor} size={54} />
                <span className={styles.meta}>
                  <strong>{x.topic ? `📌 ${x.topic}` : sc.title[isHe ? 'he' : 'en']} · {tutorInfo(x.tutor).name}</strong>
                  <small>{dayLabel(x.updatedAt)} · {turns} {s.turns} · {langFilter === 'all' ? `${isHe ? langInfo(x.target).he : langInfo(x.target).name} ` : ''}{x.level}</small>
                </span>
                {x.summary ? (
                  <span className={styles.score}>{x.summary.score}</span>
                ) : (
                  <span className={styles.tag}>{s.unfinished}</span>
                )}
              </button>
              {open && !selecting && (
                <div className={styles.detail}>
                  {x.summary?.headline && <p className={styles.headline}>{x.summary.headline}</p>}
                  <div className={styles.transcript}>
                    {x.messages.map((m) => (
                      <p key={m.id} className={m.role === 'user' ? styles.me : styles.tutor} dir={m.role === 'user' ? 'auto' : tRtl ? 'rtl' : 'ltr'}>
                        {m.text}
                      </p>
                    ))}
                  </div>
                  {topicDraft?.id === x.id ? (
                    <div className={styles.topicForm}>
                      <input
                        className={styles.topicInput}
                        value={topicDraft.name}
                        maxLength={60}
                        autoFocus
                        placeholder={s.topicPlaceholder}
                        onChange={(e) => setTopicDraft({ id: x.id, name: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveTopic()}
                      />
                      <button type="button" className={clsx(ui.btn, ui.pink)} onClick={handleSaveTopic} disabled={!topicDraft.name.trim()}>
                        {s.save}
                      </button>
                    </div>
                  ) : x.topic ? (
                    <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => dispatch(setTopic({ id: x.id, topic: null }))}>
                      {s.unpinTopic}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={clsx(ui.btn, ui.ghost)}
                      onClick={() => setTopicDraft({ id: x.id, name: x.summary?.headline?.slice(0, 40) ?? sc.title[isHe ? 'he' : 'en'] })}
                    >
                      {s.pinTopic}
                    </button>
                  )}
                  {editingSettings === x.id ? (
                    <SessionSettingsForm
                      initial={
                        x.settings ?? { name: profile.name, gender: profile.gender, ageGroup: profile.ageGroup, level: x.level, accent: profile.accent, correction: profile.correction }
                      }
                      target={x.target}
                      isHe={isHe}
                      onSave={(settings) => {
                        dispatch(setSessionSettings({ id: x.id, settings }));
                        setEditingSettings(null);
                      }}
                      onCancel={() => setEditingSettings(null)}
                    />
                  ) : (
                    <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => setEditingSettings(x.id)}>
                      ⚙️ {s.editSessionSettings}
                      {x.settings?.name ? ` · ${x.settings.name}` : ''}
                    </button>
                  )}
                  <div className={styles.actions}>
                    <button type="button" className={clsx(ui.btn, ui.pink)} onClick={() => handleContinue(x)}>
                      <Icon name="phone" size={18} /> {s.continueCall}
                    </button>
                    <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => dispatch(removeSession(x.id))}>
                      <Icon name="trash" size={18} /> {s.deleteSession}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default History;
