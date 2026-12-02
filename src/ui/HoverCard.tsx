import { STRUCTURES, type StructureId } from '../regions/thorax/structures.ts';
import { set, store, useApp } from '../state/store.ts';

const CARD_WIDTH = 300;
/** Phones, either way up.  Must match the first phone query in styles.css. */
const COMPACT_QUERY = '(max-width: 760px), (max-height: 500px)';

/**
 * The small card that names a structure.  While hovering it follows the pointer and
 * cannot be clicked; clicking the model pins it in place so the link can be reached.
 */
export function HoverCard() {
  const hover = useApp((state) => state.hover);
  const pinned = useApp((state) => state.pinned);
  const enabled = useApp((state) => state.hoverEnabled);
  const hidden = useApp((state) => state.hidden);
  const hit = pinned ?? (enabled ? hover : null);
  if (!hit) return null;
  const info = STRUCTURES[hit.id as StructureId];
  if (!info) return null;
  const isHidden = hidden.includes(info.id);

  // x < 0 means "opened from the list of parts": dock it rather than place it at a pointer.
  // On a phone it is always docked, over the step text, where it hides none of the model.
  const docked = hit.x < 0 || window.matchMedia(COMPACT_QUERY).matches;
  const style: React.CSSProperties = docked
    ? {}
    : {
        left: Math.min(window.innerWidth - CARD_WIDTH - 12, Math.max(12, hit.x + 16)),
        top: Math.min(window.innerHeight - 220, Math.max(12, hit.y + 16)),
      };
  return (
    <div
      className={`card hover-card${pinned ? ' pinned' : ''}${docked ? ' docked' : ''}`}
      style={style}
      role={pinned ? 'dialog' : 'tooltip'}
      aria-label={info.name}
    >
      <div className="hover-head">
        <span className="swatch" style={{ background: info.color }} aria-hidden="true" />
        <h3>
          {info.name}
          {info.alsoCalled && <span className="also"> ({info.alsoCalled})</span>}
        </h3>
        {pinned && (
          <button type="button" className="close" onClick={() => set({ pinned: null })} aria-label="Close">
            ×
          </button>
        )}
      </div>
      <p>{info.description}</p>
      {pinned ? (
        <div className="hover-actions">
          <a href={info.wikipedia} target="_blank" rel="noreferrer noopener">
            Read more on Wikipedia ↗
          </a>
          <button
            type="button"
            className="chip-button"
            onClick={() => {
              const now = new Set(store.getState().hidden);
              if (isHidden) now.delete(info.id);
              else now.add(info.id);
              // Hiding closes the card (there is nothing left to point at); showing keeps it.
              set({ hidden: [...now], pinned: isHidden ? pinned : null, hover: null });
            }}
          >
            {isHidden ? 'Show this part' : 'Hide this part'}
          </button>
        </div>
      ) : (
        <p className="quiet">Click to keep this open and follow the link.</p>
      )}
    </div>
  );
}
