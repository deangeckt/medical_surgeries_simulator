/**
 * The words of the walkthrough, written for a parent with no medical training.
 *
 * Rules this text follows: say what the picture shows and what it does not; where
 * surgical practice varies, say so rather than pick a side silently; never predict an
 * outcome for an individual child.
 *
 * Each step carries at most one short `caveat`.  The full explanations of what is
 * illustrative live in the "About & sources" panel (`ABOUT_CAVEATS`), which the caveat links to.
 */
export interface StepCopy {
  title: string;
  body: string[];
  /** A plain usage hint (no link). */
  hint?: string;
  /** One short line about the limits of the picture; shown with a link to the details. */
  caveat?: string;
  notShown?: string[];
}

export const PROCEDURE_TITLE = 'Pulmonary artery sling repair';

/** Whether a clinician has checked this walkthrough. Shown on the home page card and in the viewer. */
export const REVIEW: { status: 'unreviewed' | 'reviewed'; note: string; updated: string } = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

/** The card on the home page: what the condition is and what the operation does, in two or three lines each. */
export const CARD = {
  tags: ['Heart and airway', 'Present from birth'],
  condition:
    'The artery to the left lung starts from the wrong place. To reach the lung it loops around the lower windpipe, like a sling, and can press on it, causing noisy breathing and repeated chest infections.',
  operation:
    'The surgeon detaches the artery, brings it round to the front of the windpipe and reconnects it to the main pulmonary artery, close to where it normally begins.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  normal: {
    title: 'How it normally looks',
    body: [
      'Blood leaves the right side of the heart through the pulmonary trunk. The trunk divides into two branches, one for each lung.',
      'Both branches stay in front of the airway. The left one arches over the left main bronchus on its way to the left lung.',
      'Blue marks blood on its way to the lungs to pick up oxygen. Red marks blood leaving the heart for the rest of the body.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  sling: {
    title: 'The sling',
    body: [
      'In a pulmonary artery sling the left branch does not come off the trunk, where the faint outline shows it would normally run. It starts from the right branch instead, on the far side of the windpipe.',
      'To reach the left lung it hooks over the right main bronchus and squeezes between the windpipe and the food pipe. The artery ends up looped round the lowest part of the windpipe, like a sling, and presses on it.',
      'That pressure on the airway is what can cause noisy breathing, wheezing and repeated chest infections.',
    ],
    caveat: 'Seen from behind, so left and right are swapped. The depth of the dent is illustrative.',
  },
  access: {
    title: 'Reaching the heart',
    body: [
      'The operation is done under general anaesthetic. The surgeon usually reaches the heart and its arteries through the breastbone.',
      'Many teams use a heart-lung machine, which takes over the work of the heart and lungs during the repair. Some do not use it when the artery is the only thing being repaired.',
      'A small cord between the arteries, left over from before birth, is usually divided to free the area.',
    ],
    caveat: 'None of this step is drawn. Ask your surgical team which approach they plan.',
    notShown: ['the opening through the breastbone', 'the heart-lung machine', 'the ligamentum arteriosum (the small cord)'],
  },
  detach: {
    title: 'Detaching the artery',
    body: [
      'The surgeon frees the left pulmonary artery from the tissue around it and cuts it where it leaves the right pulmonary artery.',
      'The opening left in the right artery is closed with stitches, sometimes with a small patch.',
    ],
    caveat: 'How far the cut end springs back is illustrative.',
    notShown: ['clamps and instruments'],
  },
  free: {
    title: 'Freeing it',
    body: [
      'The cut end is drawn out to the left, back along the path the artery took, until it is clear of the windpipe.',
      'Nothing now passes between the windpipe and the food pipe.',
    ],
    caveat: 'The shape of the loop is illustrative.',
  },
  reconnect: {
    title: 'Reconnecting',
    body: [
      'The artery is brought forward, in front of the airway, and trimmed to the right length.',
      'Its end is stitched to the side of the pulmonary trunk, close to where a left pulmonary artery normally begins.',
    ],
    caveat: 'The exact spot and the amount trimmed vary by surgeon and child.',
  },
  result: {
    title: 'After the repair',
    body: [
      'Blood now reaches the left lung by a normal route, and the windpipe is no longer encircled.',
      'The dent the artery made in the windpipe can take time to recover, and how fully it recovers varies from child to child.',
      'Some children with a sling also have a windpipe that is narrow in itself, which is a separate problem with its own treatment. This model does not show that.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough, where the sling changes the story. */
export const STRUCTURE_NOTES = {
  trachea: {
    description:
      'The tube that carries air from the throat down into the chest. Hoops of cartilage hold it open. In a pulmonary artery sling, an artery presses on its back wall just above where it divides.',
  },
  right_main_bronchus: {
    description:
      'The airway branch that carries air into the right lung. It is wider and steeper than the left one. The sling artery hooks over it on its way behind the windpipe.',
  },
  esophagus: {
    description:
      'The tube that carries swallowed food to the stomach. It runs directly behind the windpipe. A sling artery squeezes between the two.',
  },
  aortic_arch: {
    description:
      'The curve at the top of the aorta, where it turns from heading up to heading down. It passes to the left of the windpipe and over the left main bronchus. Its branches to the head and arms are not drawn.',
  },
  left_pulmonary_artery: {
    description:
      'The branch that carries blood to the left lung. Normally it comes straight off the pulmonary trunk. In a pulmonary artery sling it starts from the right pulmonary artery instead and loops behind the windpipe to reach the left lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery_sling',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The abnormal artery is drawn, not scanned',
    text: 'Its course follows published descriptions of the condition. It is drawn narrower where it passes behind the windpipe, because an adult chest has no spare room there.',
  },
];

/** The one-paragraph statement of what this is, shown at the top of the About panel. */
export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It shows how the structures relate to one another, not a child’s proportions. It is not a picture of any one child and it is not medical advice. Your surgeon may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'Views from behind swap left and right',
    text: 'Several steps look at the chest from behind and above, where the patient’s left is on your left. The label in the corner always says where you are looking from. The food pipe and the aorta are drawn see-through in those steps so you can look past them.',
  },
  {
    title: 'The dents are illustrative',
    text: 'The windpipe, the bronchi, the food pipe and the aorta are shown pushed aside by the artery by a few millimetres. The amounts follow from where the artery is drawn, not from any measurement, and the dent that stays after the repair is a reminder that recovery takes time, not a prediction.',
  },
  {
    title: 'The motion in between is illustrative',
    text: 'Going from the normal picture to the sling, the artery is traced in from its starting point to show its route; a sling does not grow like that, it is there from before birth. How far the cut end springs back, the loop the freed artery gathers into, and the way its end is swung forward are drawn to be physically sensible. The real shape in the surgeon’s hands is not something a model can know. Clamps and instruments are not drawn.',
  },
  {
    title: 'Surgeons differ',
    text: 'Whether a heart-lung machine is used, exactly where on the trunk the artery is rejoined and how much it is trimmed all vary between teams and between children. The model shows one common arrangement.',
  },
];
