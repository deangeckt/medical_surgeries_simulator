/**
 * Prints how far each neighbouring structure is moved by the sling artery in the model
 * (largest vertex displacement, millimetres).  These are the numbers quoted in
 * public/ATTRIBUTION.md and docs/medical-accuracy.md; rerun after changing the sling course.
 * Usage: tsx pipeline/warp-report.ts
 */
import { SLING_CENTERLINE } from '../src/procedures/pa-sling/motion.ts';
import { paSling } from '../src/procedures/pa-sling/procedure.ts';
import { MM } from '../src/regions/thorax/frame.ts';
import { loadRegion, warped } from '../src/testing/region.ts';

const region = await loadRegion();
const ids = [...paSling.warp!.radial.map((entry) => entry.structure), ...paSling.warp!.directional.map((entry) => entry.structure)];
for (const id of ids) {
  const mesh = region.get(id)!;
  const moved = warped(mesh, paSling.warp!, SLING_CENTERLINE);
  let largest = 0;
  let count = 0;
  for (let i = 0; i < moved.length; i += 3) {
    const d = Math.hypot(
      moved[i]! - mesh.positions[i]!,
      moved[i + 1]! - mesh.positions[i + 1]!,
      moved[i + 2]! - mesh.positions[i + 2]!,
    );
    if (d > 0.1 * MM) count++;
    if (d > largest) largest = d;
  }
  const share = ((100 * count) / (moved.length / 3)).toFixed(0);
  console.log(`${id.padEnd(22)} largest movement ${(largest / MM).toFixed(1)} mm   vertices moved ${share}%`);
}
