import { useApp } from '../state/AppState.jsx';

/* Shown for a moment while a screen's code downloads (screens other than the landing page and the test load on demand). */
export default function Loading(){
  const { t } = useApp();
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="loading-dots" aria-hidden="true"><i /><i /><i /></span>
      <span>{t('loading')}</span>
    </div>
  );
}
