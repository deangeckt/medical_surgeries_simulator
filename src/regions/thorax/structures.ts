/**
 * The structures of the thorax region: what each one is called, a plain-language
 * description a parent can read, a link for further reading, and how it is drawn.
 *
 * Descriptions are original text.  Every `wikipedia` URL was checked to resolve to the
 * right article on 2026-12-02; src/regions/thorax/structures.test.ts keeps the list honest.
 */
export type StructureId =
  | 'trachea'
  | 'right_main_bronchus'
  | 'left_main_bronchus'
  | 'esophagus'
  | 'ascending_aorta'
  | 'aortic_arch'
  | 'descending_aorta'
  | 'superior_vena_cava'
  | 'heart'
  | 'pulmonary_trunk'
  | 'right_pulmonary_artery'
  | 'left_pulmonary_artery'
  | 'right_lung_arteries'
  | 'left_lung_arteries'
  | 'right_lung_airways'
  | 'left_lung_airways';

export interface StructureInfo {
  id: StructureId;
  name: string;
  /** Everyday name shown next to the anatomical one, when there is one. */
  alsoCalled?: string;
  description: string;
  wikipedia: string;
  color: string;
  /** 'mesh' = BodyParts3D geometry from the region model; 'vessel' = drawn from a centerline. */
  source: 'mesh' | 'vessel';
  /** Faint surroundings rather than a main structure. */
  context?: boolean;
}

/**
 * Tissue colours, chosen to read clearly on a dark stage.
 * Blue marks blood on its way to the lungs, red blood leaving the heart for the body.
 */
export const PALETTE = {
  airway: '#e3ece8',
  esophagus: '#e0a27c',
  aorta: '#e8463a',
  vein: '#6272d8',
  heart: '#cf5f58',
  pulmonaryArtery: '#3f93ea',
  pulmonaryArteryFocus: '#22a8f6',
  hover: '#ffe28a',
  lumen: '#5c1620',
  suture: '#10161d',
  patch: '#f1e7d6',
} as const;

