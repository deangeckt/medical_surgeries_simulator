/**
 * The 3D engine: loads a region model, draws vessels from centerlines, pushes neighbouring
 * structures aside, and reports what the pointer is over.  It is driven entirely by
 * `setScene(SceneState)`; it keeps no notion of steps and imports nothing from a procedure.
 */
import CameraControls from 'camera-controls';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from 'three-mesh-bvh';
import { anatomicalToViewer, MM } from '../../regions/thorax/frame.ts';
import { normalPatch, updateNormals, type NormalPatch } from '../deform/normals.ts';
import { directionalPush, offsetVessel, ownAxis, radialWarp, withResidual, type OwnAxis } from '../deform/warp.ts';
import { closestOnPolyline, type Centerline, type MutVec3, type Vec3 } from '../geometry/curve.ts';
import { SweptTube } from '../geometry/sweptTube.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, VesselDef } from '../types.ts';
import { moveCamera } from './cameraFollow.ts';

CameraControls.install({ THREE });
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;

export interface StructureStyle {
  color: string;
  context?: boolean;
}

export interface ViewerColors {
  hover: string;
  lumen: string;
  suture: string;
  patch: string;
  device: string;
}

export interface Orientation {
  /** Where the viewer is standing relative to the patient. */
  from: 'the front' | 'behind' | 'the left side' | 'the right side' | 'above' | 'below';
  /** Which side of the screen the patient's left is on, when that is meaningful. */
  patientLeft: 'screen-left' | 'screen-right' | null;
}

export interface ViewerCallbacks<Id extends string> {
  onHover: (hit: { id: Id; x: number; y: number } | null) => void;
  onPick: (hit: { id: Id; x: number; y: number } | null) => void;
  onUserCamera: () => void;
  onOrientation: (orientation: Orientation) => void;
  onProgress: (fraction: number) => void;
  onReady: () => void;
  onError: (message: string) => void;
}

interface StructureEntry<Id extends string> {
  id: Id;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  baseOpacity: number;
  context: boolean;
}

interface VesselEntry<Id extends string> {
  def: VesselDef<Id>;
  tube: SweptTube;
  mesh: THREE.Mesh;
  wall: THREE.MeshStandardMaterial;
  lumen: THREE.MeshStandardMaterial;
  built: boolean;
}

interface Deformable {
  mesh: THREE.Mesh;
  position: THREE.BufferAttribute;
  normal: THREE.BufferAttribute;
  /** Vertex positions with nothing pressing on the structure. */
  rest: Float32Array;
  /** The vertices that can ever be pushed. */
  subset: Uint32Array;
  /** Positions with the vessel where it was found, and the largest push among them. */
  remembered: Float32Array;
  rememberedReach: number;
  /** The arrays the mesh is drawn from. */
  live: Float32Array;
  normals: Float32Array;
  /** Which normals follow the pushed vertices. */
  patch: NormalPatch;
  /** Radius of the bounding sphere at rest. */
  restRadius: number;
  /** False while every vertex is at rest, so an untouched structure costs nothing. */
  displaced: boolean;
  mode: 'radial' | 'directional';
  /** Index into warp.radial or warp.directional. */
  index: number;
  residual: number;
  /** The structure's own centerline, in viewer units. */
  axis: Centerline;
  /** Directional only: where each pushable vertex sits on that centerline. */
  own: OwnAxis | null;
}

const toViewerLine = (line: Centerline): Centerline => ({
  points: line.points.map((p) => anatomicalToViewer(p) as MutVec3),
  radii: line.radii.map((r) => r * MM),
});

/** Render order of things that must stay readable inside see-through layers (which use 2). */
const OVER_SEE_THROUGH = 4;

/** Sets how see-through a material is; it stops hiding what is behind it below `solidFrom`. */
function fade(material: THREE.Material, opacity: number, solidFrom: number): void {
  const transparent = opacity < 0.995;
  if (material.transparent !== transparent) {
    material.transparent = transparent;
    // Solid and see-through surfaces are drawn by different shaders; without this the
    // renderer keeps whichever one the material used last.
    material.needsUpdate = true;
  }
  material.opacity = opacity;
  material.depthWrite = opacity >= solidFrom;
}

/**
 * Gives a geometry its own plain xyz attribute in place of the loaded one, which may be
 * packed together with other attributes, so that it can be rewritten in place every frame.
 */
