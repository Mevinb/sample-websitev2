// Particle target generation for the cinematic intro.
// Every particle owns one position per act: field (terrain) → grid (blueprint) → column (capital) → mark (compass logo).
// Positions are built so consecutive acts are spatially coherent: field points snap sideways onto lattice lines,
// lattice points rise vertically into columns, then everything converges on the Prime Axis mark.

export const LATTICE = 2; // world units between blueprint lines
export const MARK_SIZE = 13.5; // world size of the compass mark (square side)
export const MARK_CENTER = [0, 8, 0] as const;
export const ORBIT_TILT = 0.35; // radians around X; ring normal = (0, cos, sin)

const FIELD = { x0: -24, x1: 24, z0: -24, z1: 12, row: 0.42 };
const LAT = { x0: -18, x1: 18, z0: -18, z1: 10 };
const INSET = 0.28;

type V3 = [number, number, number];
interface Seg {
  a: V3;
  b: V3;
  len: number;
}
interface Cell {
  i: number;
  j: number;
  h: number;
}

export interface ShapeData {
  count: number;
  field: Float32Array;
  grid: Float32Array;
  column: Float32Array;
  mark: Float32Array;
  seed: Float32Array;
  tint: Float32Array;
  alpha: Float32Array;
  role: Float32Array;
}

/** Pixels sampled from the real logo mark: [x, y, luminance] triplets, x/y normalised to -0.5..0.5. */
export type MarkSample = Float32Array;

export interface LineData {
  positions: Float32Array;
  dist: Float32Array;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function seg(a: V3, b: V3): Seg {
  return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) };
}

/** Blueprint of a production unit: a wire-frame hall, annex footprint, partitions and dimension lines. */
export function buildingSegments(): Seg[] {
  const s: Seg[] = [];
  const box = (x0: number, x1: number, z0: number, z1: number, h: number) => {
    const c: V3[] = [
      [x0, 0, z0],
      [x1, 0, z0],
      [x1, 0, z1],
      [x0, 0, z1],
    ];
    for (let k = 0; k < 4; k++) {
      const a = c[k];
      const b = c[(k + 1) % 4];
      s.push(seg(a, b));
      if (h > 0) {
        s.push(seg([a[0], h, a[2]], [b[0], h, b[2]]));
        s.push(seg(a, [a[0], h, a[2]]));
      }
    }
  };
  box(-6, 4, -4, 2, 3.4); // main hall
  box(4, 8, -2.5, 2, 0); // annex footprint
  s.push(seg([-2, 0, -4], [-2, 0, 2])); // partitions
  s.push(seg([-6, 0, -1], [-2, 0, -1]));
  s.push(seg([-6, 3.4, -1], [4, 3.4, -1])); // roof ridge
  // dimension lines with end ticks
  s.push(seg([-6, 0, 4], [8, 0, 4]));
  s.push(seg([-6, 0, 3.5], [-6, 0, 4.5]));
  s.push(seg([8, 0, 3.5], [8, 0, 4.5]));
  s.push(seg([10, 0, -4], [10, 0, 2]));
  s.push(seg([9.5, 0, -4], [10.5, 0, -4]));
  s.push(seg([9.5, 0, 2], [10.5, 0, 2]));
  return s;
}

const SHEETS = [
  { c: [-12.5, 4.6, -6] as V3, ry: 0.55, tilt: -1.0, chart: false },
  { c: [12.5, 5.6, -5] as V3, ry: -0.5, tilt: -0.95, chart: true },
  { c: [-11, 6.2, 6.5] as V3, ry: 0.3, tilt: -1.1, chart: true },
  { c: [11.5, 4.2, 6.5] as V3, ry: -0.25, tilt: -1.05, chart: false },
];

