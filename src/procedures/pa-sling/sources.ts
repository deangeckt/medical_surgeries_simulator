/**
 * References behind the anatomy and the steps.  Each step lists the ones it relies on.
 *
 * Labels give author, venue, year and what the reference is cited for.  Article titles are
 * deliberately not reproduced from memory; follow the link for the full citation.
 */
import type { SourceRef } from '../../viewer/types.ts';

const source = (id: string, label: string, url: string): SourceRef => ({ id, label, url });

export const SOURCES: Record<string, SourceRef> = {
  newman2010: source(
    'newman2010',
    'Newman & Cho, 2010. Left pulmonary artery sling: anatomy and imaging (course of the sling, types, what it compresses).',
    'https://www.pascar.org/uploads/files/Left_Pulmonary_Artery_Sling-Anatomy_and_Imaging_Paper.pdf',
  ),
  hirsig2018: source(
    'hirsig2018',
    'Hirsig et al., 2018 (PMC6085843). Review covering pulmonary artery sling: compression, symptoms, diagnosis.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC6085843/',
  ),
  backer2012: source(
    'backer2012',
    'Backer et al., J Thorac Cardiovasc Surg, 2012 (PubMed 22050985). Surgical series: sternotomy, bypass, reimplantation.',
    'https://pubmed.ncbi.nlm.nih.gov/22050985/',
  ),
  backer1992: source(
    'backer1992',
    'Backer et al., J Thorac Cardiovasc Surg, 1992 (PubMed 1548911). Reimplantation into the main pulmonary artery in front of the trachea.',
    'https://pubmed.ncbi.nlm.nih.gov/1548911/',
  ),
  childrenswi: source(
    'childrenswi',
    'Children’s Wisconsin, Herma Heart Institute. Pulmonary artery sling and tracheal stenosis (surgical overview).',
    'https://childrenswi.org/medical-professionals/herma-heart-institute/pediatric-heart-surgery/pulmonary-artery-sling-and-tracheal-stenosis',
  ),
  sicim2025: source(
    'sicim2025',
    'Sicim et al., Front Cardiovasc Med, 2025. Operative steps, including closure of the right pulmonary artery.',
    'https://www.frontiersin.org/journals/cardiovascular-medicine/articles/10.3389/fcvm.2025.1558779/full',
  ),
  sengupta2020: source(
    'sengupta2020',
    'Sengupta et al., 2020 (PMC7139091). Reimplantation at a site approximating normal anatomy.',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC7139091/',
  ),
  fiore2005: source(
    'fiore2005',
    'Fiore et al., Ann Thorac Surg, 2005 (PubMed 15620911). Surgical series: reimplantation site.',
    'https://pubmed.ncbi.nlm.nih.gov/15620911/',
  ),
  recco2026: source(
    'recco2026',
    'Recco et al., JTCVS Techniques, 2026. How much of the artery’s length is kept after repair.',
    'https://doi.org/10.1016/j.xjtc.2026.102376',
  ),
  yong2019: source(
    'yong2019',
    'Yong et al., Eur J Cardiothorac Surg, 2019 (PubMed 30715328). Long-term results, including airway recovery.',
    'https://pubmed.ncbi.nlm.nih.gov/30715328/',
  ),
  wikipediaAnatomy: source(
    'wikipediaAnatomy',
    'Wikipedia: Pulmonary artery (normal course of the trunk and its branches).',
    'https://en.wikipedia.org/wiki/Pulmonary_artery',
  ),
  bodyparts3d: source(
    'bodyparts3d',
    'BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0 (3D anatomy of the model body).',
    'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html',
  ),
};
