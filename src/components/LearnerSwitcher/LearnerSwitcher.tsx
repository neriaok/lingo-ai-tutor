import type { FC } from 'react';
import { langInfo } from '../../data/catalog';
import { learnerId, switchLearner } from '../../features/profile/profileSlice';
import { setView } from '../../features/session/sessionSlice';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { useStrings } from '../../hooks/useStrings';
import styles from './LearnerSwitcher.module.css';

const NEW = '__new__';

/** "Who's learning?" — pick a saved person + language instead of re-entering details. */
const LearnerSwitcher: FC = () => {
  const dispatch = useAppDispatch();
  const s = useStrings();
  const profile = useAppSelector((st) => st.profile.data);
  const learners = useAppSelector((st) => st.profile.learners);
  const isHe = profile.native === 'he';
  const current = learnerId(profile);
  if (learners.length === 0) return null;

  return (
    <label className={styles.wrap}>
      <span className={styles.label}>{s.whoIsLearning}</span>
      <select
        className={styles.select}
        value={learners.some((l) => l.id === current) ? current : ''}
        onChange={(e) => {
          if (e.target.value === NEW) dispatch(setView('settings'));
          else if (e.target.value) dispatch(switchLearner(e.target.value));
        }}
      >
        {!learners.some((l) => l.id === current) && <option value="">—</option>}
        {learners.map((l) => (
          <option key={l.id} value={l.id}>
            {l.name} – {isHe ? langInfo(l.target).he : langInfo(l.target).name}
          </option>
        ))}
        <option value={NEW}>{s.newLearner}</option>
      </select>
    </label>
  );
};

export default LearnerSwitcher;
