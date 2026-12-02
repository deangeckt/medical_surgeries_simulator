/**
 * The structures of the abdomen region: what each one is called, a plain-language description
 * a parent can read, a link for further reading, and how it is drawn.
 *
 * Same conventions as the chest (src/regions/thorax/structures.ts).  Descriptions are original
 * text.  Every `wikipedia` URL was checked to resolve to the right article on 2026-12-02;
 * src/regions/abdomen/structures.test.ts keeps the list honest.
 */
import type { PartGroup as RegionPartGroup, StructureInfo as RegionStructureInfo } from '../parts.ts';

type SegmentNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type AbdomenId =
  | 'liver'
  | `liver_segment_${SegmentNumber}`
  | 'gallbladder'
  | 'cystic_duct'
  | 'cystic_duct_stump'
  | 'cystic_duct_end'
  | 'cystic_artery'
  | 'hepatic_ducts'
  | 'liver_bile_ducts'
  | 'hepatic_artery'
  | 'liver_arteries'
  | 'portal_vein'
  | 'liver_portal_veins'
  | 'hepatic_veins'
  | 'stomach'
  | 'duodenum'
  | 'pancreas'
  | 'spleen'
  | 'small_intestine'
  | 'colon'
  | 'appendix'
  | 'appendix_mesentery'
  | 'appendix_artery'
  | 'rectum'
  | 'donor_kidney'
  | 'donor_renal_artery'
  | 'donor_renal_vein'
  | 'donor_ureter'
  | 'right_kidney'
  | 'left_kidney'
  | 'right_adrenal_gland'
  | 'left_adrenal_gland'
  | 'right_renal_artery'
  | 'left_renal_artery'
  | 'right_renal_vein'
  | 'left_renal_vein'
  | 'right_ureter'
  | 'left_ureter'
  | 'urinary_bladder'
  | 'abdominal_aorta'
  | 'inferior_vena_cava'
  | 'celiac_trunk'
  | 'splenic_artery'
  | 'splenic_vein'
  | 'superior_mesenteric_artery'
  | 'superior_mesenteric_vein'
  | 'iliac_arteries'
  | 'iliac_veins'
  | 'diaphragm'
  | 'pelvic_bones';

export type StructureInfo = RegionStructureInfo<AbdomenId>;
export type PartGroup = RegionPartGroup<AbdomenId>;

/**
 * Tissue colours, chosen to read clearly on a dark stage.  Red marks arteries and blue the
 * veins that return to the heart, as in the chest.  The portal vein, which carries blood from
 * the gut to the liver, is violet; bile and what holds it are green.
 */
export const PALETTE = {
  liver: '#a8503f',
  gallbladder: '#4fae62',
  bileDuct: '#9ccc3c',
  artery: '#e8463a',
  vein: '#6272d8',
  portal: '#9a6ad6',
  stomach: '#e0a27c',
  bowel: '#e6b89c',
  colon: '#c98f6c',
  pancreas: '#e9c768',
  spleen: '#8f4d73',
  kidney: '#b85a4c',
  donorKidney: '#f08a5d',
  adrenal: '#e2b04a',
  ureter: '#f1dba6',
  bladder: '#f0cf7c',
  muscle: '#c98f86',
  bone: '#ddd6c6',
  hover: '#ffe28a',
  lumen: '#5c1620',
  suture: '#10161d',
  patch: '#f1e7d6',
  device: '#cfd6de',
} as const;

const SEGMENT_PLACE: Record<SegmentNumber, string> = {
  1: 'It is a small segment at the back of the liver, lying against the vena cava, and is also called the caudate lobe.',
  2: 'It is the upper, back part of the liver’s left end.',
  3: 'It is the lower, front part of the liver’s left end.',
  4: 'It lies in the middle of the liver, to the left of the gallbladder.',
  5: 'It is the lower front part of the right side of the liver. The gallbladder lies under it and under segment 4.',
  6: 'It is the lower back part of the right side of the liver.',
  7: 'It is the upper back part of the right side of the liver.',
  8: 'It is the upper front part of the right side of the liver, under the dome of the diaphragm.',
};

