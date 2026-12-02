/**
 * References behind the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher, the year where the page states one, and what the reference is
 * cited for.  Page titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  nhlbiCath: source(
    'nhlbiCath',
    'US National Heart, Lung, and Blood Institute, 2022. What cardiac catheterization is, where the catheter goes in, how rare problems are.',
    'https://www.nhlbi.nih.gov/health/cardiac-catheterization',
  ),
  nhlbiDuring: source(
    'nhlbiDuring',
    'US National Heart, Lung, and Blood Institute. During the procedure: needle, guide wire, sheath, X-ray guidance, dye.',
    'https://www.nhlbi.nih.gov/health/cardiac-catheterization/during',
  ),
  medlineplusCath: source(
    'medlineplusCath',
    'MedlinePlus (US National Library of Medicine), 2026. Live X-ray guidance, how long the test takes, lying flat afterwards.',
    'https://medlineplus.gov/ency/article/003419.htm',
  ),
  medlineplusLeft: source(
    'medlineplusLeft',
    'MedlinePlus (US National Library of Medicine), 2024. Left heart catheterization: through an artery at the wrist, arm or groin, and through the aortic valve.',
    'https://medlineplus.gov/ency/article/003871.htm',
  ),
  ahaCath: source(
    'ahaCath',
    'American Heart Association, 2025. Entry sites, pressure on the puncture site afterwards, safety.',
    'https://www.heart.org/en/health-topics/heart-attack/diagnosing-a-heart-attack/cardiac-catheterization',
  ),
  merckPro: source(
    'merckPro',
    'Merck Manual, professional edition, 2026. The right-heart route chamber by chamber, the left-heart route, oxygen sampling, complication rates.',
    'https://www.merckmanuals.com/professional/cardiovascular-disorders/cardiovascular-tests-and-procedures/cardiac-catheterization',
  ),
  merckHome: source(
    'merckHome',
    'Merck Manual, consumer edition, 2026. Where the coronary arteries begin, pressing on the entry site afterwards.',
    'https://www.merckmanuals.com/home/heart-and-blood-vessel-disorders/diagnosis-of-heart-and-blood-vessel-disorders/cardiac-catheterization-and-coronary-angiography',
  ),
  merckPulmonary: source(
    'merckPulmonary',
    'Merck Manual, consumer edition. Pulmonary artery catheterization: the route through the vena cava and the right heart, the balloon at the tip.',
    'https://www.merckmanuals.com/home/heart-and-blood-vessel-disorders/diagnosis-of-heart-and-blood-vessel-disorders/pulmonary-artery-catheterization',
  ),
  goshCath: source(
    'goshCath',
    'Great Ormond Street Hospital, 2019. Cardiac catheterisation in children: general anaesthetic, entry at the groin, how long it lasts, what can be treated.',
    'https://www.gosh.nhs.uk/conditions-and-treatments/procedures-and-treatments/cardiac-catheterisation/',
  ),
  kidshealthCath: source(
    'kidshealthCath',
    'Nemours KidsHealth, 2023. Cardiac catheterization in children: the sheath, pressure and oxygen measurements, going home.',
    'https://kidshealth.org/en/parents/cardiac-catheter.html',
  ),
  hullRightHeart: source(
    'hullRightHeart',
    'Hull University Teaching Hospitals NHS Trust, 2025. Patient leaflet on right heart catheterisation.',
    'https://www.hey.nhs.uk/patient-leaflet/right-heart-catheterisation/',
  ),
  catheterSizes: source(
    'catheterSizes',
    'Diagnostic and Interventional Radiology, 2022. Illustrated review of catheters: how catheter sizes are measured.',
    'https://dirjournal.org/articles/catheters-in-vascular-interventional-radiology-an-illustrated-review/doi/dir.2022.21233',
  ),
  nhsAngiography: source(
    'nhsAngiography',
    'NHS, 2023. Angiography: entry at the groin or wrist, how long it takes, going home.',
    'https://www.nhs.uk/tests-and-treatments/angiography/',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body, including the heart chambers the catheter is routed through).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