function plainAttribute(geometry: THREE.BufferGeometry, name: 'position' | 'normal'): THREE.BufferAttribute {
  const count = geometry.getAttribute('position').count;
  const source = geometry.getAttribute(name) as THREE.BufferAttribute | undefined;
  const array = new Float32Array(count * 3);
  if (source) {
    for (let i = 0; i < count; i++) {
      array[i * 3] = source.getX(i);
      array[i * 3 + 1] = source.getY(i);
      array[i * 3 + 2] = source.getZ(i);
    }
  }
  const attribute = new THREE.BufferAttribute(array, 3);
  attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute(name, attribute);
  return attribute;
}

export class Viewer<Id extends string> {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(28, 1, 0.01, 10);
  private readonly controls: CameraControls;
  private readonly timer = new THREE.Timer();
  private readonly raycaster = new THREE.Raycaster();
  private readonly structures = new Map<Id, StructureEntry<Id>>();
  private readonly vessels: VesselEntry<Id>[] = [];
  private readonly markers: Array<{ def: MarkerDef<Id>; group: THREE.Group; materials: THREE.Material[] }> = [];
  private readonly deformables: Deformable[] = [];
  private readonly references: THREE.Mesh[] = [];
  private readonly resizeObserver: ResizeObserver;
  private readonly hoverColor: THREE.Color;
  private frame = 0;
  private dirty = true;
  private disposed = false;
  private ready = false;
  private current: SceneState<Id> | null = null;
  private lastWarpKey = '';
  private hoverEnabled = true;
  private readonly hidden = new Set<Id>();
  private readonly labelLayer = document.createElement('div');
  /** `boxWidth` is measured when first needed and forgotten on resize (0 = not yet measured). */
  private readonly labels: Array<{
    def: LabelDef<Id>;
    root: HTMLDivElement;
    line: HTMLDivElement;
    box: HTMLDivElement;
    boxWidth: number;
  }> = [];
  private contextOpacity = 0.13;
  private hovered: Id | null = null;
  private pointer: { x: number; y: number } | null = null;
  private pointerDown: { x: number; y: number } | null = null;
  private followCamera = true;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private lastOrientation = '';

