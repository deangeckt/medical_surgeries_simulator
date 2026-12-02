/**
 * The regions of the body the site has a model of, by the name a procedure gives in `region`.
 * The walkthrough page looks its parts and colours up here.
 */
import { ABDOMEN } from './abdomen/region.ts';
import type { Region } from './parts.ts';
import { THORAX } from './thorax/rest.ts';

export const REGIONS: Record<string, Region> = {
  thorax: THORAX as unknown as Region,
  abdomen: ABDOMEN as unknown as Region,
};
