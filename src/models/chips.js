// David's Chip Lab models: a journey from a wafer on the tester down to a single transistor.
// Shapes are simplified and not to scale, so every part is big enough to see and point at.
import { line, polyline, quad, box, boxSurface, boxEdges, cylinder, ring, disc, tube, revolve, TAU } from '../lib/sampling.js';
import { linspace } from '../lib/vec.js';
import { dots, sphere, vessel } from '../lib/shapes.js';

const C = {
  copper: [1.0, 0.5, 0.2], gold: [1.0, 0.8, 0.25], silicon: [0.4, 0.5, 0.95], steel: [0.55, 0.68, 0.95],
  green: [0.3, 1.0, 0.45], red: [1.0, 0.2, 0.2], board: [0.1, 0.8, 0.55], mold: [0.5, 0.55, 0.7],
  cyan: [0.3, 0.88, 1.0], violet: [0.68, 0.42, 1.0], pink: [1.0, 0.42, 0.75], white: [0.92, 0.95, 1.0], amber: [1.0, 0.62, 0.2],
};
/** A named part: where it flies when the model opens, and what it does. */
const part = (label, color, offset, stage, parts, info) => ({ label, color, offset, stage, parts, info });
const slab = (y, w, d, density) => quad([-w / 2, y, -d / 2], [w / 2, y, -d / 2], [w / 2, y, d / 2], [-w / 2, y, d / 2], density);
const rect = (x, y, z, w, d, density) => quad([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], density);
const outline = (x, y, z, w, d, density) => polyline([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], 0, density, true);

// ============================================================ 1. WAFER SORT
function waferSort() {
  const R = 150, P = 23, good = [], bad = [], test = [];
  const BAD = new Set(['-4,2', '3,-4', '4,3', '-2,-4', '1,5', '5,-1', '-5,-2']);
  for (let i = -6; i <= 6; i++) for (let k = -6; k <= 6; k++) {
    const x = i * P, z = k * P;
    if (Math.hypot(Math.abs(x) + P / 2, Math.abs(z) + P / 2) > R - 4) continue;
    const list = !i && !k ? test : BAD.has(`${i},${k}`) ? bad : good, d = list === good ? 0.22 : 0.9;
    list.push(rect(x, 1, z, 19, 19, d), outline(x, 1, z, 19, 19, 2.4));
  }
  const wafer = [disc([0, 0, 0], 0, R, [0, 1, 0], 0.1, (x, y, z) => !(Math.abs(x) < 6 && z > R - 9)), ring([0, 0, 0], R, { density: 9 }), ring([0, -3, 0], R, { density: 5 })];
  const chuck = [cylinder([0, -24, 0], 156, 16, { density: 0.16, cap: true }), ring([0, -8, 0], 156, { density: 5 }), ring([0, -24, 0], 156, { density: 5 })];
  for (const r of [35, 70, 105, 135]) chuck.push(ring([0, -7.5, 0], r, { density: 2.5 }));
  chuck.push(cylinder([0, -60, 0], 40, 36, { density: 0.3 }), ring([0, -60, 0], 40, { density: 5 }));
  const needles = [], N = 10;
  for (let s = 0; s < 4; s++) for (let i = 0; i < N; i++) {
    const a = (s * Math.PI) / 2, t = (i - (N - 1) / 2);
    const turn = (u, v) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
    const [x0, z0] = turn(46, t * 8), [x1, z1] = turn(13, t * 1.9), [x2, z2] = turn(8.5, t * 1.7);
    needles.push(line([x0, 46, z0], [x1, 13, z1], 0.25, 5), line([x1, 13, z1], [x2, 2, z2], 0.15, 7));
  }
  const card = [];
  for (const y of [48, 54]) card.push(disc([0, y, 0], 42, 120, [0, 1, 0], 0.22), ring([0, y, 0], 42, { density: 6 }), ring([0, y, 0], 120, { density: 6 }));
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; card.push(line([48 * Math.cos(a), 54.5, 48 * Math.sin(a)], [108 * Math.cos(a + 0.12), 54.5, 108 * Math.sin(a + 0.12)], 0, 2.2)); }
  const pins = [];
  for (const r of [98, 108]) for (let i = 0; i < 56; i++) { const a = (i / 56) * TAU; pins.push(line([r * Math.cos(a), 56, r * Math.sin(a)], [r * Math.cos(a), 74, r * Math.sin(a)], 0.4, 3)); }
  const head = [cylinder([0, 76, 0], 118, 44, { density: 0.14, cap: true }), ring([0, 76, 0], 118, { density: 6 }), ring([0, 120, 0], 118, { density: 6 })];
  for (let i = -3; i <= 3; i++) head.push(boxEdges([0, 121, i * 24], [Math.sqrt(105 ** 2 - (i * 24) ** 2) * 2 - 20, 3, 12], 0, 1.6));
  return [
    part('Test head', C.steel, [0, 190, 0], 0, head, 'sends test signals and reads the answers'),
    part('Pogo pins', C.gold, [0, 140, 0], 0.05, pins, 'springy pins that link tester and probe card'),
    part('Probe card', C.board, [0, 85, 0], 0.1, card, 'a custom board made to match one chip design'),
    part('Probe needles', C.white, [0, 45, 0], 0.15, needles, 'touch the tiny pads on one die at a time'),
    part('Die under test', C.amber, [0, 16, 0], 0.2, test, 'the die being measured right now'),
    part('Good dies', C.green, [0, 0, 0], 0.2, good, 'passed every test, so they get packaged'),
    part('Failed dies', C.red, [0, 30, 0], 0.2, bad, 'marked as fails and never packaged'),
    part('Silicon wafer', C.silicon, [0, -32, 0], 0.15, wafer, 'the notch shows which way round it sits'),
    part('Wafer chuck', C.mold, [0, -100, 0], 0.05, chuck, 'holds the wafer flat and moves die to die'),
  ];
}

