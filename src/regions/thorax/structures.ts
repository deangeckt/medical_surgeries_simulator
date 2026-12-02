/**
 * The structures of the thorax region: what each one is called, a plain-language
 * description a parent can read, a link for further reading, and how it is drawn.
 *
 * The descriptions here are general.  A procedure shows only the structures it lists, and
 * can say something more specific about one of them (`structureNotes`); `partsFor` puts
 * the two together for the interface.
 *
 * Descriptions are original text.  Every `wikipedia` URL was checked to resolve to the
 * right article on 2026-12-02; src/regions/thorax/structures.test.ts keeps the list honest.
 */
import type { StructureNote } from '../../viewer/types.ts';
import { partsFor as regionPartsFor, type PartGroup as RegionPartGroup, type Parts as RegionParts, type StructureInfo as RegionStructureInfo } from '../parts.ts';

export type StructureId =
  | 'trachea'
  | 'right_main_bronchus'
  | 'left_main_bronchus'
  | 'esophagus'
  | 'ascending_aorta'
  | 'aortic_arch'
  | 'arch_branches'
  | 'aortic_narrowing'
  | 'descending_aorta'
  | 'superior_vena_cava'
  | 'inferior_vena_cava'
  | 'heart'
  | 'right_coronary_artery'
  | 'right_coronary_branches'
  | 'left_coronary_artery'
  | 'bypass_graft'
  | 'pulmonary_trunk'
  | 'right_pulmonary_artery'
  | 'left_pulmonary_artery'
  | 'ductus_arteriosus'
  | 'catheter'
  | 'bronchoscope'
  | 'right_bronchus_trunk'
  | 'right_upper_lobe_bronchus'
  | 'right_upper_lobe_airways'
  | 'right_upper_lobe_arteries'
  | 'right_upper_lobe_veins'
  | 'right_lower_lobes_airways'
  | 'right_lower_lobes_arteries'
  | 'right_lower_lobes_veins'
  | 'left_lung_veins'
  | 'right_lung_arteries'
  | 'left_lung_arteries'
  | 'right_lung_airways'
  | 'left_lung_airways'
  | 'right_upper_lobe_tissue'
  | 'right_middle_lobe_tissue'
  | 'right_lower_lobe_tissue'
  | 'left_upper_lobe_tissue'
  | 'left_lower_lobe_tissue';

export type StructureInfo = RegionStructureInfo<StructureId>;

/**
 * Tissue colours, chosen to read clearly on a dark stage.
 * Blue marks blood on its way to the lungs, red blood leaving the heart for the body.
 * The veins coming back from the lungs carry the same oxygen-rich blood as the aorta and
 * are a lighter red.
 */
export const PALETTE = {
  airway: '#e3ece8',
  esophagus: '#e0a27c',
  aorta: '#e8463a',
  vein: '#6272d8',
  heart: '#cf5f58',
  pulmonaryArtery: '#3f93ea',
  pulmonaryArteryFocus: '#22a8f6',
  pulmonaryVein: '#ff8f73',
  lung: '#e6b0aa',
  coronary: '#b01228',
  graft: '#ff6f9f',
  ductus: '#c77dff',
  /** Instruments are green, a colour no tissue here has. */
  catheter: '#1fd07a',
  hover: '#ffe28a',
  lumen: '#5c1620',
  suture: '#10161d',
  patch: '#f1e7d6',
  device: '#cfd6de',
} as const;

