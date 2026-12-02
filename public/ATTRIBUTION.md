# Attribution

## 3D anatomy

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.**

- Dataset: BodyParts3D / Anatomography, version 4.0 — <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html>
- Licence: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html> (CC BY 4.0)
- Publication: Mitsuhashi N. et al., *Nucleic Acids Research*, 2009. doi:10.1093/nar/gkn613
- Files used: `partof_BP3D_4.0_obj_99.zip`, and `isa_BP3D_4.0_obj_99.zip` for one element (FJ2428, wall of ventricle). The exact element files behind each structure are listed in [`models/thorax.elements.md`](models/thorax.elements.md).

The source body is one adult male. The OBJ files inside the archives still mention an older licence (CC BY-SA 2.1 Japan); the dataset's current licence page states CC BY 4.0, which is the licence relied on here.

### Changes made to the BodyParts3D data

`public/models/thorax.glb` is a modified derivative. The changes are:

1. **Selection.** Only the chest structures listed in `models/thorax.elements.md` are included. Elements belonging to one structure were merged into one mesh.
2. **Units and orientation.** Millimetres were converted to metres and the axes rotated (not mirrored) so that up is +Y. The origin was moved into the chest.
3. **Extra vertices.** Edges longer than 1.5 mm were split near the lower trachea in the trachea, both main bronchi, the esophagus, the aortic arch and the descending aorta. New vertices lie on the original edges, so the shapes are unchanged. Normals were recomputed.
4. **No simplification** was applied beyond what BodyParts3D ships.

### Changes made when the page is displayed

- **The pulmonary trunk and the right and left pulmonary arteries are not BodyParts3D meshes.** They are drawn by this project as tubes along centerlines. The trunk and right artery follow centerlines measured from the BodyParts3D meshes; the abnormal (sling) left artery and its repaired course are authored from published descriptions. The three BodyParts3D pulmonary artery meshes are included in the file as hidden reference only.
- **Structures next to the sling artery are reshaped to make room for it.** An adult chest has no free space where a sling artery passes, so the model pushes its neighbours aside. Largest movement of any point, with the artery in its sling position:

  | Structure | Largest movement |
  |---|---|
  | Trachea | 5.0 mm |
  | Right main bronchus | 5.3 mm |
  | Left main bronchus | 5.6 mm |
  | Aortic arch | 4.7 mm |
  | Descending aorta | 2.8 mm |
  | Esophagus | 9.2 mm |

  These figures come from `npx tsx pipeline/warp-report.ts`. They follow from where the artery is drawn; they are not measurements of any patient.
- Lung tissue, the thymus, the pericardium, nerves, the pulmonary veins, bones and the branches of the aortic arch are not shown.

## Visual style

The look of the page (pale studio stage, matte materials, frosted panels) follows the open-source Human Atlas project by ashemag (MIT licence), <https://github.com/ashemag/human-atlas>. No code or assets were copied from it.

## Software

three.js, camera-controls, three-mesh-bvh, React, zustand, Vite, glTF-Transform — each under its own open-source licence (see `package.json`).
