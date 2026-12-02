/**
 * References behind the anatomy and the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher or authors, the year where the page states one, and what the
 * reference is cited for.  Titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  ahaPda: source(
    'ahaPda',
    'American Heart Association, 2026. What a patent ductus arteriosus is, which way blood flows through it, the two ways of closing it.',
    'https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/patent-ductus-arteriosus-pda',
  ),
  medlineplusPda: source(
    'medlineplusPda',
    'MedlinePlus (US National Library of Medicine), 2025. When the duct normally closes, closure by catheter, when surgery is needed.',
    'https://medlineplus.gov/ency/article/001560.htm',
  ),
  medlineplusSurgery: source(
    'medlineplusSurgery',
    'MedlinePlus (US National Library of Medicine), 2025. Corrective surgery for congenital heart defects: tying, clipping or dividing the duct.',
    'https://medlineplus.gov/ency/article/002948.htm',
  ),
  chopPda: source(
    'chopPda',
    'Children’s Hospital of Philadelphia. What the duct does before birth, catheter closure, going home, the surgical approach.',
    'https://www.chop.edu/conditions-diseases/patent-ductus-arteriosus-pda',
  ),
  cincinnatiPda: source(
    'cincinnatiPda',
    'Cincinnati Children’s, 2024. Sedation or anaesthetic, the X-ray pictures of the duct, coils for small ducts, when surgery is the better choice.',
    'https://www.cincinnatichildrens.org/health/p/patent-ductus-arteriosus',
  ),
  goshPda: source(
    'goshPda',
    'Great Ormond Street Hospital, 2022. Catheter through the vein at the top of the leg, the wire-mesh device, checking its position before release, risks.',
    'https://www.gosh.nhs.uk/conditions-and-treatments/conditions-we-treat/patent-ductus-arteriosus-pda/',
  ),
  sydneyPda: source(
    'sydneyPda',
    'Sydney Children’s Hospitals Network, 2026. Factsheet on closing a duct by catheter: the device stays for good, going home, risks.',
    'https://www.schn.health.nsw.gov.au/factsheets/patent-ductus-arteriosus-transcatheter-closure',
  ),
  nicePda: source(
    'nicePda',
    'UK National Institute for Health and Care Excellence, 2004. The catheter procedure, coils, small leaks that close as tissue grows over the device.',
    'https://www.nice.org.uk/guidance/htg59/chapter/2-The-procedure',
  ),
  matsui2008: source(
    'matsui2008',
    'Matsui, McCarthy & Ho, Images Paediatr Cardiol, 2008 (PMC3232584). Where the duct joins the pulmonary artery and the aorta, its funnel shape and size.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC3232584/',
  ),
  forsey2009: source(
    'forsey2009',
    'Forsey, Elmasry & Martin, Orphanet J Rare Dis, 2009. Shapes of the duct, who is offered catheter closure, who is offered surgery.',
    'https://ojrd.biomedcentral.com/articles/10.1186/1750-1172-4-17',
  ),
  rao2024: source(
    'rao2024',
    'Rao, Vessel Plus, 2024. The catheter route through the right heart and the duct, and how a plug is opened, checked and released, step by step.',
    'https://oaepublish.com/articles/2574-1209.2023.131',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