// ============================================================ 2. CHIP PACKAGE (quad flat package)
function chipPackage() {
  const W = 100, PINS = 12, leads = [], wires = [], pads = [];
  for (let s = 0; s < 4; s++) for (let i = 0; i < PINS; i++) {
    const a = (s * Math.PI) / 2, t = i - (PINS - 1) / 2;
    const at = (u, y, v) => [u * Math.cos(a) - v * Math.sin(a), y, u * Math.sin(a) + v * Math.cos(a)];
    const out = [at(27, 0, t * 4), at(40, 0, t * 6.8), at(56, 0, t * 6.8), at(60, -9, t * 6.8), at(69, -9, t * 6.8)];
    for (let k = 0; k + 1 < out.length; k++) leads.push(tube(out[k], out[k + 1], 1.3, 1.3, 1.1));
    wires.push(vessel([at(15, 6.5, t * 2.4), at(18, 12, t * 2.8), at(24, 9, t * 3.5), at(29, 1.5, t * 4.2)], 0.35, 0.35, 3.2, 6));
    pads.push(rect(...at(15, 6.4, t * 2.4), 1.7, 1.7, 9));
  }
  const top = [boxSurface([0, 12, 0], [W, 12, W], 0.3), boxEdges([0, 12, 0], [W, 12, W], 0, 4), disc([-38, 18.2, -38], 0, 4, [0, 1, 0], 4)];
  for (let i = 0; i < 3; i++) top.push(line([-18, 18.3, -8 + i * 9], [22 - i * 8, 18.3, -8 + i * 9], 0.5, 6));
  const bottom = [boxSurface([0, -6, 0], [W, 9, W], 0.28, null, true, false), boxEdges([0, -6, 0], [W, 9, W], 0, 4)];
  const die = [boxSurface([0, 4.5, 0], [35, 3.5, 35], 0.9), boxEdges([0, 4.5, 0], [35, 3.5, 35], 0, 6)];
  for (const [x, z, w, d] of [[-6, -6, 13, 13], [7, -7, 9, 11], [-6, 7, 13, 9], [7, 6, 9, 11]]) {
    die.push(outline(x, 6.5, z, w, d, 6));
    for (let k = 1; k < 5; k++) die.push(line([x - w / 2, 6.5, z - d / 2 + (k * d) / 5], [x + w / 2, 6.5, z - d / 2 + (k * d) / 5], 0, 3.2));
  }
  return [
    part('Plastic cover', C.mold, [0, 105, 0], 0, top, 'protects the chip; the dot marks pin 1'),
    part('Bond wires', C.gold, [0, 62, 0], 0.1, wires, 'thinner than a hair, they carry every signal'),
    part('Bond pads', C.amber, [0, 46, 0], 0.15, pads, 'where wires land, and where probes touch'),
    part('Silicon die', C.cyan, [0, 30, 0], 0.15, die, 'the actual chip: all the circuits are here'),
    part('Die attach', C.pink, [0, 8, 0], 0.15, [slab(2.2, 37, 37, 1.1), outline(0, 2.2, 0, 37, 37, 5)], 'glue that also carries heat away'),
    part('Die pad', C.silicon, [0, -14, 0], 0.1, [box([0, 0, 0], [44, 2, 44], 0.7, 5)], 'metal plate that supports the die'),
    part('Lead frame', C.copper, [0, -40, 0], 0.05, leads, 'metal legs that get soldered to a board'),
    part('Plastic base', C.mold, [0, -82, 0], 0, bottom, 'the lower half of the moulded body'),
  ];
}

