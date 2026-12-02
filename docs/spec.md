# How it is put together

## Controls

- **Arrows / space** step through and play the walkthrough; the bar at the bottom scrubs through it.
- **Drag** to turn the model, scroll or pinch to zoom. "Return to this step's view" hands the camera back.
- **Hover info** (switch, top right): point at a part for its name and a short description; click to pin the card and follow its Wikipedia link. "List of parts" gives the same without a mouse.
- **Parts** (right panel): parts are listed in four groups. Every part and every group has its own switch to show or hide it; "Show all" brings everything back. Clicking a part on the model highlights its row in the list and scrolls to it, and the pinned card has a "Hide this part" button.
- **Dark screen** switch: dark is the default; switching it off gives a light background. The choice is remembered in the browser.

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
  geometry/               centerline maths, swept tubes
  deform/warp.ts          how neighbours make room for a vessel
  timeline/               step interpolation and playback
  types.ts                the contract a procedure fulfils
src/regions/thorax/     the chest: structure names, descriptions, links, colours, coordinate frame
src/procedures/pa-sling/
  vessels.ts              centerlines of the pulmonary arteries (normal, sling, repaired)
  motion.ts               shape of the left pulmonary artery at every moment
  procedure.ts            steps, cameras, markers
  content.en.ts           the words
  sources.ts              references
  __tests__/              the anatomical and physical claims, as tests
src/ui/, src/state/     interface and app state
docs/medical-accuracy.md  what is checked, what is assumed, questions for a clinician
public/ATTRIBUTION.md     licence, credits and every change made to the source data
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

## Deployment

GitHub Pages, through `.github/workflows/deploy.yml`. It runs only when started by hand: `npm run deploy` (needs the GitHub CLI, `gh`) or "Run workflow" on the repository's Actions tab. It publishes what is pushed to `main`, not local changes: it installs, runs the tests, builds, and publishes `dist/`. The built model is committed, so it never downloads the BodyParts3D source data.

The site is served from a sub-path (`/medical_surgeries_simulator/`). Keep asset paths relative (`base: './'` in `vite.config.ts`, `modelUrl: 'models/thorax.glb'`) and address pages with `#/…` links: a real path such as `/pa-sling` would show GitHub's "not found" page when reloaded.

## Adding a procedure

A procedure is a folder under `src/procedures/` exporting a `ProcedureDefinition` (`src/viewer/types.ts`): steps with text and camera, vessels drawn from centerlines, markers, and which structures a vessel pushes aside. A new body region needs a manifest in `pipeline/manifest/` and a folder under `src/regions/`.

Known shortcuts to remove when that happens: `App.tsx` imports the one procedure directly, and the viewer imports the thorax coordinate frame.

## Developer aids

`?dev` in the address overlays the BodyParts3D pulmonary artery meshes as wireframes, for checking the drawn vessels against them.
