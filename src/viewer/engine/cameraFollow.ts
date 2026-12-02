/**
 * Sends the camera to a pose, either at once or gliding there.
 */
import type CameraControls from 'camera-controls';
import type { Pose } from '../types.ts';

export function moveCamera(controls: CameraControls, pose: Pose, eased: boolean): void {
  const { position, target } = pose;
  void controls.setLookAt(position[0], position[1], position[2], target[0], target[1], target[2], eased);
  // The controls measure the turn around the model as an angle that wraps from −180° to +180°
  // directly behind the patient.  Left alone, a glide across that line goes the long way
  // round — almost a full turn — instead of the few degrees it actually is.  This re-expresses
  // the current angle next to the one being glided to (the view itself does not change).
  controls.normalizeRotations();
}
