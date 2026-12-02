# Attribution

## 3D anatomy

**BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.**

- Dataset: BodyParts3D / Anatomography, version 4.0 — <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html>
- Licence: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html> (CC BY 4.0)
- Publication: Mitsuhashi N. et al., *Nucleic Acids Research*, 2009. doi:10.1093/nar/gkn613
- Files used: `partof_BP3D_4.0_obj_99.zip`, and `isa_BP3D_4.0_obj_99.zip` for one element (FJ2428, wall of ventricle). The exact element files behind each structure are listed in [`models/thorax.elements.md`](models/thorax.elements.md) and [`models/abdomen.elements.md`](models/abdomen.elements.md).
- Also used, for the lung tissue only: BodyParts3D version 3.0 (2011), `BodyParts3D_3.0_obj_99.zip` from <https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/>, the same archive under the same licence page. Five files: FMA7333, FMA7383, FMA7337, FMA7370, FMA7371 (the five lobes of the lungs). Version 4.0 has no lung tissue.

The source body is one adult male. The OBJ files inside the archives (both versions) still mention an older licence (CC BY-SA 2.1 Japan); the dataset's current licence page states CC BY 4.0, which is the licence relied on here.

### Changes made to the BodyParts3D data

`public/models/thorax.glb` (the chest) and `public/models/abdomen.glb` (the abdomen) are modified derivatives. The changes are:

1. **Selection.** Only the structures listed in `models/thorax.elements.md` and `models/abdomen.elements.md` are included. In the abdomen two elements whose shapes duplicate others (FJ2386, FJ2394) were left out. Elements belonging to one structure were merged into one mesh.
2. **Units and orientation.** Millimetres were converted to metres and the axes rotated (not mirrored) so that up is +Y. The origin was moved into the chest.
3. **Extra vertices.** Edges longer than 1.5 mm were split near the lower trachea in the trachea, both main bronchi, the esophagus, the aortic arch and the descending aorta. New vertices lie on the original edges, so the shapes are unchanged. Normals were recomputed.
4. **Two elements cut in two.** The right main bronchus element (FJ2539) includes the start of the branch to the upper lobe, and the right upper lobar artery element (FJ2973) runs along the right pulmonary artery before it becomes a separate vessel. Each was cut with a plane and both pieces closed with a flat cap, so that the lobectomy walkthrough can remove the upper lobe's part. The other walkthroughs join the pieces again; the caps then lie inside the joined shape.
5. **Stored by lobe.** The airways, arteries and veins inside the right lung are stored as two structures each (upper lobe; middle and lower lobes), following BodyParts3D's own grouping. Two elements BodyParts3D files under the right upper lobe (FJ2041, FJ2044) lie about 20 cm below the lung and were left out.
6. **Two versions in one file.** The lobes of the lungs (version 3.0) are placed with the version 4.0 structures exactly as their coordinates give them, with no shifting or scaling. The two versions do not match exactly: some branches inside the lungs reach up to 16 mm outside the lobe outlines. See `docs/medical-accuracy.md` in the repository.
7. **In the abdomen, one more element cut in two.** The cystic duct element (FJ3080) was cut with a plane about half-way along and both pieces closed with a flat cap, so that the gallbladder walkthrough can leave one piece and remove the other.
8. **In the abdomen, one element copied and moved.** The file contains the left kidney (FJ3145) twice: once where BodyParts3D has it, and once as "transplanted kidney", turned and shifted as one rigid body (not mirrored, not scaled) to the right side of the pelvis. Where it was put was chosen by this project.
9. **No simplification** was applied beyond what BodyParts3D ships.

### Changes made when the page is displayed

- **The pulmonary trunk and the right and left pulmonary arteries are not BodyParts3D meshes.** They are drawn by this project as tubes along centerlines. The trunk and right artery follow centerlines measured from the BodyParts3D meshes; the abnormal (sling) left artery and its repaired course are authored from published descriptions. The three BodyParts3D pulmonary artery meshes are included in the file as hidden reference only.
- **The trunk of the right coronary artery is drawn the same way**, along the centerline measured from the BodyParts3D mesh (FJ2723, hidden reference), and continued 5 mm back into the aorta. In the bypass walkthrough a narrowing is added to it. Its branches and the left coronary artery are BodyParts3D meshes.
- **In the coarctation walkthrough the aortic arch and descending aorta are drawn as tubes** along the centerline measured from the BodyParts3D meshes, so that a section can be narrowed, cut out and the ends joined. The BodyParts3D meshes of those two structures are hidden there.
- **Things added that are not in BodyParts3D at all:** the open duct (ductus arteriosus) and the plug that closes it, the bypass graft, the catheters, the bronchoscope, the artery of the gallbladder (cystic artery), the artery, vein and ureter of the transplanted kidney, stitches, the caps that mark sealed ends, and the narrowings. All are authored by this project from published descriptions; see `docs/medical-accuracy.md` in the repository.
- **Three BodyParts3D structures are included as hidden reference only** and never drawn: the trunk of the right coronary artery, and the cavities of the right atrium and right ventricle (used to check that a drawn catheter stays inside them).
- **Not every walkthrough shows every structure.** Each shows its own; the rest of its model is in its list of parts, switched off until the reader switches it on. The transplanted kidney is offered only by the kidney transplant walkthrough.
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
- The thymus, the pericardium, nerves, the spine and the ribs are not shown; the hip bones and sacrum are shown faintly in the abdomen. Lung tissue is shown see-through in the lobectomy and bronchoscopy walkthroughs, and the pulmonary veins and their branches inside the lungs in the lobectomy walkthrough; the other chest walkthroughs offer both switched off. The valves and inner walls of the heart are not shown either: the heart is its outer surface.

## Visual style

The look of the page (pale studio stage, matte materials, frosted panels) follows the open-source Human Atlas project by ashemag (MIT licence), <https://github.com/ashemag/human-atlas>. No code or assets were copied from it.

## Software

three.js, camera-controls, three-mesh-bvh, React, zustand, Vite, glTF-Transform — each under its own open-source licence (see `package.json`).
