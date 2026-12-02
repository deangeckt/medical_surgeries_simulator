/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Coronary artery bypass surgery';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Heart', 'Adults'],
  condition:
    'The coronary arteries, which feed the heart muscle itself, have been narrowed by fatty deposits in their walls. Too little blood gets through, which can cause chest pain and can lead to a heart attack.',
  operation:
    'The surgeon takes a healthy blood vessel from elsewhere in the body and sews it in as a new route, so that blood flows round the narrowed part. The narrowing itself is left where it is.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  normal: {
    title: 'The heart’s own arteries',
    body: [
      'The heart muscle needs a blood supply of its own. It comes from the two coronary arteries, which leave the aorta just above the heart and run over its surface.',
      'The right coronary artery passes to the right of the pulmonary trunk and follows the groove between the upper and lower chambers round to the back of the heart. The left one divides almost at once: one branch runs down the front of the heart, the other round its left side.',
      'The coronary arteries are drawn in a darker red than the aorta. Blue marks veins and the arteries to the lungs.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  narrowing: {
    title: 'A narrowed artery',
    body: [
      'In coronary heart disease, fatty deposits build up in the wall of a coronary artery and narrow it. Less blood reaches the heart muscle beyond.',
      'That can cause chest pain, and it can lead to a heart attack.',
      'One narrowing is drawn here, in the upper part of the right coronary artery. Often more than one artery is affected.',
    ],
    caveat: 'The narrowing is drawn in. Where it is and how tight it is differ from person to person.',
  },
  access: {
    title: 'Reaching the heart',
    body: [
      'The operation is done under general anaesthetic and usually takes three to six hours. The surgeon reaches the heart through a cut down the middle of the chest, through the breastbone.',
      'Usually the heart is stopped with medicine while the grafts are sewn, and a heart-lung machine keeps blood and oxygen moving round the body. Some operations are done on the beating heart instead, with a device holding one small area steady.',
      'The vessel for the bypass is collected first. A vein from the leg is often used, or an artery from the chest wall or the arm.',
      'The chambers of the heart are not opened. All the work is on its surface.',
    ],
    caveat: 'None of this step is drawn. Ask your surgical team which approach they plan.',
    notShown: ['the opening through the breastbone', 'the heart-lung machine', 'the vein being taken from the leg'],
  },
  graft: {
    title: 'The new route',
    body: [
      'One end of the graft is sewn to a small opening made in the coronary artery beyond the narrowing.',
      'The other end is sewn to an opening made in the aorta, just above the heart.',
      'Blood from the aorta can now flow down the graft and into the coronary artery past the narrowing. The narrowing itself is not removed.',
      'A leg vein is turned end for end before it is sewn in, because veins have valves that let blood through in one direction only.',
    ],
    caveat: 'Which end is sewn first varies. Grafts to this artery are often joined further round the heart than drawn.',
    notShown: ['clamps, stitches being placed and instruments'],
  },
  others: {
    title: 'Usually more than one',
    body: [
      'Often more than one graft is placed in the same operation, one for each narrowed artery that needs it.',
      'For the artery that runs down the front of the heart, surgeons usually use an artery from the inside of the chest wall. Its upper end is left attached where it is. Its lower end is brought down and sewn to the coronary artery beyond the narrowing.',
      'Grafts made from an artery tend to stay open longer than grafts made from a vein.',
    ],
    caveat: 'Only the one vein graft is drawn.',
    notShown: ['the chest-wall artery graft to the front of the heart', 'any further grafts'],
  },
  result: {
    title: 'After the operation',
    body: [
      'Once blood flows through the heart again it usually starts beating by itself; sometimes it needs a mild electric shock. The breastbone is closed with wires, which stay in for good.',
      'People usually spend a day or two in intensive care and about a week in hospital. Full recovery takes roughly six to twelve weeks.',
      'A bypass improves the blood supply. It does not cure the disease that narrowed the arteries, and grafts can themselves narrow over the years, so medicines and a healthy way of life still matter.',
      'Risks include bleeding, wound infection, an irregular heartbeat that usually settles, heart attack, stroke, kidney problems and, for a while, trouble with memory or thinking. The team will explain how these apply to a particular person.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  right_coronary_artery: {
    description:
      'One of the two arteries that feed the heart muscle itself. It leaves the aorta just above the heart and runs in the groove between the right atrium and the right ventricle. In this walkthrough a narrowing is drawn in its upper part.',
  },
  bypass_graft: {
    description:
      'A length of healthy blood vessel taken from elsewhere in the body and sewn in as a new route for blood, round a narrowed part of a coronary artery. This one stands for a vein taken from the leg, joined to the aorta at one end and to the right coronary artery at the other.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The narrowing and the graft are drawn, not scanned',
    text: 'The coronary arteries are the model body’s own, and healthy. The narrowing is drawn into the right coronary artery, and the graft is drawn from the front of the aorta to that artery beyond the narrowing, lying on the surface of the heart. Automated checks confirm that the graft touches only the two vessels it joins.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic anatomy. It is not a picture of any one person’s heart and it is not medical advice. The surgical team may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'Where the graft is joined is simplified',
    text: 'The graft is joined to the middle of the right coronary artery, on the front of the heart, where it can be seen. In practice grafts to this artery are usually joined further along, on the underside of the heart. Where exactly the other end sits on the aorta is also a choice made for the picture.',
  },
  {
    title: 'One graft stands for several',
    text: 'Most operations place more than one graft, and the usual graft to the front of the heart is an artery from the chest wall, not a vein. Only one vein graft is drawn.',
  },
  {
    title: 'The motion in between is illustrative',
    text: 'Going from the healthy picture to the narrowing, the artery is shown narrowing so that the difference can be seen; in life this takes years. The graft is traced in from the coronary artery to the aorta to show its course; it is not grown, it is sewn in at both ends, and which end is sewn first varies.',
  },
  {
    title: 'Surgeons differ',
    text: 'Whether the heart is stopped, which vessels are used as grafts, how many are placed and where they are joined all vary between teams and between patients.',
  },
];
