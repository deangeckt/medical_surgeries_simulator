import { useApp } from '../state/store.ts';

/**
 * Says where you are looking from and which way round left and right are.  Views from
 * behind swap them compared with the usual front view, which is easy to miss.
 */
export function OrientationChip() {
  const orientation = useApp((state) => state.orientation);
  if (!orientation) return null;
  const side =
    orientation.patientLeft === 'screen-right'
      ? 'patient’s left is on your right'
      : orientation.patientLeft === 'screen-left'
        ? 'patient’s left is on your left'
        : null;
  return (
    <div className="card orientation" role="status" aria-live="polite">
      <span className="orientation-from">Seen from {orientation.from}</span>
      {side && <span className="orientation-side">{side}</span>}
    </div>
  );
}
