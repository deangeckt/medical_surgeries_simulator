/**
 * The shapes of the words a procedure supplies.  Types only, so the home page can read a
 * procedure's card text without loading anything else.
 *
 * Rules the text of every walkthrough follows: say what the picture shows and what it does
 * not; where practice varies, say so rather than pick a side silently; never predict an
 * outcome for an individual patient.
 */

/** One screen of a walkthrough. */
export interface StepCopy {
  title: string;
  body: string[];
  /** A plain usage hint (no link). */
  hint?: string;
  /** One short line about the limits of the picture; shown with a link to the details. */
  caveat?: string;
  notShown?: string[];
}

/** Whether a clinician has checked a walkthrough.  Shown on the home page card and in the viewer. */
export interface Review {
  status: 'unreviewed' | 'reviewed';
  note: string;
  updated: string;
}

/** The card on the home page: two short texts, each two or three lines. */
export interface Card {
  tags: readonly string[];
  /** What the condition is (or, for a test, why it is done). */
  condition: string;
  /** What the operation or procedure does. */
  operation: string;
  /** Headings for the two texts, where "The condition" and "The operation" do not fit. */
  labels?: { condition: string; operation: string };
}
