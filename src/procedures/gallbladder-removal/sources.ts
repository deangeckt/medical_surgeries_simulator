/**
 * References behind the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher, the year where the page states one, and what the reference is
 * cited for.  Page titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  nhsHowItsDone: source(
    'nhsHowItsDone',
    'NHS (UK), 2025. How gallbladder removal is done: keyhole and open surgery, the small cuts, how long it takes.',
    'https://www.nhs.uk/tests-and-treatments/gallbladder-removal/how-its-done/',
  ),
  nhsRecovery: source(
    'nhsRecovery',
    'NHS (UK), 2025. Recovery after gallbladder removal: going home, getting back to work, living without a gallbladder.',
    'https://www.nhs.uk/tests-and-treatments/gallbladder-removal/recovery/',
  ),
  nhsComplications: source(
    'nhsComplications',
    'NHS (UK), 2025. Complications of gallbladder removal: infection, bile leak, stones left in the duct, symptoms afterwards.',
    'https://www.nhs.uk/tests-and-treatments/gallbladder-removal/complications/',
  ),
  nhsGallstones: source(
    'nhsGallstones',
    'NHS (UK), 2025. Gallstones: most cause no symptoms; pain, inflammation and jaundice when a duct is blocked.',
    'https://www.nhs.uk/conditions/gallstones/',
  ),
  niddkGallstones: source(
    'niddkGallstones',
    'NIDDK (US National Institutes of Health), 2017. Gallstones: what they are made of, their size, how common they are.',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/definition-facts',
  ),
  niddkTreatment: source(
    'niddkTreatment',
    'NIDDK (US National Institutes of Health), 2017. Treatment for gallstones: one of the most common operations; how bile flows once the gallbladder is out.',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/gallstones/treatment',
  ),
  medlineplusLaparoscopic: source(
    'medlineplusLaparoscopic',
    'MedlinePlus (US National Library of Medicine), 2025. Laparoscopic gallbladder removal: the cuts, the gas, changing to open surgery, the X-ray of the bile ducts, going home.',
    'https://medlineplus.gov/ency/article/007371.htm',
  ),
  statpearlsOperation: source(
    'statpearlsOperation',
    'StatPearls (NCBI Bookshelf), 2025. Laparoscopic cholecystectomy, for clinicians: the ports and gas, lifting the gallbladder, the critical view of safety, clipping and cutting the duct and artery, the bag.',
    'https://www.ncbi.nlm.nih.gov/books/NBK448145/',
  ),
  statpearlsGallbladder: source(
    'statpearlsGallbladder',
    'StatPearls (NCBI Bookshelf), 2026. Anatomy of the gallbladder: its size, the cystic duct joining the common hepatic duct, the triangle the artery runs in.',
    'https://www.ncbi.nlm.nih.gov/books/NBK459288/',
  ),
  statpearlsBileDucts: source(
    'statpearlsBileDucts',
    'StatPearls (NCBI Bookshelf), 2023. Anatomy of the bile ducts: what bile does, the route from the liver to the gut.',
    'https://www.ncbi.nlm.nih.gov/books/NBK459246/',
  ),
  sagesSafeCholecystectomy: source(
    'sagesSafeCholecystectomy',
    'SAGES (Society of American Gastrointestinal and Endoscopic Surgeons). The safe cholecystectomy programme: the three parts of the critical view of safety, and how often the bile duct is injured.',
    'https://www.sages.org/safe-cholecystectomy-program/',
  ),
  sagesGuideline: source(
    'sagesGuideline',
    'SAGES and partner societies, 2020. Practice guideline on safe cholecystectomy: rates of bile duct injury and the evidence for the critical view of safety.',
    'https://www.sages.org/publications/guidelines/safe-cholecystectomy-multi-society-practice-guideline/',
  ),
  sagesPatient: source(
    'sagesPatient',
    'SAGES, 2026. Patient information on gallbladder removal: the number of cuts, changing to open surgery, shoulder pain from the gas, recovery.',
    'https://www.sages.org/publications/patient-information/patient-information-for-laparoscopic-gallbladder-removal-cholecystectomy-from-sages/',
  ),
  hopkinsCholecystectomy: source(
    'hopkinsCholecystectomy',
    'Johns Hopkins Medicine. Cholecystectomy: where the gallbladder is and what it does, the carbon dioxide gas, the risks.',
    'https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/cholecystectomy',
  ),
  acsCholecystectomy: source(
    'acsCholecystectomy',
    'American College of Surgeons, 2024. Cholecystectomy: bile and the digestion of fat, how long the operation takes, going home, how often problems happen.',
    'https://www.facs.org/for-patients/the-day-of-your-surgery/cholecystectomy/',
  ),
  glosLeaflet: source(
    'glosLeaflet',
    'Gloucestershire Hospitals NHS Foundation Trust, 2025. Patient leaflet on keyhole gallbladder removal: four small cuts, the X-ray of the bile duct, recovery, risks.',
    'https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/laparoscopic-cholecystectomy-removal-of-the-gallbladder/',
  ),
  aapChildren: source(
    'aapChildren',
    'American Academy of Pediatrics (HealthyChildren.org). Gallbladder disease in children: causes of gallstones in children and teenagers, a gallbladder that does not squeeze properly.',
    'https://www.healthychildren.org/English/health-issues/conditions/abdominal/Pages/Gallbladder-Disease-in-Children.aspx',
  ),
  aapSurgery: source(
    'aapSurgery',
    'American Academy of Pediatrics (HealthyChildren.org), 2020. Gallbladder removal in children: keyhole surgery, going home, symptoms after fatty food.',
    'https://www.healthychildren.org/English/health-issues/conditions/surgery/Pages/Gallbladder-Removal-Surgery-(Cholecystectomy).aspx',
  ),
  goshGallstones: source(
    'goshGallstones',
    'Great Ormond Street Hospital (NHS), 2015. Gallstones in children: how common, the blood conditions linked to them, keyhole removal of the gallbladder.',
    'https://www.gosh.nhs.uk/conditions-and-treatments/conditions-we-treat/gallstones/',
  ),
  seattleGallstones: source(
    'seattleGallstones',
    'Seattle Children’s Hospital. Gallstones in children: the route of the ducts, often no underlying cause, keyhole surgery, stones in the bile duct.',
    'https://www.seattlechildrens.org/conditions/gallstones/',
  ),
  cysticArteryReview: source(
    'cysticArteryReview',
    'Andall and others, Surgical and Radiologic Anatomy, 2016 (PubMed abstract). Review of more than 9,800 cases: where the cystic artery arises and how often it runs elsewhere.',
    'https://pubmed.ncbi.nlm.nih.gov/26698600/',
  ),
  cysticDuctStudy: source(
    'cysticDuctStudy',
    'Sarawagi and others, Radiology Research and Practice, 2016 (open access). The usual length and width of the cystic duct, and its variations.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC4897729/',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body: liver, gallbladder, bile ducts and their neighbours).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
