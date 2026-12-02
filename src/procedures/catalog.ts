/**
 * The procedures listed on the home page.
 *
 * Only words and a picture: nothing here imports the 3D viewer or a procedure definition,
 * so the home page loads without them.  `Site.tsx` maps each id to its viewer page.
 */
import { CARD, PROCEDURE_TITLE, REVIEW, STEP_COPY } from './pa-sling/content.en.ts';

export interface CatalogEntry {
  /** Same as the procedure's id; the walkthrough lives at `#/<id>/1`. */
  id: string;
  title: string;
  /** Short labels above the title, e.g. the body area. */
  tags: readonly string[];
  /** What the condition is, in two or three lines. */
  condition: string;
  /** What the operation does, in two or three lines. */
  operation: string;
  /** A render of the model, relative to the site root. */
  image: string;
  /** Describes the picture for screen readers. */
  imageAlt: string;
  steps: number;
  reviewed: boolean;
}

export const CATALOG: readonly CatalogEntry[] = [
  {
    id: 'pa-sling',
    title: PROCEDURE_TITLE,
    tags: CARD.tags,
    condition: CARD.condition,
    operation: CARD.operation,
    image: 'images/pa-sling.webp',
    imageAlt: 'The 3D model seen from behind: the left pulmonary artery loops around the windpipe.',
    steps: Object.keys(STEP_COPY).length,
    reviewed: REVIEW.status === 'reviewed',
  },
];
