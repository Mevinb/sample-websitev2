// Three.js scene for the cinematic intro. Owns the renderer, particle system, blueprint lines,
// camera path and post-processing. Driven entirely by IntroState (scroll timeline) + elapsed time.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  HalfFloatType,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { BloomEffect, EffectComposer, EffectPass, RenderPass, VignetteEffect } from 'postprocessing';
import { buildAxis, buildBlueprintLines, buildLattice, buildShapes, MARK_CENTER, ORBIT_TILT, type LineData, type MarkSample } from './shapes';
import { beaconFragment, beaconVertex, lineFragment, lineVertex, pointsFragment, pointsVertex } from './shaders';

export type Tier = 'low' | 'mid' | 'high';

export interface IntroState {
  /** Scroll timeline position, 0–100. Drives the camera path. */
  cam: number;
  t0: number;
  t1: number;
  t2: number;
  t3: number;
  axisDraw: number;
  axisAlpha: number;
  latticeDraw: number;
  latticeAlpha: number;
  buildDraw: number;
  buildAlpha: number;
  dim: number;
}

const TIERS: Record<Tier, { count: number; dpr: number; size: number; post: boolean }> = {
  low: { count: 26000, dpr: 1.25, size: 1.8, post: false },
  mid: { count: 52000, dpr: 1.5, size: 1.3, post: true },
  high: { count: 95000, dpr: 2, size: 1.05, post: true },
};

const INK = '#061317';
const MIST = '#E3EDF1';
const ACCENT = '#4DB6CC';

type Key = { p: number; pos: [number, number, number]; tgt: [number, number, number] };

// Camera choreography in timeline units (0–100). Landscape and portrait variants.
const KEYS_WIDE: Key[] = [
  { p: 0, pos: [0, 0.35, 7.5], tgt: [0, 0, 0] },
  { p: 7, pos: [0, 0.7, 9.5], tgt: [0, 0, 0] },
  { p: 17, pos: [0, 9.5, 25], tgt: [0, 0, -2.5] },
  { p: 28, pos: [10, 8.5, 20], tgt: [0, 0, -3] },
  { p: 39, pos: [9, 27, 15], tgt: [6, 0, -2] },
  { p: 50, pos: [-1, 21, 17], tgt: [5, 1, -1] },
  { p: 61, pos: [-22, 6, 19], tgt: [-5, 5, -1] },
  { p: 73, pos: [-13, 13.5, 24], tgt: [-4, 7, -1] },
  { p: 85, pos: [0, 5.4, 31], tgt: [0, 4.4, 0] },
  { p: 100, pos: [-13.5, 8.4, 39], tgt: [-13.5, 8, 0] },
];
const KEYS_TALL: Key[] = [
  { p: 0, pos: [0, 0.35, 9], tgt: [0, 0, 0] },
  { p: 7, pos: [0, 0.8, 12], tgt: [0, 0, 0] },
  { p: 17, pos: [0, 13, 34], tgt: [0, 0, -3] },
  { p: 28, pos: [9, 12, 30], tgt: [0, 0, -3] },
  { p: 39, pos: [2, 38, 20], tgt: [0, 0, -2] },
  { p: 50, pos: [-6, 30, 24], tgt: [0, 1, -1] },
  { p: 61, pos: [-20, 9, 26], tgt: [0, 6, -1] },
  { p: 73, pos: [-10, 16, 32], tgt: [0, 7, -1] },
  { p: 85, pos: [0, 5, 40], tgt: [0, 3.6, 0] },
  { p: 100, pos: [0, 4.5, 42], tgt: [0, 2.5, 0] },
];

