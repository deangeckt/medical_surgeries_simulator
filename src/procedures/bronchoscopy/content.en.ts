/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Bronchoscopy';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Lungs and airways', 'Test and treatment'],
  labels: { condition: 'Why it is done', operation: 'What happens' },
  condition:
    'It lets a doctor look directly inside the windpipe and the airways of the lungs, for signs of infection, bleeding, a blockage or a growth. Samples can be taken, and some airway problems can be treated the same way.',
  operation:
    'A thin, flexible tube with a light and a camera at its tip is passed through the nose or mouth, down the windpipe and into the airways of each lung.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  airways: {
    title: 'The airways',
    body: [
      'Air breathed in passes through the voice box into the windpipe (the trachea). The food pipe runs directly behind it.',
      'Low in the chest the windpipe divides into two main branches, the right and left main bronchi, one for each lung. Each divides again and again into smaller branches, like a tree turned upside down.',
      'A bronchoscopy is a look inside these airways with a bronchoscope: a thin, flexible tube with a light and a small camera at its tip. It is used to look for the cause of a problem, to take samples and sometimes to treat.',
      'The lung tissue around the airways is drawn faintly, one shape for each of the five lobes.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  entry: {
    title: 'Getting in',
    body: [
      'The bronchoscope goes in through the nose or the mouth, down the back of the throat and through the voice box, between the vocal cords, into the windpipe.',
      'In an adult the nose and throat are numbed first with a spray or a gel, and medicine is usually given through a vein to make the person relaxed and sleepy. How sleepy varies from one hospital to another. Children are given a general anaesthetic and are asleep throughout.',
      'Extra oxygen is given during the test and the oxygen level in the blood is watched. In an adult the bronchoscope is much narrower than the windpipe, so there is room to breathe around it.',
      'Here the bronchoscope, drawn in green, has come through the voice box and is in the upper part of the windpipe.',
    ],
    caveat: 'The nose, mouth, throat and voice box are above the top of this model.',
    notShown: ['the nose, mouth, throat and voice box', 'the oxygen tube', 'in a child, the breathing tube or mask the bronchoscope may be passed through'],
  },
  carina: {
    title: 'Down the windpipe',
    body: [
      'The doctor steers the bronchoscope by bending its tip, and watches the picture from its camera on a screen.',
      'On the way down they look at the lining of the windpipe. More numbing liquid may be squirted through the bronchoscope. For a moment it can feel like a drink going down the wrong way.',
      'At the lower end of the windpipe the openings of the two main bronchi come into view side by side. The ridge between them is called the carina.',
      'The windpipe is drawn see-through here so that the bronchoscope can be seen inside it.',
    ],
  },
  rightLung: {
    title: 'Into one lung',
    body: [
      'The bronchoscope is turned into one main bronchus and moved on, branch by branch. The right lung is usually looked at first.',
      'It can go a long way down: into the branch for each part of each lobe, and often one division further. The smallest airways and the air sacs are beyond its reach.',
      'Samples can be taken on the way. Salt water can be run into a small airway and sucked back up, bringing cells and germs with it. This is called a washing, or lavage. A tiny brush or forceps can be passed down a channel inside the bronchoscope to collect cells or a small piece of tissue. A fine needle can be passed through the wall of an airway to sample a lymph gland beside it.',
      'Here the tip is in the bronchus of the right lower lobe.',
    ],
    caveat: 'The picture shows which airways the bronchoscope passes through, not exactly where in them it lies. The sampling tools are not drawn.',
    notShown: ['the brush, forceps and needle', 'the salt water used for a washing'],
  },
  leftLung: {
    title: 'And the other',
    body: [
      'The bronchoscope is drawn back to the carina and turned into the other main bronchus, so that both lungs are looked at.',
      'The left main bronchus runs further than the right before it first divides.',
      'A bronchoscope can also be used to treat: to suck out thick mucus, to take out something that has been breathed in, to widen a narrowed airway, or to place a small tube called a stent that holds an airway open.',
      'For some of this a rigid bronchoscope is used instead. It is a straight metal tube passed through the mouth under a general anaesthetic. It gives more room to work, for example for heavy bleeding, and sometimes for an object a young child has breathed in.',
    ],
    caveat: 'Only the flexible bronchoscope is drawn.',
    notShown: ['the rigid bronchoscope', 'stents and other treatments'],
  },
  after: {
    title: 'Afterwards',
    body: [
      'The test usually takes between 20 and 45 minutes. The bronchoscope is then drawn back out the way it came.',
      'The throat stays numb for a while. Eating and drinking have to wait until the numbness has worn off, so that nothing goes down the wrong way: about one to two hours in an adult, and about three hours in a child who has had an anaesthetic.',
      'A sore throat, a hoarse voice and a cough are common for a day or two. Some people have a raised temperature that evening. If a sample was taken, there may be a little blood in the spit.',
      'Most people go home the same day, after being watched for a few hours. An adult who has had sedation needs someone to take them home.',
      'Serious problems are uncommon. Taking a piece of lung tissue carries a small risk of bleeding, and of air leaking out around the lung so that it partly collapses. The team will explain the risks that apply.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  // The airways inside the lungs are what this walkthrough is about: drawn solid, not faint.
  right_lung_airways: { context: false },
  left_lung_airways: { context: false },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The bronchoscope’s route is drawn, not recorded',
    text: 'It runs through the model’s own windpipe and bronchi, and automated checks confirm that it stays inside them with room to spare. It is drawn down the middle of each airway; a real bronchoscope leans against the walls and is steered by hand.',
  },
  {
    title: 'The bronchoscope is drawn at about its real size',
    text: 'It is drawn 5.2 millimetres across. The flexible bronchoscopes generally used in adults are about 5 to 5.5 millimetres across, and the model is an adult’s chest.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It is not a picture of any one person and it is not medical advice. The team doing the test may do parts of it differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'The way in is not in the model',
    text: 'The model begins at the top of the windpipe. The nose, the mouth, the throat and the voice box, which the bronchoscope passes through first, are not drawn.',
  },
  {
    title: 'An adult’s airways',
    text: 'A child’s airways are narrower and shorter, and a thinner bronchoscope is used: about 2.8 millimetres across for a newborn, 3.6 for a young child and 4.8 for an older child.',
  },
  {
    title: 'Only two branches are visited',
    text: 'The picture takes the bronchoscope down to the lower lobe of the right lung and then into the left main bronchus. A full examination looks into the branches of every lobe of both lungs in turn.',
  },
  {
    title: 'Sampling and treatment are not drawn',
    text: 'The washing, the brush, the forceps, the needle and any treatment are described in the text only.',
  },
  {
    title: 'Not everything is done in every test',
    text: 'Which airways are looked at most closely, whether samples are taken and whether anything is treated all depend on why the test is being done.',
  },
];
