/**
 * Wikipedia targets used for "further reading", each verified through the MediaWiki API to
 * resolve, without a redirect, to the article it names.  Checked on 2026-12-02.
 *
 * A link has to be added here (after checking it) before a structure or a procedure's
 * structure note may use it; the tests enforce that.
 */
export const VERIFIED_WIKIPEDIA: ReadonlySet<string> = new Set([
  'https://en.wikipedia.org/wiki/Trachea',
  'https://en.wikipedia.org/wiki/Bronchus',
  'https://en.wikipedia.org/wiki/Esophagus',
  'https://en.wikipedia.org/wiki/Ascending_aorta',
  'https://en.wikipedia.org/wiki/Aortic_arch',
  'https://en.wikipedia.org/wiki/Descending_aorta',
  'https://en.wikipedia.org/wiki/Superior_vena_cava',
  'https://en.wikipedia.org/wiki/Inferior_vena_cava',
  'https://en.wikipedia.org/wiki/Heart',
  'https://en.wikipedia.org/wiki/Pulmonary_artery#Pulmonary_trunk',
  'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
  'https://en.wikipedia.org/wiki/Pulmonary_artery_sling',
  'https://en.wikipedia.org/wiki/Ductus_arteriosus',
  'https://en.wikipedia.org/wiki/Patent_ductus_arteriosus',
  'https://en.wikipedia.org/wiki/Coarctation_of_the_aorta',
  'https://en.wikipedia.org/wiki/Right_coronary_artery',
  'https://en.wikipedia.org/wiki/Left_coronary_artery',
  'https://en.wikipedia.org/wiki/Coronary_artery_bypass_surgery',
  'https://en.wikipedia.org/wiki/Cardiac_catheterization',
  'https://en.wikipedia.org/wiki/Bronchoscopy',
  'https://en.wikipedia.org/wiki/Lung#Lobes',
  'https://en.wikipedia.org/wiki/Pulmonary_vein',
  'https://en.wikipedia.org/wiki/Lung_lobectomy',
]);
