# How it is put together

## Pages

- **Home** (`#/`): the procedures as cards (picture, what the condition is, what the operation does, review status), then an About section. The button at the top right switches between the dark and light screen.
- **Walkthrough** (`#/<procedure id>/<step>`, for example `#/pa-sling/1`): the 3D viewer. The site name at the top left goes back home.

There are nine walkthroughs. Seven are in the chest and share one model: `pa-sling`, `cardiac-cath`, `pda-closure`, `coarctation`, `coronary-bypass`, `bronchoscopy` and `lobectomy`. Two are in the abdomen and share another: `gallbladder-removal` and `kidney-transplant`.

`src/Site.tsx` picks the page from the address. Walkthroughs are loaded on demand, so the home page arrives without the 3D viewer and three.js.

## Controls

- **Arrows / space** step through and play the walkthrough; the bar at the bottom scrubs through it.
- **Drag** to turn the model, scroll or pinch to zoom. "Return to this step's view" hands the camera back.
- **Hover info** (switch, top right): point at a part for its name and a short description; click to pin the card and follow its Wikipedia link. "List of parts" gives the same without a mouse.
- **Parts** (right panel): every part of the walkthrough's model, in groups (in the chest: instruments, heart and lung arteries, arteries of the heart, aorta and veins, airway and food pipe, lungs; a group with nothing in it is left out). Parts the walkthrough does not use start switched off, and a group in which nothing is on starts folded. Every part and every group has its own switch to show or hide it; "Show all" brings everything back. A walkthrough can open with some of its parts switched off (`hiddenAtStart`): they stay in the list, and "Show all" says how many are hidden. Clicking a part on the model highlights its row in the list and scrolls to it, and the pinned card has a "Hide this part" button.
- **Dark screen** switch: dark is the default; switching it off gives a light background. The choice is remembered in the browser.

On phones (`max-width: 760px`, or `max-height: 500px` on their side) the model keeps the middle of the screen. The view options, list of parts and About button fold into a drawer opened by the **Options** button at the top right; touching the model or choosing a view closes it. The step text sits in a small scrolling box above the walkthrough bar (beside the model when the phone is on its side), and a part's card covers that box rather than the model.

## Layout

```
pipeline/               Node scripts that build the 3D model from BodyParts3D
  manifest/thorax.json    which BodyParts3D element files make up each structure of the chest
  manifest/abdomen.json   the same for the abdomen (liver, gallbladder, kidneys, gut, great vessels)
  fetch-bp3d.ts           downloads the archives (hash-pinned) into .cache/
  build-region.ts         → public/models/<region>.glb (+ <region>.elements.md)
  extract-landmarks.ts    → src/regions/thorax/landmarks.generated.json (measured centerlines)
  lib/trace.ts            follows a bent vessel mesh from one end to the other (used for the descending aorta)
  lib/cut.ts              cuts a closed mesh in two with a plane and caps both pieces
  slices.ts, clearance.ts, warp-report.ts, inspect.ts   measuring tools
src/viewer/             reusable 3D viewer; knows nothing about any procedure
  engine/Viewer.ts        scene, lighting, vessels, picking, camera
  engine/cameraFollow.ts  the one way the camera is moved to a view
  geometry/               centerline maths, swept tubes
  deform/warp.ts          how neighbours make room for a vessel
  timeline/               step interpolation and playback
  types.ts                the contract a procedure fulfils
src/regions/thorax/     the chest: structure names, descriptions, links, colours, coordinate frame
  structures.ts           every part a procedure can show, and the groups they are listed in
  vessels.ts              normal anatomy drawn as tubes, shared by the procedures: pulmonary arteries,
                          right coronary artery, arch and descending aorta
  routes.ts               the paths an instrument takes: a catheter through the veins, the heart and the aorta,
                          a bronchoscope down the windpipe into either lung
  verifiedLinks.ts        the Wikipedia links that have been checked to exist
src/regions/parts.ts    what a region is (parts, groups, colours, model, checked links) and `withRestOfRegion`,
                        which adds every part a procedure does not use to its list, switched off
src/regions/index.ts    the regions by name; the walkthrough page looks up a procedure's `region` here
src/regions/thorax/rest.ts  the chest as a region (`withRestOfChest`)
src/regions/abdomen/    the abdomen: structures.ts, verifiedLinks.ts, region.ts (`withRestOfAbdomen`), and tests
                        that the model is the right way round, in the chest's frame, and matches its tables
src/procedures/catalog.ts  the procedures on the home page (words and picture only, no 3D code)
src/procedures/kit.ts, copy.ts  small helpers and text types the procedures share
src/procedures/procedures.test.ts  checks every procedure must pass (sources cited, card, cameras, disclaimers)
src/procedures/pa-sling/   (the other eight folders have the same files; not all need motion.ts or vessels.ts)
  vessels.ts              centerlines of the pulmonary arteries (normal, sling, repaired)
  motion.ts               shape of the left pulmonary artery at every moment
  procedure.ts            steps, cameras, markers
  content.en.ts           the words, including the home page card and the review status
  sources.ts              references
  __tests__/              the anatomical and physical claims, as tests
src/Site.tsx            home page or walkthrough, from the address
src/App.tsx             the walkthrough page
src/ui/Home.tsx, home.css  the home page
src/ui/, src/state/     interface and app state (state/theme.ts: dark or light screen)
docs/medical-accuracy.md  what is checked, what is assumed, questions for a clinician
public/ATTRIBUTION.md     licence, credits and every change made to the source data
public/images/          home page card pictures (renders of the model)
```

