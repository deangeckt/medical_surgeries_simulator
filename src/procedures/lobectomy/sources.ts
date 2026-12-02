/**
 * References behind the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher, the year where the page states one, and what the reference is
 * cited for.  Page titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  alaLobectomy: source(
    'alaLobectomy',
    'American Lung Association, 2024. What a lobectomy is, why it is done, lymph nodes, the chest tube, going home.',
    'https://www.lung.org/lung-health-diseases/lung-procedures-and-tests/lobectomy',
  ),
  medlineplusLungSurgery: source(
    'medlineplusLungSurgery',
    'MedlinePlus (US National Library of Medicine), 2026. Lung surgery: the open and keyhole ways in, letting the lung down, chest tubes, hospital stay.',
    'https://medlineplus.gov/ency/article/002956.htm',
  ),
  crukLungSurgery: source(
    'crukLungSurgery',
    'Cancer Research UK, 2025. Types of lung cancer surgery: lobectomy as the most common operation for early lung cancer, keyhole and open surgery, lymph nodes.',
    'https://www.cancerresearchuk.org/about-cancer/lung-cancer/treatment/surgery/types',
  ),
  hopkinsLobectomy: source(
    'hopkinsLobectomy',
    'Johns Hopkins Medicine. Reasons for a lobectomy other than cancer, and what the operation involves.',
    'https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/lobectomy',
  ),
  clevelandLobectomy: source(
    'clevelandLobectomy',
    'Cleveland Clinic, 2025. Dividing the lobe’s vessels and airway, the bag used to take the lobe out, how long it takes, recovery, risks.',
    'https://my.clevelandclinic.org/health/treatments/17608-lobectomy',
  ),
  acsSurgery: source(
    'acsSurgery',
    'American Cancer Society, 2024. Surgery for lung cancer: robotic surgery, hospital stay, breathing afterwards.',
    'https://www.cancer.org/cancer/types/lung-cancer/treating-non-small-cell/surgery.html',
  ),
  statpearlsLobectomy: source(
    'statpearlsLobectomy',
    'StatPearls, 2025. Clinical review of pulmonary lobectomy: which lobe is most often removed, the veins and arteries of the right upper lobe, how often each approach is used, complication rates.',
    'https://www.statpearls.com/point-of-care/24390',
  ),
  statpearlsLungs: source(
    'statpearlsLungs',
    'StatPearls, 2024. Anatomy of the lungs: the lobes, the lobar bronchi, how the arteries follow the airways, the four pulmonary veins.',
    'https://www.statpearls.com/point-of-care/24487',
  ),
  copenhagenVats: source(
    'copenhagenVats',
    'Annals of Cardiothoracic Surgery, 2012. A standard keyhole lobectomy step by step: the cuts, stapling the vessels, fissure and bronchus, the bag, the drain.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC3741716/',
  ),
  ctsnetRobotic: source(
    'ctsnetRobotic',
    'CTSNet, 2022. A right upper lobectomy step by step: the upper lobe vein divided and the middle lobe vein kept, the two arteries, the bronchus, the fissures.',
    'https://www.ctsnet.org/article-video/12-step-robotic-right-upper-lobectomy/',
  ),
  jtdTeaching: source(
    'jtdTeaching',
    'Journal of Thoracic Disease, 2013. Teaching keyhole lobectomy: the sequence for the right upper lobe and how it differs between approaches.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC3771628/',
  ),
  lurieLungLesions: source(
    'lurieLungLesions',
    'Ann & Robert H. Lurie Children’s Hospital of Chicago. Lung lesions found before birth: lobectomy in babies, and one hospital’s view of when to operate.',
    'https://www.luriechildrens.org/en/specialties-conditions/fetal-lung-lesions/',
  ),
  cuhCpam: source(
    'cuhCpam',
    'Cambridge University Hospitals NHS Foundation Trust, 2026. Congenital lung lesions in children: why and when surgery is offered, lung growth afterwards.',
    'https://www.cuh.nhs.uk/patient-information/congenital-cystic-lung-lesions-and-cpam-in-children/',
  ),
  jctsCpam: source(
    'jctsCpam',
    'Journal of Cardiothoracic Surgery, 2023. A case report that sets out the disagreement about operating on children who have no symptoms.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC10239601/',
  ),
  uclhThoracic: source(
    'uclhThoracic',
    'University College London Hospitals NHS Foundation Trust, 2025. Keyhole and open chest surgery for patients: the breathing tube, the camera, chest drains, hospital stay.',
    'https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/thoracic-surgery-information-patients-having-vats-thoracotomy-procedure',
  ),
  uhsVats: source(
    'uhsVats',
    'University Hospital Southampton NHS Foundation Trust, 2025. Patient leaflet on keyhole lobectomy: the cuts, the stapler, how long it takes, time off work, risks.',
    'https://www.uhs.nhs.uk/Media/UHS-website-2019/Patientinformation/Cardiovascular-and-thoracic/Lobectomy-VATS-or-RATS-517-PIL.pdf',
  ),
  uhsOpen: source(
    'uhsOpen',
    'University Hospital Southampton NHS Foundation Trust, 2025. Patient leaflet on open lobectomy: the cut between the ribs, hospital stay.',
    'https://www.uhs.nhs.uk/Media/UHS-website-2019/Patientinformation/Cardiovascular-and-thoracic/Lobectomy-via-thoracotomy-515-PIL.pdf',
  ),
  uhbHandbook: source(
    'uhbHandbook',
    'University Hospitals Birmingham NHS Foundation Trust, 2026. Lung surgery handbook: the remaining lung filling the space, breathlessness, drains, recovery time.',
    'https://www.uhb.nhs.uk/media/aoqazhpe/my-lung-surgery-handbook-thoracics-pi.pdf',
  ),
  rbhtLungSurgery: source(
    'rbhtLungSurgery',
    'Royal Brompton and Harefield hospitals. Lung surgery: the lobes of each lung, chest drains, the remaining lobes expanding.',
    'https://www.rbht.nhs.uk/our-services/lung/lung-surgery',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body, including which airway, artery and vein branches belong to each lobe).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
