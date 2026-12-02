# Medical accuracy: what is checked, what is assumed, what to ask a clinician

**Status: none of the nine walkthroughs has been reviewed by a clinician.** They were built from published descriptions by someone without medical training. This page exists so that a surgeon or other specialist can review them quickly, and so that a reader knows exactly how far to trust them.

Each walkthrough has its own section below: what it claims, what was assumed, and what to ask. Run `npm test` to check every claim marked as enforced.

## What applies to all of them

1. **Adult body.** The anatomy is one adult male (BodyParts3D). No openly licensed child model exists. Relationships between structures are meaningful; sizes, distances and proportions are not, and three of the nine walkthroughs are about conditions treated in babies and children. The site shows no measurements for this reason.
2. **A generic picture, never a prediction.** Each walkthrough shows one common arrangement of a condition and one common way of treating it. None of them describes a particular patient, and the last step of each says so.
3. **Two separate models.** Seven walkthroughs use the chest model and two (gallbladder removal, kidney transplant) the abdomen model. They are never shown together. The chest model stops at the diaphragm and the base of the neck. Catheters appear at its lower edge, as if they had come up from the leg; the bronchoscope appears at the top of the windpipe.
4. **Not drawn anywhere.** Skin, muscles, the spine and ribs (the hip bones are faint surroundings in the abdomen), the thymus, the pericardium, the lining and folds of the abdomen, nerves, lymph glands, the valves and inner walls of the heart, the heart-lung machine, clamps and other instruments (catheters and the bronchoscope are the exception). Each walkthrough's "About & sources" panel lists what else it leaves out.
5. **Parts that start switched off.** Every part of a model that a walkthrough does not use is still in that walkthrough's list of parts, switched off, so that the reader can add it: the lung tissue and pulmonary veins in the heart walkthroughs, the liver and bowel in the kidney walkthrough, and so on. The steps do not mention those parts, and they were not checked against what that walkthrough draws or moves. In the sling walkthrough, for example, the artery pushes its listed neighbours aside but not a part the reader switches on. A part that an operation puts in (the transplanted kidney) is offered only by its own walkthrough. `src/procedures/procedures.test.ts` enforces all of this ("offers the rest of its region…").
6. **Drawn vessels.** Vessels that change shape, and thin things that must stay visible, are drawn by this project as tubes along centerlines. Where a tube stands in for a vessel of the model body, the centerline is measured from the BodyParts3D mesh and a test compares the two (`src/regions/thorax/vessels.test.ts`). Four tubes in the abdomen stand for things the model body does not have and are authored, not measured: the cystic artery, and the artery, vein and ureter of the transplanted kidney. Their sections below say what was and was not checked.
7. **How the sources were read.** For the eight newer walkthroughs the sources were collected and summarised with an automated page reader. Every source listed was opened, but the summaries were not re-read line by line against the originals by a person. A reviewer should treat the wording of the step text as unverified until they have read it.
8. **Motion in between.** Only the pictures at the steps are anatomical claims. How one turns into the next is drawn to be physically sensible, not copied from an operation.

## Pulmonary artery sling repair

### What the model claims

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
| 9 | Left and right are not mirrored | — | `src/regions/thorax/structures.test.ts`: "is the right way round" |

### Assumptions and simplifications

These are choices made to get a workable picture. Each could be wrong for a real child.

1. **Type I sling with normal airway branching.** The model shows the sling just above a normally placed carina. It does not show the low "inverted-T" carina, a bridging bronchus, or complete tracheal rings, which are common companions of a sling.
2. **Narrowed retro-tracheal segment.** The sling artery is drawn with a radius of 4–4.7 mm where it passes round and behind the trachea, against about 6 mm at its ends (adult scale). This was needed to fit an adult chest. Sling arteries are often small, but this particular narrowing is a modelling choice.
3. **Neighbours pushed aside.** The trachea, both main bronchi, the aortic arch and the descending aorta are moved radially away from the artery (up to 5.6 mm), and the esophagus is pushed backwards (up to 9.2 mm) and partly flattened. The depth of the tracheal dent is therefore a by-product of geometry, not a clinical estimate. Denting the aorta at all is anatomically doubtful; it is 2.8–4.7 mm and hidden under the arch, and was accepted to avoid drawing the artery passing through it.
4. **Course on the left.** After leaving the back of the trachea the artery is drawn passing over the origin of the left main bronchus, under the aortic arch and in front of the descending aorta, to reach the hilum where a normal left pulmonary artery lies. The sources reviewed do not state this segment precisely.
5. **Residual dent.** After the artery is moved, the trachea and bronchi keep 40 % of their indentation and the esophagus none. The 40 % is arbitrary; it is there so the picture does not suggest the airway springs back at once.
6. **Join on the left wall of the trunk.** Sources give the left wall, the front-left wall, the old ductal site, or "a site approximating normal anatomy".
7. **Motion in between.** The loop of freed artery, the way its end is swung forward, and the 8 mm spring-back after the cut are illustrative. Only the start, the passage back along its own track, and the end state are anatomical claims.
8. **Not drawn.** Sternotomy, cardiopulmonary bypass, ligamentum arteriosum and its division, aortic arch branches.

### Questions for a clinician

