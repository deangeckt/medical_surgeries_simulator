/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Gallbladder removal';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Abdomen', 'Surgery'],
  condition:
    'The gallbladder is a small pouch under the liver that stores bile. Stones that form inside it can block a duct and cause attacks of pain, inflammation or jaundice.',
  operation:
    'Working through a few small cuts, the surgeon closes and cuts the gallbladder’s duct and its artery, frees the gallbladder from the liver and takes it out. Bile then runs straight from the liver to the gut.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  gallbladder: {
    title: 'The gallbladder and the bile ducts',
    body: [
      'The liver makes bile, a fluid that helps the body digest fat. Bile leaves the liver through the bile duct and runs down to the first part of the gut, the duodenum.',
      'The gallbladder is a small pouch under the liver, on the right side of the upper tummy. It stores bile, makes it stronger, and sends it on to the gut.',
      'A short, narrow tube called the cystic duct joins the gallbladder to the main bile duct. Bile goes into and out of the gallbladder through it.',
      'Green marks the gallbladder and yellow-green the bile ducts. The liver is drawn see-through so that they can be seen under and behind it.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  stones: {
    title: 'Gallstones',
    body: [
      'Gallstones are hard lumps that form in the gallbladder, usually from cholesterol or from bilirubin, a pigment in bile. They can be as small as a grain of sand or as large as a golf ball.',
      'Most people who have gallstones have no symptoms and need no treatment. Trouble starts when a stone blocks a duct. That can cause attacks of pain in the tummy, an inflamed gallbladder, yellowing of the skin and eyes (jaundice) or an inflamed pancreas.',
      'When stones cause problems like these, the usual treatment is to take out the whole gallbladder with the stones in it. It is one of the most common operations in adults.',
      'Gallstones are less common in children and teenagers, but are being found more often. In a child they may be linked to a blood condition such as sickle cell disease, to obesity or to long-term feeding into a vein. Often no cause is found. A child’s gallbladder may also be removed because it does not squeeze properly.',
    ],
    caveat: 'The stones are not drawn, and the gallbladder is drawn as a healthy one.',
    notShown: ['gallstones', 'inflammation of the gallbladder'],
  },
  access: {
    title: 'Getting in',
    body: [
      'The operation is done under a general anaesthetic. Most people have keyhole surgery, called laparoscopic cholecystectomy.',
      'The surgeon makes three or four small cuts in the tummy, one of them at or near the belly button. The tummy is filled with gas, usually carbon dioxide, to make room to see and work. A thin camera goes in through one cut and slim instruments through the others.',
      'The far end of the gallbladder is held and lifted up towards the right shoulder. That opens out the area under the liver where the gallbladder’s duct and artery run.',
      'Sometimes the surgeon cannot remove the gallbladder safely by keyhole and changes to open surgery, through one longer cut. That is a decision made for safety. It does not mean something has gone wrong.',
      'The picture now looks up at the underside of the liver from below and in front, roughly the way the camera looks.',
    ],
    caveat: 'The tummy wall, the cuts, the gas and the instruments are not drawn. The gallbladder is not shown lifted.',
    notShown: ['the tummy wall and the cuts in it', 'the gas', 'the camera and instruments'],
  },
  divide: {
    title: 'The duct and the artery',
    body: [
      'Two things connect the gallbladder to the rest of the body: its duct (the cystic duct) and its artery (the cystic artery). What lies next to them has to be left alone, above all the main bile duct.',
      'The way these parts are arranged differs from person to person. So before cutting anything, surgeons use a checking method called the critical view of safety. The fat and tissue around the neck of the gallbladder are cleared away and the lowest part of the gallbladder is freed from the liver, until two structures, and only two, are seen going into the gallbladder.',
      'The duct and the artery are then each closed with small clips and cut between the clips.',
      'In some operations an X-ray of the bile ducts is taken as well, with dye passed in through the cystic duct.',
    ],
    caveat: 'The clips are drawn as plain caps. The artery is drawn by this project and its real course varies.',
    notShown: ['the fat and tissue that are cleared away', 'the clips as they really look'],
  },
  remove: {
    title: 'Taking the gallbladder out',
    body: [
      'The gallbladder is now held only by the underside of the liver. The surgeon separates it from the liver, starting at its neck, with an instrument that seals as it cuts.',
      'The gallbladder is put in a small bag and pulled out through one of the small cuts, usually the one at the belly button.',
      'The gas is let out and the cuts are closed. The closed ends of the duct and the artery stay behind.',
      'The operation usually takes about an hour and sometimes up to two.',
    ],
    caveat: 'The bag is not drawn. The gallbladder simply fades from the picture.',
    notShown: ['the bag', 'the surface of the liver where the gallbladder lay'],
  },
  after: {
    title: 'Afterwards',
    body: [
      'Bile now flows from the liver down the bile duct and straight into the gut, without being stored on the way. People can live normally without a gallbladder.',
      'After keyhole surgery most people go home the same day or the day after, and are back to their usual activities in a week or two. After open surgery the hospital stay and the recovery are longer.',
      'Pain in the shoulder for a day or two is common. It is caused by the gas and it passes.',
      'Some people have looser stools, bloating or indigestion afterwards. This usually settles, but in some it lasts.',
      'Problems that can follow include infection, bleeding, a leak of bile, and a stone left in the bile duct, which needs separate treatment. Injury to the main bile duct is the one surgeons work hardest to avoid. It happens in a few of every 1,000 operations. The team will explain the risks that apply.',
      'In children the operation is usually done by keyhole surgery too.',
    ],
    caveat: 'A general illustration, not medical advice.',
    notShown: ['the healed cuts'],
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  hepatic_ducts: {
    description:
      'The duct that carries bile from the liver down to the gut. The duct from the gallbladder joins it part-way down. It is the structure the surgeon most needs to leave untouched when the gallbladder is removed.',
  },
  cystic_duct_stump: {
    description:
      'The part of the gallbladder’s duct that joins the main bile duct. It is closed with clips and left in place as a short stump. Where the duct is divided was chosen by this project.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The gallbladder, the ducts and the liver are the model body’s own',
    text: 'Their shapes and positions come from the model body, one adult. Automated checks confirm that the gallbladder lies against the liver, that its duct runs from the gallbladder to the main bile duct, and that the main duct reaches the duodenum.',
  },
  {
    title: 'The artery of the gallbladder is drawn by this project',
    text: 'The model body’s data has no cystic artery. This project drew one from the end of the model’s hepatic artery to the neck of the gallbladder, which is the usual arrangement: in about 8 or 9 people in 10 it comes from the artery to the right side of the liver. Its course in a real person can be quite different, and some people have more than one. Part of the drawn artery lies a few millimetres inside the model’s liver outline.',
  },
  {
    title: 'Where the duct and the artery are cut was chosen by this project',
    text: 'The model stores the cystic duct as one piece. This project divided it with a flat cut about half-way along, and cut the drawn artery two-fifths of the way along. Where a surgeon places the clips was not checked against a surgical source.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It is not a picture of any one person and it is not medical advice. The surgical team may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'A thin, short cystic duct',
    text: 'In this model body the cystic duct is about 2 millimetres wide and 16 millimetres long. Published measurements give a usual length of 2 to 4 centimetres and a width of 1 to 5 millimetres, so this one is at the small end.',
  },
  {
    title: 'One name for the whole main duct',
    text: 'Doctors call the main bile duct the common hepatic duct above the point where the cystic duct joins it, and the common bile duct below. The model body stores it as a single part, shown here as the main bile duct.',
  },
  {
    title: 'Nothing moves',
    text: 'In the operation the gallbladder is lifted up over the liver, which changes how the duct and artery lie. The picture leaves every part where it is in the resting body.',
  },
  {
    title: 'Clips as caps, and no gap at the cuts',
    text: 'Each closed end is marked with one plain cap. In the operation, clips are put on both sides of each cut. The cut ends are not drawn apart.',
  },
  {
    title: 'A healthy gallbladder',
    text: 'The gallbladder drawn is a healthy one, with no stones. A diseased gallbladder can be swollen, thick-walled or stuck to its neighbours, which makes the operation harder.',
  },
  {
    title: 'An adult’s abdomen',
    text: 'The same operation in a child is done on smaller structures. Only the relationships between the parts carry over.',
  },
];
