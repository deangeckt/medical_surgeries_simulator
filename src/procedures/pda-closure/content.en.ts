/**
 * The words of the walkthrough, written for a parent with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Closing a patent ductus arteriosus (PDA)';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Heart', 'Present from birth'],
  labels: { condition: 'The condition', operation: 'The procedure' },
  condition:
    'A short vessel that joins the lung artery to the aorta before birth has stayed open instead of closing in the first days of life. Blood leaks through it from the aorta back to the lungs, giving the lungs and the heart extra work.',
  operation:
    'A thin tube is passed through a vein at the top of the leg, through the heart and into the open vessel. A small plug is left there to block it. No cut in the chest is needed.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  normal: {
    title: 'Two separate routes',
    body: [
      'The right side of the heart pumps blood through the pulmonary artery to the lungs. The left side pumps blood through the aorta to the rest of the body.',
      'The two arteries pass close to each other just above the heart. After the first days of life, nothing joins them.',
      'Blue marks blood on its way to the lungs to pick up oxygen. Red marks blood leaving the heart for the body.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  duct: {
    title: 'The duct that stayed open',
    body: [
      'Before birth every baby has a short vessel joining the two arteries: the ductus arteriosus. A baby in the womb does not breathe air, so the duct lets blood skip the lungs and pass straight into the aorta.',
      'It normally closes by itself in the first days after birth. When it stays open it is called a patent ductus arteriosus, or PDA. Patent simply means open.',
      'After birth, blood flows through an open duct the other way, from the aorta into the pulmonary artery. Blood that has just come from the lungs is sent round them again, so the lungs and the heart have extra work.',
      'An open duct is more common in babies born early. A small one may cause no symptoms, and may still close on its own.',
    ],
    caveat: 'The duct is drawn to fit this adult model. Its real length, width and angle are different in a baby.',
  },
  choices: {
    title: 'Two ways to close it',
    body: [
      'Not every open duct needs closing. When one does, it can be done in two ways. In babies born early, medicine may be tried first.',
      'By catheter: a small plug or coil is carried to the duct inside a thin tube passed along a blood vessel. It is usually the way offered to children beyond the first weeks of life. The next steps show it.',
      'By operation: through a small cut between the ribs on the left side of the chest, the surgeon ties the duct shut or closes it with a small clip, and may then divide it. This tends to be chosen when a catheter is not suitable, for example for a very small baby or a very large duct.',
      'Which way suits a particular child is for the team looking after them to judge.',
    ],
    caveat: 'The operation is not drawn. Ask your team which way they plan and why.',
    notShown: ['the operation to tie or clip the duct', 'coils, which are used for small ducts'],
  },
  catheter: {
    title: 'Reaching the duct',
    body: [
      'The child is asleep under a general anaesthetic, or sedated. A catheter goes into a vein at the top of the leg.',
      'Watching on X-ray, the doctor passes it up the vein, through the right side of the heart and into the pulmonary artery. From there it goes through the duct itself, so that its tip lies in the aorta.',
      'A second catheter, in an artery, may be used to inject X-ray dye. The pictures show the shape and size of the duct, so that a plug of the right size can be chosen.',
    ],
    caveat: 'Only the catheter that carries the plug is drawn, and thicker than it is.',
    notShown: ['the second catheter and the X-ray dye', 'the leg and the vessels below the chest'],
  },
  plug: {
    title: 'Placing the plug',
    body: [
      'The plug is made of fine wire mesh and travels squeezed inside the catheter. As the catheter is drawn back, the plug springs open to its own shape.',
      'A flat rim opens first, in the aorta, and is pulled back until it sits in the wide mouth of the duct. The body of the plug then opens inside the duct, across its narrowest part.',
      'The team checks the position with X-ray dye or ultrasound. Only when it is right is the plug released from the wire that holds it.',
    ],
    caveat: 'The plug is a simplified shape. Real ones come in several designs and sizes.',
    notShown: ['the wire that holds the plug until it is released'],
  },
  result: {
    title: 'Afterwards',
    body: [
      'The catheter is taken out. The plug stays where it is for good, and over time the body’s own tissue grows over it.',
      'Blood no longer leaks from the aorta into the pulmonary artery. A small leak that remains at first often closes as tissue grows over the plug.',
      'Most children go home the same day or the next morning.',
      'Problems are uncommon. They include bruising or bleeding where the catheter went in, a leak that remains, the plug narrowing a neighbouring vessel and, very rarely, the plug moving. The team will explain the risks for a particular child.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  ductus_arteriosus: {
    description:
      'A short vessel joining the pulmonary artery to the aorta. Before birth it lets blood bypass the lungs, which are not yet in use. It normally closes by itself in the first days of life; here it has stayed open. It lies outside the heart, so it is not a hole in the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Patent_ductus_arteriosus',
  },
  heart: {
    description:
      'The muscular pump. Its right side sends blood to the lungs through the pulmonary trunk; its left side sends blood to the body through the aorta. It is drawn see-through while the catheter passes through it.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The duct is drawn, not scanned',
    text: 'The model body is an adult with no duct. One was drawn in following published anatomy: from the start of the left pulmonary artery to the underside of the aorta, just beyond the branch to the left arm, wider at the aortic end. Its length and angle follow from where those two vessels lie in this adult body.',
  },
  {
    title: 'The catheter’s route is drawn, not recorded',
    text: 'It runs through the model’s own vein, heart chambers and arteries, and automated checks confirm that it stays inside them. It is drawn down the middle of each vessel; a real catheter leans against the walls.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It shows how the structures relate to one another, not a baby’s proportions. It is not a picture of any one child and it is not medical advice. Your team may do parts of the procedure differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'Sizes are not a baby’s',
    text: 'In a newborn the duct is roughly 7 to 11 millimetres long. Here it is longer, because the vessels it joins are an adult’s and lie further apart. The plug is scaled to the drawn duct in the same way.',
  },
  {
    title: 'The plug and the catheter are simplified',
    text: 'The plug is drawn as a short body with a flat rim. Real devices are woven mesh in several designs, and small ducts are often closed with a coil instead. The catheter is drawn thicker than it is, and the wire that holds the plug is not drawn.',
  },
  {
    title: 'See-through layers',
    text: 'The heart, the vein and the arteries are made see-through in the steps where the catheter or the plug is inside them. The duct stays see-through at the end so that the plug can still be seen.',
  },
  {
    title: 'Teams differ',
    text: 'Whether a duct is closed at all, by catheter or by operation, from the vein or from the artery, and with which device, all vary with the child’s size, the duct’s shape and the team. The model shows one common arrangement.',
  },
];
