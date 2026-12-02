/**
 * References behind the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher, the year where the page states one, and what the reference is
 * cited for.  Page titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  nhlbiLungTests: source(
    'nhlbiLungTests',
    'US National Heart, Lung, and Blood Institute, 2024. Tests for lung disease: what a bronchoscope is, the way in, what it can find, how safe it is.',
    'https://www.nhlbi.nih.gov/health/lung-tests',
  ),
  medlineplusBronch: source(
    'medlineplusBronch',
    'MedlinePlus (US National Library of Medicine), 2026. Numbing and sedation, washing (lavage), what can be treated, when eating can start again, risks.',
    'https://medlineplus.gov/ency/article/003857.htm',
  ),
  merckProBronch: source(
    'merckProBronch',
    'Merck Manual, professional edition, 2025. Through the vocal cords into the windpipe, how far the bronchoscope can see, sedation, oxygen, complication rates, when a rigid bronchoscope is used.',
    'https://www.merckmanuals.com/professional/pulmonary-disorders/diagnostic-and-therapeutic-pulmonary-procedures/bronchoscopy',
  ),
  merckHomeBronch: source(
    'merckHomeBronch',
    'Merck Manual, consumer edition, 2025. What is seen on the way down, washing, brushing, biopsy with forceps, needle sampling, the rigid bronchoscope.',
    'https://www.merckmanuals.com/home/lung-and-airway-disorders/diagnosis-of-and-procedures-for-lung-disorders/bronchoscopy',
  ),
  alaBronch: source(
    'alaBronch',
    'American Lung Association, 2026. Sedation, extra oxygen, how long it takes, needing someone to take you home.',
    'https://www.lung.org/lung-health-diseases/lung-procedures-and-tests/bronchoscopy',
  ),
  statpearlsBronch: source(
    'statpearlsBronch',
    'StatPearls, 2026. Clinical review of bronchoscopy: the order in which the airways are inspected, numbing at the vocal cords and the carina.',
    'https://www.statpearls.com/point-of-care/18657',
  ),
  alukBronch: source(
    'alukBronch',
    'Asthma + Lung UK, 2026. What the test is, local anaesthetic and sedation, how long it takes, side effects, going home.',
    'https://www.asthmaandlung.org.uk/symptoms-tests-treatments/tests/bronchoscopy',
  ),
  crukBronch: source(
    'crukBronch',
    'Cancer Research UK, 2025. Numbing the nose and throat, breathing during the test, how long it takes, when eating can start again.',
    'https://www.cancerresearchuk.org/about-cancer/tests-and-scans/bronchoscopy',
  ),
  glosBronch: source(
    'glosBronch',
    'Gloucestershire Hospitals NHS Foundation Trust. Patient leaflet: the route past the voice box, oxygen, how long it takes, fever afterwards, risk after a lung biopsy.',
    'https://www.gloshospitals.nhs.uk/your-visit/patient-information-leaflets/having-bronchoscopy/',
  ),
  dudleyBronch: source(
    'dudleyBronch',
    'The Dudley Group NHS Foundation Trust, 2025. Patient leaflet: numbing liquid given through the bronchoscope, how long it takes, how rare serious problems are.',
    'https://www.dgft.nhs.uk/pil/flexible-bronchoscopy/',
  ),
  chelwestBronch: source(
    'chelwestBronch',
    'Chelsea and Westminster Hospital NHS Foundation Trust. Patient leaflet: room to breathe around the bronchoscope, brushing, sore throat afterwards.',
    'https://www.chelwest.nhs.uk/your-visit/patient-leaflets/surgery-services/bronchoscopy',
  ),
  goshBronch: source(
    'goshBronch',
    'Great Ormond Street Hospital, 2015. Flexible bronchoscopy in children: general anaesthetic, eating and drinking afterwards.',
    'https://www.gosh.nhs.uk/conditions-and-treatments/procedures-and-treatments/flexible-bronchoscopy/',
  ),
  kidshealthNzBronch: source(
    'kidshealthNzBronch',
    'KidsHealth NZ (Paediatric Society of New Zealand), 2024. Flexible bronchoscopy in children: asleep throughout, both lungs looked at, going home.',
    'https://www.kidshealth.org.nz/flexible-bronchoscopy-in-children',
  ),
  jtdScopes: source(
    'jtdScopes',
    'Journal of Thoracic Disease, 2016. Review of bronchoscopes: outer diameters, how the tip is steered, the rigid bronchoscope.',
    'https://jtd.amegroups.org/article/view/11279/9720',
  ),
  indianPediatricsScopes: source(
    'indianPediatricsScopes',
    'Indian Pediatrics, 2019. Flexible bronchoscopy in children: the sizes of bronchoscope used at different ages.',
    'https://indianpediatrics.net/july2019/587.pdf',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body, including the windpipe and bronchi the bronchoscope is routed through).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
