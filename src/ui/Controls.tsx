import { useEffect, useRef, useState } from 'react';
import type { Parts } from '../regions/parts.ts';
import { set, store, useApp } from '../state/store.ts';
import type { Vec3 } from '../viewer/geometry/curve.ts';

interface Props {
  /** The structures this procedure shows. */
  parts: Parts;
  /** The parts that are switched off when the walkthrough opens. */
  offAtStart: readonly string[];
  onView: (direction: Vec3) => void;
  onResetView: () => void;
  onFocusStructure: (id: string | null) => void;
}

/** Viewer space: +x patient-left, +y up, +z front. */
const VIEWS: Array<{ label: string; direction: Vec3 }> = [
  { label: 'Front', direction: [0, 0.12, 1] },
  { label: 'Back', direction: [0, 0.12, -1] },
  { label: 'Left', direction: [1, 0.12, 0] },
  { label: 'Right', direction: [-1, 0.12, 0] },
  { label: 'Top', direction: [0, 1, 0.02] },
];

/** Shows or hides a set of parts, leaving the others as they are. */
function setVisible(ids: readonly string[], visible: boolean): void {
  const hidden = new Set(store.getState().hidden);
  for (const id of ids) {
    if (visible) hidden.delete(id);
    else hidden.add(id);
  }
  set({ hidden: [...hidden], hover: null });
}