function sheetPoint(rand: () => number): { p: V3; edge: boolean } {
  const sh = SHEETS[Math.floor(rand() * SHEETS.length)];
  const W = 3.4;
  const H = 4.4;
  let x: number;
  let y: number;
  let edge = false;
  const r = rand();
  if (r < 0.32) {
    // border
    edge = true;
    const t = rand() * 2 * (W + H);
    if (t < W) [x, y] = [t - W / 2, H / 2];
    else if (t < W + H) [x, y] = [W / 2, H / 2 - (t - W)];
    else if (t < 2 * W + H) [x, y] = [W / 2 - (t - W - H), -H / 2];
    else [x, y] = [-W / 2, -H / 2 + (t - 2 * W - H)];
  } else if (sh.chart && r < 0.62) {
    // bar chart in lower half
    const bar = Math.floor(rand() * 6);
    const bh = 0.35 + bar * 0.28;
    x = -W / 2 + 0.45 + bar * 0.48 + rand() * 0.26;
    y = -H / 2 + 0.35 + rand() * bh;
    edge = bar === 5;
  } else {
    // text lines (heading + rows)
    const row = Math.floor(rand() * 9);
    const len = row === 0 ? 0.55 : 0.45 + ((row * 37) % 50) / 100;
    x = -W / 2 + 0.3 + rand() * (W - 0.6) * len;
    y = H / 2 - 0.45 - row * 0.42 - (row > 0 ? 0.2 : 0) + (rand() - 0.5) * 0.04;
  }
  // tilt around X, rotate around Y, translate
  const ct = Math.cos(sh.tilt);
  const st = Math.sin(sh.tilt);
  const y1 = y * ct;
  const z1 = y * st;
  const cr = Math.cos(sh.ry);
  const sr = Math.sin(sh.ry);
  const x2 = cr * x + sr * z1;
  const z2 = -sr * x + cr * z1;
  return { p: [sh.c[0] + x2, sh.c[1] + y1, sh.c[2] + z2], edge };
}

function buildCells(rand: () => number): Map<string, Cell> {
  const cells = new Map<string, Cell>();
  for (let i = -5; i <= 4; i++) {
    for (let j = -4; j <= 2; j++) {
      if (rand() > 0.46) continue;
      const u = (i + 5) / 9;
      const v = 1 - (j + 4) / 6;
      const g = 0.62 * u + 0.38 * v;
      cells.set(`${i},${j}`, { i, j, h: 0.9 + Math.pow(g, 1.7) * 12.5 + rand() * 1.1 });
    }
  }
  return cells;
}

