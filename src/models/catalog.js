// Everything that can be summoned, in display order, plus the builder that turns a model into GPU buffers:
//   target (xyz, normalized into the unit globe), offset (xyz explode vector + w stage), tint (rgb per particle).
import { CHIPS } from './chips.js';
import { makeRng } from '../lib/rng.js';
import { flatten, allocate, shuffleIndex, normalize } from '../lib/sampling.js';

export const CATALOG = CHIPS.map((c) => ({ ...c, kind: 'machine', category: 'From wafer to transistor' }));

export const isMachine = (i) => CATALOG[i]?.kind === 'machine';

const FIT_RADIUS = 0.98;   // the fully exploded view is scaled to fit this radius (globe = 1.0)

/** Build model `index` with exactly n particles. Deterministic for a given (index, n, seed). */
export function buildModel(index, n, seed = 0) {
  const def = CATALOG[index];
  const rng = makeRng(seed + index * 7919 + 1);
  const t0 = performance.now();
  const offset = new Float32Array(n * 4);
  const tint = new Float32Array(n * 3);

  const groups = def.groups();
  const prims = [], owner = [];
  groups.forEach((g, gi) => { for (const p of flatten(g.parts)) { prims.push(p); owner.push(gi); } });
  const counts = allocate(prims.map((p) => p.weight), n);
  const tmp = new Float64Array(n * 3), gidx = new Uint16Array(n);
  let off = 0;
  prims.forEach((p, i) => { p.sample(counts[i], rng, tmp, off); gidx.fill(owner[i], off, off + counts[i]); off += counts[i]; });

  const perm = shuffleIndex(n, rng);
  const target = new Float32Array(n * 3), group = new Uint16Array(n);
  for (let i = 0; i < n; i++) {
    const s = perm[i];
    target[i * 3] = tmp[s * 3]; target[i * 3 + 1] = tmp[s * 3 + 1]; target[i * 3 + 2] = tmp[s * 3 + 2];
    group[i] = gidx[s];
  }
  const { scale } = normalize(target);

  // per-particle explode offset + stage + colour; per-group centroid (for the part labels)
  const gs = groups.map(() => ({ sum: [0, 0, 0], count: 0 }));
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++) {
    const g = groups[group[i]], o = i * 4, j = i * 3;
    offset[o] = g.offset[0] * scale; offset[o + 1] = g.offset[1] * scale; offset[o + 2] = g.offset[2] * scale; offset[o + 3] = g.stage;
    tint[j] = g.color[0]; tint[j + 1] = g.color[1]; tint[j + 2] = g.color[2];
    const st = gs[group[i]];
    for (let k = 0; k < 3; k++) {
      st.sum[k] += target[j + k];
      const e = target[j + k] + offset[o + k];
      if (e < lo[k]) lo[k] = e;
      if (e > hi[k]) hi[k] = e;
    }
    st.count++;
  }
  // fully exploded cloud: recentre on its bounding box and shrink it to fit the view
  const exCenter = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  let r2 = 0;
  for (let i = 0; i < n; i++) {
    const j = i * 3, o = i * 4;
    const x = target[j] + offset[o] - exCenter[0], y = target[j + 1] + offset[o + 1] - exCenter[1], z = target[j + 2] + offset[o + 2] - exCenter[2];
    r2 = Math.max(r2, x * x + y * y + z * z);
  }
  const fitScale = Math.min(1, FIT_RADIUS / Math.sqrt(r2));
  const labels = [], labelOf = new Array(groups.length).fill(-1);
  groups.forEach((g, gi) => {
    if (g.showLabel === false || gs[gi].count === 0) return;
    const c = gs[gi].count;
    labelOf[gi] = labels.length;
    labels.push({ label: g.label, info: g.info || '', color: g.color, count: c, stage: g.stage,
      centroid: gs[gi].sum.map((v) => v / c), offset: g.offset.map((v) => v * scale) });
  });
  // unlabelled mirror halves ("Frontal lobe (L)", "Door (L)" ...) are picked/highlighted together with their labelled twin
  groups.forEach((g, gi) => { if (labelOf[gi] < 0) labelOf[gi] = twinLabel(g, labels); });
  const pick = new Float32Array(n);
  for (let i = 0; i < n; i++) pick[i] = labelOf[group[i]];
  return { index, def, n, target, offset, tint, pick, labels, groups: groups.map((g) => g.label), group, fitScale, exCenter, ms: performance.now() - t0 };
}

const SUFFIX = / \((L|R|back|lower|upper|left|right)\)$/i;
/** Index of the labelled group a hidden group belongs to: same base name, else same colour and first 4 letters. */
export function twinLabel(g, labels) {
  const base = g.label.replace(SUFFIX, '');
  let i = labels.findIndex((l) => l.label === base);
  if (i < 0) i = labels.findIndex((l) => l.color.every((c, k) => c === g.color[k]) && l.label.slice(0, 4).toLowerCase() === base.slice(0, 4).toLowerCase());
  return i;
}
