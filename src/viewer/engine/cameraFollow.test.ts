import CameraControls from 'camera-controls';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { bronchoscopy } from '../../procedures/bronchoscopy/procedure.ts';
import { cardiacCath } from '../../procedures/cardiac-cath/procedure.ts';
import { coarctation } from '../../procedures/coarctation/procedure.ts';
import { coronaryBypass } from '../../procedures/coronary-bypass/procedure.ts';
import { lobectomy } from '../../procedures/lobectomy/procedure.ts';
import { paSling } from '../../procedures/pa-sling/procedure.ts';
import { pdaClosure } from '../../procedures/pda-closure/procedure.ts';
import type { Pose, ProcedureDefinition } from '../types.ts';
import { moveCamera } from './cameraFollow.ts';

// The controls keep a DOMRect for pointer input, which is not used here; Node has none.
(globalThis as { DOMRect?: unknown }).DOMRect ??= class {
  constructor(
    public x = 0,
    public y = 0,
    public width = 0,
    public height = 0,
  ) {}
};
CameraControls.install({ THREE });

const FRAME = 1 / 60;
const DEGREES = 180 / Math.PI;

function rig(start: Pose) {
  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 10);
  const controls = new CameraControls(camera);
  controls.smoothTime = 0.12;
  moveCamera(controls, start, false);
  controls.update(0);
  return { camera, controls };
}

/** Direction the camera is seen from, as a unit vector from the point it looks at. */
const direction = (pose: Pose) =>
  new THREE.Vector3(
    pose.position[0] - pose.target[0],
    pose.position[1] - pose.target[1],
    pose.position[2] - pose.target[2],
  ).normalize();

/**
 * Plays the timeline from `fromU` to `toU` as the app does, one frame at a time, then lets
 * the camera settle.  Reports, in degrees, the furthest the real camera strays from the
 * scripted view, and how far round the model the real and the scripted camera each travel.
 */
function play(fromU: number, toU: number, durationMs: number, procedure: Pick<ProcedureDefinition, 'evaluate'> = paSling) {
  const { camera, controls } = rig(procedure.evaluate(fromU).camera);
  const frames = Math.ceil(durationMs / 1000 / FRAME);
  const settle = Math.ceil(1 / FRAME);
  const seenFrom = new THREE.Vector3();
  const previous = new THREE.Vector3();
  const previousScripted = new THREE.Vector3();
  const lookedAt = new THREE.Vector3();
  let furthestOff = 0;
  let travelled = 0;
  let scriptedTravel = 0;
  for (let frame = 0; frame <= frames + settle; frame++) {
    const scripted = procedure.evaluate(fromU + (toU - fromU) * Math.min(1, frame / frames)).camera;
    const scriptedFrom = direction(scripted);
    moveCamera(controls, scripted, true);
    controls.update(FRAME);
    controls.getTarget(lookedAt);
    seenFrom.copy(camera.position).sub(lookedAt).normalize();
    furthestOff = Math.max(furthestOff, seenFrom.angleTo(scriptedFrom) * DEGREES);
    if (frame > 0) {
      travelled += seenFrom.angleTo(previous) * DEGREES;
      scriptedTravel += scriptedFrom.angleTo(previousScripted) * DEGREES;
    }
    previous.copy(seenFrom);
    previousScripted.copy(scriptedFrom);
  }
  return { furthestOff, travelled, scriptedTravel };
}

describe('following the walkthrough camera', () => {
  const steps = paSling.steps;

  it('has a transition that passes directly behind the patient', () => {
    // Otherwise the tests below would not cover the case they are there for: the turn
    // angle wraps from −180° to +180° at the back.
    const crossesTheBack = steps.slice(1).some((_, index) => {
      for (let i = 1; i <= 200; i++) {
        const before = paSling.evaluate(index + (i - 1) / 200).camera;
        const after = paSling.evaluate(index + i / 200).camera;
        const x0 = before.position[0] - before.target[0];
        const x1 = after.position[0] - after.target[0];
        const behind = after.position[2] - after.target[2] < 0;
        if (behind && Math.sign(x0) !== Math.sign(x1)) return true;
      }
      return false;
    });
    expect(crossesTheBack).toBe(true);
  });

  // Going the long way round shows up as extra travel (most of a full turn) and as a view far
  // from the scripted one.  Without the wrap the camera trails the script by a few degrees.
  for (let index = 1; index < steps.length; index++) {
    it(`stays on the scripted path playing step ${index} → ${index + 1}`, () => {
      const { furthestOff, travelled, scriptedTravel } = play(index - 1, index, steps[index]!.duration);
      expect(furthestOff).toBeLessThan(15);
      expect(travelled).toBeLessThan(scriptedTravel + 3);
    });

    it(`does not overshoot gliding back ${index + 1} → ${index}`, () => {
      // Stepping backwards is a quick 900 ms glide: the camera trails further behind, so
      // only the distance it covers is checked.
      const { travelled, scriptedTravel } = play(index, index - 1, 900);
      expect(travelled).toBeLessThan(scriptedTravel + 3);
    });
  }

  it('turns the short way round to a view on the other side of the back', () => {
    // 10° either side of straight behind: 20° apart, not 340°.
    const at = (degrees: number): Pose => {
      const angle = (degrees * Math.PI) / 180;
      return { position: [0.5 * Math.sin(angle), 0.1, 0.5 * Math.cos(angle)], target: [0, 0, 0] };
    };
    const { camera, controls } = rig(at(170));
    moveCamera(controls, at(-170), true);
    const previous = camera.position.clone().normalize();
    let travelled = 0;
    for (let frame = 0; frame < 240; frame++) {
      controls.update(FRAME);
      const now = camera.position.clone().normalize();
      travelled += now.angleTo(previous) * DEGREES;
      previous.copy(now);
    }
    expect(travelled).toBeGreaterThan(15);
    expect(travelled).toBeLessThan(25);
  });
});

// The other walkthroughs use the same camera: every step transition of each is played too.
describe.each([cardiacCath, pdaClosure, coarctation, coronaryBypass, bronchoscopy, lobectomy])('following the camera of $id', (procedure) => {
  for (let index = 1; index < procedure.steps.length; index++) {
    it(`stays on the scripted path playing step ${index} → ${index + 1}, and gliding back`, () => {
      const forwards = play(index - 1, index, procedure.steps[index]!.duration, procedure);
      expect(forwards.furthestOff).toBeLessThan(15);
      expect(forwards.travelled).toBeLessThan(forwards.scriptedTravel + 3);
      const back = play(index, index - 1, 900, procedure);
      expect(back.travelled).toBeLessThan(back.scriptedTravel + 3);
    });
  }
});