export function buildShapes(count: number, seedValue = 7, markSample: MarkSample | null = null): ShapeData {
  const rand = mulberry32(seedValue);
  const field = new Float32Array(count * 3);
  const grid = new Float32Array(count * 3);
  const column = new Float32Array(count * 3);
  const mark = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  const tint = new Float32Array(count * 4);
  const alpha = new Float32Array(count * 4);
  const role = new Float32Array(count);

  const segs = buildingSegments();
  const segTotal = segs.reduce((a, s) => a + s.len, 0);
  const cells = buildCells(rand);
  const cellList = [...cells.values()];
  const sample = markSample && markSample.length >= 300 ? markSample : proceduralCompass(rand);
  const samples = sample.length / 3;
  const px = 1 / 240; // jitter within one sample pixel

  for (let n = 0; n < count; n++) {
    const i3 = n * 3;
    const i4 = n * 4;
    const structure = rand() < 0.17;

    /* seeds */
    seed[i4] = rand();
    seed[i4 + 1] = rand();
    seed[i4 + 2] = rand();
    seed[i4 + 3] = rand();

    /* field: crop-row terrain (height is computed in the shader) */
    const fx = FIELD.x0 + rand() * (FIELD.x1 - FIELD.x0);
    const fz = Math.round((FIELD.z0 + rand() * (FIELD.z1 - FIELD.z0)) / FIELD.row) * FIELD.row + (rand() - 0.5) * 0.05;
    field[i3] = fx;
    field[i3 + 1] = 0;
    field[i3 + 2] = fz;
    tint[i4] = rand() < 0.03 ? 1 : 0;
    alpha[i4] = 0.62;

    /* grid: snap to nearest lattice line, or blueprint structure */
    let gx = clamp(fx, LAT.x0, LAT.x1);
    let gz = clamp(fz, LAT.z0, LAT.z1);
    let gy = 0;
    let onX = false;
    if (!structure) {
      const rx = Math.round(gx / LATTICE) * LATTICE;
      const rz = Math.round(gz / LATTICE) * LATTICE;
      if (Math.abs(gx - rx) < Math.abs(gz - rz)) {
        gx = rx;
        onX = true;
      } else gz = rz;
      tint[i4 + 1] = 0;
      alpha[i4 + 1] = 0.36;
    } else if (rand() < 0.5) {
      let pick = rand() * segTotal;
      let s = segs[0];
      for (const c of segs) {
        pick -= c.len;
        s = c;
        if (pick <= 0) break;
      }
      const t = rand();
      gx = s.a[0] + (s.b[0] - s.a[0]) * t + (rand() - 0.5) * 0.04;
      gy = s.a[1] + (s.b[1] - s.a[1]) * t + (rand() - 0.5) * 0.04;
      gz = s.a[2] + (s.b[2] - s.a[2]) * t + (rand() - 0.5) * 0.04;
      tint[i4 + 1] = 1;
      alpha[i4 + 1] = 0.95;
    } else {
      const sp = sheetPoint(rand);
      [gx, gy, gz] = sp.p;
      tint[i4 + 1] = sp.edge ? 0.9 : 0;
      alpha[i4 + 1] = sp.edge ? 0.95 : 0.7;
    }
    grid[i3] = gx;
    grid[i3 + 1] = gy;
    grid[i3 + 2] = gz;

    /* column: lattice points rise into growth columns; structure becomes glowing caps */
    let cx = gx;
    let cy = gy;
    let cz = gz;
    if (!structure) {
      const cand: { c: Cell; side: 'x0' | 'x1' | 'z0' | 'z1' }[] = [];
      if (onX) {
        const k = Math.round(gx / LATTICE);
        const j = Math.floor(gz / LATTICE);
        const a = cells.get(`${k - 1},${j}`);
        const b = cells.get(`${k},${j}`);
        if (a) cand.push({ c: a, side: 'x1' });
        if (b) cand.push({ c: b, side: 'x0' });
      } else {
        const k = Math.round(gz / LATTICE);
        const i = Math.floor(gx / LATTICE);
        const a = cells.get(`${i},${k - 1}`);
        const b = cells.get(`${i},${k}`);
        if (a) cand.push({ c: a, side: 'z1' });
        if (b) cand.push({ c: b, side: 'z0' });
      }
      if (cand.length) {
        const { c, side } = cand[Math.floor(rand() * cand.length)];
        const x0 = c.i * LATTICE + INSET;
        const x1 = (c.i + 1) * LATTICE - INSET;
        const z0 = c.j * LATTICE + INSET;
        const z1 = (c.j + 1) * LATTICE - INSET;
        const corner = rand() < 0.45;
        if (side === 'x0' || side === 'x1') {
          cx = side === 'x0' ? x0 : x1;
          cz = corner ? (rand() < 0.5 ? z0 : z1) : clamp(gz, z0, z1);
        } else {
          cz = side === 'z0' ? z0 : z1;
          cx = corner ? (rand() < 0.5 ? x0 : x1) : clamp(gx, x0, x1);
        }
        const f = Math.pow(rand(), 0.8);
        cy = c.h * f;
        tint[i4 + 2] = f > 0.92 ? 1 : 0.04;
        alpha[i4 + 2] = corner ? 1 : 0.8;
      } else if (rand() < 0.72) {
        // fly in to a random column wall so the skyline reads densely
        const c = cellList[Math.floor(rand() * cellList.length)];
        const w = LATTICE - INSET * 2;
        const corner = rand() < 0.45;
        const side = Math.floor(rand() * 4);
        const along = corner ? Math.round(rand()) : rand();
        const x0 = c.i * LATTICE + INSET;
        const z0 = c.j * LATTICE + INSET;
        cx = side < 2 ? x0 + side * w : x0 + along * w;
        cz = side < 2 ? z0 + along * w : z0 + (side - 2) * w;
        const f = Math.pow(rand(), 0.8);
        cy = c.h * f;
        tint[i4 + 2] = f > 0.92 ? 1 : 0.04;
        alpha[i4 + 2] = corner ? 1 : 0.75;
      } else {
        cy = 0;
        tint[i4 + 2] = 0;
        alpha[i4 + 2] = 0.08;
      }
    } else {
      const c = cellList[Math.floor(rand() * cellList.length)];
      const w = LATTICE - INSET * 2;
      const perim = rand() < 0.45;
      let u = rand();
      let v = rand();
      if (perim) (rand() < 0.5 ? (u = Math.round(u)) : (v = Math.round(v)));
      cx = c.i * LATTICE + INSET + u * w;
      cz = c.j * LATTICE + INSET + v * w;
      cy = c.h + 0.02;
      tint[i4 + 2] = 1;
      alpha[i4 + 2] = perim ? 1 : 0.55;
    }
    column[i3] = cx;
    column[i3 + 1] = cy;
    column[i3 + 2] = cz;

    /* mark: the Prime Axis compass (sampled from the real logo) + deep-space dust */
    let mx: number;
    let my: number;
    let mz: number;
    if (rand() < 0.72) {
      role[n] = 0;
      const k = Math.floor(rand() * samples) * 3;
      const ux = sample[k] + (rand() - 0.5) * px;
      const uy = sample[k + 1] + (rand() - 0.5) * px;
      mx = MARK_CENTER[0] + ux * MARK_SIZE;
      my = MARK_CENTER[1] - uy * MARK_SIZE;
      mz = (rand() - 0.5) * 0.9;
      const lum = sample[k + 2];
      tint[i4 + 3] = lum < 0.5 ? 1 : 0; // teal facets → bright teal, light facets → ice
      alpha[i4 + 3] = lum < 0.5 ? 0.95 : 0.8;
      // assemble from the centre outwards so the rising arrow lands last
      seed[i4 + 2] = Math.min(1, Math.hypot(ux, uy) * 1.55) * 0.88 + rand() * 0.12;
    } else {
      role[n] = 2;
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const sr = Math.sqrt(1 - u * u);
      const R = 16 + Math.sqrt(rand()) * 46;
      mx = MARK_CENTER[0] + Math.cos(th) * sr * R;
      my = MARK_CENTER[1] + u * R * 0.7;
      mz = Math.min(MARK_CENTER[2] + Math.sin(th) * sr * R, 6);
      tint[i4 + 3] = rand() < 0.05 ? 1 : 0;
      alpha[i4 + 3] = 0.16;
    }
    mark[i3] = mx;
    mark[i3 + 1] = my;
    mark[i3 + 2] = mz;
  }

  return { count, field, grid, column, mark, seed, tint, alpha, role };
}

