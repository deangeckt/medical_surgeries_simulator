/**
 * The words of the walkthrough, written for a parent with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Coarctation of the aorta repair';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Heart and aorta', 'Present from birth'],
  condition:
    'A short stretch of the aorta, the body’s main artery, is much narrower than it should be. The heart has to push harder to get blood past it, and blood pressure is high in the arms and low in the legs.',
  operation:
    'Through a cut between the ribs on the left side, the surgeon clamps the aorta, cuts out the narrow section and sews the two ends together.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  normal: {
    title: 'The aorta',
    body: [
      'The aorta is the body’s main artery. It rises from the heart, curves over in an arch and runs down the chest in front of the spine.',
      'Three branches leave the top of the arch for the head and the arms. Everything lower down, the abdomen and the legs, is supplied by the aorta beyond the arch.',
      'Red marks blood leaving the heart for the body. Blue marks blood on its way to the lungs.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  narrowing: {
    title: 'The narrowing',
    body: [
      'In coarctation of the aorta, a short stretch of the aorta is much narrower than it should be. It is usually in the same place: just beyond the branch to the left arm, where a vessel called the duct joined the aorta before birth.',
      'Blood has to squeeze through. Blood pressure is high in the arms and head and low in the legs, and the heart has to work harder to push blood past the narrowing.',
      'A severe narrowing shows itself in the first days of life, when the duct closes. A milder one may not be found until later.',
    ],
    caveat: 'How narrow and how long the narrow part is differs from child to child. The amount drawn is illustrative.',
  },
  access: {
    title: 'Reaching the aorta',
    body: [
      'The operation is done under general anaesthetic. For a narrowing like this one the surgeon usually goes in from the side, through a cut between the ribs towards the back of the left chest.',
      'Done this way the heart keeps beating, and a heart-lung machine is usually not needed. If the arch itself is small, or other heart problems are being repaired at the same time, the surgeon goes through the breastbone instead and the machine is used.',
      'The duct, or the cord it leaves behind once it has closed, is tied off and usually divided, which frees the aorta.',
      'The view has moved round to the left side and slightly behind, where the surgeon works.',
    ],
    caveat: 'None of this step is drawn. Seen from behind, left and right are swapped.',
    notShown: ['the opening between the ribs', 'the duct, or the cord it leaves behind'],
  },
  remove: {
    title: 'Clamping and cutting out the narrowing',
    body: [
      'Clamps are placed across the aorta above and below the narrow part. Blood still reaches the head and arms through the branches above the upper clamp.',
      'The surgeon cuts the aorta on each side of the narrowing and lifts the narrow section out.',
      'The clamps are kept on for as short a time as possible.',
    ],
    caveat: 'The clamps are not drawn.',
    notShown: ['the clamps'],
  },
  join: {
    title: 'Joining the ends',
    body: [
      'The aorta above and below has been freed from the tissue around it, so that the two ends can be brought together without strain.',
      'The ends are sewn together all the way round. The clamps then come off, the lower one first, and blood flows down the aorta again.',
      'In small babies the surgeon often makes a longer, slanting join that reaches under the arch and leaves a wider opening. Other repairs use a patch, or a flap made from the artery to the left arm. In older children and adults the narrowing is often widened from inside instead, with a balloon and a stent.',
    ],
    caveat: 'A plain end-to-end join is shown. Your surgeon may use a different repair.',
  },
  result: {
    title: 'After the repair',
    body: [
      'Blood now reaches the lower body without having to squeeze through the narrowing.',
      'A hospital stay of roughly a week is typical.',
      'High blood pressure can continue after the repair or appear later, and is often treated with medicine.',
      'In a small number of children the aorta narrows again at the join, more often when the repair was done in the first weeks of life.',
      'For these reasons, people who have had a coarctation repaired are followed up for life.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  aortic_arch: {
    description:
      'The curve at the top of the aorta, where it turns from heading up to heading down. Three branches leave it for the head and arms. Here it is drawn as a smooth tube that follows the model body’s own aorta, so that it can be shown cut and rejoined.',
  },
  descending_aorta: {
    description:
      'The part of the aorta that runs down along the spine to supply the lower body. Here it is drawn as a smooth tube that follows the model body’s own aorta.',
  },
  arch_branches: {
    description:
      'Three arteries leave the top of the arch. The first supplies the right arm and the right side of the head, the second the left side of the head, and the third (the left subclavian artery) the left arm. A coarctation usually lies just beyond the third.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The narrowing is drawn, not scanned',
    text: 'The model body has a normal aorta. Its arch and descending part are redrawn as a smooth tube along the same path, and a narrow section is drawn into it where published descriptions place a coarctation: just beyond the branch to the left arm.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It shows how the structures relate to one another, not a child’s proportions. It is not a picture of any one child and it is not medical advice. Your surgeon may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'The shape of the narrowing is illustrative',
    text: 'A coarctation can be a sharp shelf or a longer narrow stretch, and the arch before it can be small as well. One short, smooth narrowing is drawn. How narrow it looks is not a measurement.',
  },
  {
    title: 'Views from behind swap left and right',
    text: 'The steps of the operation look at the chest from the patient’s left and slightly behind, roughly as the surgeon sees it. The label in the corner always says where you are looking from.',
  },
  {
    title: 'The motion in between is illustrative',
    text: 'Going from the normal picture to the narrowing, the aorta is shown narrowing so that the difference can be seen; a coarctation does not form like that, it is there from before birth. How the removed section is lifted away and how the two ends slide together are drawn to be physically sensible, not copied from an operation. Clamps, stitches being placed and instruments are not drawn.',
  },
  {
    title: 'Surgeons differ',
    text: 'The model shows the narrow section cut out and the ends joined straight across. Many repairs in babies use a longer slanting join under the arch; others use a patch or a flap. Whether the operation is done from the side or through the breastbone, and whether a balloon and stent are used instead, depends on the child’s age and anatomy.',
  },
];
