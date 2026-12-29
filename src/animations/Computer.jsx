import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ACTIVE_PC_MODEL } from './assets/modelManifest.js';

const TARGET_HEIGHT = 2.35;

// Coordinated workstation ARGB palette: cyber cyan -> sapphire blue -> royal violet
const RGB_STOP_1 = new THREE.Color('#00d8ff');
const RGB_STOP_2 = new THREE.Color('#3b82f6');
const RGB_STOP_3 = new THREE.Color('#a855f7');
const RGB_OFF = new THREE.Color('#0f172a');

// Tuned PBR overrides preserving original textures while restoring realistic specular response
// (glTF defaults omitted metallicFactor/roughnessFactor to 1.0, darkening interior parts).
const HARDWARE_MATERIAL_TUNING = {
  anakart: { metalness: 0.25, roughness: 0.5, envMapIntensity: 1.5 },
  gpu_b_plate: { metalness: 0.74, roughness: 0.3, envMapIntensity: 1.75 },
  gpu_pcb_f: { metalness: 0.22, roughness: 0.52, envMapIntensity: 1.4 },
  gpu_pcb_r: { metalness: 0.22, roughness: 0.52, envMapIntensity: 1.4 },
  gpu_fan_block: { metalness: 0.34, roughness: 0.4, envMapIntensity: 1.6 },
  msi_logo: { metalness: 0.15, roughness: 0.32, envMapIntensity: 1.45 },
  material_13: { metalness: 0.38, roughness: 0.38, envMapIntensity: 1.55 },
  rametal: { metalness: 0.8, roughness: 0.24, envMapIntensity: 1.85 },
  'Material.003': { metalness: 0.28, roughness: 0.36, envMapIntensity: 1.5 },
  PaletteMaterial001: { envMapIntensity: 1.85 },
};

function sampleRgbPalette(phase, out) {
  // phase in [0, 1) cycles smoothly through stop1 -> stop2 -> stop3 -> stop1
  const scaled = (phase % 1) * 3;
  if (scaled < 1) {
    return out.copy(RGB_STOP_1).lerp(RGB_STOP_2, scaled);
  }
  if (scaled < 2) {
    return out.copy(RGB_STOP_2).lerp(RGB_STOP_3, scaled - 1);
  }
  return out.copy(RGB_STOP_3).lerp(RGB_STOP_1, scaled - 2);
}

