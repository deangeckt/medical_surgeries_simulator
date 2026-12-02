/**
 * References behind the anatomy and the steps.  Each step lists the ones it relies on.
 *
 * Labels give the publisher or authors, the year where the page states one, and what the
 * reference is cited for.  Titles are deliberately not reproduced from memory; follow the link.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  medlineplusCoa: source(
    'medlineplusCoa',
    'MedlinePlus (US National Library of Medicine), 2025. Blood pressure in arms and legs, cutting out the narrow part and rejoining the ends, narrowing coming back.',
    'https://medlineplus.gov/ency/article/000191.htm',
  ),
  ahaCoa: source(
    'ahaCoa',
    'American Heart Association. High pressure above and low pressure below the narrowing, when symptoms appear, high blood pressure afterwards.',
    'https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/coarctation-of-the-aorta-coa',
  ),
  cdcCoa: source(
    'cdcCoa',
    'US Centers for Disease Control and Prevention, 2026. Where the narrowing lies, the extra work for the heart, blood pressure after surgery.',
    'https://www.cdc.gov/heart-defects/about/coarctation-of-the-aorta.html',
  ),
  cincinnatiCoa: source(
    'cincinnatiCoa',
    'Cincinnati Children’s, 2024. The narrowing lies where the duct joins the aorta; clamping; catheter treatment in older children; narrowing coming back.',
    'https://www.cincinnatichildrens.org/health/c/coarctation',
  ),
  bostonCoa: source(
    'bostonCoa',
    'Boston Children’s Hospital. Where the narrowing lies; the approach from the side of the chest or through the breastbone.',
    'https://www.childrenshospital.org/conditions/coarctation-aorta',
  ),
  sickkidsCoa: source(
    'sickkidsCoa',
    'The Hospital for Sick Children (AboutKidsHealth), 2023. Position of the narrowing, symptoms when the duct closes, the approach through the ribs, lifelong follow-up.',
    'https://www.aboutkidshealth.ca/coarctation-of-the-aorta',
  ),
  childrensmnCoa: source(
    'childrensmnCoa',
    'Children’s Minnesota, 2023. Illustrated sheet on the repair: the cut on the left side, tying the duct, clamps above and below, hospital stay.',
    'https://childrensmn.org/Departments/cardiovascular/heart-illustrations/surgery/english/coarep.pdf',
  ),
  childrenswiCoa: source(
    'childrenswiCoa',
    'Children’s Wisconsin, Herma Heart Institute. Narrowing beyond the left subclavian artery opposite the duct; repair from the left side without a heart-lung machine.',
    'https://childrenswi.org/medical-professionals/herma-heart-institute/pediatric-heart-surgery/coarctation-of-the-aorta',
  ),
  omeje2004: source(
    'omeje2004',
    'Omeje et al., Images Paediatr Cardiol, 2004 (PMC3232524). The operation step by step: freeing the aorta, dividing the duct or its remnant, clamping, the order the clamps come off.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC3232524',
  ),
  torok2015: source(
    'torok2015',
    'Torok et al., World J Cardiol, 2015 (PMC4660471). Review: position and forms of the narrowing, the different repairs and who gets which, lifelong follow-up.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC4660471/',
  ),
  chopCoa: source(
    'chopCoa',
    'Children’s Hospital of Philadelphia. Removing the narrowed section and sewing the ends back together.',
    'https://www.chop.edu/conditions-diseases/coarctation-aorta',
  ),
  bhfCoa: source(
    'bhfCoa',
    'British Heart Foundation. Coarctation found in adults; widening with a balloon and a stent.',
    'https://www.bhf.org.uk/informationsupport/conditions/coarctation-of-the-aorta',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
