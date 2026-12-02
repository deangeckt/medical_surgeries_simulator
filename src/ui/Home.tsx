import { CATALOG, type CatalogEntry } from '../procedures/catalog.ts';
import { set, useApp } from '../state/store.ts';
import { Logo } from './Logo.tsx';
import './home.css';

const REPOSITORY = 'https://github.com/deangeckt/medical_surgeries_simulator';

/**
 * The home page: the list of procedures as cards, then what the site is and how far to trust it.
 * Each card opens that procedure's walkthrough at its first step.
 */
export function Home({ onPreload }: { onPreload: (id: string) => void }) {
  const anyUnreviewed = CATALOG.some((entry) => !entry.reviewed);
  return (
    <div className="home">
      <header className="home-header">
        <a className="home-brand" href="#/" aria-label="Surgery Simulations, home">
          <Logo size={52} />
          <span className="brand-name">Surgery Simulations</span>
        </a>
        <ThemeButton />
      </header>

      <main className="home-main">
        <section className="hero">
          <h1>See what happens in an operation, step by step</h1>
          <p className="hero-lead">
            Each walkthrough shows a condition and its repair on a 3D model you can turn and explore, explained in plain
            language for families and anyone without medical training.
          </p>
        </section>

        <section className="procedures" aria-labelledby="procedures-title">
          <h2 id="procedures-title">Procedures</h2>
          <ul className="card-grid">
            {CATALOG.map((entry) => (
              <li key={entry.id}>
                <ProcedureCard entry={entry} onPreload={onPreload} />
              </li>
            ))}
            <li className="card-more" aria-label="More procedures will be added">
              <span className="card-more-mark" aria-hidden="true">
                +
              </span>
              <p>More procedures will be added here.</p>
            </li>
          </ul>
        </section>

        <section className="home-about" id="about" aria-labelledby="about-heading">
          <h2 id="about-heading">About</h2>
          <div className="about-grid">
            <div>
              <h3>What this is</h3>
              <p>
                Surgery Simulations explains operations on an interactive 3D model of the body. Each walkthrough shows how a
                condition affects the anatomy and what the surgeon does to repair it, one step at a time.
              </p>
              <p>
                It is made to help families and students follow what a surgical team explains. It does not replace that
                conversation.
              </p>
              <p>The project is open source. If you find it useful, a star on GitHub helps others find it.</p>
              <a className="star-link" href={REPOSITORY} target="_blank" rel="noreferrer noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.1 6.6 20l1-6.1-4.4-4.3 6.1-.9z" />
                </svg>
                Star on GitHub
              </a>
            </div>
            <div>
              <h3>How far to trust it</h3>
              <ul className="about-list">
                <li>
                  <strong>Educational illustration, not medical advice.</strong> It is not a picture of any one patient and
                  does not predict how an operation will go.
                </li>
                <li>
                  <strong>The body is an adult’s.</strong> No openly licensed 3D model of a child’s chest exists, so
                  nothing here should be read as a size or a distance.
                </li>
                <li>
                  <strong>Drawn from published descriptions.</strong> Abnormal anatomy and surgical steps follow the
                  medical literature. Each walkthrough lists its sources, and what in it is illustrative, under “About
                  &amp; sources”.
                </li>
                {anyUnreviewed && (
                  <li>
                    <strong>Not yet reviewed by a clinician.</strong> Surgeons also differ in how they do an operation:
                    ask your own medical team about a specific case.
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h3>Credits</h3>
              <p>
                3D anatomy: BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution 4.0
                International. Meshes were converted, re-oriented and locally reshaped as described in{' '}
                <a href="./ATTRIBUTION.md" target="_blank" rel="noreferrer noopener">
                  ATTRIBUTION.md
                </a>
                .
              </p>
              <p>
                Interface layout inspired by the open-source{' '}
                <a href="https://github.com/ashemag/human-atlas" target="_blank" rel="noreferrer noopener">
                  Human Atlas
                </a>{' '}
                project.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <Logo size={20} />
        <span>Surgery Simulations · Educational illustration, not medical advice.</span>
      </footer>
    </div>
  );
}

function ProcedureCard({ entry, onPreload }: { entry: CatalogEntry; onPreload: (id: string) => void }) {
  const preload = () => onPreload(entry.id);
  return (
    // The title is the link; it stretches over the whole card (see .card-link::after), so the
    // card is one click target but a screen reader announces only the title.
    <article className="procedure-card" onPointerEnter={preload}>
      <div className="card-media">
        <img src={entry.image} alt={entry.imageAlt} width={800} height={500} loading="lazy" decoding="async" />
      </div>
      <div className="card-body">
        <ul className="card-tags" aria-label="Topics">
          {entry.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <h3>
          <a className="card-link" href={`#/${entry.id}/1`} onFocus={preload}>
            {entry.title}
          </a>
        </h3>
        <dl className="card-text">
          <dt>{entry.labels.condition}</dt>
          <dd>{entry.condition}</dd>
          <dt>{entry.labels.operation}</dt>
          <dd>{entry.operation}</dd>
        </dl>
        <div className="card-foot">
          <span className="card-meta">{entry.steps} steps</span>
          {!entry.reviewed && (
            <span className="card-review">
              <span className="badge-dot" aria-hidden="true" />
              Not yet reviewed by a clinician
            </span>
          )}
          <span className="card-cta" aria-hidden="true">
            Open
            <svg viewBox="0 0 16 16" width="14" height="14">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}

/** Dark or light screen; the same choice as the switch in the walkthrough. */
function ThemeButton() {
  const theme = useApp((state) => state.theme);
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="theme-button"
      onClick={() => set({ theme: next })}
      aria-label={`Switch to a ${next} screen`}
      title={`Switch to a ${next} screen`}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8z" />
        </svg>
      )}
    </button>
  );
}