  constructor(
    private readonly container: HTMLElement,
    private readonly procedure: ProcedureDefinition<Id>,
    private readonly styles: Record<Id, StructureStyle>,
    private readonly colors: ViewerColors,
    private readonly callbacks: ViewerCallbacks<Id>,
    private readonly options: { showReference?: boolean } = {},
  ) {
    this.hoverColor = new THREE.Color(colors.hover);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // The stage colour comes from the page behind the canvas.
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.setAttribute('aria-label', '3D model. Drag to rotate, scroll or pinch to zoom.');
    container.appendChild(this.renderer.domElement);

    // Studio lighting: soft environment, sky/ground fill, warm key, cool rim.  No shadows.
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xa7acb2, 0.9));
    const key = new THREE.DirectionalLight(0xfffaf4, 1.9);
    key.position.set(-0.4, 0.8, 0.6);
    const rim = new THREE.DirectionalLight(0xe9f0ff, 1.3);
    rim.position.set(0.4, 0.4, -0.6);
    this.scene.add(key, rim);

    this.controls = new CameraControls(this.camera, this.renderer.domElement);
    this.controls.minDistance = 0.12;
    this.controls.maxDistance = 1.6;
    this.controls.smoothTime = 0.12;
    this.controls.draggingSmoothTime = 0.08;
    this.controls.dollyToCursor = false;
    this.controls.addEventListener('controlstart', () => {
      this.followCamera = false;
      this.callbacks.onUserCamera();
    });

    const element = this.renderer.domElement;
    element.addEventListener('pointermove', this.onPointerMove);
    element.addEventListener('pointerleave', this.onPointerLeave);
    element.addEventListener('pointerdown', this.onPointerDown);
    element.addEventListener('pointerup', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.buildVessels();
    this.buildMarkers();
    this.buildLabels();
    void this.load();
    this.frame = requestAnimationFrame(this.tick);
  }

  // ── Public API ─────────────────────────────────────────────────────────────────────────

  /** Draws the given instant.  `camera: 'follow'` moves the camera unless the user took over. */
  setScene(state: SceneState<Id>, camera: 'follow' | 'snap' | 'leave' = 'follow'): void {
    this.current = state;
    if (camera === 'snap') this.followCamera = true;
    if (camera !== 'leave' && this.followCamera) {
      // Following is eased: if the reader has turned the model, the camera glides back onto
      // the walkthrough's path instead of jumping there.
      const eased = camera === 'follow' && !this.reducedMotion.matches;
      moveCamera(this.controls, state.camera, eased);
    }
    if (this.ready) this.apply(state);
    this.dirty = true;
  }

  /** Hands the camera back to the walkthrough and glides to the current step's view. */
  resetCamera(): void {
    this.followCamera = true;
    if (!this.current) return;
    moveCamera(this.controls, this.current.camera, true);
  }

  /** Glides to a named view around the current target without leaving user control. */
  lookFrom(direction: Vec3): void {
    const target = this.current?.camera.target ?? [0, 0, 0];
    const distance = 0.62;
    const length = Math.hypot(direction[0], direction[1], direction[2]) || 1;
    this.followCamera = false;
    const position: Vec3 = [
      target[0] + (direction[0] / length) * distance,
      target[1] + (direction[1] / length) * distance,
      target[2] + (direction[2] / length) * distance,
    ];
    moveCamera(this.controls, { position, target }, true);
  }

  setHoverEnabled(enabled: boolean): void {
    this.hoverEnabled = enabled;
    if (!enabled) this.setHovered(null);
  }

  /** Structures the user has switched off.  They are not drawn and cannot be pointed at. */
  setHidden(ids: readonly Id[]): void {
    this.hidden.clear();
    for (const id of ids) this.hidden.add(id);
    if (this.hovered !== null && this.hidden.has(this.hovered)) this.hovered = null;
    if (this.current && this.ready) this.apply(this.current);
    this.dirty = true;
  }

  /** How faint the "context" structures are; a dark stage needs them fainter than a light one. */
  setContextOpacity(opacity: number): void {
    this.contextOpacity = opacity;
    for (const entry of this.structures.values()) if (entry.context) entry.baseOpacity = opacity;
    if (this.current && this.ready) this.applyMaterials(this.current);
    this.dirty = true;
  }

  /** Highlights a structure as if it were hovered (used by the keyboard structure list). */
  setHovered(id: Id | null): void {
    if (this.hovered === id) return;
    this.hovered = id;
    if (this.current && this.ready) this.applyMaterials(this.current);
    this.dirty = true;
  }

  /** Renders the current scene and returns it as a JPEG data URL (development aid). */
  capture(): string {
    this.controls.update(0);
    this.renderer.setClearColor(getComputedStyle(document.body).backgroundColor, 1);
    this.renderer.render(this.scene, this.camera);
    const image = this.renderer.domElement.toDataURL('image/jpeg', 0.86);
    this.updateLabels();
    this.renderer.setClearColor(0x000000, 0);
    this.dirty = true;
    return image;
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    const element = this.renderer.domElement;
    element.removeEventListener('pointermove', this.onPointerMove);
    element.removeEventListener('pointerleave', this.onPointerLeave);
    element.removeEventListener('pointerdown', this.onPointerDown);
    element.removeEventListener('pointerup', this.onPointerUp);
    this.controls.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.disposeBoundsTree?.();
        object.geometry.dispose();
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) material.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
    // Hand the WebGL context back now: browsers cap live contexts, and a reader going back
    // and forth between the home page and a walkthrough creates a new one each time.
    this.renderer.forceContextLoss();
    element.remove();
    this.labelLayer.remove();
  }

  // ── Construction ───────────────────────────────────────────────────────────────────────

  private makeMaterial(color: string): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      metalness: 0.06,
      roughness: 0.55,
      emissive: 0x000000,
      side: THREE.DoubleSide,
    });
  }

  private buildVessels(): void {
    for (const def of this.procedure.vessels) {
      const tube = new SweptTube({ rings: def.rings, sides: 28, lumenFraction: def.cutEnd ? 0.72 : 0 });
      const wall = this.makeMaterial(def.color);
      const lumen = def.cutEnd ? this.makeMaterial(this.colors.lumen) : wall;
      const mesh = new THREE.Mesh(tube.geometry, [wall, lumen]);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.userData.vessel = def.key;
      if (def.instrument) {
        // Drawn after the see-through layers (which leave no trace in the depth buffer).
        wall.transparent = true;
        mesh.renderOrder = OVER_SEE_THROUGH;
      }
      this.scene.add(mesh);
      this.vessels.push({ def, tube, mesh, wall, lumen, built: false });
    }
  }

  private buildMarkers(): void {
    for (const def of this.procedure.markers) {
      const group = new THREE.Group();
      const materials: THREE.Material[] = [];
      const radius = def.radiusMm * MM;
      const thread = new THREE.MeshStandardMaterial({ color: this.colors.suture, roughness: 0.8, transparent: true });
      materials.push(thread);
      if (def.kind === 'plug') {
        // A closure device: a short body along the vessel with a wider flat rim at the far end.
        const metal = new THREE.MeshStandardMaterial({ color: this.colors.device, metalness: 0.55, roughness: 0.38, transparent: true });
        materials.push(metal);
        const length = (def.lengthMm ?? def.radiusMm * 2) * MM;
        const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.8, length, 28, 1), metal);
        body.rotation.x = Math.PI / 2;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.55, radius * 1.55, radius * 0.22, 32, 1), metal);
        rim.rotation.x = Math.PI / 2;
        rim.position.z = length / 2;
        body.renderOrder = OVER_SEE_THROUGH;
        rim.renderOrder = OVER_SEE_THROUGH;
        group.add(body, rim);
      } else if (def.kind === 'opening') {
        const hole = new THREE.MeshBasicMaterial({ color: this.colors.lumen, transparent: true });
        materials.push(hole);
        group.add(new THREE.Mesh(new THREE.CircleGeometry(radius * 0.82, 32), hole));
      } else {
        if (def.kind === 'closure') {
          const patch = new THREE.MeshStandardMaterial({ color: this.colors.patch, roughness: 0.7, transparent: true });
          materials.push(patch);
          const disc = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), patch);
          disc.scale.set(1, 0.22, 1);
          disc.rotation.x = Math.PI / 2;
          group.add(disc);
        }
        // Stitches: a ring of short dark marks.
        const stitches = def.kind === 'closure' ? 12 : 16;
        const stitch = new THREE.CapsuleGeometry(radius * 0.045, radius * 0.24, 2, 6);
        for (let i = 0; i < stitches; i++) {
          const angle = (i / stitches) * Math.PI * 2;
          const mark = new THREE.Mesh(stitch, thread);
          mark.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, def.kind === 'closure' ? radius * 0.05 : 0);
          mark.rotation.z = angle + Math.PI / 2;
          if (def.kind === 'suture-ring') mark.rotation.set(Math.PI / 2, 0, 0);
          group.add(mark);
        }
      }
      const p = anatomicalToViewer(def.position);
      const n = anatomicalToViewer([
        def.position[0] + def.normal[0],
        def.position[1] + def.normal[1],
        def.position[2] + def.normal[2],
      ]);
      const normal = new THREE.Vector3(n[0] - p[0], n[1] - p[1], n[2] - p[2]).normalize();
      group.position.set(p[0], p[1], p[2]).addScaledVector(normal, def.kind === 'suture-ring' || def.kind === 'plug' ? 0 : 0.0006);
      group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      group.visible = false;
      this.scene.add(group);
      this.markers.push({ def, group, materials });
    }
  }

  /** Labels are ordinary page elements laid over the canvas and moved with the model. */
  private buildLabels(): void {
    this.labelLayer.className = 'callouts';
    this.labelLayer.setAttribute('aria-hidden', 'true');
    this.container.appendChild(this.labelLayer);
    for (const def of this.procedure.labels) {
      const root = document.createElement('div');
      root.className = `callout callout-${def.tone}`;
      const dot = document.createElement('div');
      dot.className = 'callout-dot';
      const line = document.createElement('div');
      line.className = 'callout-line';
      const box = document.createElement('div');
      box.className = 'callout-box';
      box.textContent = def.text;
      root.append(line, dot, box);
      root.style.display = 'none';
      this.labelLayer.appendChild(root);
      this.labels.push({ def, root, line, box, boxWidth: 0 });
    }
  }

  private updateLabels(): void {
    const state = this.current;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const projected = new THREE.Vector3();
    // Leader lines are drawn for a desktop screen; on a phone they are shortened in proportion.
    const reach = Math.min(1, width / 700);
    for (const label of this.labels) {
      const amount =
        state && this.ready && !(label.def.structure && this.hidden.has(label.def.structure)) ? label.def.amount(state) : 0;
      if (amount < 0.02) {
        label.root.style.display = 'none';
        continue;
      }
      const p = anatomicalToViewer(label.def.position);
      projected.set(p[0], p[1], p[2]).project(this.camera);
      if (projected.z > 1) {
        label.root.style.display = 'none';
        continue;
      }
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      const dx = label.def.offset[0] * reach;
      const dy = label.def.offset[1] * reach;
      label.root.style.display = '';
      label.root.style.opacity = String(Math.min(1, amount));
      label.root.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      label.line.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
      label.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
      // The text box hangs off the far end of the line, on the side the line points to,
      // slid sideways if it would otherwise run off the edge of the stage.
      if (!label.boxWidth) label.boxWidth = label.box.offsetWidth;
      const left = x + dx - (dx < 0 ? label.boxWidth : 0);
      const margin = 6;
      const slide = Math.max(margin - left, Math.min(0, width - margin - label.boxWidth - left));
      label.box.style.transform = `translate(${(dx + slide).toFixed(1)}px, ${dy.toFixed(1)}px) translate(${dx < 0 ? '-100%' : '0'}, -50%)`;
    }
  }

  private async load(): Promise<void> {
    try {
      const gltf = await new GLTFLoader().loadAsync(this.procedure.modelUrl, (event) => {
        if (event.total > 0) this.callbacks.onProgress(event.loaded / event.total);
      });
      if (this.disposed) return;
      const meshes: THREE.Mesh[] = [];
      gltf.scene.traverse((object) => {
        if (object instanceof THREE.Mesh) meshes.push(object);
      });
      // The procedure shows only the structures it lists, and what it draws itself (a vessel)
      // takes the place of the region's mesh of the same structure.
      const listed = new Set<string>(this.procedure.structures);
      const drawnByProcedure = new Set<string>(this.procedure.vessels.map((vessel) => vessel.structure));
      const extrasOf = (mesh: THREE.Mesh) =>
        (mesh.userData.id ? mesh.userData : (mesh.parent?.userData ?? {})) as { id?: string; role?: string; within?: string };
      // A structure the model stores in pieces: a procedure that lists the whole, and not
      // the pieces, gets them joined into one part.
      const pieces = new Map<string, THREE.Mesh[]>();
      for (const mesh of meshes) {
        const { id, within } = extrasOf(mesh);
        if (within && listed.has(within) && !(id && listed.has(id))) pieces.set(within, [...(pieces.get(within) ?? []), mesh]);
      }
      const wholes: THREE.Mesh[] = [];
      for (const [id, parts] of pieces) {
        const whole = new THREE.Mesh(mergeGeometries(parts.map((part) => part.geometry)));
        whole.userData = { id, role: extrasOf(parts[0]!).role };
        for (const part of parts) {
          part.removeFromParent();
          part.geometry.dispose();
        }
        wholes.push(whole);
      }
      const joinedPieces = new Set([...pieces.values()].flat());
      for (const mesh of [...meshes.filter((mesh) => !joinedPieces.has(mesh)), ...wholes]) {
        const extras = extrasOf(mesh);
        const id = (extras.id ?? mesh.name) as Id;
        mesh.removeFromParent();
        mesh.matrixAutoUpdate = false;
        if (extras.role === 'reference') {
          if (!this.options.showReference) continue;
          mesh.material = new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true, transparent: true, opacity: 0.25 });
          this.scene.add(mesh);
          this.references.push(mesh);
          continue;
        }
        const style = this.styles[id];
        if (!style || !listed.has(id) || drawnByProcedure.has(id)) continue;
        const material = this.makeMaterial(style.color);
        mesh.material = material;
        mesh.userData.structure = id;
        this.scene.add(mesh);
        this.structures.set(id, {
          id,
          mesh,
          material,
          baseOpacity: style.context ? this.contextOpacity : 1,
          context: style.context === true,
        });
      }
      this.prepareDeformables();
      for (const entry of this.structures.values()) {
        if (!this.deformables.some((deformable) => deformable.mesh === entry.mesh)) {
          entry.mesh.geometry.computeBoundsTree();
          entry.mesh.raycast = acceleratedRaycast;
        }
      }
      this.ready = true;
      this.warmUp();
      if (this.current) this.apply(this.current);
      this.dirty = true;
      this.callbacks.onReady();
    } catch (error) {
      this.callbacks.onError(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * Draws everything once, solid and see-through, while the loading screen is still up.
   * A shader is built the first time something is drawn with it, which takes long enough to
   * stall the picture; without this that would happen in the middle of the walkthrough, the
   * first time a structure fades or the cut appears.  Only one pixel is actually drawn.
   */
  private warmUp(): void {
    const hidden: THREE.Object3D[] = [];
    this.scene.traverse((object) => {
      if (object.visible) return;
      hidden.push(object);
      object.visible = true;
    });
    // The materials that change between solid and see-through as the walkthrough plays.
    const fading = new Set<THREE.Material>();
    for (const entry of this.structures.values()) fading.add(entry.material);
    for (const vessel of this.vessels) fading.add(vessel.wall).add(vessel.lumen);
    const flip = () => {
      for (const material of fading) {
        material.transparent = !material.transparent;
        material.needsUpdate = true;
      }
    };
    this.renderer.setScissor(0, 0, 1, 1);
    this.renderer.setScissorTest(true);
    this.renderer.render(this.scene, this.camera);
    flip();
    this.renderer.render(this.scene, this.camera);
    flip();
    this.renderer.setScissorTest(false);
    for (const object of hidden) object.visible = false;
  }

  /** Works out, once, which vertices can ever be pushed, and the indentation to remember. */
  private prepareDeformables(): void {
    const warp = this.procedure.warp;
    if (!warp) return;
    const envelope = warp.envelope.map(toViewerLine);
    const reach = warp.influenceMm * MM;
    const box = new THREE.Box3();
    for (const line of envelope) for (const p of line.points) box.expandByPoint(new THREE.Vector3(p[0], p[1], p[2]));
    box.expandByScalar(reach);
    const remembered = toViewerLine(warp.remembered);
    const add = (id: Id, mode: Deformable['mode'], index: number, ownLine: Centerline) => {
      const entry = this.structures.get(id);
      if (!entry) return;
      const geometry = entry.mesh.geometry;
      const position = plainAttribute(geometry, 'position');
      const normal = plainAttribute(geometry, 'normal');
      const live = position.array as Float32Array;
      const rest = live.slice();
      const subset: number[] = [];
      const p = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        p.set(rest[i * 3]!, rest[i * 3 + 1]!, rest[i * 3 + 2]!);
        if (!box.containsPoint(p)) continue;
        const point: Vec3 = [p.x, p.y, p.z];
        if (envelope.some((line) => closestOnPolyline(line.points, point).distance < reach)) subset.push(i);
      }
      // Normals are kept up to date for the pushed vertices only (see deform/normals.ts), so
      // the whole mesh starts from the same kind of normal.
      geometry.computeVertexNormals();
      const corners = geometry.index ? geometry.index.array : Uint32Array.from({ length: position.count }, (_, i) => i);
      // The loaded bounds describe the structure at rest; the sphere is widened as it is pushed.
      geometry.boundingBox = null;
      geometry.computeBoundingSphere();
      const axis = toViewerLine(ownLine);
      const deformable: Deformable = {
        mesh: entry.mesh,
        position,
        normal,
        rest,
        subset: Uint32Array.from(subset),
        remembered: rest.slice(),
        rememberedReach: 0,
        live,
        normals: normal.array as Float32Array,
        patch: normalPatch(corners, position.count, Uint32Array.from(subset)),
        restRadius: geometry.boundingSphere!.radius,
        displaced: false,
        mode,
        index,
        residual: warp.residual[id] ?? 0,
        axis,
        own: mode === 'directional' ? ownAxis(rest, axis, Uint32Array.from(subset)) : null,
      };
      deformable.rememberedReach = this.displace(deformable, remembered, deformable.remembered);
      this.deformables.push(deformable);
    };
    warp.radial.forEach((entry, index) => add(entry.structure, 'radial', index, entry.axis));
    warp.directional.forEach((entry, index) => add(entry.structure, 'directional', index, entry.axis));
  }

  /** Writes the pushed positions into `out` and returns the largest push. */
  private displace(deformable: Deformable, vessel: Centerline, out: Float32Array): number {
    const warp = this.procedure.warp!;
    if (deformable.mode === 'radial') {
      return radialWarp(
        deformable.rest,
        out,
        offsetVessel(vessel, deformable.axis, warp.offsetMm * MM, 6 * MM),
        { clearance: warp.clearanceMm * MM, reach: warp.reach },
        deformable.subset,
      );
    }
    const spec = warp.directional[deformable.index]!;
    return directionalPush(
      deformable.rest,
      out,
      vessel,
      {
        direction: spec.direction,
        axis: deformable.axis,
        clearance: warp.clearanceMm * MM,
        spread: spec.spread,
        follow: spec.follow,
      },
      deformable.subset,
      deformable.own ?? undefined,
    );
  }

  // ── Applying a scene ───────────────────────────────────────────────────────────────────

  private apply(state: SceneState<Id>): void {
    for (const vessel of this.vessels) {
      const line = vessel.def.shape(state);
      const opacity = vessel.def.opacity(state);
      vessel.mesh.visible = line !== null && opacity > 0.01 && !this.hidden.has(vessel.def.structure);
      if (line && (vessel.def.dynamic || !vessel.built)) {
        vessel.tube.update(toViewerLine(line));
        vessel.built = true;
      }
      if (vessel.def.instrument) vessel.wall.opacity = opacity;
      else for (const material of [vessel.wall, vessel.lumen]) fade(material, opacity, 0.5);
    }
    for (const marker of this.markers) {
      const amount = marker.def.structure && this.hidden.has(marker.def.structure) ? 0 : marker.def.amount(state);
      marker.group.visible = amount > 0.01;
      marker.group.scale.setScalar(0.6 + 0.4 * amount);
      for (const material of marker.materials) material.opacity = amount;
    }
    this.applyWarp(state);
    this.applyMaterials(state);
  }

  private applyWarp(state: SceneState<Id>): void {
    const warp = this.procedure.warp;
    if (!warp) return;
    const strength = warp.strength(state);
    const residualStrength = warp.residualStrength(state);
    const grow = state.extra.grow ?? 1;
    const key = `${state.motion.toFixed(4)}|${strength.toFixed(3)}|${residualStrength.toFixed(3)}|${grow.toFixed(4)}`;
    if (key === this.lastWarpKey) return;
    this.lastWarpKey = key;
    const source = strength > 0.001 ? warp.vessel(state) : null;
    const vessel = source ? toViewerLine(source) : null;
    for (const deformable of this.deformables) {
      const { rest, live, subset } = deformable;
      let furthest = 0;
      if (!vessel) {
        if (!deformable.displaced) continue;
        for (const index of subset) {
          live[index * 3] = rest[index * 3]!;
          live[index * 3 + 1] = rest[index * 3 + 1]!;
          live[index * 3 + 2] = rest[index * 3 + 2]!;
        }
      } else {
        furthest = this.displace(deformable, vessel, live);
        if (deformable.residual * residualStrength > 0) {
          withResidual(rest, live, deformable.remembered, deformable.residual * residualStrength, live, subset);
          furthest = Math.max(furthest, deformable.rememberedReach);
        }
        // The vessel is nowhere near this structure, now or a moment ago: nothing to redraw.
        if (furthest === 0 && !deformable.displaced) continue;
        if (strength < 0.999) {
          for (const index of subset) {
            for (let axis = 0; axis < 3; axis++) {
              const i = index * 3 + axis;
              live[i] = rest[i]! + (live[i]! - rest[i]!) * strength;
            }
          }
        }
      }
      deformable.displaced = furthest > 0;
      deformable.position.needsUpdate = true;
      updateNormals(live, deformable.normals, deformable.patch);
      deformable.normal.needsUpdate = true;
      // Frustum culling and picking test this sphere first; widen it by the largest push.
      deformable.mesh.geometry.boundingSphere!.radius = deformable.restRadius + furthest;
    }
  }

  private applyMaterials(state: SceneState<Id>): void {
    const tint = new THREE.Color();
    // A highlighted structure glows in its own colour, so its hue (blue = to the lungs,
    // red = to the body) is never altered; hovering adds the accent colour on top.
    const emissiveFor = (id: Id, own: THREE.Color): THREE.Color => {
      tint.copy(own).multiplyScalar(0.3 * (state.highlight[id] ?? 0));
      if (this.hovered === id) tint.lerp(this.hoverColor, 0.38);
      return tint;
    };
    for (const entry of this.structures.values()) {
      const opacity = (state.opacity[entry.id] ?? 1) * entry.baseOpacity;
      const visible = opacity > 0.02 && !this.hidden.has(entry.id);
      entry.mesh.visible = visible;
      fade(entry.material, opacity, 0.6);
      entry.mesh.renderOrder = opacity < 0.995 ? 2 : 0;
      entry.material.emissive.copy(emissiveFor(entry.id, entry.material.color));
    }
    for (const vessel of this.vessels) {
      const id = vessel.def.structure;
      tint.copy(vessel.wall.color).multiplyScalar(0.3 * (state.highlight[id] ?? 0));
      if (this.hovered === id) tint.lerp(this.hoverColor, 0.38);
      vessel.wall.emissive.copy(tint);
    }
  }

  // ── Picking ────────────────────────────────────────────────────────────────────────────

  private pick(clientX: number, clientY: number): Id | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [];
    for (const entry of this.structures.values()) if (entry.mesh.visible) targets.push(entry.mesh);
    for (const vessel of this.vessels) if (vessel.mesh.visible) targets.push(vessel.mesh);
    const hits = this.raycaster.intersectObjects(targets, false);
    let fallback: Id | null = null;
    for (const hit of hits) {
      const mesh = hit.object as THREE.Mesh;
      let id: Id;
      let opacity: number;
      const vessel = this.vessels.find((entry) => entry.mesh === mesh);
      if (vessel) {
        id = vessel.def.structure;
        opacity = vessel.wall.opacity;
      } else {
        id = mesh.userData.structure as Id;
        opacity = (mesh.material as THREE.MeshStandardMaterial).opacity;
      }
      // See-through layers do not block what is behind them.
      if (opacity >= 0.5) return id;
      fallback ??= id;
    }
    return fallback;
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.pointer = { x: event.clientX, y: event.clientY };
  };

  private readonly onPointerLeave = (): void => {
    this.pointer = null;
    if (this.hovered !== null) {
      this.setHovered(null);
      this.callbacks.onHover(null);
    }
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.pointerDown = { x: event.clientX, y: event.clientY };
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    const down = this.pointerDown;
    this.pointerDown = null;
    if (!down || !this.ready) return;
    const slop = event.pointerType === 'touch' ? 12 : 5;
    if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > slop) return;
    const id = this.hoverEnabled ? this.pick(event.clientX, event.clientY) : null;
    this.callbacks.onPick(id ? { id, x: event.clientX, y: event.clientY } : null);
    if (event.pointerType === 'touch') this.setHovered(id);
  };

  private updateHover(): void {
    if (!this.pointer || !this.hoverEnabled || !this.ready || this.pointerDown) return;
    const { x, y } = this.pointer;
    this.pointer = null;
    const id = this.pick(x, y);
    this.setHovered(id);
    this.callbacks.onHover(id ? { id, x, y } : null);
  }

  // ── Frame loop ─────────────────────────────────────────────────────────────────────────

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    // Keep the whole model in view on tall, narrow screens.
    this.camera.fov = width / height < 0.8 ? 40 : 28;
    this.camera.updateProjectionMatrix();
    // Label text changes size with the screen (styles.css), so measure the boxes again.
    for (const label of this.labels) label.boxWidth = 0;
    this.dirty = true;
  }

  private reportOrientation(): void {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);
    const ax = Math.abs(direction.x);
    const ay = Math.abs(direction.y);
    const az = Math.abs(direction.z);
    let from: Orientation['from'];
    if (ay > ax && ay > az) from = direction.y < 0 ? 'above' : 'below';
    else if (az >= ax) from = direction.z < 0 ? 'the front' : 'behind';
    else from = direction.x < 0 ? 'the left side' : 'the right side';
    // Screen-right in world space; the patient's left is world +x.
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const patientLeft: Orientation['patientLeft'] =
      Math.abs(right.x) < 0.35 ? null : right.x > 0 ? 'screen-right' : 'screen-left';
    const key = `${from}|${patientLeft}`;
    if (key !== this.lastOrientation) {
      this.lastOrientation = key;
      this.callbacks.onOrientation({ from, patientLeft });
    }
  }

  private readonly tick = (): void => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.tick);
    this.timer.update();
    const moved = this.controls.update(this.timer.getDelta());
    this.updateHover();
    if (moved) this.reportOrientation();
    if (moved || this.dirty) {
      this.dirty = false;
      this.renderer.render(this.scene, this.camera);
      this.updateLabels();
    }
  };
}