export const STRUCTURES: Record<StructureId, StructureInfo> = {
  trachea: {
    id: 'trachea',
    name: 'Trachea',
    alsoCalled: 'windpipe',
    description:
      'The tube that carries air from the throat down into the chest. Hoops of cartilage hold it open. Low in the chest it divides into two main branches, one for each lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Trachea',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_main_bronchus: {
    id: 'right_main_bronchus',
    name: 'Right main bronchus',
    description: 'The airway branch that carries air into the right lung. It is wider and steeper than the left one.',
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
    description: 'The tube that carries swallowed food to the stomach. It runs directly behind the windpipe.',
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
      'The curve at the top of the aorta, where it turns from heading up to heading down. It passes to the left of the windpipe and over the left main bronchus. Three branches leave it for the head and arms.',
    wikipedia: 'https://en.wikipedia.org/wiki/Aortic_arch',
    color: PALETTE.aorta,
    source: 'mesh',
  },
  arch_branches: {
    id: 'arch_branches',
    name: 'Branches of the aortic arch',
    description:
      'Three arteries leave the top of the arch. The first supplies the right arm and the right side of the head, the second the left side of the head, and the third (the left subclavian artery) the left arm.',
    wikipedia: 'https://en.wikipedia.org/wiki/Aortic_arch',
    color: PALETTE.aorta,
    source: 'mesh',
  },
  aortic_narrowing: {
    id: 'aortic_narrowing',
    name: 'Narrowed section of the aorta',
    alsoCalled: 'coarctation',
    description:
      'A short stretch of the aorta that is much narrower than it should be, usually just beyond the branch to the left arm. Less blood gets past it to the lower body, and the heart has to push harder.',
    wikipedia: 'https://en.wikipedia.org/wiki/Coarctation_of_the_aorta',
    color: PALETTE.aorta,
    source: 'vessel',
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
  inferior_vena_cava: {
    id: 'inferior_vena_cava',
    name: 'Inferior vena cava',
    description:
      'The large vein that returns blood from the lower body to the heart. It comes up through the diaphragm and opens into the right atrium, the collecting chamber on the right side of the heart. Only its uppermost part is drawn.',
    wikipedia: 'https://en.wikipedia.org/wiki/Inferior_vena_cava',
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
  right_coronary_artery: {
    id: 'right_coronary_artery',
    name: 'Right coronary artery',
    description:
      'One of the two arteries that feed the heart muscle itself. It leaves the aorta just above the heart and runs in the groove between the right atrium and the right ventricle.',
    wikipedia: 'https://en.wikipedia.org/wiki/Right_coronary_artery',
    color: PALETTE.coronary,
    source: 'vessel',
  },
  right_coronary_branches: {
    id: 'right_coronary_branches',
    name: 'Branches of the right coronary artery',
    description: 'Smaller branches of the right coronary artery, spreading over the right side and the underside of the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Right_coronary_artery',
    color: PALETTE.coronary,
    source: 'mesh',
  },
  left_coronary_artery: {
    id: 'left_coronary_artery',
    name: 'Left coronary artery',
    description:
      'The other artery that feeds the heart muscle. Soon after leaving the aorta it divides: one branch runs down the front of the heart, the other round its left side.',
    wikipedia: 'https://en.wikipedia.org/wiki/Left_coronary_artery',
    color: PALETTE.coronary,
    source: 'mesh',
  },
  bypass_graft: {
    id: 'bypass_graft',
    name: 'Bypass graft',
    description:
      'A length of healthy blood vessel taken from elsewhere in the body and sewn in as a new route for blood, round a narrowed part of a coronary artery.',
    wikipedia: 'https://en.wikipedia.org/wiki/Coronary_artery_bypass_surgery',
    color: PALETTE.graft,
    source: 'vessel',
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
      'The branch that carries blood to the left lung. It comes off the pulmonary trunk and arches over the left main bronchus.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArteryFocus,
    source: 'vessel',
  },
  ductus_arteriosus: {
    id: 'ductus_arteriosus',
    name: 'Ductus arteriosus',
    alsoCalled: 'the duct',
    description:
      'A short vessel joining the pulmonary artery to the aorta. Before birth it lets blood bypass the lungs, which are not yet in use. It normally closes by itself in the first days of life.',
    wikipedia: 'https://en.wikipedia.org/wiki/Ductus_arteriosus',
    color: PALETTE.ductus,
    source: 'vessel',
  },
  catheter: {
    id: 'catheter',
    name: 'Catheter',
    description:
      'A long, thin, flexible tube. It is passed into a blood vessel and steered to the heart while the team watches it on X-ray. It is drawn thicker than it really is so that it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Cardiac_catheterization',
    color: PALETTE.catheter,
    source: 'vessel',
  },
  bronchoscope: {
    id: 'bronchoscope',
    name: 'Bronchoscope',
    description:
      'A thin, flexible tube with a light and a camera at its tip. It is passed through the nose or the mouth and down the windpipe, so that the doctor can look inside the airways and take samples.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchoscopy',
    color: PALETTE.catheter,
    source: 'vessel',
  },
  right_bronchus_trunk: {
    id: 'right_bronchus_trunk',
    name: 'Right main bronchus',
    description:
      'The airway branch that carries air into the right lung. Its first side branch, to the upper lobe, is listed separately here; the rest carries on down to the middle and lower lobes.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_upper_lobe_bronchus: {
    id: 'right_upper_lobe_bronchus',
    name: 'Bronchus of the right upper lobe',
    description:
      'The side branch of the right main bronchus that carries air to the upper lobe of the right lung. Every airway of that lobe comes from it.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_upper_lobe_airways: {
    id: 'right_upper_lobe_airways',
    name: 'Airways of the right upper lobe',
    description:
      'The airway branches inside the upper of the right lung’s three lobes. They all come from one side branch of the right main bronchus.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_upper_lobe_arteries: {
    id: 'right_upper_lobe_arteries',
    name: 'Arteries of the right upper lobe',
    description:
      'The branches of the right pulmonary artery that carry blood into the right upper lobe to pick up oxygen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
  },
  right_upper_lobe_veins: {
    id: 'right_upper_lobe_veins',
    name: 'Veins of the right upper lobe',
    description:
      'The veins that carry blood, now rich in oxygen, out of the right upper lobe and back towards the left side of the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_vein',
    color: PALETTE.pulmonaryVein,
    source: 'mesh',
  },
  right_lower_lobes_airways: {
    id: 'right_lower_lobes_airways',
    name: 'Airways of the right middle and lower lobes',
    description:
      'The airway branches inside the other two lobes of the right lung, the middle and the lower.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.airway,
    source: 'mesh',
  },
  right_lower_lobes_arteries: {
    id: 'right_lower_lobes_arteries',
    name: 'Arteries of the right middle and lower lobes',
    description:
      'The branches of the right pulmonary artery that carry blood into the middle and lower lobes of the right lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
  },
  right_lower_lobes_veins: {
    id: 'right_lower_lobes_veins',
    name: 'Veins of the right middle and lower lobes',
    description:
      'The veins that carry oxygen-rich blood out of the middle and lower lobes of the right lung, and the two short trunks through which all the veins of the right lung reach the left side of the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_vein',
    color: PALETTE.pulmonaryVein,
    source: 'mesh',
  },
  right_upper_lobe_tissue: {
    id: 'right_upper_lobe_tissue',
    name: 'Lung tissue of the right upper lobe',
    description:
      'The spongy tissue of the upper of the right lung’s three lobes, where air and blood meet. Drawn see-through, so that the airways and blood vessels inside it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.lung,
    source: 'mesh',
    context: true,
  },
  right_middle_lobe_tissue: {
    id: 'right_middle_lobe_tissue',
    name: 'Lung tissue of the right middle lobe',
    description:
      'The spongy tissue of the middle lobe of the right lung, the smallest of its three. It lies at the front, beside the heart. Drawn see-through, so that the airways and blood vessels inside it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.lung,
    source: 'mesh',
    context: true,
  },
  right_lower_lobe_tissue: {
    id: 'right_lower_lobe_tissue',
    name: 'Lung tissue of the right lower lobe',
    description:
      'The spongy tissue of the lower lobe of the right lung. It reaches from the diaphragm high up the back of the chest. Drawn see-through, so that the airways and blood vessels inside it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.lung,
    source: 'mesh',
    context: true,
  },
  left_upper_lobe_tissue: {
    id: 'left_upper_lobe_tissue',
    name: 'Lung tissue of the left upper lobe',
    description:
      'The spongy tissue of the upper of the left lung’s two lobes. It curves round the left side of the heart. Drawn see-through, so that the airways and blood vessels inside it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.lung,
    source: 'mesh',
    context: true,
  },
  left_lower_lobe_tissue: {
    id: 'left_lower_lobe_tissue',
    name: 'Lung tissue of the left lower lobe',
    description:
      'The spongy tissue of the lower lobe of the left lung. It reaches from the diaphragm high up the back of the chest. Drawn see-through, so that the airways and blood vessels inside it can be seen.',
    wikipedia: 'https://en.wikipedia.org/wiki/Lung#Lobes',
    color: PALETTE.lung,
    source: 'mesh',
    context: true,
  },
  left_lung_veins: {
    id: 'left_lung_veins',
    name: 'Veins of the left lung',
    description:
      'The veins that carry oxygen-rich blood out of the left lung and back to the left side of the heart.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_vein',
    color: PALETTE.pulmonaryVein,
    source: 'mesh',
    context: true,
  },
  right_lung_arteries: {
    id: 'right_lung_arteries',
    name: 'Arteries inside the right lung',
    description:
      'Branches of the right pulmonary artery spreading through the right lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
    context: true,
  },
  left_lung_arteries: {
    id: 'left_lung_arteries',
    name: 'Arteries inside the left lung',
    description:
      'Branches of the left pulmonary artery spreading through the left lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
    color: PALETTE.pulmonaryArtery,
    source: 'mesh',
    context: true,
  },
  right_lung_airways: {
    id: 'right_lung_airways',
    name: 'Airways inside the right lung',
    description: 'The smaller branches of the airway inside the right lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
    context: true,
  },
  left_lung_airways: {
    id: 'left_lung_airways',
    name: 'Airways inside the left lung',
    description: 'The smaller branches of the airway inside the left lung.',
    wikipedia: 'https://en.wikipedia.org/wiki/Bronchus',
    color: PALETTE.airway,
    source: 'mesh',
    context: true,
  },
};

export const STRUCTURE_IDS = Object.keys(STRUCTURES) as StructureId[];

/**
 * Structures the region model stores in pieces.  A procedure lists either the whole, and
 * gets the pieces drawn as one part, or the pieces it wants to tell apart, never both.
 */
export const PIECES: Partial<Record<StructureId, StructureId[]>> = {
  right_main_bronchus: ['right_bronchus_trunk', 'right_upper_lobe_bronchus'],
  right_lung_airways: ['right_upper_lobe_airways', 'right_lower_lobes_airways'],
  right_lung_arteries: ['right_upper_lobe_arteries', 'right_lower_lobes_arteries'],
};

export type PartGroup = RegionPartGroup<StructureId>;

/** How the list of parts is grouped.  Every structure belongs to exactly one group. */
export const PART_GROUPS: PartGroup[] = [
  { id: 'instruments', name: 'Instruments', parts: ['catheter', 'bronchoscope'] },
  {
    id: 'pulmonary',
    name: 'Heart and lung arteries',
    parts: ['heart', 'pulmonary_trunk', 'right_pulmonary_artery', 'left_pulmonary_artery', 'ductus_arteriosus'],
  },
  {
    id: 'coronary',
    name: 'Arteries of the heart',
    parts: ['right_coronary_artery', 'right_coronary_branches', 'left_coronary_artery', 'bypass_graft'],
  },
  {
    id: 'systemic',
    name: 'Aorta and veins',
    parts: ['ascending_aorta', 'aortic_arch', 'arch_branches', 'aortic_narrowing', 'descending_aorta', 'superior_vena_cava', 'inferior_vena_cava'],
  },
  {
    id: 'airway',
    name: 'Airway and food pipe',
    parts: ['trachea', 'right_main_bronchus', 'right_bronchus_trunk', 'left_main_bronchus', 'esophagus'],
  },
  {
    id: 'lungs',
    name: 'Lungs',
    parts: [
      'right_upper_lobe_tissue',
      'right_upper_lobe_bronchus',
      'right_upper_lobe_airways',
      'right_upper_lobe_arteries',
      'right_upper_lobe_veins',
      'right_middle_lobe_tissue',
      'right_lower_lobe_tissue',
      'left_upper_lobe_tissue',
      'left_lower_lobe_tissue',
      'right_lower_lobes_airways',
      'right_lower_lobes_arteries',
      'right_lower_lobes_veins',
      'right_lung_arteries',
      'left_lung_arteries',
      'right_lung_airways',
      'left_lung_airways',
      'left_lung_veins',
    ],
  },
];

/** Parts of the chest that are not in the model at all. */
export const NEVER_DRAWN = ['thymus', 'pericardium (the sac around the heart)', 'nerves', 'spine, ribs and breastbone'] as const;

export type Parts = RegionParts<StructureId>;

/** The structures one procedure shows, with what it says about them, for the interface. */
export const partsFor = (procedure: {
  structures: readonly StructureId[];
  structureNotes?: Partial<Record<StructureId, StructureNote>>;
}): Parts => regionPartsFor({ structures: STRUCTURES, groups: PART_GROUPS }, procedure);
