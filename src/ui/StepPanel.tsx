import { set, useApp } from '../state/store.ts';
import type { ProcedureDefinition } from '../viewer/types.ts';

export function StepPanel({ procedure }: { procedure: ProcedureDefinition }) {
  const index = useApp((state) => state.step);
  const step = procedure.steps[index]!;
  return (
    <section className="card step-panel" aria-live="polite" aria-label="Current step">
      <p className="eyebrow">
        Step {index + 1} of {procedure.steps.length}
      </p>
      <h2>{step.title}</h2>
      {step.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {step.hint && <p className="note">{step.hint}</p>}
      {step.caveat && (
        <p className="note">
          {step.caveat}{' '}
          <button type="button" className="link-button" onClick={() => set({ panel: 'about' })}>
            More details
          </button>
        </p>
      )}
      <details className="sources">
        <summary>Sources for this step</summary>
        <ul>
          {step.sources.map((id) => {
            const source = procedure.sources[id];
            return source ? (
              <li key={id}>
                <a href={source.url} target="_blank" rel="noreferrer noopener">
                  {source.label}
                </a>
              </li>
            ) : null;
          })}
        </ul>
      </details>
    </section>
  );
}