const segment = (number: SegmentNumber): StructureInfo => ({
  id: `liver_segment_${number}`,
  name: `Liver, segment ${number}`,
  description: `One of the eight segments surgeons divide the liver into. Each segment has its own branches of the blood vessels and its own bile duct. ${SEGMENT_PLACE[number]}`,
  wikipedia: 'https://en.wikipedia.org/wiki/Liver_segment',
  color: PALETTE.liver,
  source: 'mesh',
});

export const STRUCTURES: Record<AbdomenId, StructureInfo> = {
  liver: {
    id: 'liver',
    name: 'Liver',
    description:
      'The largest organ inside the body, high on the right under the ribs. Among many other jobs it cleans the blood coming from the gut and makes bile, a fluid that helps to digest fat.',
    wikipedia: 'https://en.wikipedia.org/wiki/Liver',
    color: PALETTE.liver,
    source: 'mesh',
  },
  liver_segment_1: segment(1),
  liver_segment_2: segment(2),
  liver_segment_3: segment(3),
  liver_segment_4: segment(4),
  liver_segment_5: segment(5),
  liver_segment_6: segment(6),
  liver_segment_7: segment(7),
  liver_segment_8: segment(8),
  gallbladder: {
    id: 'gallbladder',
    name: 'Gallbladder',
    description:
      'A small pouch tucked under the liver. It stores bile made by the liver and squeezes it out into the gut after a meal.',
    wikipedia: 'https://en.wikipedia.org/wiki/Gallbladder',
    color: PALETTE.gallbladder,
    source: 'mesh',
  },
  cystic_duct: {
    id: 'cystic_duct',
    name: 'Cystic duct',
    alsoCalled: 'duct of the gallbladder',
    description: 'The short, narrow tube that joins the gallbladder to the main bile duct. Bile flows through it both into and out of the gallbladder.',
    wikipedia: 'https://en.wikipedia.org/wiki/Cystic_duct',
    color: PALETTE.gallbladder,
    source: 'mesh',
  },
  cystic_duct_stump: {
    id: 'cystic_duct_stump',
    name: 'Cystic duct, the end at the bile duct',
    description:
      'The half of the gallbladder’s duct that joins the main bile duct. When the gallbladder is removed this end is closed and left in place as a short stump.',
    wikipedia: 'https://en.wikipedia.org/wiki/Cystic_duct',
    color: PALETTE.bileDuct,
    source: 'mesh',
  },
  cystic_duct_end: {
    id: 'cystic_duct_end',
    name: 'Cystic duct, the end at the gallbladder',
    description: 'The half of the gallbladder’s duct that joins the gallbladder. It is taken out with the gallbladder.',
    wikipedia: 'https://en.wikipedia.org/wiki/Cystic_duct',
    color: PALETTE.gallbladder,
    source: 'mesh',
  },
  cystic_artery: {
    id: 'cystic_artery',
    name: 'Cystic artery',
    alsoCalled: 'artery of the gallbladder',
    description:
      'The small artery that brings blood to the gallbladder, most often a branch of the artery to the right side of the liver. Its course differs a good deal from person to person. It is not in the model body’s data and is drawn by this project.',
    wikipedia: 'https://en.wikipedia.org/wiki/Cystic_artery',
    color: PALETTE.artery,
    source: 'vessel',
  },
  hepatic_ducts: {
    id: 'hepatic_ducts',
    name: 'Main bile duct',
    description:
      'The duct that carries bile from the liver down to the gut. Two ducts leave the liver and join into one; the duct from the gallbladder joins it lower down. Above that join it is called the common hepatic duct, and below it the common bile duct.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bile_duct',
    color: PALETTE.bileDuct,
    source: 'mesh',
  },
  liver_bile_ducts: {
    id: 'liver_bile_ducts',
    name: 'Bile ducts inside the liver',
    description: 'The branching ducts that collect bile from every part of the liver and bring it to the main bile duct.',
    wikipedia: 'https://en.wikipedia.org/wiki/Intrahepatic_bile_ducts',
    color: PALETTE.bileDuct,
    source: 'mesh',
  },
  hepatic_artery: {
    id: 'hepatic_artery',
    name: 'Hepatic artery',
    alsoCalled: 'artery to the liver',
    description: 'The artery that brings oxygen-rich blood to the liver. It divides into a right and a left branch before entering it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Common_hepatic_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  liver_arteries: {
    id: 'liver_arteries',
    name: 'Arteries inside the liver',
    description: 'The branches of the hepatic artery inside the liver, one or more to each segment.',
    wikipedia: 'https://en.wikipedia.org/wiki/Hepatic_artery_proper',
    color: PALETTE.artery,
    source: 'mesh',
  },
  portal_vein: {
    id: 'portal_vein',
    name: 'Portal vein',
    description:
      'The large vein that carries blood from the stomach, bowel and spleen to the liver, so that the liver can deal with what has been absorbed from food before it reaches the rest of the body.',
    wikipedia: 'https://en.wikipedia.org/wiki/Portal_vein',
    color: PALETTE.portal,
    source: 'mesh',
  },
  liver_portal_veins: {
    id: 'liver_portal_veins',
    name: 'Portal vein branches inside the liver',
    description: 'The branches of the portal vein inside the liver, which spread the blood from the gut through every segment.',
    wikipedia: 'https://en.wikipedia.org/wiki/Portal_vein',
    color: PALETTE.portal,
    source: 'mesh',
  },
  hepatic_veins: {
    id: 'hepatic_veins',
    name: 'Hepatic veins',
    alsoCalled: 'veins from the liver',
    description: 'The veins that drain blood out of the liver into the large vein on its way back to the heart. There are three main ones.',
    wikipedia: 'https://en.wikipedia.org/wiki/Hepatic_veins',
    color: PALETTE.vein,
    source: 'mesh',
  },
  stomach: {
    id: 'stomach',
    name: 'Stomach',
    description: 'The muscular bag that receives swallowed food, churns it and begins to digest it before passing it on to the small intestine.',
    wikipedia: 'https://en.wikipedia.org/wiki/Stomach',
    color: PALETTE.stomach,
    source: 'mesh',
  },
  duodenum: {
    id: 'duodenum',
    name: 'Duodenum',
    alsoCalled: 'first part of the small intestine',
    description: 'The first, C-shaped part of the small intestine, just beyond the stomach. Bile and the juices of the pancreas enter the gut here.',
    wikipedia: 'https://en.wikipedia.org/wiki/Duodenum',
    color: PALETTE.bowel,
    source: 'mesh',
  },
  pancreas: {
    id: 'pancreas',
    name: 'Pancreas',
    description: 'A gland behind the stomach. It makes juices that digest food, which drain into the duodenum, and hormones such as insulin, which control sugar in the blood.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pancreas',
    color: PALETTE.pancreas,
    source: 'mesh',
  },
  spleen: {
    id: 'spleen',
    name: 'Spleen',
    description: 'An organ high on the left, behind the stomach. It filters the blood and is part of the body’s defence against infection.',
    wikipedia: 'https://en.wikipedia.org/wiki/Spleen',
    color: PALETTE.spleen,
    source: 'mesh',
  },
  small_intestine: {
    id: 'small_intestine',
    name: 'Small intestine',
    alsoCalled: 'small bowel',
    description: 'The long, coiled tube in which most of the digesting and absorbing of food happens. The duodenum, its first part, is listed on its own.',
    wikipedia: 'https://en.wikipedia.org/wiki/Small_intestine',
    color: PALETTE.bowel,
    source: 'mesh',
  },
  colon: {
    id: 'colon',
    name: 'Large intestine',
    alsoCalled: 'colon',
    description:
      'The wider tube that frames the small intestine: up the right side, across under the liver and stomach, and down the left side. It absorbs water from what is left of the food. Its last S-shaped stretch before the rectum is not in this model.',
    wikipedia: 'https://en.wikipedia.org/wiki/Large_intestine',
    color: PALETTE.colon,
    source: 'mesh',
  },
  appendix: {
    id: 'appendix',
    name: 'Appendix',
    description: 'A thin, finger-shaped pouch that hangs from the start of the large intestine, low on the right.',
    wikipedia: 'https://en.wikipedia.org/wiki/Appendix_(anatomy)',
    color: PALETTE.colon,
    source: 'mesh',
  },
  appendix_mesentery: {
    id: 'appendix_mesentery',
    name: 'Fold that holds the appendix',
    alsoCalled: 'mesoappendix',
    description: 'The small fold of tissue that attaches the appendix and carries its artery.',
    wikipedia: 'https://en.wikipedia.org/wiki/Appendix_(anatomy)',
    color: PALETTE.bowel,
    source: 'mesh',
  },
  appendix_artery: {
    id: 'appendix_artery',
    name: 'Artery of the appendix',
    description: 'The small artery that brings blood to the appendix.',
    wikipedia: 'https://en.wikipedia.org/wiki/Appendicular_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  rectum: {
    id: 'rectum',
    name: 'Rectum',
    description: 'The last part of the large intestine, where stool is held before it leaves the body.',
    wikipedia: 'https://en.wikipedia.org/wiki/Rectum',
    color: PALETTE.colon,
    source: 'mesh',
  },
  donor_kidney: {
    id: 'donor_kidney',
    name: 'Transplanted kidney',
    description:
      'The kidney given by a donor. It is placed low in the abdomen on one side, not where the person’s own kidneys are. In this model it is a copy of the model body’s own left kidney, set down by this project.',
    wikipedia: 'https://en.wikipedia.org/wiki/Kidney_transplantation',
    color: PALETTE.donorKidney,
    source: 'mesh',
    placedByAnOperation: true,
  },
  donor_renal_artery: {
    id: 'donor_renal_artery',
    name: 'Artery of the transplanted kidney',
    description: 'The donor kidney’s own artery, joined to an artery of the pelvis so that blood flows into the new kidney. Drawn by this project.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_artery',
    color: PALETTE.artery,
    source: 'vessel',
  },
  donor_renal_vein: {
    id: 'donor_renal_vein',
    name: 'Vein of the transplanted kidney',
    description: 'The donor kidney’s own vein, joined to a vein of the pelvis so that blood can leave the new kidney. Drawn by this project.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_vein',
    color: PALETTE.vein,
    source: 'vessel',
  },
  donor_ureter: {
    id: 'donor_ureter',
    name: 'Ureter of the transplanted kidney',
    description: 'The donor kidney’s own tube for urine, joined to the bladder. Drawn by this project.',
    wikipedia: 'https://en.wikipedia.org/wiki/Ureter',
    color: PALETTE.ureter,
    source: 'vessel',
  },
  right_kidney: {
    id: 'right_kidney',
    name: 'Right kidney',
    description:
      'One of the two kidneys, which lie at the back of the abdomen on either side of the spine. They filter waste and spare water out of the blood and turn them into urine. The right one sits a little lower than the left, under the liver.',
    wikipedia: 'https://en.wikipedia.org/wiki/Kidney',
    color: PALETTE.kidney,
    source: 'mesh',
  },
  left_kidney: {
    id: 'left_kidney',
    name: 'Left kidney',
    description:
      'One of the two kidneys, which lie at the back of the abdomen on either side of the spine. They filter waste and spare water out of the blood and turn them into urine.',
    wikipedia: 'https://en.wikipedia.org/wiki/Kidney',
    color: PALETTE.kidney,
    source: 'mesh',
  },
  right_adrenal_gland: {
    id: 'right_adrenal_gland',
    name: 'Right adrenal gland',
    description: 'A small gland that sits on top of the kidney. It makes hormones, among them adrenaline and cortisol. It is not part of the kidney.',
    wikipedia: 'https://en.wikipedia.org/wiki/Adrenal_gland',
    color: PALETTE.adrenal,
    source: 'mesh',
  },
  left_adrenal_gland: {
    id: 'left_adrenal_gland',
    name: 'Left adrenal gland',
    description: 'A small gland that sits on top of the kidney. It makes hormones, among them adrenaline and cortisol. It is not part of the kidney.',
    wikipedia: 'https://en.wikipedia.org/wiki/Adrenal_gland',
    color: PALETTE.adrenal,
    source: 'mesh',
  },
  right_renal_artery: {
    id: 'right_renal_artery',
    name: 'Right renal artery',
    alsoCalled: 'artery to the right kidney',
    description: 'The artery that brings blood from the aorta to the right kidney, with its branches inside the kidney.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  left_renal_artery: {
    id: 'left_renal_artery',
    name: 'Left renal artery',
    alsoCalled: 'artery to the left kidney',
    description: 'The artery that brings blood from the aorta to the left kidney, with its branches inside the kidney.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  right_renal_vein: {
    id: 'right_renal_vein',
    name: 'Right renal vein',
    alsoCalled: 'vein from the right kidney',
    description: 'The vein that returns cleaned blood from the right kidney to the large vein beside the spine, with its branches inside the kidney.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_vein',
    color: PALETTE.vein,
    source: 'mesh',
  },
  left_renal_vein: {
    id: 'left_renal_vein',
    name: 'Left renal vein',
    alsoCalled: 'vein from the left kidney',
    description:
      'The vein that returns cleaned blood from the left kidney, with its branches inside the kidney. It is longer than the right one, because it has to cross in front of the aorta to reach the large vein on the right of the spine.',
    wikipedia: 'https://en.wikipedia.org/wiki/Renal_vein',
    color: PALETTE.vein,
    source: 'mesh',
  },
  right_ureter: {
    id: 'right_ureter',
    name: 'Right ureter',
    description: 'The narrow tube that carries urine from the right kidney down to the bladder.',
    wikipedia: 'https://en.wikipedia.org/wiki/Ureter',
    color: PALETTE.ureter,
    source: 'mesh',
  },
  left_ureter: {
    id: 'left_ureter',
    name: 'Left ureter',
    description: 'The narrow tube that carries urine from the left kidney down to the bladder.',
    wikipedia: 'https://en.wikipedia.org/wiki/Ureter',
    color: PALETTE.ureter,
    source: 'mesh',
  },
  urinary_bladder: {
    id: 'urinary_bladder',
    name: 'Bladder',
    description: 'The muscular bag low in the pelvis that stores urine until it is passed. In this model its shape is only a rough outline.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bladder',
    color: PALETTE.bladder,
    source: 'mesh',
  },
  abdominal_aorta: {
    id: 'abdominal_aorta',
    name: 'Aorta',
    description: 'The body’s main artery, here on its way down through the abdomen in front of the spine. It gives branches to every organ and then divides in two, one for each leg.',
    wikipedia: 'https://en.wikipedia.org/wiki/Abdominal_aorta',
    color: PALETTE.artery,
    source: 'mesh',
  },
  inferior_vena_cava: {
    id: 'inferior_vena_cava',
    name: 'Inferior vena cava',
    description: 'The large vein that brings blood from the legs, the kidneys and the liver back up to the heart. It runs beside the aorta, on its right.',
    wikipedia: 'https://en.wikipedia.org/wiki/Inferior_vena_cava',
    color: PALETTE.vein,
    source: 'mesh',
  },
  celiac_trunk: {
    id: 'celiac_trunk',
    name: 'Celiac trunk',
    description: 'The first large branch of the aorta in the abdomen. It is short and at once divides into arteries for the liver, the stomach and the spleen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Celiac_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  splenic_artery: {
    id: 'splenic_artery',
    name: 'Splenic artery',
    alsoCalled: 'artery to the spleen',
    description: 'The artery that runs along the top of the pancreas to the spleen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Splenic_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  splenic_vein: {
    id: 'splenic_vein',
    name: 'Splenic vein',
    alsoCalled: 'vein from the spleen',
    description: 'The vein that carries blood from the spleen towards the liver. Behind the pancreas it joins the vein from the bowel to form the portal vein.',
    wikipedia: 'https://en.wikipedia.org/wiki/Splenic_vein',
    color: PALETTE.portal,
    source: 'mesh',
  },
  superior_mesenteric_artery: {
    id: 'superior_mesenteric_artery',
    name: 'Superior mesenteric artery',
    alsoCalled: 'main artery to the bowel',
    description: 'A large branch of the aorta that supplies the small intestine and the first half of the large intestine.',
    wikipedia: 'https://en.wikipedia.org/wiki/Superior_mesenteric_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  superior_mesenteric_vein: {
    id: 'superior_mesenteric_vein',
    name: 'Superior mesenteric vein',
    alsoCalled: 'main vein from the bowel',
    description: 'The vein that collects blood from the small intestine and the first half of the large intestine and carries it towards the liver.',
    wikipedia: 'https://en.wikipedia.org/wiki/Superior_mesenteric_vein',
    color: PALETTE.portal,
    source: 'mesh',
  },
  iliac_arteries: {
    id: 'iliac_arteries',
    name: 'Iliac arteries',
    alsoCalled: 'arteries of the pelvis',
    description:
      'The two arteries the aorta divides into, and their branches. On each side one branch (the internal iliac artery) supplies the organs of the pelvis and the other (the external iliac artery) carries on into the leg.',
    wikipedia: 'https://en.wikipedia.org/wiki/Common_iliac_artery',
    color: PALETTE.artery,
    source: 'mesh',
  },
  iliac_veins: {
    id: 'iliac_veins',
    name: 'Iliac veins',
    alsoCalled: 'veins of the pelvis',
    description: 'The veins that bring blood back from the legs and the pelvis. They run beside the arteries of the same name and join to form the inferior vena cava.',
    wikipedia: 'https://en.wikipedia.org/wiki/Common_iliac_vein',
    color: PALETTE.vein,
    source: 'mesh',
  },
  diaphragm: {
    id: 'diaphragm',
    name: 'Diaphragm',
    description: 'The sheet of muscle that separates the chest from the abdomen and does most of the work of breathing. The liver, the stomach and the spleen lie directly beneath it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Thoracic_diaphragm',
    color: PALETTE.muscle,
    source: 'mesh',
    context: true,
  },
  pelvic_bones: {
    id: 'pelvic_bones',
    name: 'Bones of the pelvis',
    description: 'The two hip bones and, between them at the back, the sacrum, the lowest part of the spine. The wide, shallow hollow on the inside of each hip bone is called the iliac fossa.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pelvis',
    color: PALETTE.bone,
    source: 'mesh',
    context: true,
  },
};

