/**
 * References behind the anatomy and the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher or journal, the year where the page states one, and what the
 * reference is cited for.  Titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  nhlbiCabg: source(
    'nhlbiCabg',
    'US National Heart, Lung, and Blood Institute, 2022. What a bypass does and which vessels are used for grafts.',
    'https://www.nhlbi.nih.gov/health/coronary-artery-bypass-grafting',
  ),
  nhlbiDuring: source(
    'nhlbiDuring',
    'US National Heart, Lung, and Blood Institute. During the operation: the breastbone, stopping and restarting the heart, operating on the beating heart, how long it takes.',
    'https://www.nhlbi.nih.gov/health/coronary-artery-bypass-grafting/during',
  ),
  nhlbiRecovery: source(
    'nhlbiRecovery',
    'US National Heart, Lung, and Blood Institute. Recovery: intensive care, hospital stay, weeks to recover, grafts becoming blocked.',
    'https://www.nhlbi.nih.gov/health/coronary-artery-bypass-grafting/recovery',
  ),
  nhlbiDisease: source(
    'nhlbiDisease',
    'US National Heart, Lung, and Blood Institute, 2024. Coronary heart disease: fatty deposits narrowing the arteries on the surface of the heart.',
    'https://www.nhlbi.nih.gov/health/coronary-heart-disease',
  ),
  medlineplusCabg: source(
    'medlineplusCabg',
    'MedlinePlus (US National Library of Medicine), 2025. Where each end of a graft is sewn, the chest-wall artery graft, and that the surgery does not stop the disease.',
    'https://medlineplus.gov/ency/article/002946.htm',
  ),
  nhsCabg: source(
    'nhsCabg',
    'NHS, 2025. What happens in the operation, how long it takes, the wires in the breastbone. Its sister pages cover risks and recovery.',
    'https://www.nhs.uk/conditions/coronary-artery-bypass-graft-cabg/what-happens/',
  ),
  bhfCabg: source(
    'bhfCabg',
    'British Heart Foundation, 2025. Fatty material in the artery walls, beating-heart surgery, getting back to normal activities.',
    'https://www.bhf.org.uk/informationsupport/treatments/coronary-bypass-surgery',
  ),
  ahaCabg: source(
    'ahaCabg',
    'American Heart Association. Patient sheet: one end of the graft on the aorta, the other on the coronary artery below the blockage.',
    'https://www.heart.org/-/media/Files/Health-Topics/Answers-by-Heart/What-Is-Coronary-Bypass-Surgery.pdf',
  ),
  texasHeart: source(
    'texasHeart',
    'The Texas Heart Institute. Graft from the ascending aorta to the coronary artery below the blocked area; the chambers of the heart are not opened.',
    'https://www.texasheart.org/heart-health/heart-information-center/topics/coronary-artery-bypass/',
  ),
  openstaxHeart: source(
    'openstaxHeart',
    'OpenStax, Anatomy and Physiology 2e, section 19.1. Where the coronary arteries begin and the grooves they run in.',
    'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy',
  ),
  teachMeAnatomy: source(
    'teachMeAnatomy',
    'TeachMeAnatomy, 2025. Course of the right and left coronary arteries.',
    'https://teachmeanatomy.info/thorax/organs/heart/heart-vasculature/',
  ),
  statpearlsCabg: source(
    'statpearlsCabg',
    'StatPearls. Chest-wall artery to the front artery as the standard graft; reversing a vein graft; the order of the joins varies.',
    'https://www.statpearls.com/point-of-care/20007',
  ),
  cabgTechnique2021: source(
    'cabgTechnique2021',
    'Cardiology and Therapy, 2021 (PMC8126527). Review of bypass technique: a reversed leg vein is the usual graft for arteries other than the front one.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC8126527/',
  ),
  conduits2013: source(
    'conduits2013',
    'Review of bypass graft vessels, 2013 (PMC3741877). How long artery grafts and vein grafts stay open.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC3741877/',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body, including its coronary arteries).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
