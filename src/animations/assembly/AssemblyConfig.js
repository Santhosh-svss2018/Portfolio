/**
 * Shared configuration for Milestone 2:
 * Unified Developer Workstation & Coordinated 6-Group PC Assembly.
 *
 * Shared coordinate convention (after rotating case.glb by CASE_UNYAW_RAD around Y):
 *   +X = Front of the PC (3 stacked RGB intake fans)
 *   -X = Rear of the PC (exhaust fan, rear I/O, PSU rear)
 *   +Z = Tempered-glass viewing side (every part enters cleanly from +Z / off-frame edges)
 *   -Z = Motherboard tray / solid metal back panel
 *   +Y = Up (desk top surface is strictly y = 0.000)
 */

export const PC_MODELS = {
  case: '/models/pc/case.glb',
  psu: '/models/pc/psu.glb',
  storage: '/models/pc/storage.glb',
};

// Rotates case.glb so front fans align with +X and tempered-glass viewing side aligns with +Z
export const CASE_UNYAW_RAD = 0.574;
export const TARGET_CASE_HEIGHT = 2.35;

export const CASE_BOUNDS = {
  width: 2.156, // X
  height: 2.35, // Y
  depth: 1.262, // Z
  center: [0, 1.175, 0],
};

// Coordinated RGB theme (cyan -> blue -> purple)
export const RGB_PALETTE = {
  cyan: '#00d8ff',
  blue: '#3b82f6',
  purple: '#a855f7',
  off: '#0f172a',
};

// Exact installation offsets for standalone GLBs inside the axis-aligned PC-local frame.
// midOffset hovers cleanly outside the open +Z glass window so insertion is 100% collision-free.
export const STANDALONE_MOUNTS = {
  psu: {
    targetPos: [-0.56, 0.30, -0.06],
    targetSize: [0.76, 0.42, 0.78],
    startOffset: [-1.45, -0.06, 2.25],
    midOffset: [0, 0, 1.35],
    startRot: [0, 0.28, 0],
    targetRot: [0, Math.PI / 2, 0],
  },
  storage: {
    targetPos: [-0.28, 1.00, -0.252],
    targetSize: [0.42, 0.12, 0.015],
    startOffset: [1.35, 0.08, 2.15],
    midOffset: [0, 0, 1.35],
    startRot: [0.04, -0.28, 0.06],
    targetRot: [0, 0, 0],
  },
};

// Outer tempered-glass side panel closing the open +Z cabinet face (z = +0.625)
export const GLASS_PANEL_MOUNT = {
  width: 2.02,
  height: 2.14,
  thickness: 0.022,
  targetPos: [-0.02, 1.19, 0.625],
  startOffset: [0.65, 0.04, 2.25],
  midOffset: [0, 0, 1.15],
  startRot: [0, -0.1, 0],
};

// Dedicated cinematic CPU cooling fan assembly (reuses case.glb's Object_95 circular blade mesh!).
// Mounted flush directly over CPU Object_119 [-0.325, 1.810, -0.375] with zero RAM/GPU/AIO clipping.
export const CPU_FAN_MOUNT = {
  size: 0.45, // outer square housing width/height (clears RAM at x=-0.02 by 0.08u)
  depth: 0.095,
  bladeScale: 0.195, // Object_95 diameter 2.0 * 0.195 = 0.39 inside 0.45 frame
  targetPos: [-0.325, 1.81, -0.265],
  targetRot: [0, 0, 0],
  // Flight keyframes (strictly in front of monitor z=-0.35 and chassis z=+0.639)
  entryPos: [3.45, 2.06, 1.52], // off-screen right immediately before CPU finishes
  stagePos: [1.82, 1.98, 1.56], // right side, clearly detached & visible for startup
  arcPos: [0.68, 1.94, 1.92], // smooth camera-facing sweep right -> left
  preInsertPos: [-0.325, 1.81, 1.18], // aligned cleanly outside open +Z glass face
  preLockPos: [-0.325, 1.81, -0.225], // hovers 0.04u proud before locking click
  lockOverPos: [-0.325, 1.81, -0.273], // crisp mechanical seat compression
  entryRot: [0.1, -0.52, 0.16],
  stageRot: [0.07, -0.42, 0.12],
  arcRot: [0.03, -0.16, 0.04],
  // Monotonic blade rotation targets (rad) for deterministic scrubbing & realistic speed
  spinRateRadPerSec: 16.5,
};

// Synchronized CPU fan animation & sound timestamps inside the existing 13.2s master timeline
export const CPU_FAN_TIMING = {
  enterStart: 3.22, // CPU finishes seating at 3.20s
  enterEnd: 3.55,
  startupStart: 3.32, // Blades begin accelerating as fan arrives on right
  travelStart: 3.92, // Right-to-left sweep with subtle camera-facing arc
  travelEnd: 4.92,
  alignStart: 4.92, // Smooth rotation & straight inward insertion along -Z
  alignSound: 5.08, // Slight offset from coolerInstall (4.95s) so clicks stay distinct
  insertEnd: 5.58,
  lockStart: 5.58, // Crisp mechanical seat + micro settle
  lockPeak: 5.71, // Exact locking click/clunk timestamp
  lockEnd: 5.88,
  humEnd: 8.15, // Gently tapers into existing PC fanSpinUp (7.60s) with zero harsh overlap
};