function Switch({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="switch-row">
      <span>
        <span className="switch-label">{label}</span>
        <span className="switch-hint">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

export function Controls({ parts, offAtStart, onView, onResetView, onFocusStructure }: Props) {
  const hoverEnabled = useApp((state) => state.hoverEnabled);
  const hidden = useApp((state) => state.hidden);
  const userCamera = useApp((state) => state.userCamera);
  const listOpen = useApp((state) => state.listOpen);
  const theme = useApp((state) => state.theme);
  const optionsOpen = useApp((state) => state.optionsOpen);
  const pinnedId = useApp((state) => state.pinned?.id ?? null);
  const hoverId = useApp((state) => state.hover?.id ?? null);
  // A group starts folded, to keep the list short, if nothing in it is needed at first:
  // every part is switched off or is faint surroundings.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => {
    const off = new Set(offAtStart);
    return new Set(parts.groups.filter((group) => group.parts.every((id) => off.has(id) || parts.info[id]!.context)).map((group) => group.id));
  });
  const rows = useRef(new Map<string, HTMLLIElement>());
  const hiddenSet = new Set(hidden);

  // A part chosen on the model is brought into view in the list: the list and its group are
  // opened and the row scrolled to, so it can be found (and switched off) without searching.
  useEffect(() => {
    if (!pinnedId) return;
    const group = parts.groups.find((entry) => (entry.parts as string[]).includes(pinnedId));
    if (!store.getState().listOpen) set({ listOpen: true });
    if (group) setCollapsed((current) => (current.has(group.id) ? new Set([...current].filter((id) => id !== group.id)) : current));
    const frame = requestAnimationFrame(() => rows.current.get(pinnedId)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    return () => cancelAnimationFrame(frame);
  }, [pinnedId, parts]);

  return (
    <aside id="view-options" className={`card controls${optionsOpen ? ' open' : ''}`} aria-label="View options">
      {/* Phones only: the panel is a drawer, opened from the button in the top bar. */}
      <div className="drawer-head">
        <h2>View options</h2>
        <button type="button" className="close" onClick={() => set({ optionsOpen: false })} aria-label="Close view options">
          ×
        </button>
      </div>
      <Switch
        label="Hover info"
        hint="Point at a part to see what it is"
        checked={hoverEnabled}
        onChange={(value) => set({ hoverEnabled: value, hover: null, pinned: null })}
      />
      <Switch
        label="Dark screen"
        hint="Switch off for a light background"
        checked={theme === 'dark'}
        onChange={(value) => set({ theme: value ? 'dark' : 'light' })}
      />
      <div className="view-row" role="group" aria-label="Look from">
        {VIEWS.map((view) => (
          <button
            key={view.label}
            type="button"
            className="chip-button"
            onClick={() => {
              // On phones the drawer closes, so the new view can be seen.
              set({ userCamera: true, optionsOpen: false });
              onView(view.direction);
            }}
          >
            {view.label}
          </button>
        ))}
      </div>
      {userCamera && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            set({ optionsOpen: false });
            onResetView();
          }}
        >
          Return to this step’s view
        </button>
      )}

      <div className="parts-head">
        <button type="button" className="text-button parts-toggle" aria-expanded={listOpen} onClick={() => set({ listOpen: !listOpen })}>
          Parts
          <span className="caret" aria-hidden="true">
            {listOpen ? '▾' : '▸'}
          </span>
        </button>
        {hidden.length > 0 && (
          <button type="button" className="text-button" onClick={() => setVisible(parts.ids, true)}>
            Show all ({hidden.length} hidden)
          </button>
        )}
      </div>
      {listOpen &&
        parts.groups.map((group) => {
          const shownCount = group.parts.filter((id) => !hiddenSet.has(id)).length;
          const open = !collapsed.has(group.id);
          return (
            <section key={group.id} className="part-group">
              <div className="group-head">
                <button
                  type="button"
                  className="group-name"
                  aria-expanded={open}
                  onClick={() =>
                    setCollapsed((current) => {
                      const next = new Set(current);
                      if (next.has(group.id)) next.delete(group.id);
                      else next.add(group.id);
                      return next;
                    })
                  }
                >
                  <span className="caret" aria-hidden="true">
                    {open ? '▾' : '▸'}
                  </span>
                  {group.name}
                  {shownCount < group.parts.length && (
                    <span className="group-count">
                      {shownCount}/{group.parts.length}
                    </span>
                  )}
                </button>
                <input
                  type="checkbox"
                  role="switch"
                  className="part-switch"
                  checked={shownCount > 0}
                  aria-label={`Show ${group.name}`}
                  title={shownCount > 0 ? 'Hide this whole group' : 'Show this whole group'}
                  onChange={(event) => setVisible(group.parts, event.target.checked)}
                />
              </div>
              {open && (
                <ul className="structure-list">
                  {group.parts.map((id) => {
                    const shown = !hiddenSet.has(id);
                    const classes = [shown ? '' : 'part-off', pinnedId === id ? 'part-selected' : '', hoverId === id ? 'part-pointed' : '']
                      .filter(Boolean)
                      .join(' ');
                    return (
                      <li
                        key={id}
                        className={classes}
                        ref={(element) => {
                          if (element) rows.current.set(id, element);
                          else rows.current.delete(id);
                        }}
                      >
                        <button
                          type="button"
                          className="part-name"
                          title="Show what this part is"
                          onFocus={() => onFocusStructure(shown ? id : null)}
                          onBlur={() => onFocusStructure(null)}
                          onMouseEnter={() => onFocusStructure(shown ? id : null)}
                          onMouseLeave={() => onFocusStructure(null)}
                          onClick={() => set({ pinned: { id, x: -1, y: -1 }, hover: null })}
                        >
                          <span className="swatch" style={{ background: parts.info[id]!.color }} aria-hidden="true" />
                          {parts.info[id]!.name}
                        </button>
                        <input
                          type="checkbox"
                          role="switch"
                          className="part-switch"
                          checked={shown}
                          aria-label={`Show ${parts.info[id]!.name}`}
                          title={shown ? 'Hide this part' : 'Show this part'}
                          onChange={(event) => setVisible([id], event.target.checked)}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      {/* Phones have no room for the About button at the foot of the screen; it lives here. */}
      <button type="button" className="text-button drawer-about" onClick={() => set({ panel: 'about', optionsOpen: false })}>
        About &amp; sources
      </button>
    </aside>
  );
}