/** Fallback compass (8-point star, broken ring, rising arrow) if the logo sample can't be loaded. */
function proceduralCompass(rand: () => number): MarkSample {
  const pts: number[] = [];
  const tri = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, n: number, lum: number) => {
    for (let i = 0; i < n; i++) {
      let u = rand();
      let v = rand();
      if (u + v > 1) [u, v] = [1 - u, 1 - v];
      pts.push(ax + (bx - ax) * u + (cx - ax) * v, ay + (by - ay) * u + (cy - ay) * v, lum);
    }
  };
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 - Math.PI / 2;
    const len = k % 2 === 0 ? 0.48 : 0.3;
    const w = k % 2 === 0 ? 0.075 : 0.06;
    const tx = Math.cos(a) * len;
    const ty = Math.sin(a) * len;
    const nx = -Math.sin(a) * w;
    const ny = Math.cos(a) * w;
    tri(0, 0, tx, ty, nx, ny, 700, 0.25);
    tri(0, 0, tx, ty, -nx, -ny, 700, 0.85);
  }
  for (let i = 0; i < 2600; i++) {
    const a = rand() * Math.PI * 2;
    const deg = ((a * 180) / Math.PI + 360) % 90;
    if (Math.abs(deg - 45) < 11) continue;
    const r = 0.3 + rand() * 0.035;
    pts.push(Math.cos(a) * r, Math.sin(a) * r, 0.3);
  }
  for (let i = 0; i < 900; i++) {
    const t = rand() * 0.42;
    pts.push(t * 0.707 + (rand() - 0.5) * 0.02, -t * 0.707 + (rand() - 0.5) * 0.02, 0.3);
  }
  tri(0.34, -0.34, 0.25, -0.33, 0.33, -0.25, 300, 0.3);
  return new Float32Array(pts);
}

/** Blueprint lattice lines, drawn outward from the centre (dist 0 → 1). */
export function buildLattice(): LineData {
  const pos: number[] = [];
  const dist: number[] = [];
  const R = 18;
  for (let k = Math.ceil(LAT.z0 / LATTICE); k <= Math.floor(LAT.z1 / LATTICE); k++) {
    const z = k * LATTICE;
    const d0 = (Math.abs(z) / R) * 0.35;
    pos.push(0, 0, z, LAT.x1, 0, z, 0, 0, z, LAT.x0, 0, z);
    dist.push(d0, 1, d0, 1);
  }
  for (let k = Math.ceil(LAT.x0 / LATTICE); k <= Math.floor(LAT.x1 / LATTICE); k++) {
    const x = k * LATTICE;
    const d0 = (Math.abs(x) / R) * 0.35;
    pos.push(x, 0, 0, x, 0, LAT.z1, x, 0, 0, x, 0, LAT.z0);
    dist.push(d0, 1, d0, 1);
  }
  return { positions: new Float32Array(pos), dist: new Float32Array(dist) };
}

/** Building wireframe, drafted segment by segment. */
export function buildBlueprintLines(): LineData {
  const segs = buildingSegments();
  const pos: number[] = [];
  const dist: number[] = [];
  segs.forEach((s, i) => {
    pos.push(...s.a, ...s.b);
    dist.push(i / segs.length, (i + 1) / segs.length);
  });
  return { positions: new Float32Array(pos), dist: new Float32Array(dist) };
}

/** The opening axis: one long horizontal line drawn out from the ignition point. */
export function buildAxis(): LineData {
  return {
    positions: new Float32Array([0, 0, 0, 70, 0, 0, 0, 0, 0, -70, 0, 0]),
    dist: new Float32Array([0, 1, 0, 1]),
  };
}
