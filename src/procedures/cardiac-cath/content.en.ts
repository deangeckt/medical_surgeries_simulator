/**
 * The words of the walkthrough, written for someone with no medical training.
 * See ../copy.ts for the rules this text follows.
 */
import type { Card, Review, StepCopy } from '../copy.ts';

export const PROCEDURE_TITLE = 'Cardiac catheterization';

export const REVIEW: Review = {
  status: 'unreviewed',
  note: 'Not yet reviewed by a clinician. Built from published descriptions; open questions are listed in docs/medical-accuracy.md.',
  updated: '2026-12-02',
};

export const CARD: Card = {
  tags: ['Heart', 'Test and treatment'],
  labels: { condition: 'Why it is done', operation: 'What happens' },
  condition:
    'It lets the team measure and look inside the heart without opening the chest: the pressure and oxygen level in each chamber and, with X-ray dye, the shape of the heart and its arteries. Some heart problems can be treated the same way.',
  operation:
    'A thin, flexible tube is put into a blood vessel, usually at the top of the leg or at the wrist, and steered along the vessel into the heart while the team watches it on X-ray.',
};

export const STEP_COPY: Record<string, StepCopy> = {
  heart: {
    title: 'The heart and its vessels',
    body: [
      'Blood coming back from the body reaches the right side of the heart through two large veins, one from above and one from below. The right side pumps it through the pulmonary artery to the lungs.',
      'From the lungs it returns to the left side of the heart, which pumps it out through the aorta to the whole body.',
      'Because these vessels all lead to the heart, a thin tube put into a vein or an artery some way off can be steered along it into the heart itself.',
      'Blue marks the veins and the arteries to the lungs. Red marks the aorta and the small arteries that feed the heart muscle.',
    ],
    hint: 'Drag to turn the model. Point at any part to see what it is.',
  },
  entry: {
    title: 'Getting in',
    body: [
      'The catheter goes in through the skin, most often at the top of the leg. The wrist, the arm and the neck are also used.',
      'The doctor puts a needle into the blood vessel, slides a soft guide wire through it and takes the needle out. A short tube called a sheath is passed over the wire and stays in the vessel as a doorway. The catheter goes in through it.',
      'Adults are usually awake, with the skin numbed and medicine to help them relax. Children are usually asleep under a general anaesthetic or deeply sedated.',
      'Here the catheter, drawn in green, has come up the large vein from the lower body and is just below the heart.',
    ],
    caveat: 'The way in at the leg is below the edge of this model. The catheter is drawn thicker than it is.',
    notShown: ['the needle, guide wire and sheath', 'the leg and the vessels below the chest', 'the X-ray machine'],
  },
  rightHeart: {
    title: 'Through the right side of the heart',
    body: [
      'The team steers the catheter by watching it on live X-ray.',
      'From the vein it enters the right atrium, the chamber that collects blood coming back from the body. It then passes through a valve into the right ventricle, the chamber that pumps blood to the lungs.',
      'At each stop the catheter measures the blood pressure, and a little blood can be drawn back through it to measure how much oxygen it carries.',
      'The heart is drawn see-through here so that the catheter can be seen inside it.',
    ],
    caveat: 'The picture shows which chambers the catheter passes through, not exactly where in them it lies.',
  },
  lungArtery: {
    title: 'On into the lung artery',
    body: [
      'From the right ventricle the catheter passes through the pulmonary valve into the pulmonary artery, the vessel that carries blood to the lungs.',
      'Some catheters have a small balloon at the tip. Inflated for a moment in a branch of this artery, it lets the catheter read, indirectly, the pressure on the left side of the heart.',
      'Dye that shows up on X-ray can also be injected through the catheter to outline a chamber or a vessel.',
      'This is as far as a catheter in a vein goes. It does not pass through the lungs to the left side of the heart.',
    ],
    caveat: 'The balloon and the dye are not drawn.',
    notShown: ['the balloon at the tip of the catheter', 'X-ray dye'],
  },
  arteryRoute: {
    title: 'The other route: through an artery',
    body: [
      'To reach the left side of the heart, or the arteries that feed the heart muscle, a separate catheter is put into an artery instead, at the wrist or at the top of the leg.',
      'It travels against the flow of blood: up the aorta, round the arch and down to the point where the aorta leaves the heart. The two coronary arteries begin just there.',
      'Dye injected into each coronary artery shows on X-ray whether it is narrowed. The catheter can also be passed through the aortic valve into the left ventricle, the main pumping chamber.',
      'Which route is used depends on what the team needs to find out. Many tests use only one.',
    ],
    caveat: 'Drawn coming up from the leg. From the wrist, the catheter reaches the aorta through an artery of the arm.',
    notShown: ['X-ray dye', 'the route from the wrist'],
  },
  after: {
    title: 'Afterwards',
    body: [
      'The test often takes under an hour in an adult and one to four hours in a child. When the measurements and pictures are done, the catheter and the sheath are taken out.',
      'The way in is a small puncture, not a cut. Someone presses on it firmly for a while to stop it bleeding, and the person lies flat for a few hours.',
      'Most people go home the same day. Some stay overnight.',
      'A bruise where the catheter went in is common. Serious problems are rare but they do happen, and the team will explain the risks that apply.',
      'The same way in is also used for treatment: widening a narrow valve or vessel with a balloon, placing a stent, or closing an abnormal opening with a small device.',
    ],
    caveat: 'A general illustration, not medical advice.',
  },
};

/** What the parts list says about a structure in this walkthrough. */
export const STRUCTURE_NOTES = {
  heart: {
    description:
      'The muscular pump. Its right side sends blood to the lungs through the pulmonary trunk; its left side sends blood to the body through the aorta. It is drawn see-through in some steps so that the catheter can be seen inside. Its chambers and valves are not drawn as separate parts.',
  },
} as const;

/** Points about this picture listed under "How far to trust it" in the About panel. */
export const ABOUT_TRUST: Array<{ title: string; text: string }> = [
  {
    title: 'The catheter’s route is drawn, not recorded',
    text: 'It runs through the model’s own vein, heart chambers and arteries, and automated checks confirm that it stays inside each of them. It is drawn down the middle of each vessel; a real catheter leans against the walls and is steered by hand.',
  },
  {
    title: 'The inside of the heart is not drawn',
    text: 'The chambers and valves are not shown as separate parts: the heart is simply made see-through. Where the text names a valve, the catheter is passing from one chamber of the model to the next.',
  },
];

export const DISCLAIMER =
  'This is an educational illustration on generic, adult-derived anatomy. It is not a picture of any one person and it is not medical advice. The team doing the procedure may do parts of it differently.';

/** What is illustrative in the pictures; the longer form of the one-line caveats in the steps. */
export const ABOUT_CAVEATS: Array<{ title: string; text: string }> = [
  {
    title: 'The catheter is drawn too thick',
    text: 'A catheter used for this test is about 1.3 to 2 millimetres across in an adult and thinner in a small child. It is drawn about 2.4 millimetres across so that it can be seen.',
  },
  {
    title: 'The way in is not in the model',
    text: 'The model covers the chest only. The catheters appear at its lower edge, as if they had come up from the leg. A catheter put in at the wrist, the arm or the neck arrives from above instead.',
  },
  {
    title: 'One catheter at a time',
    text: 'The picture takes the first catheter out before showing the second, so that the two routes are not confused. Whether one route or both are used, and in what order, depends on the test.',
  },
  {
    title: 'Not everything is done in every test',
    text: 'Which chambers are visited, whether dye is used and whether any treatment is done at the same sitting all depend on why the test is being done.',
  },
];
