/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Lung lobectomy';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Lungs', 'Surgery'],
  condition:
    'Each lung is made of separate sections called lobes: three on the right and two on the left. When disease is confined to one lobe, most often an early lung cancer, that lobe can be removed and the rest of the lung kept.',
  operation:
    'The surgeon seals and cuts the lobe’s own airway branch, arteries and veins, frees it from the lobes next to it and takes it out. The right upper lobe is shown.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  lungs: {
    title: 'The lungs and their lobes',
    body: [
      'Each lung is made of separate sections called lobes. The right lung has three: upper, middle and lower. The left lung has two.',
      'Each lobe has its own branch of the airway and its own arteries and veins. That is what lets a surgeon remove one lobe and leave the others working.',
      'White marks the airways. Blue marks the arteries that bring blood from the heart to the lungs to pick up oxygen. Light red marks the veins that carry it back to the heart.',
      'The lung tissue of each lobe is drawn see-through, so that the airways and blood vessels inside it can be seen.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  lobe: {
    title: 'The lobe to be removed',
    body: [
      'Here the right upper lobe is picked out and the rest is faded.',
      'A lobectomy is the most common operation for a lung cancer found early, while it is still within one lobe. Other reasons include a lobe badly damaged by infection, and a growth that is not cancer.',
      'In a baby or young child, a lobe may be removed because part of the lung did not form properly before birth. For a child who has no symptoms, specialists do not all agree on whether and when to operate.',
      'Any of the five lobes can be removed. The right upper lobe is shown because it is the one most often removed.',
    ],
    caveat: 'The disease itself, such as a tumour, is not drawn.',
    notShown: ['the tumour or damaged tissue'],
  },
  access: {
    title: 'Getting in',
    body: [
      'The operation is done under a general anaesthetic. A special breathing tube lets the lung being operated on go down, while the other lung does the breathing.',
      'It is often done as keyhole surgery. The surgeon works through a few small cuts between the ribs on the side of the chest, watching a camera passed through one of them. Some hospitals use a surgical robot, controlled by the surgeon, in the same way.',
      'Otherwise it is open surgery: one longer cut round the side of the chest between two ribs, which are spread apart. A keyhole operation is sometimes changed to an open one part-way through.',
      'The picture now looks at the root of the right lung, where its airway and blood vessels enter and leave. The lung tissue is faded almost away so that they can be seen.',
    ],
    caveat: 'The chest wall, the cuts and the instruments are not drawn.',
    notShown: ['the chest wall, ribs and skin', 'the camera and instruments', 'the breathing tube'],
  },
  divide: {
    title: 'Freeing the lobe',
    body: [
      'Three kinds of connection hold the lobe in place: its veins, its arteries and its branch of the airway. Each is found, sealed and cut, usually with a stapler that closes both ends as it cuts.',
      'For the right upper lobe that means the veins of the upper lobe, usually two arteries, and the bronchus of the upper lobe. The vein from the middle lobe joins the same trunk as the upper lobe’s veins. It is found and kept.',
      'The order differs from one surgeon and one approach to another. One common order is shown: veins, then arteries, then bronchus.',
      'Where lung tissue joins the lobe to its neighbours, that is divided with a stapler too.',
      'In the picture each sealed end is marked with a small pale cap.',
    ],
    caveat: 'Staple lines are drawn as plain caps. The cut through the lung tissue between the lobes is not marked.',
    notShown: ['the stapler', 'the cut between the lobes'],
  },
  remove: {
    title: 'The lobe is taken out',
    body: [
      'Once it is free, the lobe is lifted out. In keyhole surgery it is put into a bag inside the chest and drawn out through one of the cuts.',
      'When the operation is for cancer, lymph glands near the lung are taken out or sampled as well, to check whether the cancer has spread.',
      'The sealed ends stay behind: the short stump of the bronchus, and the closed ends of the arteries and of the veins.',
      'The middle and lower lobes are left with their own airway, arteries and veins untouched.',
    ],
    caveat: 'The lymph glands are not drawn.',
    notShown: ['the bag', 'lymph glands'],
  },
  after: {
    title: 'Afterwards',
    body: [
      'One or more drain tubes are left in the chest to let out air and fluid. They come out once the leak of air and fluid has slowed, usually within a few days.',
      'Over time the lobes that remain expand to fill the space. People whose lungs are otherwise healthy can usually get back to normal activity. Those who also have another lung disease may be more short of breath than before.',
      'The operation takes about two to four hours. The stay in hospital is a few days after keyhole surgery and often longer after open surgery. Getting back to normal takes weeks to months.',
      'Problems that can follow include an air leak that is slow to seal, a chest infection and an irregular heartbeat. The team will explain the risks that apply.',
      'A baby or young child still has lung growth ahead. That is one reason the operation is done early when it is needed.',
    ],
    caveat: 'A general illustration, not medical advice.',
    notShown: ['chest drains', 'the remaining lobes expanding'],
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  // The lungs are what this walkthrough is about: how see-through each part is, is set step by step.
  right_upper_lobe_tissue: { context: false },
  right_middle_lobe_tissue: { context: false },
  right_lower_lobe_tissue: { context: false },
  left_upper_lobe_tissue: { context: false },
  left_lower_lobe_tissue: { context: false },
  left_lung_airways: { context: false },
  left_lung_arteries: { context: false },
  left_lung_veins: { context: false },
  right_pulmonary_artery: {
    description:
      'The branch that carries blood to the right lung. The arteries of the upper lobe leave it first; the rest carries on to the middle and lower lobes.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The lobes are the model body’s own',
    text: 'The model assigns every airway, artery and vein branch inside the lungs to a lobe. The upper lobe shown is the branches it assigns to the right upper lobe. Automated checks confirm that each cut is marked where one of those branches meets what stays behind.',
  },
  {
    title: 'The outlines of the lobes come from an earlier release of the model body',
    text: 'The current release of the model body has the airways and blood vessels inside the lungs but not the lung tissue. The shape of each lobe is taken from the 2011 release of the same body. The two fit closely but not exactly. Almost all of the upper lobe’s branches lie inside its outline, but a few branches of the neighbouring lobes cross up to 8 millimetres into it, and low at the front of the right lung some branches reach up to 16 millimetres outside the outlines. In a real lung, neighbouring lobes are often partly joined by tissue; here they are separate shapes that touch.',
  },
  {
    title: 'Where the bronchus and one artery are cut was chosen by this project',
    text: 'The model stores the right main bronchus and the start of its branch to the upper lobe as a single piece. This project divided it with a flat cut across the base of the branch. In the same way, the larger artery of the upper lobe runs along the top of the right pulmonary artery before it becomes a separate vessel, and this project cut it where it lifts clear. Where exactly a surgeon would place each staple line was not checked against a surgical source.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It is not a picture of any one person and it is not medical advice. The surgical team may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'The arteries are this one body’s',
    text: 'This model body has two arteries to the right upper lobe: a large one that leaves the right pulmonary artery beside the superior vena cava, and a small one further out. The number and position of these arteries differ from person to person. The large one is drawn about 15 millimetres across, which may be wider than is usual.',
  },
  {
    title: 'The veins are closed with one cap',
    text: 'The veins of the upper lobe join the trunk as two branches side by side. One cap is drawn over both. The vein from the middle lobe, which joins the same trunk, is left.',
  },
  {
    title: 'The remaining lobes are not shown moving',
    text: 'After the operation the middle and lower lobes expand and shift to fill the space. The picture leaves them where they were, with a gap where the upper lobe was.',
  },
  {
    title: 'The order shown is one of several',
    text: 'Veins, then arteries, then bronchus is one common order. Some surgeons start with the tissue between the lobes, an artery or the bronchus, depending on the approach.',
  },
  {
    title: 'An adult’s chest',
    text: 'The same operation in a baby or child is done on much smaller structures. Only the relationships between the parts carry over.',
  },
];