function lineMaterial(color: string) {
  return new ShaderMaterial({
    vertexShader: lineVertex,
    fragmentShader: lineFragment,
    uniforms: {
      uColor: { value: new Color(color) },
      uDraw: { value: 0 },
      uAlpha: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

function lineObject(data: LineData, color: string) {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(data.positions, 3));
  g.setAttribute('aDist', new BufferAttribute(data.dist, 1));
  const mat = lineMaterial(color);
  const obj = new LineSegments(g, mat);
  obj.frustumCulled = false;
  return { obj, mat };
}

export class IntroScene {
  readonly tier: Tier;
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(38, 1, 0.1, 260);
  private points: Points;
  private pmat: ShaderMaterial;
  private bmat: ShaderMaterial;
  private beacon: Points;
  private lattice: ReturnType<typeof lineObject>;
  private blueprint: ReturnType<typeof lineObject>;
  private axis: ReturnType<typeof lineObject>;
  private composer: EffectComposer | null = null;
  private bloom: BloomEffect | null = null;
  private posCurve!: CatmullRomCurve3;
  private tgtCurve!: CatmullRomCurve3;
  private keys!: Key[];
  private portrait = false;
  private dpr = 1;
  private pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  private tmpPos = new Vector3();
  private tmpTgt = new Vector3();
  private frameTimes: number[] = [];
  private downgraded = 0;
  private size = { w: 1, h: 1 };
  onContextLost: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, tier: Tier, markSample: MarkSample | null = null) {
    this.tier = tier;
    const cfg = TIERS[tier];
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    this.dpr = Math.min(window.devicePixelRatio || 1, cfg.dpr);
    this.renderer.setPixelRatio(this.dpr);
    this.scene.background = new Color(INK);

    // Particles
    const s = buildShapes(cfg.count, 7, markSample);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(s.field, 3));
    g.setAttribute('aField', new BufferAttribute(s.field, 3));
    g.setAttribute('aGrid', new BufferAttribute(s.grid, 3));
    g.setAttribute('aColumn', new BufferAttribute(s.column, 3));
    g.setAttribute('aMark', new BufferAttribute(s.mark, 3));
    g.setAttribute('aSeed', new BufferAttribute(s.seed, 4));
    g.setAttribute('aTint', new BufferAttribute(s.tint, 4));
    g.setAttribute('aAlpha', new BufferAttribute(s.alpha, 4));
    g.setAttribute('aRole', new BufferAttribute(s.role, 1));
    this.pmat = new ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: {
        uTime: { value: 0 },
        uT0: { value: 0 },
        uT1: { value: 0 },
        uT2: { value: 0 },
        uT3: { value: 0 },
        uSize: { value: cfg.size },
        uScale: { value: 1 },
        uOriginAlpha: { value: 0 },
        uDim: { value: 1 },
        uMarkCenter: { value: new Vector3(...MARK_CENTER) },
        uOrbitAxis: { value: new Vector3(0, Math.cos(ORBIT_TILT), Math.sin(ORBIT_TILT)).normalize() },
        uMist: { value: new Color(MIST) },
        uAccent: { value: new Color(ACCENT) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.points = new Points(g, this.pmat);
    this.points.frustumCulled = false;
    this.scene.add(this.points);

    // Lines
    this.lattice = lineObject(buildLattice(), MIST);
    this.blueprint = lineObject(buildBlueprintLines(), ACCENT);
    this.axis = lineObject(buildAxis(), ACCENT);
    this.scene.add(this.lattice.obj, this.blueprint.obj, this.axis.obj);

    // Ignition beacon: one glowing sprite at the origin (8-bit safe, unlike thousands of faint particles).
    const bg = new BufferGeometry();
    bg.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0]), 3));
    this.bmat = new ShaderMaterial({
      vertexShader: beaconVertex,
      fragmentShader: beaconFragment,
      uniforms: {
        uSize: { value: 90 },
        uScale: { value: 1 },
        uIntensity: { value: 1 },
        uAccent: { value: new Color(ACCENT) },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.beacon = new Points(bg, this.bmat);
    this.beacon.frustumCulled = false;
    this.scene.add(this.beacon);

    if (cfg.post) this.setupPost();

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.onContextLost?.();
    });
  }

  private setupPost() {
    this.composer = new EffectComposer(this.renderer, { frameBufferType: HalfFloatType });
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new BloomEffect({
      mipmapBlur: true,
      luminanceThreshold: 0.2,
      luminanceSmoothing: 0.35,
      intensity: 1.25,
      radius: 0.7,
      levels: 7,
    });
    const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.68 });
    this.composer.addPass(new EffectPass(this.camera, this.bloom, vignette));
  }

  private buildCurves(portrait: boolean) {
    this.portrait = portrait;
    this.keys = portrait ? KEYS_TALL : KEYS_WIDE;
    this.posCurve = new CatmullRomCurve3(
      this.keys.map((k) => new Vector3(...k.pos)),
      false,
      'centripetal',
    );
    this.tgtCurve = new CatmullRomCurve3(
      this.keys.map((k) => new Vector3(...k.tgt)),
      false,
      'centripetal',
    );
  }

  /** Map timeline position (0–100) to curve parameter (keyframes spaced evenly on the curve). */
  private curveParam(p: number) {
    const k = this.keys;
    if (p <= k[0].p) return 0;
    for (let i = 0; i < k.length - 1; i++) {
      if (p <= k[i + 1].p) {
        const f = (p - k[i].p) / (k[i + 1].p - k[i].p);
        return (i + f) / (k.length - 1);
      }
    }
    return 1;
  }

  resize(width: number, height: number, force = false) {
    // ResizeObserver also reports the initial size, and browsers can repeat a size notification.
    // Avoid clearing/reallocating the drawing buffers until the viewport or pixel ratio changes.
    if (!force && this.keys && width === this.size.w && height === this.size.h) return;
    this.size = { w: width, h: height };
    const portrait = width / height < 0.85;
    if (!this.keys || portrait !== this.portrait) this.buildCurves(portrait);
    this.camera.aspect = width / height;
    this.camera.fov = portrait ? 46 : 38;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.composer?.setSize(width, height, false);
    this.pmat.uniforms.uScale.value = (height * this.dpr) / 900;
    this.bmat.uniforms.uScale.value = (Math.min(height, width * 1.2) * this.dpr) / 900;
  }

  setPointer(nx: number, ny: number) {
    this.pointer.x = nx;
    this.pointer.y = ny;
  }

  update(s: IntroState, time: number) {
    const u = this.pmat.uniforms;
    u.uTime.value = time;
    u.uT0.value = s.t0;
    u.uT1.value = s.t1;
    u.uT2.value = s.t2;
    u.uT3.value = s.t3;
    u.uDim.value = s.dim;
    const b = Math.max(0, 1 - s.t0 * 2.2);
    this.bmat.uniforms.uIntensity.value = b * (0.92 + Math.sin(time * 2.1) * 0.08);
    this.beacon.visible = b > 0.001;

    this.axis.mat.uniforms.uDraw.value = s.axisDraw;
    this.axis.mat.uniforms.uAlpha.value = s.axisAlpha;
    this.lattice.mat.uniforms.uDraw.value = s.latticeDraw;
    this.lattice.mat.uniforms.uAlpha.value = s.latticeAlpha * 0.32;
    this.blueprint.mat.uniforms.uDraw.value = s.buildDraw;
    this.blueprint.mat.uniforms.uAlpha.value = s.buildAlpha * 0.9;
    this.axis.obj.visible = s.axisAlpha > 0.001;
    this.lattice.obj.visible = s.latticeAlpha > 0.001;
    this.blueprint.obj.visible = s.buildAlpha > 0.001;

    // Camera along the path, with pointer parallax and a slow breathing drift.
    const t = this.curveParam(Math.min(100, Math.max(0, s.cam)));
    this.posCurve.getPoint(t, this.tmpPos);
    this.tgtCurve.getPoint(t, this.tmpTgt);
    const pt = this.pointer;
    pt.sx += (pt.x - pt.sx) * 0.05;
    pt.sy += (pt.y - pt.sy) * 0.05;
    const dist = this.tmpPos.distanceTo(this.tmpTgt);
    const par = Math.min(1.6, dist * 0.06);
    this.camera.position.set(
      this.tmpPos.x + pt.sx * par + Math.sin(time * 0.21) * 0.25,
      this.tmpPos.y - pt.sy * par * 0.6 + Math.cos(time * 0.17) * 0.18,
      this.tmpPos.z,
    );
    this.camera.lookAt(this.tmpTgt);
  }

  render() {
    const start = performance.now();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.watchPerformance(performance.now() - start);
  }

  /** Samples bounded cadence windows and steps quality down when the device struggles. */
  private lastFrame = 0;
  private watchPerformance(_cpuMs: number) {
    if (this.downgraded >= 2) return;
    const now = performance.now();
    if (this.lastFrame) this.frameTimes.push(now - this.lastFrame);
    this.lastFrame = now;
    if (this.frameTimes.length < 90) return;
    const sorted = [...this.frameTimes].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    this.frameTimes = [];
    if (median > 26) {
      this.downgraded++;
      if (this.downgraded === 1 && this.dpr > 1) {
        this.dpr = 1;
        this.renderer.setPixelRatio(1);
      } else if (this.composer) {
        this.composer.dispose();
        this.composer = null;
      }
      // setPixelRatio changes the buffer even though the CSS viewport size is unchanged.
      this.resize(this.size.w, this.size.h, true);
    }
  }

  /** Resets the cadence sampler (e.g. after the tab was hidden). */
  resetTiming() {
    this.lastFrame = 0;
    this.frameTimes = [];
  }

  dispose() {
    this.composer?.dispose();
    this.points.geometry.dispose();
    this.pmat.dispose();
    this.beacon.geometry.dispose();
    this.bmat.dispose();
    for (const l of [this.lattice, this.blueprint, this.axis]) {
      l.obj.geometry.dispose();
      l.mat.dispose();
    }
    this.renderer.dispose();
  }
}

/** Pick a quality tier from device hints (can be forced with ?q=low|mid|high). */
export function detectTier(): Tier {
  const forced = new URLSearchParams(location.search).get('q');
  if (forced === 'low' || forced === 'mid' || forced === 'high') return forced;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  let tier: Tier = 'high';
  if (coarse || mem <= 4 || cores <= 4) tier = 'mid';
  if ((coarse && small && (mem <= 4 || cores <= 6)) || mem <= 2) tier = 'low';
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = ext && gl ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|basic render/i.test(name)) tier = 'low';
    else if (tier === 'high' && /intel(?!.*arc)/i.test(name)) tier = 'mid';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* ignore */
  }
  return tier;
}
