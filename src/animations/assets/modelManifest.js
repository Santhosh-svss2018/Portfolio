/**
 * Verified 3D PC model manifest and licensing metadata.
 * All source models were verified via the Sketchfab v3 API as CC Attribution (by)
 * and obtained in web-optimized GLB format (Meshopt + WebP 2K).
 *
 * Optimization source repository:
 *   https://github.com/stornibyte/quantum-3d-assets (armador/)
 */

export const ACTIVE_PC_MODEL = {
  id: 'gaming-pc-case',
  url: '/models/pc/case.glb',
  name: 'Gaming pc case',
  author: 'shig0',
  authorUrl: 'https://sketchfab.com/shig0',
  sourceUrl: 'https://sketchfab.com/3d-models/gaming-pc-case-5faa051ff3c944d29cde39d11c1c1e5e',
  license: 'CC Attribution (CC BY)',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  optimizedVia: 'https://github.com/stornibyte/quantum-3d-assets',
  fileSizeMB: 2.7,
  triangles: 89237,
  vertices: 111479,
  animations: ['Animation'],
  extensionsRequired: ['EXT_meshopt_compression', 'EXT_texture_webp', 'KHR_mesh_quantization'],
  parts: {
    chassis: { node: 'Object_4', mesh: 'Object_0', material: 'PaletteMaterial001' },
    glassPanels: { node: 'Object_15', mesh: 'Object_8', material: 'PaletteMaterial002' },
    rgbLighting: { node: 'Object_16', mesh: 'Object_9', material: 'PaletteMaterial003' },
    motherboard: { node: 'Object_13', mesh: 'Object_6', material: 'anakart' },
    gpuLogo: { node: 'Object_31', mesh: 'Object_17', material: 'msi_logo' },
    gpuBackplate: { node: 'Object_121', mesh: 'Object_78', material: 'gpu_b_plate' },
    gpuPcbFront: { node: 'Object_123', mesh: 'Object_80', material: 'gpu_pcb_f' },
    gpuPcbRear: { node: 'Object_124', mesh: 'Object_81', material: 'gpu_pcb_r' },
    gpuFanBlock: { node: 'Object_129', mesh: 'Object_86', material: 'gpu_fan_block' },
    ramBody: { node: 'Object_108', mesh: 'Object_68', material: 'material_13' },
    ramMetal: { node: 'Object_110', mesh: 'Object_70', material: 'rametal' },
    ramAccent: { node: 'Object_119', mesh: 'Object_77', material: 'Material.003' },
    fans: ['fan_48', 'fan2_46', 'fan3_47', 'fan4_45'],
  },
};

/**
 * Additional standalone CC-BY components verified for future assembly animation.
 * Downloaded to /public/models/pc/ for inspection; NOT mounted in the preview scene
 * to keep laptop/mobile frame rates smooth (~89k tris vs >1.5M combined).
 */
export const STANDALONE_PARTS_CATALOG = [
  {
    slot: 'mobo',
    url: '/models/pc/mobo.glb',
    name: 'Asus Strix B550-F Gaming Motherboard',
    author: 'MUSHROOM_BUILDS',
    sourceUrl: 'https://sketchfab.com/3d-models/asus-strix-b-550-f-gaming-motherboard-realistic-3eba5f45bed74fbeb2647de38047000f',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 8.28,
    triangles: 583847,
  },
  {
    slot: 'gpu',
    url: '/models/pc/gpu.glb',
    name: 'MSI GeForce RTX 3080 Gaming X Trio',
    author: 'M E U',
    sourceUrl: 'https://sketchfab.com/3d-models/msi-geforce-rtx-3080-gaming-x-trio-now-free-e5356746dcec48f9868164bb9674ab9a',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 0.7,
    triangles: 63034,
  },
  {
    slot: 'ram',
    url: '/models/pc/ram.glb',
    name: 'DDR5 RAM - Teamgroup T-Force Black',
    author: 'PolyDavid',
    sourceUrl: 'https://sketchfab.com/3d-models/ddr5-ram-teamgroup-t-force-black-268614943df3411bb6487a9601adc03f',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 2.28,
    triangles: 38955,
  },
  {
    slot: 'cooler',
    url: '/models/pc/cooler.glb',
    name: 'Corsair H150i Elite CPU Liquid Cooler',
    author: 'MajdyModels',
    sourceUrl: 'https://sketchfab.com/3d-models/corsair-h150i-elitie-cpu-liquid-cooler-faa8f55407404fd2870e35ab6a8f03bb',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 0.57,
    triangles: 85595,
  },
  {
    slot: 'cpu',
    url: '/models/pc/cpu.glb',
    name: 'Processor Intel Core i5-12400',
    author: 'ArtemMedvedev',
    sourceUrl: 'https://sketchfab.com/3d-models/processor-intel-core-i5-12400-cpu-cea1626ddf284761b0d6d045d4c4e67a',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 6.88,
    sketchfabFaces: 1044909,
  },
  {
    slot: 'psu',
    url: '/models/pc/psu.glb',
    name: 'M1000 inspired by Corsair HX1000',
    author: 'Igor.Jop',
    sourceUrl: 'https://sketchfab.com/3d-models/m1000-inspired-by-corsair-hx1000-free-6d122273398b446a876600401ba08b55',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 0.71,
    triangles: 10683,
  },
  {
    slot: 'storage',
    url: '/models/pc/storage.glb',
    name: 'Samsung 980 Pro NVMe 1TB',
    author: 'BlenderFace',
    sourceUrl: 'https://sketchfab.com/3d-models/samsung-980-pro-nvme-1tb-1f386c8d782d4b208717bc64474b98b3',
    license: 'CC Attribution (CC BY)',
    fileSizeMB: 0.35,
    triangles: 1359,
  },
];
