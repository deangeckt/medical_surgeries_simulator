import { useEffect, useRef } from 'react';
import { set } from '../state/store.ts';
import type { ProcedureDefinition } from '../viewer/types.ts';

/**
 * Everything a reader should know about how far to trust the pictures, in one place.
 * The one-line caveats in the steps and the review badge all open this panel.
 */
export function AboutSources({ procedure }: { procedure: ProcedureDefinition }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus(), []);
  // Per-step items first, then the region's list minus anything a step already names.
  const fromSteps = [...new Set(procedure.steps.flatMap((step) => step.notShown ?? []))];
  const fromRegion = procedure.about.notDrawn.filter((item) => !fromSteps.some((named) => named.includes(item)));
  const joined = [...fromSteps, ...fromRegion].join(', ');
  const notDrawn = joined.charAt(0).toUpperCase() + joined.slice(1);
  return (
    <div className="modal-backdrop" onClick={() => set({ panel: 'none' })}>
      <div className="card modal" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={(event) => event.stopPropagation()}>
        <button ref={close} type="button" className="close" onClick={() => set({ panel: 'none' })} aria-label="Close">
          ×
        </button>
        <h2 id="about-title">About this model</h2>
        <p className="lead">{procedure.about.summary}</p>

        <h3>How far to trust it</h3>
        <ul>
          <li>
            <strong>Review status.</strong> {procedure.review.note} (Last updated {procedure.review.updated}.)
          </li>
          <li>
            <strong>The body is an adult’s.</strong> No openly licensed 3D model of a child’s body exists, so nothing
            here should be read as a size or a distance.
          </li>
          {procedure.about.trust.map((point) => (
            <li key={point.title}>
              <strong>{point.title}.</strong> {point.text}
            </li>
          ))}
        </ul>

        <h3>What is illustrative in the pictures</h3>
        <ul>
          {procedure.about.caveats.map((caveat) => (
            <li key={caveat.title}>
              <strong>{caveat.title}.</strong> {caveat.text}
            </li>
          ))}
          {(procedure.optional?.length ?? 0) > 0 && (
            <li>
              <strong>Parts that start switched off.</strong> The list of parts also offers parts of the body that
              this walkthrough does not need. They are the model body’s ordinary anatomy, drawn as they are: no step
              describes them, and they do not change with the condition or the operation shown.
            </li>
          )}
        </ul>

        <h3>Not drawn</h3>
        <p>{notDrawn}.</p>

        <h3>Sources</h3>
        <ul className="source-list">
          {Object.values(procedure.sources).map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer noopener">
                {source.label}
              </a>
            </li>
          ))}
        </ul>

        <h3>Credits</h3>
        <p>
          3D anatomy: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0
          International. Meshes were converted, re-oriented and locally reshaped as described in{' '}
          <a href="./ATTRIBUTION.md" target="_blank" rel="noreferrer noopener">
            ATTRIBUTION.md
          </a>
          . Interface layout inspired by the open-source Human Atlas project.
        </p>
      </div>
    </div>
  );
}
