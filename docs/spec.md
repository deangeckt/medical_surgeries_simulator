# How it is put together

## Pages

- **Home** (`#/`): the procedures as cards (picture, what the condition is, what the operation does, review status), then an About section. The button at the top right switches between the dark and light screen.
- **Walkthrough** (`#/pa-sling/1`): the 3D viewer. The site name at the top left goes back home.

`src/Site.tsx` picks the page from the address. Walkthroughs are loaded on demand, so the home page arrives without the 3D viewer and three.js.

## Controls

- **Arrows / space** step through and play the walkthrough; the bar at the bottom scrubs through it.
- **Drag** to turn the model, scroll or pinch to zoom. "Return to this step's view" hands the camera back.
- **Hover info** (switch, top right): point at a part for its name and a short description; click to pin the card and follow its Wikipedia link. "List of parts" gives the same without a mouse.
- **Parts** (right panel): parts are listed in four groups. Every part and every group has its own switch to show or hide it; "Show all" brings everything back. Clicking a part on the model highlights its row in the list and scrolls to it, and the pinned card has a "Hide this part" button.
- **Dark screen** switch: dark is the default; switching it off gives a light background. The choice is remembered in the browser.

On phones (`max-width: 760px`, or `max-height: 500px` on their side) the model keeps the middle of the screen. The view options, list of parts and About button fold into a drawer opened by the **Options** button at the top right; touching the model or choosing a view closes it. The step text sits in a small scrolling box above the walkthrough bar (beside the model when the phone is on its side), and a part's card covers that box rather than the model.

## Layout

```
pipeline/               Node scripts that build the 3D model from BodyParts3D
  manifest/thorax.json    which BodyParts3D element files make up each structure
  fetch-bp3d.ts           downloads the archives (hash-pinned) into .cache/
  build-region.ts         → public/models/thorax.glb (+ thorax.elements.md)
  extract-landmarks.ts    → src/regions/thorax/landmarks.generated.json (measured centerlines)
  slices.ts, clearance.ts, warp-report.ts, inspect.ts   measuring tools
src/viewer/             reusable 3D viewer; knows nothing about any procedure
  engine/Viewer.ts        scene, lighting, vessels, picking, camera
  engine/cameraFollow.ts  the one way the camera is moved to a view
  geometry/               centerline maths, swept tubes
  deform/warp.ts          how neighbours make room for a vessel
  timeline/               step interpolation and playback
  types.ts                the contract a procedure fulfils
src/regions/thorax/     the chest: structure names, descriptions, links, colours, coordinate frame
src/procedures/catalog.ts  the procedures on the home page (words and picture only, no 3D code)
src/procedures/pa-sling/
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

The source data is the whole BodyParts3D body (≈200 MB of archives). `npm run assets` downloads it once into the git-ignored `.cache/bp3d/`, cuts out the structures listed in the region's manifest, and writes the built model to `public/models/`.

```
npm run assets            # download (once), build the model, measure centerlines
npm run validate:assets   # orientation and content checks
```

Only the built model (`thorax.glb`, ≈6 MB) is committed and deployed. The 200 MB archives stay on the machine that builds the model; neither the site nor the tests read them. Rebuild only when a manifest or the build script changes, then commit the new `.glb`.

## Keeping it smooth

While the artery moves, every frame re-shapes the structures it presses on: about 38,000 vertices each need the closest point on the artery. That is the expensive part of the page, so three things in `src/viewer/` are written for speed and checked against a plain version by the tests:

- `PolylineLookup` (`geometry/curve.ts`) finds closest points without looking at the whole artery each time. `deform/warp.ts` uses it; the tests compare both deformers with the one-search-per-vertex definition.
- `deform/normals.ts` recomputes shading normals only for the vertices that can move and their neighbours.
- The viewer draws everything once behind the loading screen (`warmUp` in `engine/Viewer.ts`), so no shader is built in the middle of the walkthrough.

To measure a change, time `viewer.setScene(procedure.evaluate(u), 'leave')` at a `u` inside steps 4 to 6 through `window.__atlas`. It should stay well under 16 ms. Time it several times: a browser window in the background can run several times slower than one in front.

The camera follows the walkthrough with a short easing, so it glides back if the reader has turned the model. With "reduce motion" set it jumps instead. Every camera move goes through `moveCamera` (`engine/cameraFollow.ts`), which makes the glide take the short way round when a view passes directly behind the patient; its test plays every step transition and checks the camera stays on the scripted path.

## Deployment

GitHub Pages, through `.github/workflows/deploy.yml`. It runs only when started by hand: `npm run deploy` (needs the GitHub CLI, `gh`) or "Run workflow" on the repository's Actions tab. It publishes what is pushed to `main`, not local changes: it installs, runs the tests, builds, and publishes `dist/`. The built model is committed, so it never downloads the BodyParts3D source data.

The site is served from a sub-path (`/medical_surgeries_simulator/`). Keep asset paths relative (`base: './'` in `vite.config.ts`, `modelUrl: 'models/thorax.glb'`) and address pages with `#/…` links: a real path such as `/pa-sling` would show GitHub's "not found" page when reloaded.

## Adding a procedure

A procedure is a folder under `src/procedures/` exporting a `ProcedureDefinition` (`src/viewer/types.ts`): steps with text and camera, vessels drawn from centerlines, markers, and which structures a vessel pushes aside. A new body region needs a manifest in `pipeline/manifest/` and a folder under `src/regions/`.

To list it on the home page:

1. Add its card text (`CARD`) and review status (`REVIEW`) to its `content.en.ts`, and an entry in `src/procedures/catalog.ts`.
2. Add a loader for its page to `PAGES` in `src/Site.tsx`. An entry without one is not linked.
3. Add a card picture, 960 × 600, to `public/images/`. The current one was rendered from the model in the dev server: the walkthrough's canvas drawn with a transparent background and cropped (see Developer aids), so the card's own backdrop shows through in either screen.

Known shortcuts to remove when that happens: `App.tsx` imports the one procedure directly, and the viewer imports the thorax coordinate frame.

## Developer aids

`?dev` in the address overlays the BodyParts3D pulmonary artery meshes as wireframes, for checking the drawn vessels against them.

In the dev server, `window.__atlas` exposes the viewer, the store and the procedure, and posting a data-URL image to `/__shot?name=foo` saves it as `.cache/shots/foo.jpg`. The bytes are written as sent, whatever the extension says: a WebP stays a WebP.