1. Is the course of the sling artery on the left side (assumption 4) right? In particular, does it pass above or behind the origin of the left main bronchus?
2. Where on the pulmonary trunk would you show the new connection, and from which direction should the artery approach it?
3. Is it fair to show the artery being trimmed by about a third? Should the picture show it bevelled?
4. For an isolated sling repair, should the text say the heart-lung machine is "often" used, "usually" used, or something else?
5. Should the ligamentum arteriosum be drawn and its division shown as its own step?
6. How should recovery of the airway after repair be described to a parent? Is "can take time to recover, and how fully varies" accurate and not misleading?
7. Is anything in the picture likely to mislead a parent about their own child's operation?
8. Is the amount of tracheal narrowing shown (roughly a third of its front-to-back depth) reasonable as a generic illustration, or should it be made milder or labelled differently?

Several primary sources (StatPearls, Radiopaedia, CTSNet operative videos, and the original Wells, Jonas and Grillo papers) could not be read in full while this was built; the model does not rely on them.

## Cardiac catheterization

A test, not a repair: a thin tube is passed along a blood vessel into the heart. The walkthrough shows the two usual routes one after the other.

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | A catheter in a vein reaches the heart through the inferior vena cava, then passes right atrium → right ventricle → pulmonary artery | Merck Manual (professional and consumer); NHLBI; Hull NHS leaflet | `vessels.test.ts`: "a catheter in the vein goes vena cava → right atrium → right ventricle → pulmonary artery" (checked against the model body's chamber cavities) |
| 2 | It stays inside blood all the way and never passes through the wall of the heart | Physical plausibility | `vessels.test.ts`: "…and never passes through the wall of the heart" |
| 3 | At each step the tip is in the vessel or chamber the text names | — | `cardiac-cath/__tests__/anatomy.test.ts`: "step 2…" to "step 5…" |
| 4 | A catheter in an artery travels up the aorta against the flow, over the arch, and down to where the coronary arteries begin | MedlinePlus (left heart catheterization); Merck Manual; NHS (angiography) | `vessels.test.ts`: "a catheter in the artery stays inside the aorta…", "…ends where the coronary arteries begin" |
| 5 | The coronary arteries begin on the aorta just above the heart and run on its surface | Merck Manual (consumer); BodyParts3D | `vessels.test.ts`: "the drawn right coronary artery" block |
| 6 | Nothing is left inside afterwards | — | `anatomy.test.ts`: "step 6: nothing is left inside" |

### Assumptions and simplifications

1. **Entry from the leg, for both routes.** The model covers the chest only, so both catheters arrive from below. The wrist is also used for the arterial route, and the neck or arm for the venous one; a catheter from those sites arrives from above. The text says so; the picture does not show it.
2. **Catheter drawn too thick.** 2.4 mm across, against roughly 1.3–2 mm for a real adult diagnostic catheter, so that it can be seen. It is also drawn as a smooth curve down the middle of each vessel; a real catheter lies against the walls.
3. **The path through the heart is authored.** The control points were placed by hand inside the model body's right atrium and right ventricle cavities. The valves are not in the model, so the catheter is not shown crossing the tricuspid or pulmonary valve as such.
4. **Ends in the right pulmonary artery.** Either branch is used in practice. The wedge position and the balloon at the tip are described in the text only.
5. **The arterial catheter stops above the aortic valve.** It is not shown entering a coronary artery or crossing the valve into the left ventricle, both of which are done in real studies.
6. **One catheter at a time.** The first is withdrawn before the second appears, to keep the routes apart. Real studies may use one route or both, in either order.
7. **No dye, no X-ray picture, no treatment.** Angiography and anything done through the catheter (balloons, stents, closing a hole) are mentioned in the text only.
8. **See-through layers.** The vein, the heart and the arteries are made see-through in the steps where the catheter is inside them.

### Questions for a clinician

1. Is showing entry from the groin for both routes still a fair default, or should the arterial catheter be described first as coming from the wrist?
2. Is "right atrium → right ventricle → pulmonary artery" drawn with a believable curve, in particular the turn in the right ventricle towards the outflow?
3. Should the arterial catheter be shown engaging a coronary opening, or entering the left ventricle?
4. Is the text about risks ("problems are uncommon…") pitched correctly for both adults and children?
5. Is it misleading to present one walkthrough for adults and children together?

## Closing a patent ductus arteriosus (PDA)

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The duct joins the pulmonary artery (at the start of its left branch) to the underside of the aorta just beyond the left subclavian artery | Matsui 2008; AHA; CHOP | `pda-closure/__tests__/anatomy.test.ts`: "joins the left pulmonary artery to the aorta…", "joins the aorta just beyond the left subclavian artery", "joins the underside (inner curve) of the aorta" |
| 2 | It is usually funnel-shaped: wide at the aorta, narrowest at the pulmonary end | Matsui 2008; Forsey 2009 | `anatomy.test.ts`: "is funnel-shaped…" |
| 3 | After birth, blood flows through an open duct from the aorta into the pulmonary artery | AHA; MedlinePlus | Text only |
| 4 | Catheter closure from the vein: vena cava → right heart → pulmonary artery → through the duct → descending aorta | Rao 2024; GOSH | `anatomy.test.ts`: "goes vein → right heart → pulmonary artery → through the duct → aorta, always inside them" |
| 5 | The plug is opened with its rim at the aortic end and its body in the narrow part of the duct; the catheter is drawn back and removed; the plug stays | Rao 2024; GOSH; Sydney Children's | `anatomy.test.ts`: "the plug" block |
| 6 | The alternative is an operation from the left side of the chest that ties or clips the duct | MedlinePlus; CHOP; Cincinnati Children's | Text only (step 3) |

### Assumptions and simplifications

1. **The duct is authored; the model body has none.** It is 14 mm long between the walls of the two arteries and 4.4–9.6 mm across (narrow end to wide end). A newborn's duct is roughly 7–11 mm long; this one is longer because an adult's arteries lie further apart.
2. **Where it leaves the pulmonary artery.** It is drawn leaving the top of the left pulmonary artery about a centimetre beyond the wall of the pulmonary trunk. Sources place it at the junction of the trunk and the left branch; in the adult model that spot is too far under the arch for the duct to be seen, so it was moved slightly along the branch.
3. **One shape.** The common funnel (type A) shape is shown. Tubular, window-like and complex ducts exist and change which device, if any, can be used.
4. **A simplified plug.** A short body with a flat rim at the aortic end, 5 mm across in the body. Real devices are woven mesh in several designs, chosen to be wider than the duct's narrowest point; coils are used for small ducts. The delivery wire and the long sheath are not drawn separately from the catheter.
5. **From the vein only.** Closure from the arterial side, and any second catheter used for X-ray pictures of the duct, are not shown.
6. **Surgery in words only.** Tying or clipping the duct is described in step 3 but not drawn.
7. **No blood flow.** The direction of flow through the duct is described, not animated. Nothing shows the extra flow to the lungs.
8. **The duct stays see-through at the end** so that the plug remains visible; it does not suggest the duct remains open.

### Questions for a clinician

1. Is the duct's position on the pulmonary artery (assumption 2) close enough, or is it misleading?
2. Is the plug shown in a believable position: rim in the aortic mouth of the duct, body across the narrowest part?
3. For which children is "most go home the same day or the next morning" true? Premature babies are a different case; should the page say more about them?
4. Should the page show surgical closure as its own steps?
5. Is the list of risks in the last step complete and in the right order of importance?

## Coarctation of the aorta repair

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The narrowing is usually just beyond the left subclavian artery, where the duct joined the aorta | Children's Wisconsin; Cincinnati Children's; SickKids; Torok 2015 | `coarctation/__tests__/anatomy.test.ts`: "lies just beyond the left subclavian artery…" |
| 2 | It is a short stretch; the aorta on either side is of normal width | Torok 2015 (discrete form) | `anatomy.test.ts`: "is a short stretch, narrowest in the middle…" |
| 3 | The operation is usually done from the left side of the chest, between the ribs, without a heart-lung machine | SickKids; Children's Minnesota; Children's Wisconsin; Omeje 2004 | Text and camera only |
| 4 | The aorta is clamped above and below; the narrow section is cut out | Children's Minnesota; Cincinnati Children's; CHOP; MedlinePlus | `anatomy.test.ts`: "lifts out exactly the section between the cuts…" |
| 5 | The two ends are brought together and sewn all the way round | CHOP; MedlinePlus; Omeje 2004 | `anatomy.test.ts`: "brings the two ends together on the aorta's own path…", "marks the join with stitches…" |
| 6 | The branch to the left arm is not cut | Sources (it is cut only in the flap repair) | `anatomy.test.ts`: the upper cut is clear of the branch |
| 7 | The narrowing can return and blood pressure needs lifelong follow-up | AHA; CDC; SickKids; Torok 2015 | Text only |

### Assumptions and simplifications

1. **The aorta is drawn by this project in this walkthrough.** From the arch to the diaphragm it is a tube along the centerline measured from the model body's own aorta (within 2.5 mm; `vessels.test.ts`), because the BodyParts3D meshes cannot be cut and moved. It tapers evenly where the model's arch and descending aorta meshes meet with a small step.
2. **The narrowing is illustrative.** 16 mm of aorta is treated as the narrow section; at its tightest it has 42 % of the normal radius. No source gives typical figures and none should be read from the picture. A shelf-like narrowing, a long narrow segment and a small arch are not shown.
3. **Plain end-to-end join.** The narrow section is removed and the ends joined straight across. In babies the usual repair is the extended end-to-end join, with a slanting cut that reaches under the arch; patch and subclavian-flap repairs, and balloon or stent treatment in older children and adults, are described in the text only.
4. **How the ends meet.** Each piece slides along the aorta's own path; the lower end moves three times as far as the upper. The upper piece ends up 5.5 % longer and the lower 7.2 % longer, spread evenly. Real aortas are freed from surrounding tissue to allow this; how much each end moves is a guess.
5. **The duct is not drawn.** Its remnant is tied and divided in the operation; the text mentions the duct only to explain where the narrowing lies and when symptoms appear.
6. **Not drawn:** the cut between the ribs, the lung held aside, clamps, the small arteries to the chest wall (which matter for clamping and for collateral flow), enlarged collateral vessels in older patients.
7. **Becoming narrow is not a process.** Between steps 1 and 2 the aorta is shown narrowing so that the difference can be seen. A coarctation is present from before birth.

### Questions for a clinician

1. For a page aimed mainly at parents of babies, should the extended end-to-end repair be the one drawn?
2. Is the drawn narrowing (short, smooth, to about 40 % of the width) a fair generic picture?
3. Should the duct or its remnant be drawn, since the text relies on it?
4. Is "without a heart-lung machine" right as the default statement, with the breastbone approach as the exception?
5. Is the view from the patient's left and slightly behind a fair stand-in for the surgeon's view?

## Coronary artery bypass surgery

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The coronary arteries begin on the aorta just above the heart and run on its surface | OpenStax; TeachMeAnatomy; BodyParts3D | `vessels.test.ts`: "the drawn right coronary artery" block |
| 2 | In coronary heart disease fatty deposits narrow an artery; the artery is narrowed, not necessarily closed | NHLBI; BHF | `coronary-bypass/__tests__/anatomy.test.ts`: "narrows the artery smoothly over a short length…" |
| 3 | A graft is joined to the coronary artery beyond the narrowing and to the aorta just above the heart | MedlinePlus; AHA; Texas Heart Institute | `anatomy.test.ts`: "ends on the right coronary artery, beyond the narrowing", "starts inside the ascending aorta and comes out through its front wall…" |
| 4 | The narrowing itself is left in place | MedlinePlus; NHLBI | `anatomy.test.ts`: "is absent in the first step, present from the second, and still there after the bypass" |
| 5 | The graft lies on the outside of the heart; the chambers are not opened | Texas Heart Institute | `anatomy.test.ts`: "lies on the surface of the heart and passes through nothing" |
| 6 | Most operations place more than one graft; the usual graft to the front of the heart is the chest-wall artery | NHLBI; MedlinePlus; StatPearls | Text only (step 5) |
| 7 | Grafts can narrow in time; the operation does not stop the disease | MedlinePlus; NHLBI | Text only |

### Assumptions and simplifications

1. **The graft is joined too early along the artery.** It meets the right coronary artery about half-way along, on the front-right of the heart, so that it can be seen. Grafts to this artery are usually joined further along, on the underside of the heart, to the far part of the artery or its posterior descending branch.
2. **Where it sits on the aorta is a choice.** The sources say "the aorta"; the front of the ascending aorta, above the opening of the coronary artery, was chosen.
3. **One vein graft stands for the operation.** The left internal mammary artery graft to the artery at the front of the heart, which is the most common and longest-lasting graft, is described but not drawn: that artery is not in the model.
4. **The narrowing is illustrative.** It sits 48 mm along a 155 mm artery, is 14 mm long, and at its tightest has 38 % of the artery's radius. Position, length and tightness are not from any source.
5. **The right coronary artery is drawn by this project** along the centerline measured from the model body's own artery, and continued 5 mm back into the aorta so that it visibly joins it. Its branches and the left coronary artery are the BodyParts3D meshes.
6. **The graft is "traced in"** from the coronary artery to the aorta to show its course. A real graft is sewn in at both ends, and which end is sewn first varies.
7. **Not drawn:** the opened breastbone, the heart-lung machine, the stopped heart, the leg the vein comes from, the valves in the vein, the veins of the heart.

### Questions for a clinician

1. Is a vein graft to the middle of the right coronary artery too unrepresentative to be the one drawn? Would a graft to the posterior descending artery, seen from below, be better even though it is harder to see?
2. Should the model be extended with the internal mammary artery so the usual graft can be shown?
3. Is the graft's course over the right side of the heart believable for its length and lie?
4. Is the recovery text (intensive care, about a week in hospital, weeks to recover) fair as a single generic statement?

## Bronchoscopy

A test, not a repair: a thin flexible tube with a camera is passed down the windpipe into the airways of each lung. Nothing in the model body is changed.

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The bronchoscope enters the windpipe from above (through the voice box) and goes down it to where it divides (the carina) | NHLBI; MedlinePlus; Merck Manual; StatPearls | `vessels.test.ts`, "bronchoscope routes": "go down the windpipe from its top, then into one main bronchus each"; `bronchoscopy/__tests__/anatomy.test.ts`: "always enters at the top of the windpipe…", "“the carina”…" |
| 2 | It stays inside the airways all the way, with room round it | Physical plausibility | `vessels.test.ts`: "stay inside the windpipe and the bronchi, with room for the bronchoscope all round" |
| 3 | At each step the tip is in the airway the text names (upper windpipe, above the carina, bronchus of the right lower lobe, left main bronchus) | — | `anatomy.test.ts`: "where the bronchoscope is at each step" block |
| 4 | To look at the other lung it is drawn back to the carina and turned | Merck Manual; StatPearls | `anatomy.test.ts`: "is drawn back to above the carina before it is turned, with no jump in the picture" |
| 5 | The left main bronchus runs further than the right before it first divides | Standard anatomy; BodyParts3D | `anatomy.test.ts`: "“runs further before it first divides”…" |
| 6 | The bronchoscope is drawn at the size of an adult one (5.2 mm across; 4.9–5.5 mm in the sources) | J Thorac Dis review of bronchoscopes; Indian Pediatrics | `anatomy.test.ts`: "is the size the About panel says, within the range of adult bronchoscopes" |
| 7 | Sedation in adults, general anaesthetic in children; sampling (washing, brush, forceps, needle); treatment; rigid bronchoscope; what it is like afterwards | The patient leaflets and manuals listed in the walkthrough | Text only |

### Assumptions and simplifications

1. **The route is drawn down the middle of each airway.** It follows centerlines measured from the model body's windpipe and main bronchi (within 2.5 mm where the two can be compared). A real bronchoscope leans on the walls and is steered by hand.
2. **The way in is missing.** The model starts at the top of the windpipe. The nose, mouth, throat, voice box and vocal cords are described, not drawn.
3. **Two branches stand for a full examination.** The picture goes to the bronchus of the right lower lobe and then into the left main bronchus. A real examination looks into every lobe of both lungs; which is looked at first varies.
4. **Adult airways and an adult bronchoscope.** For a child both are much smaller. The About panel gives the sizes used in children; the picture does not change.
5. **The windpipe and the main bronchi are separate pieces in the model** and meet at a flat internal face just above the carina. The tests allow the route to cross that face; it is not a wall.
6. **The lung tissue is a faint outline from an earlier release of the model body.** The five lobes come from BodyParts3D 3.0 (2011); the airways come from 4.0 (2013), which has no lung tissue. They are the same body in the same position, but the two do not match exactly: some small airways low at the front of the right lung reach up to 16 mm outside the outlines (measured in the lobectomy's tests). The lobes are there to show where the airways lie, and nothing in this walkthrough depends on their exact shape.
7. **See-through layers.** The windpipe, the bronchi and the food pipe are made see-through while the bronchoscope is inside. The heart and the great vessels are in the parts list but switched off at the start.
8. **Not drawn:** the camera's view, the sampling tools, the salt water of a washing, stents, the rigid bronchoscope, the oxygen tube, and in a child the breathing tube or mask the bronchoscope is passed through.
9. **One claim was removed for lack of support.** An earlier draft said the left main bronchus leaves the windpipe at a wider angle than the right. In this model body the two angles differ by only about four degrees, and no source read for the page stated it, so the sentence was dropped.

### Questions for a clinician

1. Is "the right lung is usually looked at first" fair, or does it depend too much on why the test is done?
2. Is the description of sedation ("relaxed and sleepy… how sleepy varies") right for adults in most hospitals, and is "children are given a general anaesthetic" right without exception?
3. Are the times for eating and drinking afterwards (one to two hours in an adult, about three in a child) safe to state as general figures?
4. Is the list of risks in the last step complete and in the right order of importance?
5. Should the bronchoscope be shown going into an upper lobe as well, since that is where it has to bend most?

## Lung lobectomy

Removing one lobe of a lung. The right upper lobe is shown. Nothing moves: the cuts are marked with caps and the lobe's parts fade away.

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The right lung has three lobes; the upper lobe has its own airway branch, arteries and veins | StatPearls (anatomy of the lungs); Royal Brompton; BodyParts3D | `lobectomy/__tests__/anatomy.test.ts`: "“three on the right”…", "the upper lobe is above the other two", "the first-step labels point at the lobe they name" |
| 2 | The bronchus of the upper lobe is cut where it leaves the right main bronchus, and every airway of the lobe hangs from it | CTSNet; Copenhagen technique paper | `anatomy.test.ts`: "the bronchus: the cut face divides…", "the bronchus: every airway of the upper lobe hangs from that one piece" |
| 3 | Its arteries (two in this model body) are cut where they leave the right pulmonary artery | StatPearls (lobectomy); CTSNet | `anatomy.test.ts`: "the first artery: …" (two tests), "the second artery: …", "the arteries: the lobe’s arteries meet the drawn artery only at the two cuts" |
| 4 | Its veins are cut where they join the upper vein trunk of the right lung (the right superior pulmonary vein); that trunk stays | CTSNet; StatPearls | `anatomy.test.ts`: "the veins: the lobe’s veins join the veins that stay at one place, and the cap covers it" |
| 5 | Nothing is cut before the step that says so; the caps appear veins, then arteries, then bronchus | One common order (CTSNet; J Thorac Dis teaching paper) | `anatomy.test.ts`: "nothing is cut before the step that says so", "“veins, then arteries, then bronchus”…" |
| 6 | The lobe is whole until it is free and gone afterwards; the middle and lower lobes are never taken away; every cap is on a part that stays | — | `anatomy.test.ts`: "the lobe is whole until it is free, and gone afterwards", "the lobe’s lung tissue is there until the lobe is free, and gone afterwards; the other lobes’ tissue stays", "the rest of the right lung is never taken away", "every cap is on a part that stays" |
| 7 | The vein from the middle lobe joins the same trunk as the upper lobe's veins and is kept | CTSNet | Checked by hand against the BodyParts3D elements when the model was built; the model file does not keep the middle lobe apart, so no test |
| 8 | Why it is done, keyhole and open surgery, the lung let down, staplers, the bag, lymph glands, drains, hospital stay, recovery, risks; in children, lobes that did not form properly, and the disagreement about operating without symptoms | The patient pages, leaflets and papers listed in the walkthrough | Text only |

### Assumptions and simplifications

1. **The lung tissue comes from a different release of the model body than the branches inside it.** BodyParts3D 4.0 (2013), which everything else in the chest is built from, has the airways, arteries and veins inside the lungs but not the lungs themselves. The five lobes are taken from BodyParts3D 3.0 (2011): the same body, in the same position, with no shifting or scaling by this project. The two do not match exactly, and the tests record by how much ("the lung tissue (BodyParts3D 3.0) against the branches inside it (4.0)"):
   - Right upper lobe, the one removed: 98.7 % of the points of its airways, 94.7 % of its arteries and 90.8 % of its veins lie inside its outline. What lies outside is at the root of the lung, within 6 mm of the outline.
   - A few branches that 4.0 files under the middle and lower lobes cross into the upper lobe's outline: up to 7.6 mm deep, and 7.3 % of the points of those lobes' arteries. When the upper lobe is removed, those branches are left standing in the gap.
   - Low at the front of the right lung, where the middle lobe is, some branches reach up to 16.1 mm outside every outline. The middle lobe is the poorest fit: about half of the points of what 4.0 calls its airways lie inside what 3.0 calls the middle lobe, and most of the rest inside the lower lobe's outline. The model stores the middle and lower lobes' branches as one part, so no picture depends on telling them apart.
   - The lobes are separate closed shapes that touch (they overlap by less than 1 mm). In a real lung the clefts between lobes (fissures) are often incomplete, so neighbouring lobes are partly joined. The cut through that joined tissue is described but not marked.
   - The volumes (0.74, 0.32 and 0.70 litres on the right; 0.72 and 0.77 on the left) are this body's, as it was scanned. They are not a statement about any stage of breathing.
2. **Which branch belongs to which lobe is taken from BodyParts3D** (its "right upper lobe", "middle lobe" and "right lower lobe" groups). Two elements it files under the right upper lobe lie about 20 cm below the lung, detached from everything else, and were left out of the model (FJ2041, FJ2044).
3. **Where the bronchus is cut was chosen by this project.** BodyParts3D models the right main bronchus and the first centimetre or two of its upper lobe branch as one element. The build cuts it with a plane parallel to the main bronchus, 10 mm from its axis, and closes both pieces with flat caps. Where a surgeon places the staple line was not checked.
4. **Where the first artery is cut was chosen by this project.** In BodyParts3D the "right upper lobar artery" runs along the top of the right pulmonary artery from near the midline before it becomes a separate vessel. The build cuts it with a plane 24 mm to the right of the midline, where it has lifted clear of the drawn right pulmonary artery; the stretch nearer the heart stays with the rest of the lung's arteries. At the cut it is about 15 mm across, which may be wider than is usual.
5. **Two arteries, because this body has two.** The number and position of the arteries to the right upper lobe differ between people. The second, smaller one is capped where it comes out through the wall of the drawn right pulmonary artery; its first centimetre lies inside that drawn tube.
6. **One cap for the veins.** Two veins of the upper lobe join the trunk side by side; one cap of 5.4 mm radius is drawn over both.
7. **Caps, not staple lines.** Each sealed end is a flat pale disc. A real staple line is a flattened seam.
8. **One order of several.** Veins, arteries, bronchus. The text says the order varies.
9. **Nothing moves.** The lobe fades instead of being lifted out, and the middle and lower lobes are not shown expanding into the space afterwards: the last step shows a gap where the upper lobe was, which a real chest does not keep.
10. **The pulmonary veins are part of this walkthrough's picture** (the other chest walkthroughs offer them switched off): the four vein trunks BodyParts3D has (upper and lower on each side) and their branches inside the lungs. The right upper trunk (the right superior pulmonary vein) is stored with the middle and lower lobes, because it stays when the upper lobe's veins are cut from it.
11. **Not drawn:** the chest wall and the cuts in it, the camera and instruments, the breathing tube, the collapsed lung, lymph glands, the bag, chest drains, the tumour or damaged tissue.
12. **The first step's view hides the back.** The heart and great vessels are drawn solid there and cover part of both lungs' branches.
13. **How see-through the lung tissue is changes from step to step** (about 40 % solid at first, almost invisible while the lung root is shown). That is a drawing choice, not something that happens to the lung. The lung is let down (collapsed) during the real operation; the picture does not show that.

### Questions for a clinician

1. Is the artery cut (assumption 4) in a believable place: beside the superior vena cava, on the first branch of the right pulmonary artery? Is that branch too large as drawn?
2. Is the bronchus cut close enough to the main bronchus to stand for a real stump?
3. Is "veins, then arteries, then bronchus" a fair order to show for a keyhole right upper lobectomy, or would another be more typical?
4. For a page that parents may read, is the paragraph about babies and children (lobes that did not form properly; disagreement about operating without symptoms) accurate and fair?
5. Are the figures for time in theatre, hospital stay and recovery fair as generic statements?
6. Are the outlines of the lobes believable, and is the mismatch described in assumption 1 small enough not to mislead? In particular: after the upper lobe is removed, a few branches filed under the other lobes are left standing in the gap.
7. Does the gap left in the last step need a stronger warning than the text gives ("the lobes that remain expand to fill the space")?

## Gallbladder removal

Laparoscopic cholecystectomy on the abdomen model. Nothing moves: the closed ends of the duct and the artery are marked with caps, and the gallbladder fades away.

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | The gallbladder lies against the underside of the liver, on the right | Johns Hopkins; BodyParts3D | `gallbladder-removal/__tests__/anatomy.test.ts`: "has the gallbladder against the underside of the liver, on the patient’s right" |
| 2 | The cystic duct joins the gallbladder to the main bile duct, which runs from the liver's ducts down to the duodenum | StatPearls (gallbladder; bile ducts); Seattle Children's | `anatomy.test.ts`: "joins the gallbladder to the main bile duct by the cystic duct, stored in two pieces", "carries the main bile duct from the liver’s ducts down to the duodenum" |
| 3 | Two things are closed and cut: the cystic duct and the cystic artery. The main bile duct is left alone | StatPearls (laparoscopic cholecystectomy); SAGES | `anatomy.test.ts`: "is the flat cut between the two pieces of the cystic duct", "leaves the main bile duct alone", "closes the duct and the artery in the fourth step and not before" |
| 4 | The gallbladder leaves with its end of the duct and of the artery; nothing else is taken | StatPearls | `anatomy.test.ts`: "takes out the gallbladder with its end of the duct and of the artery, and nothing else" |
| 5 | The cystic artery runs from the hepatic artery to the gallbladder, clear of the bile ducts | StatPearls; Andall and others 2016 (where it arises, how often it runs elsewhere) | `anatomy.test.ts`: the four tests under "the cystic artery, drawn by this project". These check the drawing against the model, not against a person: see assumption 1 |
| 6 | The critical view of safety: two structures, and only two, seen entering the gallbladder before anything is cut | SAGES safe cholecystectomy programme; StatPearls | Text only. The step calls it "a checking method", because the SAGES guideline found no direct comparison showing it is better than other methods |
| 7 | What gallstones are, who needs treatment, keyhole and open surgery, the gas, changing to open surgery, the X-ray of the ducts, the bag, going home, recovery, life without a gallbladder, risks; gallstones in children | The patient pages, leaflets and papers listed in the walkthrough | Text only |

### Assumptions and simplifications

1. **The cystic artery is drawn by this project.** BodyParts3D has none. The tube starts inside the right-hand end of the model's hepatic artery and ends on the neck of the gallbladder, about 31 mm long and 2 mm across. That is the textbook arrangement; published figures for the artery arising from the right hepatic artery range from about 79 % to about 90 % of people, and in roughly one person in five it does not run through the usual triangle. Part of the drawn artery lies up to about 5 mm inside the model's liver outline, and it passes within half a millimetre of one small duct inside the liver.
2. **Where the duct and the artery are cut was chosen by this project.** The build cuts the cystic duct element (FJ3080) with a plane about half-way along; the cut is about 2 mm from the wall of the main bile duct. The artery is cut two-fifths of the way along. Where a surgeon places the clips was not checked.
3. **A thin, short cystic duct.** About 2 mm wide and 16 mm long in this body; published measurements give 2 to 4 cm and 1 to 5 mm.
4. **One element for the whole main duct.** BodyParts3D's "common hepatic duct" element runs all the way to the duodenum. It is shown as "Main bile duct"; the description explains the two names doctors use.
5. **Nothing moves.** In the operation the gallbladder is lifted over the liver towards the right shoulder, which is what opens up the view of the duct and artery. The picture leaves everything in its resting place, so the view it gives of that area is not the surgeon's.
6. **Caps, not clips, and no gap.** One pale cap marks each closed end, drawn wider (2.1 mm radius) than the duct or artery so that it can be seen. Real clips go on both sides of each cut.
7. **Both closures appear together.** The sources do not give an order for the duct and the artery, so the picture does not show one.
8. **A healthy gallbladder with no stones.** Inflammation, thickening and stones are described, not drawn.
9. **The liver is see-through** (32 % solid at first, 14 % in the close-up steps), and the stomach, pancreas and duodenum are faded in the close-up steps. That is a drawing choice.
10. **Not drawn:** the tummy wall, the cuts, the gas, the camera and instruments, the fat and tissue cleared from around the neck of the gallbladder, the bag, the folds and lining of the abdomen, lymph glands.
11. **Numbers in the text are ranges from several sources.** "About an hour and sometimes up to two" (NHS; American College of Surgeons); "a week or two" back to usual activities (NHS; NIDDK; SAGES); bile duct injury "in a few of every 1,000 operations" (SAGES gives about 3 in 1,000; other sources range from under 1 to 6 in 1,000).

### Questions for a clinician

1. Is the drawn cystic artery (assumption 1) a fair picture of the usual arrangement, or does its path through the edge of the liver outline mislead?
2. Are the two cuts (assumption 2) in believable places? Is a cut 2 mm from the main bile duct too close to show as normal practice?
3. Does showing the area without the gallbladder lifted (assumption 5) give a wrong idea of what the surgeon sees?
4. Is the wording of the critical view of safety accurate and fair for a lay reader?
5. Are the statements about recovery, about symptoms after the operation and about risks fair as generic statements, for adults and for children?
6. Is the paragraph on gallstones in children accurate (how common, the causes named, a gallbladder that does not squeeze properly)?

## Kidney transplant

The operation on the person who receives the kidney, on the abdomen model. The person's own anatomy does not change: the new kidney appears, then its artery and vein, then its ureter.

### What the model claims

| # | Claim | Basis | How it is enforced |
|---|---|---|---|
| 1 | Each kidney has an artery from the aorta, a vein to the vena cava and a ureter to the bladder | NIDDK; Cleveland Clinic; BodyParts3D | `kidney-transplant/__tests__/anatomy.test.ts`: "has a kidney on each side, each with an artery from the aorta, a vein to the vena cava and a ureter to the bladder" |
| 2 | The new kidney goes low on one side, in the hollow of the hip bone, not where the old ones are | NHS Blood and Transplant; NIDDK; StatPearls | `anatomy.test.ts`: "lies low on the right, far below the person’s own kidneys and above the bladder", "is clear of the bone and of the iliac vessels, by what the About panel says" |
| 3 | The person's own kidneys stay | NHS Blood and Transplant; NIDDK; infoKID | `anatomy.test.ts`: "keeps them in every step: nothing of the person’s own is removed" |
| 4 | Its artery is joined to the external iliac artery and its vein to the external iliac vein | Johns Hopkins; EAU guideline; StatPearls | `anatomy.test.ts`: "each end on what the sources say it is joined to, where the ring of stitches is drawn" |
| 5 | Its ureter is joined to the bladder | Every source | Same test |
| 6 | The new kidney and its three tubes do not pass through bone, through each other or through the vessels they are not joined to | — | `anatomy.test.ts`: "stay clear of the kidney, the bone, each other and what they are not joined to", "are of plausible size and bend gently" |
| 7 | Nothing new is shown before its step: the kidney in step 3, the artery and vein in step 4, the ureter in step 5 | — | `anatomy.test.ts`: "shows no new kidney until the third step", "joins the artery and vein in the fourth step and the ureter in the fifth" |
| 8 | What kidney failure and a transplant are, donors, why the kidney is placed low, the stent, catheter and drain, a slow start, the medicines, rejection, risks, how long a kidney lasts; children, including a different placement in a small child | The patient pages, leaflets, guideline and papers listed in the walkthrough | Text only |

### Assumptions and simplifications

1. **The new kidney is a copy of the model body's own left kidney** (FJ3145), turned and moved as one rigid body by the build (`place` in `pipeline/manifest/abdomen.json`), with no scaling or mirroring. A test confirms its volume is unchanged.
2. **Where it is set down was chosen by this project.** Its middle is at [-80, -132, 882] mm, in the hollow of the right hip bone, 10 mm clear of the bone and at least 13 mm from the iliac vessels, with its hollow side turned towards the middle of the body. The position and tilt were found by trying positions until nothing overlapped. They were not taken from a surgical source or an image of a real transplant.
3. **It overlaps the model's bowel.** The model's colon and small intestine lie where the kidney is placed (several hundred of the kidney's points are inside them). In a person the kidney lies outside the lining that holds the bowel, and the bowel is pushed aside. The bowel therefore starts switched off; switching it on shows it passing through the kidney. A test records the overlap.
4. **The artery, vein and ureter of the new kidney are drawn by this project,** as tubes of 5.4, 7.2 and 4.4 mm across and about 58, 73 and 94 mm long. Each starts in the hollow of the kidney and ends where the sources say it is joined. Their lengths and paths are not measurements. The vein is drawn crossing in front of the external iliac artery to reach the vein, 1.9 mm clear of it; whether that is the usual arrangement was not checked.
5. **The right side is shown.** The sources say the surgeon chooses the side and that neither is preferred in adults.
6. **One arrangement of the joins.** The artery onto the side of the external iliac artery is what the EAU guideline recommends in general. The common or internal iliac artery is also used. No source read states how the vein is joined (end to side), so the text does not say.
7. **The joins are rings of stitches** drawn round each tube where it meets the vessel or the bladder. The opening made in the vessel or bladder wall is not drawn.
8. **The kidney arrives with its vessels attached;** the picture adds them one step at a time.
9. **A coarse bladder.** BodyParts3D's bladder is a simple, nearly empty shape of 226 triangles. Where on it the ureter is joined (upper right, towards the front) is approximate.
10. **The person's own kidneys are drawn healthy,** and faded to 40 to 55 % in the steps about the new kidney.
11. **The hip bones and sacrum are faint surroundings.** No muscles, no abdominal wall, no lining of the abdomen: the "hollow of the hip bone" the kidney lies in is in fact lined by muscle.
12. **Not drawn:** the cut, the stent, the catheter, the drain, clamps, the donor and the donor's operation, a peritoneal dialysis tube.
13. **Numbers in the text are attributed ranges.** Operation time two to four hours (NHS Blood and Transplant; longer in children per infoKID); how long a kidney lasts is given as UK figures (NHS Blood and Transplant, repeated by infoKID), with a note that US figures (National Kidney Foundation: 15 to 20 and 8 to 12 years) are lower.
14. **The small-child paragraph rests on surgical papers only.** No page written for parents describes joining to the vena cava or aorta. The text is hedged ("may", "sometimes") and gives no weight threshold, because the papers do not agree on one.

### Questions for a clinician

1. Is the new kidney in a believable place and at a believable tilt for an adult (assumption 2)? Which way would its hollow side really face?
2. Are the drawn artery and vein believable: their lengths, where they meet the external iliac vessels, and the vein crossing in front of the artery (assumption 4)?
3. Is the ureter's path to the bladder, and the place it is joined, a fair picture?
4. Is it misleading to show a left kidney on the right side with these connections, given what is said about which kidney goes on which side?
5. Are the statements about rejection, the medicines, the risks and how long a kidney lasts fair as generic statements?
6. Is the paragraph about small children accurate and suitably cautious for a page parents may read?

## Before calling one reviewed

Change `review.status` in a procedure's `content.en.ts` only after a named clinician has gone through its per-step renders and its section of this page. `src/procedures/procedures.test.ts` fails on purpose if a status changes without the test being updated too, so the change cannot happen by accident.