export const STRUCTURES: Record<StructureId, StructureInfo> = {
  trachea: {
    id: 'trachea',
    name: 'Trachea',
    alsoCalled: 'windpipe',
    description:
      'The tube that carries air from the throat down into the chest. Hoops of cartilage hold it open. In a pulmonary artery sling, an artery presses on its back wall just above where it divides.',
    wikipedia: 'https://en.wikipedia.org/wiki/Trachea',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_main_bronchus: {
    id: 'right_main_bronchus',
    name: 'Right main bronchus',
    description:
      'The airway branch that carries air into the right lung. It is wider and steeper than the left one. The sling artery hooks over it on its way behind the windpipe.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
  },
  left_main_bronchus: {
    id: 'left_main_bronchus',
    name: 'Left main bronchus',
    description:
      'The airway branch that carries air into the left lung. The left pulmonary artery normally arches over it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
  },
  esophagus: {
    id: 'esophagus',
    name: 'Esophagus',
    alsoCalled: 'food pipe',
    description:
      'The tube that carries swallowed food to the stomach. It runs directly behind the windpipe. A sling artery squeezes between the two.',
    wikipedia: 'https://en.wikipedia.org/wiki/Esophagus',
    color: PALETTE.esophagus,
    source: 'mesh',
  },
  ascending_aorta: {
    id: 'ascending_aorta',
    name: 'Ascending aorta',
    description:
      'The first part of the body’s main artery, rising from the heart. It carries oxygen-rich blood to the whole body.',
    wikipedia: 'https://en.wikipedia.org/wiki/Ascending_aorta',
    color: PALETTE.aorta,
    source: 'mesh',
  },
  aortic_arch: {
    id: 'aortic_arch',
    name: 'Aortic arch',
    description:
      'The curve at the top of the aorta, where it turns from heading up to heading down. It passes to the left of the windpipe and over the left main bronchus. Its branches to the head and arms are not drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Aortic_arch',
    color: PALETTE.aorta,
    source: 'mesh',
  },
  descending_aorta: {
    id: 'descending_aorta',
    name: 'Descending aorta',
    description: 'The part of the aorta that runs down along the spine to supply the lower body.',
    wikipedia: 'https://en.wikipedia.org/wiki/Descending_aorta',
    color: PALETTE.aorta,
    source: 'mesh',
  },
  superior_vena_cava: {
    id: 'superior_vena_cava',
    name: 'Superior vena cava',
    description: 'The large vein that returns blood from the head and arms to the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Superior_vena_cava',
    color: PALETTE.vein,
    source: 'mesh',
  },
  heart: {
    id: 'heart',
    name: 'Heart',
    description:
      'The muscular pump. Its right side sends blood to the lungs through the pulmonary trunk; its left side sends blood to the body through the aorta.',
    wikipedia: 'https://en.wikipedia.org/wiki/Heart',
    color: PALETTE.heart,
    source: 'mesh',
  },
  pulmonary_trunk: {
    id: 'pulmonary_trunk',
    name: 'Pulmonary trunk',
    alsoCalled: 'main pulmonary artery',
    description:
      'The large artery leaving the right side of the heart. It carries blood to the lungs to pick up oxygen, and normally divides into a right and a left branch.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Pulmonary_trunk',
    color: PALETTE.pulmonaryArtery,
    source: 'vessel',
  },
  right_pulmonary_artery: {
    id: 'right_pulmonary_artery',
    name: 'Right pulmonary artery',
    description:
      'The branch that carries blood to the right lung. It crosses in front of the airway, just below where the windpipe divides.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'vessel',
  },
  left_pulmonary_artery: {
    id: 'left_pulmonary_artery',
    name: 'Left pulmonary artery',
    description:
      'The branch that carries blood to the left lung. Normally it comes straight off the pulmonary trunk. In a pulmonary artery sling it starts from the right pulmonary artery instead and loops behind the windpipe to reach the left lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery_sling',
    color: PALETTE.pulmonaryArteryFocus,
    source: 'vessel',
  },
  right_lung_arteries: {
    id: 'right_lung_arteries',
    name: 'Arteries inside the right lung',
    description:
      'Branches of the right pulmonary artery spreading through the right lung. The lung tissue around them is not drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
    context: true,
  },
  left_lung_arteries: {
    id: 'left_lung_arteries',
    name: 'Arteries inside the left lung',
    description:
      'Branches of the left pulmonary artery spreading through the left lung. The lung tissue around them is not drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
    context: true,
  },
  right_lung_airways: {
    id: 'right_lung_airways',
    name: 'Airways inside the right lung',
    description: 'The smaller branches of the airway inside the right lung. The lung tissue around them is not drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
    context: true,
  },
  left_lung_airways: {
    id: 'left_lung_airways',
    name: 'Airways inside the left lung',
    description: 'The smaller branches of the airway inside the left lung. The lung tissue around them is not drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
    context: true,
  },
};

export const STRUCTURE_IDS = Object.keys(STRUCTURES) as StructureId[];

/** How the list of parts is grouped.  Every structure belongs to exactly one group. */
export const PART_GROUPS: Array<{ id: string; name: string; parts: StructureId[] }> = [
  {
    id: 'pulmonary',
    name: 'Heart and lung arteries',
    parts: ['heart', 'pulmonary_trunk', 'right_pulmonary_artery', 'left_pulmonary_artery'],
  },
  {
    id: 'systemic',
    name: 'Aorta and veins',
    parts: ['ascending_aorta', 'aortic_arch', 'descending_aorta', 'superior_vena_cava'],
  },
  {
    id: 'airway',
    name: 'Airway and food pipe',
    parts: ['trachea', 'right_main_bronchus', 'left_main_bronchus', 'esophagus'],
  },
  {
    id: 'lungs',
    name: 'Inside the lungs',
    parts: ['right_lung_arteries', 'left_lung_arteries', 'right_lung_airways', 'left_lung_airways'],
  },
];

/** Structures that appear in the model but are deliberately not drawn in this region. */
export const NOT_DRAWN = [
  'lung tissue',
  'thymus',
  'pericardium (the sac around the heart)',
  'ligamentum arteriosum',
  'nerves',
  'pulmonary veins',
  'spine, ribs and breastbone',
  'branches of the aortic arch',
] as const;