// ============================================================ 3. INSIDE THE DIE (metal stack)
function dieLayers() {
  const W = 100;
  const wiresX = (y, n, w, h, d) => linspace(-44, 44, n).map((z) => box([0, y, z], [W, h, w], d, 2.5));
  const wiresZ = (y, n, w, h, d) => linspace(-44, 44, n).map((x) => box([x, y, 0], [w, h, W], d, 2.5));
  const posts = (y, h, n, r, d, skip = 2) => {
    const out = [], g = linspace(-44, 44, n);
    g.forEach((x, i) => g.forEach((z, k) => { if ((i + k * 2) % skip === 0) out.push(tube([x, y, z], [x, y + h, z], r, r, d)); }));
    return out;
  };
  const base = [boxSurface([0, -9, 0], [W, 16, W], 0.26, null, true), boxEdges([0, -9, 0], [W, 16, W], 0, 4)];
  const gates = [];
  for (const z of linspace(-42, 42, 7)) for (const x of linspace(-42, 42, 9)) gates.push(box([x, 2, z], [2.6, 5, 9], 1.1, 2.5), rect(x, -0.6, z, 8, 7, 0.8));
  const glass = [boxSurface([0, 63, 0], [W, 5, W], 0.18), boxEdges([0, 63, 0], [W, 5, W], 0, 4)];
  const bumps = [];
  for (const x of [-33, -11, 11, 33]) for (const z of [-33, -11, 11, 33]) bumps.push(sphere([x, 73, z], 7, 0.75));
  return [
    part('Solder bumps', C.white, [0, 190, 0], 0, bumps, 'connect the die to the outside world'),
    part('Glass coating', C.cyan, [0, 148, 0], 0.03, glass, 'seals out water and scratches'),
    part('Power wires', C.copper, [0, 112, 0], 0.06, wiresX(54, 5, 11, 8, 0.4), 'thick top metal that feeds the whole chip'),
    part('Upper vias', C.amber, [0, 84, 0], 0.09, posts(41, 9, 5, 1.9, 1), 'vertical links between metal layers'),
    part('Long wires', C.pink, [0, 56, 0], 0.12, wiresZ(37, 9, 5, 5, 0.5), 'run the other way, so signals can cross'),
    part('Lower vias', C.gold, [0, 34, 0], 0.15, posts(24, 10, 9, 1.1, 1.1), 'tiny posts joining one layer to the next'),
    part('Short wires', C.violet, [0, 10, 0], 0.18, wiresX(21, 14, 2.8, 4, 0.7), 'join nearby transistors into logic gates'),
    part('Contacts', C.steel, [0, -10, 0], 0.18, posts(6, 13, 9, 0.9, 1.3), 'metal plugs that touch the transistors'),
    part('Transistors', C.green, [0, -32, 0], 0.15, gates, 'billions of switches on a modern chip'),
    part('Silicon base', C.silicon, [0, -62, 0], 0.08, base, 'the crystal that everything is built on'),
  ];
}

