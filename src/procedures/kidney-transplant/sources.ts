/**
 * References behind the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher, the year where the page states one, and what the reference is
 * cited for.  Page titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  nhsbtSurgery: source(
    'nhsbtSurgery',
    'NHS Blood and Transplant (UK). Kidney transplant surgery: where the kidney is placed, the person’s own kidneys, the stent, the drain, how long it takes.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/at-the-transplant-centre/kidney-transplant-surgery/',
  ),
  nhsbtRecovery: source(
    'nhsbtRecovery',
    'NHS Blood and Transplant (UK). Recovery at the transplant centre: the hospital stay and when the kidney starts to work.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/at-the-transplant-centre/recovery-at-the-transplant-centre/',
  ),
  nhsbtEarlyRisks: source(
    'nhsbtEarlyRisks',
    'NHS Blood and Transplant (UK). Early risks of a kidney transplant, with how often each happens: rejection, infection, bleeding, clots, urine leak.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/benefits-and-risks-of-a-kidney-transplant/risks-of-a-kidney-transplant/early-risks-of-a-kidney-transplant/',
  ),
  nhsbtLaterRisks: source(
    'nhsbtLaterRisks',
    'NHS Blood and Transplant (UK). Longer-term risks of a kidney transplant: narrowing of the artery or ureter, infections, cancers, return of the original disease.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/benefits-and-risks-of-a-kidney-transplant/risks-of-a-kidney-transplant/longer-term-risks-of-a-kidney-transplant/',
  ),
  nhsbtDelayed: source(
    'nhsbtDelayed',
    'NHS Blood and Transplant (UK). Delayed graft function: how often a transplanted kidney is slow to start, and what happens then.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/benefits-and-risks-of-a-kidney-transplant/risks-of-a-kidney-transplant/delayed-graft-function/',
  ),
  nhsbtLivingDonor: source(
    'nhsbtLivingDonor',
    'NHS Blood and Transplant (UK). Living donor kidney transplant: living with one kidney, and how soon a living donor’s kidney works.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/receiving-a-kidney/living-donor-kidney-transplant/',
  ),
  nhsbtFaqs: source(
    'nhsbtFaqs',
    'NHS Blood and Transplant (UK). Kidney transplant questions and answers: how long a transplanted kidney lasts, the hospital stay.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/is-a-kidney-transplant-right-for-you/kidney-transplant-faqs/',
  ),
  nhsbtMedicines: source(
    'nhsbtMedicines',
    'NHS Blood and Transplant (UK). Kidney transplant medicines: taken for the lifetime of the transplant.',
    'https://www.nhsbt.nhs.uk/organ-transplantation/kidney/living-with-a-kidney-transplant/kidney-transplant-medicines/',
  ),
  niddkTransplant: source(
    'niddkTransplant',
    'NIDDK (US National Institutes of Health), 2018. Kidney transplant: a treatment and not a cure, where the kidney goes, the person’s own kidneys, a slow start, side effects of the medicines.',
    'https://www.niddk.nih.gov/health-information/kidney-disease/kidney-failure/kidney-transplant',
  ),
  niddkKidneys: source(
    'niddkKidneys',
    'NIDDK (US National Institutes of Health), 2018. The kidneys and how they work: filtering the blood, the ureters and bladder, the renal artery and vein.',
    'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work',
  ),
  medlineplusTransplant: source(
    'medlineplusTransplant',
    'MedlinePlus (US National Library of Medicine), 2025. Kidney transplant: joining to the artery and vein of the pelvis, the anaesthetic, how long it takes, the hospital stay.',
    'https://medlineplus.gov/ency/article/003005.htm',
  ),
  nkfTransplant: source(
    'nkfTransplant',
    'National Kidney Foundation (US), 2024. Common questions about kidney transplant: dialysis or transplant, why the kidney is placed low, how long it lasts, the medicines.',
    'https://www.kidney.org/kidney-topics/kidney-transplant',
  ),
  statpearlsTransplant: source(
    'statpearlsTransplant',
    'StatPearls (NCBI Bookshelf), 2023. Kidney transplantation, for clinicians: placement in the pelvis, the joins to the external iliac vessels and the bladder, late narrowing of the artery.',
    'https://www.ncbi.nlm.nih.gov/books/NBK567755/',
  ),
  bausLeaflet: source(
    'bausLeaflet',
    'British Association of Urological Surgeons, 2024. Patient leaflet on kidney transplant: the cut, the vessels to the leg, the stent, the catheter and drain, after-effects.',
    'https://www.baus.org.uk/_userfiles/pages/files/Patients/Leaflets/Kidney%20transplant.pdf',
  ),
  cuhGuide: source(
    'cuhGuide',
    'Cambridge University Hospitals NHS Foundation Trust. Guide for patients after a kidney transplant: why the kidney is placed near the bladder, the stent, the catheter.',
    'https://www.cuh.nhs.uk/patient-information/kidney-transplant-guide-information-for-patients-after-a-kidney-transplant/',
  ),
  plymouthOperation: source(
    'plymouthOperation',
    'University Hospitals Plymouth NHS Trust. The kidney transplant operation: the side is chosen by the surgeon, the iliac vessels, the stent, the drain.',
    'https://www.plymouthhospitals.nhs.uk/assessment-consent-and-the-transplant-operation',
  ),
  hopkinsTransplant: source(
    'hopkinsTransplant',
    'Johns Hopkins Medicine. Kidney transplant: the donor artery and vein sewn to the external iliac artery and vein, the donor ureter joined to the bladder.',
    'https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/kidney-transplant',
  ),
  eauGuideline: source(
    'eauGuideline',
    'European Association of Urology. Guideline on renal transplantation, for clinicians: no preferred side, joining the artery to the side of the iliac artery, the ureter and the stent.',
    'https://uroweb.org/guidelines/renal-transplantation/chapter/the-guideline',
  ),
  clevelandRenalArtery: source(
    'clevelandRenalArtery',
    'Cleveland Clinic. The renal artery: it starts at the abdominal aorta.',
    'https://my.clevelandclinic.org/health/body/21748-renal-artery',
  ),
  clevelandRenalVein: source(
    'clevelandRenalVein',
    'Cleveland Clinic. The renal vein: it carries filtered blood to the inferior vena cava.',
    'https://my.clevelandclinic.org/health/body/renal-vein',
  ),
  infokidTransplant: source(
    'infokidTransplant',
    'infoKID (UK information for parents on children’s kidney conditions), 2026. Kidney transplant: not a cure, the size a child needs to reach, how long a kidney lasts, more than one transplant in a lifetime.',
    'https://infokid.org.uk/treatment/kidney-transplant/',
  ),
  infokidProcedure: source(
    'infokidProcedure',
    'infoKID (UK). The transplant operation in a child: how long it takes, the joins, the stent and catheter, the child’s own kidneys, the hospital stay.',
    'https://infokid.org.uk/treatment/kidney-transplant/transplant-procedure/',
  ),
  infokidRisks: source(
    'infokidRisks',
    'infoKID (UK). Risks and complications of a kidney transplant in a child: rejection and its treatment, missed medicines.',
    'https://infokid.org.uk/treatment/kidney-transplant/kidney-transplant-risks-and-complications/',
  ),
  nationwideChildren: source(
    'nationwideChildren',
    'Nationwide Children’s Hospital (US), 2025. Kidney transplantation in children: a child older than about two can usually receive an adult kidney.',
    'https://www.nationwidechildrens.org/conditions/health-library/kidney-transplantation-in-children',
  ),
  paediatricSurgery: source(
    'paediatricSurgery',
    'Renal Replacement Therapy (open access), 2021. Review of surgery in children’s kidney transplants: placement and the choice of vessels in small children.',
    'https://link.springer.com/article/10.1186/s41100-021-00373-5',
  ),
  paediatricSeries: source(
    'paediatricSeries',
    'BMC Pediatrics (open access), 2020. Twenty-one children given an adult kidney: which vein and which artery the kidney was joined to.',
    'https://link.springer.com/article/10.1186/s12887-020-02422-0',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body: kidneys, ureters, bladder and the blood vessels of the abdomen and pelvis).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
