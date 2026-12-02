/**
 * The procedures listed on the home page.
 *
 * Only words and a picture: nothing here imports the 3D viewer or a procedure definition,
 * so the home page loads without them.  `Site.tsx` maps each id to its viewer page.
 */
import type { Card, Review, StepCopy } from './copy.ts';
import * as bronchoscopy from './bronchoscopy/content.en.ts';
import * as cardiacCath from './cardiac-cath/content.en.ts';
import * as coarctation from './coarctation/content.en.ts';
import * as coronaryBypass from './coronary-bypass/content.en.ts';
import * as gallbladderRemoval from './gallbladder-removal/content.en.ts';
import * as kidneyTransplant from './kidney-transplant/content.en.ts';
import * as lobectomy from './lobectomy/content.en.ts';
import * as paSling from './pa-sling/content.en.ts';
import * as pdaClosure from './pda-closure/content.en.ts';

export interface CatalogEntry {
  /** Same as the procedure's id; the walkthrough lives at `#/<id>/1`. */
  id: string;
  title: string;
  /** Short labels above the title, e.g. the body area. */
  tags: readonly string[];
  /** Headings of the two texts below. */
  labels: { condition: string; operation: string };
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

interface Content {
  PROCEDURE_TITLE: string;
  CARD: Card;
  REVIEW: Review;
  STEP_COPY: Record<string, StepCopy>;
}

const entry = (id: string, content: Content, imageAlt: string): CatalogEntry => ({
  id,
  title: content.PROCEDURE_TITLE,
  tags: content.CARD.tags,
  labels: content.CARD.labels ?? { condition: 'The condition', operation: 'The operation' },
  condition: content.CARD.condition,
  operation: content.CARD.operation,
  image: `images/${id}.webp`,
  imageAlt,
  steps: Object.keys(content.STEP_COPY).length,
  reviewed: content.REVIEW.status === 'reviewed',
});

export const CATALOG: readonly CatalogEntry[] = [
  entry('pa-sling', paSling, 'The 3D model seen from behind: the left pulmonary artery loops around the windpipe.'),
  entry(
    'cardiac-cath',
    cardiacCath,
    'The 3D model with the heart see-through: a thin green tube runs up a vein, through the right side of the heart and into the lung artery.',
  ),
  entry(
    'pda-closure',
    pdaClosure,
    'The 3D model seen from the left: a short vessel joins the lung artery to the aorta, with a small plug inside it.',
  ),
  entry(
    'coarctation',
    coarctation,
    'The 3D model seen from the left: the aorta is pinched to a narrow waist just beyond its arch.',
  ),
  entry(
    'coronary-bypass',
    coronaryBypass,
    'The 3D model of the heart from the front: a graft runs from the aorta to the right coronary artery, past a narrowing.',
  ),
  entry(
    'bronchoscopy',
    bronchoscopy,
    'The 3D model of the airways, see-through: a thin green tube runs down the windpipe and into a branch of the right lung.',
  ),
  entry(
    'lobectomy',
    lobectomy,
    'The 3D model of the right lung’s airways, arteries and veins seen from the front and side, with those of the upper lobe picked out.',
  ),
  entry(
    'gallbladder-removal',
    gallbladderRemoval,
    'The 3D model seen from below and in front: the green gallbladder under the see-through liver, joined by a thin duct to the main bile duct.',
  ),
  entry(
    'kidney-transplant',
    kidneyTransplant,
    'The 3D model of the lower abdomen from the front: an orange kidney low on the right, joined to the blood vessels of the pelvis and to the bladder.',
  ),
];
