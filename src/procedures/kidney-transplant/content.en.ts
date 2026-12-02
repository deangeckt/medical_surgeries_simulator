/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Kidney transplant';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Kidneys', 'Surgery'],
  condition:
    'The kidneys filter waste and extra water out of the blood. When they fail, the treatment is dialysis or a healthy kidney from a donor.',
  operation:
    'The donor kidney is placed low in the abdomen on one side. Its artery and vein are joined to the blood vessels of the pelvis, and its ureter to the bladder. The person’s own kidneys usually stay where they are.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  kidneys: {
    title: 'The kidneys and what they do',
    body: [
      'The two kidneys lie just below the rib cage, one on each side of the spine. They filter the blood all the time, taking out waste and extra water to make urine.',
      'Blood reaches each kidney through a renal artery, a branch of the aorta, the body’s main artery. The filtered blood leaves through a renal vein into the inferior vena cava, the large vein that carries blood back to the heart.',
      'Urine runs from each kidney down a thin tube, the ureter, to the bladder.',
      'Red marks arteries, blue marks veins, and pale yellow marks the ureters and the bladder. The liver, stomach and bowel, which lie in front of the kidneys, start switched off. They can be switched on in the list of parts.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  failure: {
    title: 'When the kidneys fail',
    body: [
      'When the kidneys can no longer do enough of their work, waste and water build up in the body. This is kidney failure. There are two kinds of treatment: dialysis, which filters the blood artificially, and a kidney transplant.',
      'A transplant gives the person one healthy kidney from a donor. The donor may be someone living, who can lead a healthy life with the one kidney they keep, or someone who has died.',
      'A transplant is a treatment for kidney failure. It is not a cure. The new kidney needs medicines every day for as long as it works, and it does not last for ever.',
      'Children can have a transplant too, usually once they have grown to about 10 kilograms. A child older than about two can usually be given an adult’s kidney.',
    ],
    caveat: 'The person’s own kidneys are drawn as healthy ones.',
    notShown: ['the kidney disease', 'dialysis'],
  },
  place: {
    title: 'Where the new kidney goes',
    body: [
      'The new kidney is not put where the old ones are. It is placed low in the abdomen on one side, just above the groin, in the hollow of the hip bone. The surgeon chooses the side. The right side is shown.',
      'It goes there because that is where it is easiest to join it to large blood vessels and to the bladder.',
      'The person’s own kidneys are usually left where they are. They are taken out only if they are causing trouble, such as infection or high blood pressure, or are too large to leave room.',
      'The operation is done under a general anaesthetic, through one curved cut in the lower tummy just above the groin.',
      'The new kidney is drawn in orange.',
    ],
    caveat: 'The new kidney is a copy of the model’s own left kidney, set in place by this project. The cut and the muscles are not drawn.',
    notShown: ['the tummy wall and the cut in it', 'the lining of the abdomen, which the kidney lies outside'],
  },
  vessels: {
    title: 'Joining the blood vessels',
    body: [
      'The new kidney comes with its own artery and vein. They are joined to the large artery and vein that pass through the pelvis on their way to and from the leg. Doctors call these the iliac vessels.',
      'The kidney’s artery is most often stitched onto the side of the iliac artery, and its vein onto the iliac vein beside it. Blood flow to the leg is stopped for a short time while the joins are stitched.',
      'When the joins are finished, blood is let into the new kidney.',
      'Each join is marked with a ring of stitches.',
    ],
    caveat: 'The paths of the new artery and vein are drawn by this project. Real ones are set to suit the person and the kidney.',
    notShown: ['the clamps on the iliac vessels'],
  },
  ureter: {
    title: 'Joining the ureter to the bladder',
    body: [
      'The new kidney also brings its own ureter. The surgeon joins the end of it to the bladder, so that urine from the new kidney leaves the body the usual way.',
      'A short piece of soft plastic tube, called a stent, is usually left inside the ureter while the join heals. It is taken out a few weeks later, most often with a thin camera passed into the bladder. Not every hospital uses one.',
      'A thin tube (catheter) is left in the bladder for a few days to drain the urine. Sometimes a drain is left beside the kidney for a few days as well.',
      'The cut is then closed. The operation takes about two to four hours in an adult and can take longer in a child.',
    ],
    caveat: 'The stent, the catheter and the drain are not drawn. The bladder in this model is a simple shape.',
    notShown: ['the stent', 'the catheter and the drain'],
  },
  after: {
    title: 'Afterwards',
    body: [
      'A kidney from a living donor almost always works straight away. A kidney from a donor who has died is often slow to start, taking days or sometimes weeks, and dialysis is needed until it does.',
      'The hospital stay is usually between a few days and ten days, and can be up to two weeks for a child.',
      'The body’s defences treat the new kidney as foreign and will attack it unless they are held back. This is called rejection. Medicines to prevent it are taken every day for as long as the kidney works, and missing doses can bring rejection on. Rejection does not mean the kidney is lost: it can usually be treated, and it is often found by a blood test before there are any symptoms.',
      'The medicines also make infections more likely and, over the years, some cancers, especially of the skin. Other problems that can follow include bleeding, a clot in the kidney’s blood vessels, a leak of urine and, later on, a narrowing of the kidney’s artery or ureter. The team will explain the risks that apply.',
      'A transplanted kidney does not last for ever. UK figures give an average of 20 to 25 years for a kidney from a living donor and 15 to 20 years for one from a donor who has died. US figures are lower. A child who has a transplant is likely to need another later in life.',
      'In a small child there may not be room low in the pelvis for an adult’s kidney. It may then be placed higher, sometimes inside the abdomen, and joined to the largest vessels: the inferior vena cava, and the aorta or the main artery of the pelvis.',
    ],
    caveat: 'A general illustration, not medical advice.',
    notShown: ['the healed cut', 'a small child’s different placement'],
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  iliac_arteries: {
    description:
      'The arteries the aorta divides into low in the abdomen. On each side one branch runs on through the pelvis to the leg (the external iliac artery). The artery of a transplanted kidney is usually joined to the side of it.',
  },
  iliac_veins: {
    description:
      'The veins that bring blood back from the legs and pelvis and join to form the inferior vena cava. The vein of a transplanted kidney is usually joined to the one coming from the leg (the external iliac vein).',
  },
  right_kidney: {
    description: 'One of the person’s own two kidneys. In a transplant it is usually left where it is, even though it no longer works well.',
  },
  left_kidney: {
    description: 'One of the person’s own two kidneys. In a transplant it is usually left where it is, even though it no longer works well.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The person’s own anatomy is the model body’s',
    text: 'The kidneys, their arteries and veins, the ureters, the bladder, the aorta, the vena cava, the iliac vessels and the hip bones come from the model body, one adult.',
  },
  {
    title: 'The new kidney is a copy, placed by this project',
    text: 'The transplanted kidney is a copy of the model body’s own left kidney, turned and moved without changing its size or shape. This project chose where to set it down: in the hollow of the right hip bone, about 10 millimetres clear of the bone and clear of the iliac vessels. Its exact position and tilt were not taken from a surgical source.',
  },
  {
    title: 'Its artery, vein and ureter are drawn by this project',
    text: 'A kidney in the model has no vessels attached. The three tubes are drawn from the hollow on the kidney’s inner side to the places the sources name: the external iliac artery, the external iliac vein and the bladder. Automated checks confirm that each ends on the right structure and stays clear of the bone, the kidney and the other tubes. Their lengths and paths are not measurements.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It is not a picture of any one person and it is not medical advice. The surgical team may do parts of the operation differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'The bowel is switched off because it does not fit',
    text: 'In the body the new kidney lies outside the lining that holds the bowel, and the bowel is pushed aside. The model’s bowel is where it was in the resting body, so switching on the large or small intestine shows it passing through the new kidney.',
  },
  {
    title: 'The kidney arrives with its vessels',
    text: 'A donor kidney comes with its artery, vein and ureter attached. The picture shows the kidney first and adds the artery and vein, then the ureter, one step at a time.',
  },
  {
    title: 'One arrangement of the joins',
    text: 'The artery may be joined to a different artery of the pelvis, some kidneys have more than one artery, and the way the ureter is joined to the bladder differs between surgeons. One common arrangement is shown.',
  },
  {
    title: 'A simple bladder',
    text: 'The model body’s bladder is a coarse, nearly empty shape. Where on it the ureter is joined is approximate.',
  },
  {
    title: 'Healthy-looking kidneys',
    text: 'The person’s own kidneys are drawn as the model body’s healthy ones. Failed kidneys are often small and shrunken, or in some conditions very large.',
  },
  {
    title: 'An adult’s abdomen',
    text: 'The model is an adult. In a child the same adult-sized kidney takes up much more of the space, and in a small child it may be placed and joined differently, as the last step says.',
  },
];