## Coordinates

Hand-authored geometry is written in **anatomical millimetres `[left, posterior, up]`**, the BodyParts3D frame, so it reads like a scan report. `src/regions/thorax/frame.ts` converts to the viewer's frame.

## The 3D model

The source data is the whole BodyParts3D body (≈330 MB of archives: version 4.0, and version 3.0 for the lung tissue, which 4.0 lacks). `npm run assets` downloads it once into the git-ignored `.cache/bp3d/`, cuts out the structures listed in the region's manifest, and writes the built model to `public/models/`.

```
npm run assets            # download (once), build both models, measure centerlines
npm run validate:assets   # orientation and content checks
```

Only the built models are committed and deployed. The archives stay on the machine that builds the model; neither the site nor the tests read them. Rebuild only when a manifest or the build script changes, then commit the new `.glb`.

There are two models, built from the same body in the same frame (same origin), so they line up if shown together:

- `thorax.glb` (≈9 MB): the chest. The seven chest walkthroughs use it. The five lobes of lung tissue in it (`*_lobe_tissue`) come from BodyParts3D 3.0: a manifest structure with `"release": "3.0"` names whole 3.0 concepts (`FMA…`) in `elements`, read by `loadRelease3Elements` in `pipeline/lib/bp3d.ts`. The lobectomy and the bronchoscopy show them; the other chest walkthroughs offer them switched off. How well they fit the 4.0 airways and vessels is measured in `lobectomy/__tests__/anatomy.test.ts`.
- `abdomen.glb` (≈10 MB): the liver as its eight segments (stored as pieces of `liver`), its arteries, veins and bile ducts, the gallbladder, stomach, duodenum, pancreas, spleen, small intestine, colon, appendix, rectum, kidneys, adrenal glands, ureters, bladder, the aorta and vena cava with their main branches, and the diaphragm. The two abdomen walkthroughs use it; the site downloads it only when one of them is opened. Three things in it are this project's doing: the cystic duct is cut in two (`cutAway`) so that one piece can leave with the gallbladder; `donor_kidney` is a copy of the left kidney moved as one rigid body to the right side of the pelvis (`place: { from, to }` in the manifest, each a centre, a long axis and a facing direction); and the hip bones and sacrum are included as faint surroundings.

## Keeping it smooth

This concerns the sling walkthrough, the only one where a vessel pushes its neighbours aside. While the artery moves, every frame re-shapes the structures it presses on: about 38,000 vertices each need the closest point on the artery. That is the expensive part of the page, so three things in `src/viewer/` are written for speed and checked against a plain version by the tests:

- `PolylineLookup` (`geometry/curve.ts`) finds closest points without looking at the whole artery each time. `deform/warp.ts` uses it; the tests compare both deformers with the one-search-per-vertex definition.
- `deform/normals.ts` recomputes shading normals only for the vertices that can move and their neighbours.
- The viewer draws everything once behind the loading screen (`warmUp` in `engine/Viewer.ts`), so no shader is built in the middle of the walkthrough.

To measure a change, time `viewer.setScene(procedure.evaluate(u), 'leave')` at a `u` inside steps 4 to 6 through `window.__atlas`. It should stay well under 16 ms. Time it several times: a browser window in the background can run several times slower than one in front.

The camera follows the walkthrough with a short easing, so it glides back if the reader has turned the model. With "reduce motion" set it jumps instead. Every camera move goes through `moveCamera` (`engine/cameraFollow.ts`), which makes the glide take the short way round when a view passes directly behind the patient; its test plays every step transition of every walkthrough and checks the camera stays on the scripted path.

## Deployment

GitHub Pages, through `.github/workflows/deploy.yml`. It runs only when started by hand: `npm run deploy` (needs the GitHub CLI, `gh`) or "Run workflow" on the repository's Actions tab. It publishes what is pushed to `main`, not local changes: it installs, runs the tests, builds, and publishes `dist/`. The built model is committed, so it never downloads the BodyParts3D source data.

The site is served from a sub-path (`/medical_surgeries_simulator/`). Keep asset paths relative (`base: './'` in `vite.config.ts`, `modelUrl: 'models/thorax.glb'`) and address pages with `#/…` links: a real path such as `/pa-sling` would show GitHub's "not found" page when reloaded.

## Adding a procedure

