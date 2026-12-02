/**
 * The site's mark: the windpipe drawn as its stack of cartilage rings, with an
 * artery hooking behind it (a nod to the first procedure, pulmonary artery sling).
 * The artery is two arcs that stop where the windpipe hides them, so the mark
 * needs no background-coloured cut-out and sits on any surface in either theme.
 * public/favicon.svg is the same drawing on a dark tile.
 */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Surgery Simulations logo">
      <path d="M46.8 39.1A23 8 0 0 0 42 25.8M22 25.8A23 8 0 0 0 17.2 39.1" fill="none" stroke="var(--accent)" strokeWidth="6" />
      <circle cx="46.8" cy="39.1" r="3" fill="var(--accent)" />
      <circle cx="17.2" cy="39.1" r="3" fill="var(--accent)" />
      <path
        d="M24 8Q32 12 40 8M24 16Q32 20 40 16M24 24Q32 28 40 24M24 32Q32 36 40 32M24 40Q32 44 40 40M24 48Q32 52 40 48M24 56Q32 60 40 56"
        fill="none"
        stroke="var(--ink-soft)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