export const STRUCTURE_IDS = Object.keys(STRUCTURES) as AbdomenId[];

/**
 * Structures the region model stores in pieces.  A procedure lists either the whole, and
 * gets the pieces drawn as one part, or the pieces it wants to tell apart, never both.
 */
export const PIECES: Partial<Record<AbdomenId, AbdomenId[]>> = {
  liver: [
    'liver_segment_1',
    'liver_segment_2',
    'liver_segment_3',
    'liver_segment_4',
    'liver_segment_5',
    'liver_segment_6',
    'liver_segment_7',
    'liver_segment_8',
  ],
  cystic_duct: ['cystic_duct_stump', 'cystic_duct_end'],
};

/** How the list of parts is grouped.  Every structure belongs to exactly one group. */
export const PART_GROUPS: PartGroup[] = [
  {
    id: 'transplant',
    name: 'Transplanted kidney',
    parts: ['donor_kidney', 'donor_renal_artery', 'donor_renal_vein', 'donor_ureter'],
  },
  {
    id: 'biliary',
    name: 'Gallbladder and bile ducts',
    parts: ['gallbladder', 'cystic_duct', 'cystic_duct_end', 'cystic_duct_stump', 'cystic_artery', 'hepatic_ducts', 'liver_bile_ducts'],
  },
  {
    id: 'liver',
    name: 'Liver',
    parts: [
      'liver',
      'liver_segment_1',
      'liver_segment_2',
      'liver_segment_3',
      'liver_segment_4',
      'liver_segment_5',
      'liver_segment_6',
      'liver_segment_7',
      'liver_segment_8',
      'hepatic_artery',
      'liver_arteries',
      'portal_vein',
      'liver_portal_veins',
      'hepatic_veins',
    ],
  },
  {
    id: 'urinary',
    name: 'Kidneys and bladder',
    parts: [
      'right_kidney',
      'left_kidney',
      'right_renal_artery',
      'left_renal_artery',
      'right_renal_vein',
      'left_renal_vein',
      'right_ureter',
      'left_ureter',
      'urinary_bladder',
      'right_adrenal_gland',
      'left_adrenal_gland',
    ],
  },
  {
    id: 'gut',
    name: 'Stomach and bowel',
    parts: ['stomach', 'duodenum', 'pancreas', 'spleen', 'small_intestine', 'colon', 'appendix', 'appendix_mesentery', 'appendix_artery', 'rectum'],
  },
  {
    id: 'vessels',
    name: 'Main blood vessels',
    parts: [
      'abdominal_aorta',
      'inferior_vena_cava',
      'iliac_arteries',
      'iliac_veins',
      'celiac_trunk',
      'splenic_artery',
      'splenic_vein',
      'superior_mesenteric_artery',
      'superior_mesenteric_vein',
    ],
  },
  { id: 'frame', name: 'Surroundings', parts: ['diaphragm', 'pelvic_bones'] },
];

/** Parts of the abdomen that are not in the model at all. */
export const NEVER_DRAWN = [
  'skin, muscles and the wall of the abdomen',
  'the lining of the abdomen (peritoneum) and the folds that hold the bowel',
  'nerves and lymph glands',
  'spine and ribs',
] as const;