// ============================================================ 4. ONE TRANSISTOR (planar NMOS)
function transistor() {
  const D = 62;
  const well = (x) => [boxSurface([x, -7, 0], [32, 13, D], 0.75, null, true), boxEdges([x, -7, 0], [32, 13, D], 0, 4)];
  const plug = (x, y) => linspace(-18, 18, 3).map((z) => cylinder([x, y, z], 3, 22, { density: 1.2, cap: true }));
  const body = [boxSurface([0, -24, 0], [130, 46, D + 8], 0.2, null, true, false), boxEdges([0, -24, 0], [130, 46, D + 8], 0, 4)];
  const trench = [-1, 1].flatMap((s) => box([s * 57, -9, 0], [14, 20, D + 8], 0.35, 3));
  const gate = [box([0, 14, 0], [26, 22, D], 0.8, 5)];
  const spacer = [-1, 1].map((s) => [box([s * 16, 11, 0], [5, 17, D], 0.7, 4)]);
  const flow = linspace(-13, 13, 9).flatMap((x) => linspace(-26, 26, 10).map((z) => [x, -2.2, z]));
  return [
    part('Metal wires', C.copper, [0, 108, 0], 0, [-33, 0, 33].map((x) => box([x, 51, 0], [15, 6, D], 0.6, 4)), 'carry signals to and from the switch'),
    part('Contacts', C.steel, [0, 78, 0], 0.05, [plug(-33, 1), plug(33, 1), plug(0, 26)], 'plugs that join the wires to the switch'),
    part('Gate', C.red, [0, 48, 0], 0.1, gate, 'the control: voltage here turns it on'),
    part('Spacers', C.mold, [0, 26, 0], 0.12, spacer, 'keep the gate apart from source and drain'),
    part('Gate oxide', C.white, [0, 18, 0], 0.15, [box([0, 1, 0], [26, 1.6, D], 1.3, 6)], 'an insulator only a few atoms thick'),
    part('Channel', C.gold, [0, 0, 0], 0.2, [dots(flow, 0.9, 3)], 'electrons flow here when the gate is on'),
    part('Source', C.cyan, [-48, -8, 0], 0.15, well(-33), 'where the electrons come from'),
    part('Drain', C.violet, [48, -8, 0], 0.15, well(33), 'where the electrons go'),
    part('Isolation trench', C.amber, [0, -34, 0], 0.1, trench, 'stops current leaking to the neighbours'),
    part('Silicon body', C.silicon, [0, -62, 0], 0.05, body, 'p-type silicon that holds it all'),
  ];
}

export const CHIPS = [
  { name: 'Wafer Sort', groups: waferSort, color: [0.35, 1.0, 0.55], tilt: 24, viewYaw: 0.5, fact: 'Every die is tested before it becomes a chip' },
  { name: 'Chip Package', groups: chipPackage, color: [1.0, 0.75, 0.3], tilt: 24, viewYaw: 0.6, fact: 'What is hiding inside the black square' },
  { name: 'Inside the Die', groups: dieLayers, color: [0.95, 0.5, 0.75], tilt: 18, viewYaw: 0.6, fact: 'Layers of tiny wires above the transistors' },
  { name: 'Transistor', groups: transistor, color: [0.4, 0.85, 1.0], tilt: 18, viewYaw: 0.5, fact: 'One switch: the 1s and 0s start here' },
];
