import { useApp } from '../state/store.ts';
import type { ProcedureDefinition } from '../viewer/types.ts';

interface Props {
  procedure: ProcedureDefinition;
  onGoTo: (step: number) => void;
  onTogglePlay: () => void;
  onScrub: (u: number) => void;
}

export function Timeline({ procedure, onGoTo, onTogglePlay, onScrub }: Props) {
  const step = useApp((state) => state.step);
  const u = useApp((state) => state.u);
  const playing = useApp((state) => state.playing);
  const last = procedure.steps.length - 1;
  return (
    <nav className="card timeline" aria-label="Walkthrough controls">
      <div className="timeline-buttons">
        <button type="button" className="icon-button" onClick={() => onGoTo(step - 1)} disabled={step === 0} aria-label="Previous step">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" className="icon-button primary" onClick={onTogglePlay} aria-label={playing ? 'Pause' : 'Play the walkthrough'}>
          {playing ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" className="filled" /></svg>
          )}
        </button>
        <button type="button" className="icon-button" onClick={() => onGoTo(step + 1)} disabled={step === last} aria-label="Next step">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <div className="timeline-track">
        <input
          type="range"
          min={0}
          max={last}
          step={0.001}
          value={u}
          onChange={(event) => onScrub(Number(event.target.value))}
          onPointerUp={(event) => onGoTo(Math.round(Number((event.target as HTMLInputElement).value)))}
          onKeyUp={(event) => onGoTo(Math.round(Number((event.target as HTMLInputElement).value)))}
          aria-label="Position in the walkthrough"
          aria-valuetext={`Step ${step + 1} of ${last + 1}: ${procedure.steps[step]!.title}`}
          style={{ '--fill': `${(u / last) * 100}%` } as React.CSSProperties}
        />
        <ol className="timeline-steps">
          {procedure.steps.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                className={index === step ? 'current' : index < step ? 'done' : ''}
                onClick={() => onGoTo(index)}
                aria-current={index === step ? 'step' : undefined}
              >
                <span className="step-number">{index + 1}</span>
                <span className="step-name">{entry.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
