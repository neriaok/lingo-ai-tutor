import { useState, type FC } from 'react';
import clsx from 'clsx';
import { useStrings } from '../../hooks/useStrings';
import { fetchRemoteVersion } from '../../services/updater';
import { RUN_UPDATE_EVENT } from '../UpdatePrompt/UpdatePrompt';
import ui from '../ui.module.css';
import styles from './UpdateCheck.module.css';

type Status = 'idle' | 'checking' | 'latest' | 'available' | 'error';

/** Manual "check for updates" for when the automatic prompt doesn't show up. */
const UpdateCheck: FC = () => {
  const s = useStrings();
  const [status, setStatus] = useState<Status>('idle');
  const [remote, setRemote] = useState('');

  const handleCheck = async (): Promise<void> => {
    setStatus('checking');
    const v = await fetchRemoteVersion();
    if (!v) {
      setStatus('error');
      return;
    }
    setRemote(v.commit);
    setStatus(v.commit !== __APP_COMMIT__ ? 'available' : 'latest');
  };

  const handleUpdate = (): void => {
    window.dispatchEvent(new CustomEvent(RUN_UPDATE_EVENT, { detail: remote }));
  };

  return (
    <div className={styles.wrap}>
      {status === 'available' ? (
        <button type="button" className={clsx(ui.btn, ui.pink)} onClick={handleUpdate}>
          {s.updateNow}
        </button>
      ) : (
        <button type="button" className={clsx(ui.btn, ui.ghost)} onClick={() => void handleCheck()} disabled={status === 'checking'}>
          {status === 'checking' ? s.checkingUpdate : s.checkUpdate}
        </button>
      )}
      {status === 'latest' && <span className={styles.msg}>{s.upToDate}</span>}
      {status === 'available' && (
        <span className={styles.msg} dir="auto">
          {s.updateFound} <bdi dir="ltr">({__APP_COMMIT__} → {remote})</bdi>
        </span>
      )}
      {status === 'error' && <span className={styles.msg}>{s.updateCheckFailed}</span>}
    </div>
  );
};

export default UpdateCheck;