/**
 * 6 Coordinated Overlapping Hardware Assembly Groups:
 * Each internal part glides from a readable separated start position to midOffset
 * right outside the open +Z glass face, then inserts straight inward along -Z (zero frame clipping!).
 */
export const ASSEMBLY_STEPS = [
  // Group 1 — Chassis positioning
  {
    id: 'chassis',
    group: 1,
    label: 'PC Cabinet',
    start: 1.55,
    duration: 0.6,
    ease: 'power2.out',
    offset: [0, 0, 0],
    meshes: ['Object_4'],
    alwaysVisible: true,
  },

  // Group 2 — Motherboard + CPU
  {
    id: 'motherboard',
    group: 2,
    label: 'Motherboard',
    start: 2.15,
    duration: 0.85,
    ease: 'power2.out',
    offset: [-1.45, 0.18, 2.35],
    midOffset: [0, 0, 1.45],
    rotOffset: [-0.04, -0.16, 0],
    meshes: ['Object_13', 'Object_31'],
  },
  {
    id: 'cpu',
    group: 2,
    label: 'CPU Processor',
    start: 2.48,
    duration: 0.72,
    ease: 'power2.out',
    offset: [-0.45, 0.85, 2.15],
    midOffset: [0, 0, 1.35],
    rotOffset: [0.06, 0.16, 0.08],
    meshes: ['Object_119'],
  },

  // Group 3 — RAM + NVMe SSD
  {
    id: 'ram',
    group: 3,
    label: 'DDR RAM Modules',
    start: 3.15,
    duration: 0.72,
    ease: 'power2.out',
    offset: [1.35, 0.42, 2.15],
    midOffset: [0, 0, 1.35],
    rotOffset: [0, 0.18, -0.05],
    meshes: ['Object_108', 'Object_110'],
  },
  {
    id: 'storage',
    group: 3,
    label: 'NVMe SSD Storage',
    start: 3.4,
    duration: 0.7,
    ease: 'power2.out',
    standalone: 'storage',
  },

  // Group 4 — GPU + PSU
  {
    id: 'gpu',
    group: 4,
    label: 'RTX Graphics Card',
    start: 4.0,
    duration: 0.95,
    ease: 'power2.out',
    offset: [-1.55, 0.06, 2.45],
    midOffset: [0, 0, 1.45],
    rotOffset: [0.03, -0.12, 0],
    meshes: ['Object_121', 'Object_123', 'Object_124', 'Object_129', 'Object_15'],
  },
  {
    id: 'psu',
    group: 4,
    label: 'Power Supply (PSU)',
    start: 4.3,
    duration: 0.85,
    ease: 'power2.out',
    standalone: 'psu',
  },

  // Group 5 — CPU Cooler + Cooling Fans
  {
    id: 'cooler',
    group: 5,
    label: 'CPU Cooler & RGB Loop',
    start: 4.95,
    duration: 0.8,
    ease: 'power2.out',
    offset: [0.0, 0.92, 2.25],
    midOffset: [0, 0, 1.35],
    rotOffset: [-0.08, 0.06, 0],
    meshes: ['Object_16'],
  },
  {
    id: 'fansFront',
    group: 5,
    label: 'Front Cooling Fans',
    start: 5.22,
    duration: 0.72,
    ease: 'power3.out',
    offset: [1.55, 0.0, 0.0],
    nodes: ['fan_48', 'fan2_46', 'fan3_47'],
  },
  {
    id: 'fanRear',
    group: 5,
    label: 'Rear Exhaust Fan',
    start: 5.38,
    duration: 0.68,
    ease: 'power3.out',
    offset: [-1.45, 0.0, 0.0],
    nodes: ['fan4_45'],
  },

  // Group 6 — Tempered Glass closure
  {
    id: 'glass',
    group: 6,
    label: 'Tempered Glass Panel',
    start: 6.05,
    duration: 0.86,
    ease: 'power2.inOut',
    standalone: 'glass',
  },
];

// Sleek widescreen workstation monitor (preserved position & orientation for seamless transition)
export const STUDIO_MONITOR = {
  position: [2.85, 0, -0.35],
  rotationY: -0.34,
  screenWidth: 2.56,
  screenHeight: 1.44,
  screenCenterY: 1.32,
  bezelThickness: 0.05,
  panelDepth: 0.075,
};

// Master timeline markers (seconds) — tighter, unified commercial pacing (13.2s total)
export const TIMELINE_MARKERS = {
  darkStartEnd: 0.25,
  approachEnd: 2.4,
  assemblyEnd: 6.91,
  powerOnHoldEnd: 7.2,
  powerOnStart: 7.2,
  powerOnEnd: 9.0,
  heroHoldEnd: 11.2,
  monitorStart: 11.2,
  monitorEnd: 13.2,
  totalDuration: 13.2,
};

export const PHASE_LABELS = [
  { at: 0, text: 'Entering Workspace' },
  { at: 1.0, text: 'Workstation Reveal' },
  { at: 2.15, text: 'Motherboard & CPU' },
  { at: 3.15, text: 'RAM & NVMe Storage' },
  { at: 4.0, text: 'GPU & Power Supply' },
  { at: 4.95, text: 'Cooler & Cooling Fans' },
  { at: 6.05, text: 'Sealing Tempered Glass' },
  { at: 6.91, text: 'Assembly Complete' },
  { at: 7.2, text: 'Power-On · RGB & Desk Glow' },
  { at: 9.0, text: 'Developer Workstation Hero' },
  { at: 11.2, text: 'Entering Portfolio' },
];
