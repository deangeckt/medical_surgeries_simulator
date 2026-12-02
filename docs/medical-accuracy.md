# Medical accuracy: what is checked, what is assumed, what to ask a clinician

**Status: not reviewed by a clinician.** The model was built from published descriptions by someone without medical training. This page exists so that a surgeon or cardiologist can review it quickly, and so that a reader knows exactly how far to trust it.

## What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | Normally both pulmonary artery branches lie in front of the airway; the left arches over the left main bronchus | Standard anatomy; BodyParts3D meshes | Trunk and right artery follow centerlines measured from BodyParts3D |
| 2 | In a sling the left pulmonary artery arises from the back of the right pulmonary artery, to the right of the trachea | Newman & Cho 2010 | `anatomy.test.ts`: "starts from the right pulmonary artery…", "leaves the back…" |
| 3 | It hooks over the right main bronchus | Newman & Cho 2010 | `anatomy.test.ts`: "hooks over the right main bronchus" |
| 4 | It passes between trachea and esophagus just above the carina | Newman & Cho 2010; Hirsig 2018 | `anatomy.test.ts`: "crosses the midline behind the trachea…" |
| 5 | It presses on the lower trachea and the esophagus | Hirsig 2018 | Shown by the indentation; see "Assumptions" |
| 6 | Repair: artery divided at its origin, opening closed, artery brought out to the left and joined end-to-side to the pulmonary trunk in front of the airway | Backer 1992, 2012; Children's Wisconsin; Sicim 2025 | `anatomy.test.ts`: "the repair" block |
| 7 | The repaired artery is shorter than the original | Recco 2026 (42–71 % of length kept) | `anatomy.test.ts`: kept share is 68 % |
| 8 | The artery never passes through another structure while it moves, and never stretches | Physical plausibility | `motion.test.ts` |
| 9 | Left and right are not mirrored | — | `data.test.ts`: "is the right way round" |

Run `npm test` to check all of them.

## Assumptions and simplifications

These are choices made to get a workable picture. Each could be wrong for a real child.

1. **Adult body.** The anatomy is one adult male (BodyParts3D). No openly licensed child chest model exists. Relationships between structures are meaningful; sizes, distances and proportions are not. The site shows no measurements for this reason.
2. **Type I sling with normal airway branching.** The model shows the sling just above a normally placed carina. It does not show the low "inverted-T" carina, a bridging bronchus, or complete tracheal rings, which are common companions of a sling.
3. **Narrowed retro-tracheal segment.** The sling artery is drawn with a radius of 4–4.7 mm where it passes round and behind the trachea, against about 6 mm at its ends (adult scale). This was needed to fit an adult chest. Sling arteries are often small, but this particular narrowing is a modelling choice.
4. **Neighbours pushed aside.** The trachea, both main bronchi, the aortic arch and the descending aorta are moved radially away from the artery (up to 5.6 mm), and the esophagus is pushed backwards (up to 9.2 mm) and partly flattened. The depth of the tracheal dent is therefore a by-product of geometry, not a clinical estimate. Denting the aorta at all is anatomically doubtful; it is 2.8–4.7 mm and hidden under the arch, and was accepted to avoid drawing the artery passing through it.
5. **Course on the left.** After leaving the back of the trachea the artery is drawn passing over the origin of the left main bronchus, under the aortic arch and in front of the descending aorta, to reach the hilum where a normal left pulmonary artery lies. The sources reviewed do not state this segment precisely.
6. **Residual dent.** After the artery is moved, the trachea and bronchi keep 40 % of their indentation and the esophagus none. The 40 % is arbitrary; it is there so the picture does not suggest the airway springs back at once.
7. **Join on the left wall of the trunk.** Sources give the left wall, the front-left wall, the old ductal site, or "a site approximating normal anatomy".
8. **Motion in between.** The loop of freed artery, the way its end is swung forward, and the 8 mm spring-back after the cut are illustrative. Only the start, the passage back along its own track, and the end state are anatomical claims.
9. **Not drawn.** Sternotomy, cardiopulmonary bypass, ligamentum arteriosum and its division, thymus, pericardium, nerves (including the left recurrent laryngeal nerve), pulmonary veins, lung tissue, aortic arch branches, instruments.

## Questions for a clinician

1. Is the course of the sling artery on the left side (assumption 5) right? In particular, does it pass above or behind the origin of the left main bronchus?
2. Where on the pulmonary trunk would you show the new connection, and from which direction should the artery approach it?
3. Is it fair to show the artery being trimmed by about a third? Should the picture show it bevelled?
4. For an isolated sling repair, should the text say the heart-lung machine is "often" used, "usually" used, or something else?
5. Should the ligamentum arteriosum be drawn and its division shown as its own step?
6. How should recovery of the airway after repair be described to a parent? Is "can take time to recover, and how fully varies" accurate and not misleading?
7. Is anything in the picture likely to mislead a parent about their own child's operation?
8. Is the amount of tracheal narrowing shown (roughly a third of its front-to-back depth) reasonable as a generic illustration, or should it be made milder or labelled differently?

## Sources

Listed with links in `src/procedures/pa-sling/sources.ts` and shown in the site's "About & sources" panel. Several primary sources (StatPearls, Radiopaedia, CTSNet operative videos, and the original Wells, Jonas and Grillo papers) could not be read in full while this was built; the model does not rely on them.

## Before calling it reviewed

Change `review.status` in `src/procedures/pa-sling/procedure.ts` only after a named clinician has gone through the per-step renders and this page. `data.test.ts` fails on purpose if the status is changed without also updating that test, so the change cannot happen by accident.