A procedure is a folder under `src/procedures/` exporting a `ProcedureDefinition` (`src/viewer/types.ts`): the parts it shows (`structures`), steps with text and camera, vessels drawn from centerlines, markers, labels and, if needed, which structures a vessel pushes aside. A new body region needs a manifest in `pipeline/manifest/`, a folder under `src/regions/` exporting a `Region` (see `src/regions/parts.ts`), and an entry in `src/regions/index.ts`.

What the existing ones use, so a new one can too:

- **Showing the condition appear.** Step 1 is normal anatomy. A procedure-specific number (`scene.extra`, filled in by the third argument of `evaluateSteps`) goes from 0 to 1 between steps 1 and 2, and the vessel's `shape(scene)` uses it: the duct grows in, the aorta or the coronary artery narrows.
- **Shared anatomy.** `regions/thorax/vessels.ts` has the normal pulmonary arteries, the right coronary artery and the aorta as centerlines measured from the model; `routes.ts` has the catheter paths. Each is checked against the BodyParts3D meshes in `vessels.test.ts`.
- **Instruments.** A vessel with `instrument: true` (a catheter, the bronchoscope) is drawn on top of see-through layers, so it stays readable inside a faded heart, vessel or airway.
- **The rest of the region.** Wrap the definition in `withRestOfChest(…)` or `withRestOfAbdomen(…)`. Every part of the model the procedure does not list is added to its parts, to `hiddenAtStart` and to `optional`; a part marked `placedByAnOperation` (the transplanted kidney) is not offered this way. A test requires it of every procedure.
- **Parts switched off at the start.** `hiddenAtStart` lists parts that are in the walkthrough's list but not shown until the reader switches them on. A test refuses to hide a part that a step highlights, labels or puts a marker on.
- **Faint or solid.** A part marked `context` in `structures.ts` is drawn as faint surroundings. A walkthrough that is about that part overrides it with `structureNotes: { <id>: { context: false } }`.
- **Taking a part away.** A step that gives a part opacity 0 fades it out (the lobectomy removes the lobe this way).
- **Markers.** `opening`, `closure`, `suture-ring` and `plug`.
- **Labels** are placed by a pixel offset from a point on the model. On a wide screen the step text covers the left of the picture, so offsets point right or up.
- **Parts and links.** A new part needs an entry in its region's `structures.ts` and a place in one of its groups. Its Wikipedia link must be added to `verifiedLinks.ts` after checking that the article exists; a test refuses any link not listed there.
- **Structures stored in pieces.** Where one walkthrough needs to take apart what the others show whole, the model stores the pieces and each names the whole it belongs to (`within` in the manifest; `PIECES` in `structures.ts`). A procedure lists either the whole (the viewer joins the pieces into one mesh) or the pieces, never both. The right main bronchus and the airways and arteries of the right lung are stored this way, so that the lobectomy can remove the upper lobe.
- **Cutting an element.** `cutAway` in the manifest cuts a structure with a plane inside a box, caps both pieces and hands the cut piece to a later structure; `only` limits the cut to some of its elements. `exclude` leaves an element out of a group. The build stops if a cut does not leave one clean closed rim.
- **A new BodyParts3D structure** goes in the manifest; rebuild with `npm run assets` and commit the new `.glb`. Role `reference` structures are never drawn; they exist so that tests can check drawn things against them (the right coronary trunk, the cavities of the right atrium and ventricle).

Every anatomical statement in the step text should have a test in the procedure's `__tests__/anatomy.test.ts`, and every simplification an entry in `docs/medical-accuracy.md`.

To list it on the home page:

1. Add its card text (`CARD`) and review status (`REVIEW`) to its `content.en.ts`, and an entry in `src/procedures/catalog.ts`. A card has two short texts; their headings default to "The condition" and "The operation" and can be changed (`CARD.labels`) for something that is not a repair.
2. Add a loader for its page to `PAGES` in `src/Site.tsx`. An entry without one is not linked.
3. Add a card picture, 960 × 600, named `<procedure id>.webp`, to `public/images/`. The current ones were rendered from the model in the dev server: the walkthrough's canvas drawn with a transparent background and cropped (see Developer aids), so the card's own backdrop shows through in either screen.

`src/procedures/procedures.test.ts` then checks the new procedure without being edited, apart from one line importing it.

The abdomen shares the chest's coordinate frame (`src/regions/thorax/frame.ts`, same origin), so its cameras look at points below the viewer's origin. Each region gives the middle and size of what its cameras may look at (`focus`), which the shared test uses.

## Developer aids

`?dev` in the address overlays the BodyParts3D pulmonary artery meshes as wireframes, for checking the drawn vessels against them.

In the dev server, `window.__atlas` exposes the viewer, the store and the procedure, and posting a data-URL image to `/__shot?name=foo` saves it as `.cache/shots/foo.jpg`. The bytes are written as sent, whatever the extension says: a WebP stays a WebP.