export default function Computer({
  rgbEnabled = true,
  reducedMotion = false,
  onInspectReady,
}) {
  const groupRef = useRef(null);
  const rgbGroupsRef = useRef({ fans: [], strips: [] });
  const fanColor = useMemo(() => new THREE.Color(), []);
  const stripColor = useMemo(() => new THREE.Color(), []);

  // useDraco=false avoids unnecessary external Draco CDN requests; useMeshopt=true decodes case.glb
  const { scene, animations } = useGLTF(ACTIVE_PC_MODEL.url, false, true);
  const { actions } = useAnimations(animations, groupRef);

  const { normalizedScale, offsetY, offsetX, offsetZ, clonedMaterials, rgbGroups } =
    useMemo(() => {
      const box = new THREE.Box3().setFromObject(scene);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const safeHeight = size.y > 0.001 ? size.y : 1;
      const scale = TARGET_HEIGHT / safeHeight;

      const createdMaterials = [];
      const fanMats = [];
      const stripMats = [];
      let fanCounter = 0;

      scene.traverse((child) => {
        if (!child.isMesh) return;

        const mat = child.material;
        const matName = mat?.name || '';

        if (matName === 'PaletteMaterial002') {
          // Smoked tempered glass: clearly identifiable glass sheen + edge highlights while keeping internals crisp
          const glassMat = new THREE.MeshPhysicalMaterial({
            name: 'TemperedGlassPhysical',
            color: new THREE.Color('#1a2538'),
            transparent: true,
            opacity: 0.25,
            roughness: 0.04,
            metalness: 0.18,
            ior: 1.52,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            reflectivity: 0.95,
            envMapIntensity: 2.2,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          child.material = glassMat;
          child.castShadow = false;
          child.receiveShadow = false;
          child.renderOrder = 3;
          createdMaterials.push(glassMat);
        } else if (matName === 'PaletteMaterial003') {
          // Separate cloned RGB material per fan/strip for subtle coordinated ARGB phase offset
          const rgbMat = mat.clone();
          rgbMat.emissive = RGB_STOP_1.clone();
          rgbMat.emissiveIntensity = 1.55;
          rgbMat.toneMapped = true;
          createdMaterials.push(rgbMat);

          const isFanMesh =
            child.name === 'Object_143' ||
            child.name === 'Object_145' ||
            child.name === 'Object_147' ||
            child.name === 'Object_149';

          if (isFanMesh) {
            fanMats.push({ mat: rgbMat, phaseOffset: fanCounter * 0.08 });
            fanCounter += 1;
          } else {
            stripMats.push(rgbMat);
          }

          child.material = rgbMat;
          child.castShadow = false;
          child.receiveShadow = false;
        } else {
          // Preserve authentic black cabinet finish and hardware textures with refined specular response
          const nextMat = mat.clone();
          const tuning = HARDWARE_MATERIAL_TUNING[matName];
          if (tuning) {
            if (tuning.metalness !== undefined && 'metalness' in nextMat) {
              nextMat.metalness = tuning.metalness;
            }
            if (tuning.roughness !== undefined && 'roughness' in nextMat) {
              nextMat.roughness = tuning.roughness;
            }
            if (tuning.envMapIntensity !== undefined && 'envMapIntensity' in nextMat) {
              nextMat.envMapIntensity = tuning.envMapIntensity;
            }
          } else if ('envMapIntensity' in nextMat) {
            nextMat.envMapIntensity = 1.45;
          }
          child.material = nextMat;
          child.castShadow = true;
          child.receiveShadow = true;
          createdMaterials.push(nextMat);
        }
      });

      return {
        normalizedScale: scale,
        offsetX: -center.x * scale,
        offsetY: -box.min.y * scale,
        offsetZ: -center.z * scale,
        clonedMaterials: createdMaterials,
        rgbGroups: { fans: fanMats, strips: stripMats },
      };
    }, [scene]);

  useEffect(() => {
    rgbGroupsRef.current = rgbGroups;

    if (onInspectReady) {
      const names = [];
      scene.traverse((obj) => {
        if (obj.name) names.push(obj.name);
      });
      onInspectReady({
        nodeCount: names.length,
        animations: animations.map((a) => a.name),
      });
    }

    return () => {
      clonedMaterials.forEach((m) => m.dispose());
    };
  }, [clonedMaterials, rgbGroups, scene, animations, onInspectReady]);

  // Play the GLB's built-in rotating fan animation (paused when reduced motion is preferred)
  useEffect(() => {
    const action = actions?.Animation || Object.values(actions || {})[0];
    if (!action) return;

    action.reset();
    if (reducedMotion) {
      action.paused = true;
      action.play();
    } else {
      action.paused = false;
      action.setEffectiveTimeScale(1.3);
      action.play();
    }

    return () => {
      action.stop();
    };
  }, [actions, reducedMotion]);

  // Coordinated ARGB hue cycling across cooling fans and internal lighting strips
  useFrame(({ clock }) => {
    const { fans, strips } = rgbGroupsRef.current;
    if (!fans.length && !strips.length) return;

    if (!rgbEnabled) {
      for (const entry of fans) {
        entry.mat.emissive.copy(RGB_OFF);
        entry.mat.emissiveIntensity = 0;
      }
      for (const mat of strips) {
        mat.emissive.copy(RGB_OFF);
        mat.emissiveIntensity = 0;
      }
      return;
    }

    const basePhase = reducedMotion ? 0.08 : (clock.getElapsedTime() * 0.065) % 1;

    for (const entry of fans) {
      sampleRgbPalette((basePhase + entry.phaseOffset) % 1, fanColor);
      entry.mat.emissive.copy(fanColor);
      entry.mat.emissiveIntensity = 1.55;
    }

    sampleRgbPalette((basePhase + 0.14) % 1, stripColor);
    for (const mat of strips) {
      mat.emissive.copy(stripColor);
      mat.emissiveIntensity = 1.4;
    }
  });

  return (
    <group ref={groupRef} name="glass-cabinet-pc-root">
      <primitive
        object={scene}
        scale={normalizedScale}
        position={[offsetX, offsetY, offsetZ]}
      />
    </group>
  );
}

useGLTF.preload(ACTIVE_PC_MODEL.url, false, true);
