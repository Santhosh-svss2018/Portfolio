import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  ASSEMBLY_STEPS,
  CASE_UNYAW_RAD,
  CPU_FAN_MOUNT,
  GLASS_PANEL_MOUNT,
  PC_MODELS,
  RGB_PALETTE,
  STANDALONE_MOUNTS,
  TARGET_CASE_HEIGHT,
} from './AssemblyConfig.js';
import StudioMonitor from './StudioMonitor.jsx';
import WorkstationEnvironment from './WorkstationEnvironment.jsx';

const RGB_STOP_1 = new THREE.Color(RGB_PALETTE.cyan);
const RGB_STOP_2 = new THREE.Color(RGB_PALETTE.blue);
const RGB_STOP_3 = new THREE.Color(RGB_PALETTE.purple);
const RGB_OFF = new THREE.Color(RGB_PALETTE.off);

const HARDWARE_MATERIAL_TUNING = {
  anakart: { metalness: 0.25, roughness: 0.5, envMapIntensity: 1.55 },
  gpu_b_plate: { metalness: 0.74, roughness: 0.3, envMapIntensity: 1.75 },
  gpu_pcb_f: { metalness: 0.22, roughness: 0.52, envMapIntensity: 1.45 },
  gpu_pcb_r: { metalness: 0.22, roughness: 0.52, envMapIntensity: 1.45 },
  gpu_fan_block: { metalness: 0.34, roughness: 0.4, envMapIntensity: 1.65 },
  msi_logo: { metalness: 0.15, roughness: 0.32, envMapIntensity: 1.45 },
  material_13: { metalness: 0.38, roughness: 0.38, envMapIntensity: 1.55 },
  rametal: { metalness: 0.8, roughness: 0.24, envMapIntensity: 1.85 },
  'Material.003': { metalness: 0.28, roughness: 0.36, envMapIntensity: 1.5 },
  PaletteMaterial001: { envMapIntensity: 1.85 },
};

function sampleRgbPalette(phase, out) {
  const scaled = (((phase % 1) + 1) % 1) * 3;
  if (scaled < 1) return out.copy(RGB_STOP_1).lerp(RGB_STOP_2, scaled);
  if (scaled < 2) return out.copy(RGB_STOP_2).lerp(RGB_STOP_3, scaled - 1);
  return out.copy(RGB_STOP_3).lerp(RGB_STOP_1, scaled - 2);
}

function fitStandaloneBox(scene, targetSize) {
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const sx = targetSize[0] / Math.max(size.x, 0.0001);
  const sy = targetSize[1] / Math.max(size.y, 0.0001);
  const sz = targetSize[2] / Math.max(size.z, 0.0001);
  const uniform = Math.min(sx, sy, sz);

  return {
    scale: uniform,
    offset: [-center.x * uniform, -center.y * uniform, -center.z * uniform],
  };
}

const SCREEN_OFF_COLOR = new THREE.Color('#07090e');
const SCREEN_ON_COLOR = new THREE.Color('#ffffff');

export default function ComponentAssembly({
  registryRef,
  powerRef,
  cpuFanStateRef,
  rgbEnabled = true,
  reducedMotion = false,
  profile,
  onReady,
}) {
  const usePhysicalGlass = profile?.usePhysicalGlass ?? true;
  const enableMeshShadows = profile?.enableMeshShadows ?? true;
  const caseWrapRef = useRef(null);
  const caseAnimGroupRef = useRef(null);
  const psuGroupRef = useRef(null);
  const storageGroupRef = useRef(null);
  const glassGroupRef = useRef(null);
  const cpuFanGroupRef = useRef(null);
  const cpuFanBladesRef = useRef(null);
  const monitorGroupRef = useRef(null);
  const monitorScreenMatRef = useRef(null);
  const monitorLedMatRef = useRef(null);
  const monitorRearBarMatRef = useRef(null);
  const tempScreenColor = useMemo(() => new THREE.Color(), []);

  const fanColor = useMemo(() => new THREE.Color(), []);
  const stripColor = useMemo(() => new THREE.Color(), []);
  const rgbGroupsRef = useRef({ fans: [], strips: [] });
  const fanActionRef = useRef(null);
  const cpuFanExtraSpinRef = useRef(0);

  // Load verified CC-BY GLBs (Meshopt enabled, zero external Draco CDN requests)
  const caseGltf = useGLTF(PC_MODELS.case, false, true);
  const psuGltf = useGLTF(PC_MODELS.psu, false, true);
  const storageGltf = useGLTF(PC_MODELS.storage, false, true);

  const { actions } = useAnimations(caseGltf.animations, caseAnimGroupRef);

  // Normalize & align case.glb strictly so +X=Front fans, +Z=Tempered-glass side, y=0=Floor
  const caseData = useMemo(() => {
    const tempRot = new THREE.Euler(0, CASE_UNYAW_RAD, 0);
    const tempQuat = new THREE.Quaternion().setFromEuler(tempRot);

    caseGltf.scene.updateMatrixWorld(true);
    const rawBox = new THREE.Box3();
    const corner = new THREE.Vector3();

    caseGltf.scene.traverse((child) => {
      if (!child.isMesh || !child.geometry?.attributes?.position) return;
      child.geometry.computeBoundingBox();
      const b = child.geometry.boundingBox;
      if (!b) return;
      for (const x of [b.min.x, b.max.x]) {
        for (const y of [b.min.y, b.max.y]) {
          for (const z of [b.min.z, b.max.z]) {
            corner.set(x, y, z).applyMatrix4(child.matrixWorld).applyQuaternion(tempQuat);
            rawBox.expandByPoint(corner);
          }
        }
      }
    });

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    rawBox.getSize(size);
    rawBox.getCenter(center);

    const scale = TARGET_CASE_HEIGHT / Math.max(size.y, 0.001);
    const posOffset = [-center.x * scale, -rawBox.min.y * scale, -center.z * scale];

    const createdMaterials = [];
    const fanMats = [];
    const stripMats = [];
    let fanIndex = 0;

    caseGltf.scene.traverse((child) => {
      if (!child.isMesh) return;
      const mat = child.material;
      const matName = mat?.name || '';

      if (matName === 'PaletteMaterial002') {
        const glassMat = usePhysicalGlass
          ? new THREE.MeshPhysicalMaterial({
              name: 'GpuGlassPhysical',
              color: new THREE.Color('#1a2538'),
              transparent: true,
              opacity: 0.28,
              roughness: 0.05,
              metalness: 0.15,
              ior: 1.52,
              clearcoat: 1.0,
              clearcoatRoughness: 0.03,
              reflectivity: 0.92,
              envMapIntensity: 2.0,
              depthWrite: false,
              side: THREE.DoubleSide,
            })
          : new THREE.MeshStandardMaterial({
              name: 'GpuGlassMobile',
              color: new THREE.Color('#1a2538'),
              transparent: true,
              opacity: 0.28,
              roughness: 0.08,
              metalness: 0.42,
              envMapIntensity: 1.5,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
        child.material = glassMat;
        child.castShadow = false;
        child.receiveShadow = false;
        child.renderOrder = 3;
        createdMaterials.push(glassMat);
      } else if (matName === 'PaletteMaterial003') {
        const rgbMat = mat.clone();
        rgbMat.emissive = RGB_STOP_1.clone();
        rgbMat.emissiveIntensity = 0;
        rgbMat.toneMapped = true;
        createdMaterials.push(rgbMat);

        if (
          child.name === 'Object_143' ||
          child.name === 'Object_145' ||
          child.name === 'Object_147' ||
          child.name === 'Object_149'
        ) {
          fanMats.push({ mat: rgbMat, phaseOffset: fanIndex * 0.08 });
          fanIndex += 1;
        } else {
          stripMats.push(rgbMat);
        }

        child.material = rgbMat;
        child.castShadow = false;
        child.receiveShadow = false;
      } else {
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
        }
        child.material = nextMat;
        child.castShadow = enableMeshShadows;
        child.receiveShadow = enableMeshShadows;
        createdMaterials.push(nextMat);
      }
    });

    return {
      scale,
      posOffset,
      createdMaterials,
      fanMats,
      stripMats,
    };
  }, [caseGltf.scene, usePhysicalGlass, enableMeshShadows]);

  // Borrow the verified circular blade mesh geometry (Object_95) already loaded inside case.glb
  // so the dedicated CPU cooling fan adds 0 extra network bytes and 0 extra textures.
  const cpuFanAsset = useMemo(() => {
    const srcFan = caseGltf.scene.getObjectByName('Object_143');
    if (!srcFan?.geometry) return null;
    const mat = srcFan.material.clone();
    mat.emissive = RGB_STOP_1.clone();
    mat.emissiveIntensity = 0;
    mat.toneMapped = true;
    return { geometry: srcFan.geometry, material: mat };
  }, [caseGltf.scene]);

  useEffect(() => {
    return () => {
      cpuFanAsset?.material?.dispose();
    };
  }, [cpuFanAsset]);

  const psuFit = useMemo(() => {
    const fit = fitStandaloneBox(psuGltf.scene, STANDALONE_MOUNTS.psu.targetSize);
    const mats = [];
    psuGltf.scene.traverse((child) => {
      if (!child.isMesh) return;
      const m = child.material.clone();
      if ('metalness' in m) m.metalness = Math.min(m.metalness, 0.72);
      if ('roughness' in m) m.roughness = Math.max(m.roughness, 0.36);
      if ('envMapIntensity' in m) m.envMapIntensity = 1.45;
      child.material = m;
      child.castShadow = enableMeshShadows;
      child.receiveShadow = enableMeshShadows;
      mats.push(m);
    });
    return { ...fit, mats };
  }, [psuGltf.scene, enableMeshShadows]);

  const storageFit = useMemo(() => {
    const fit = fitStandaloneBox(storageGltf.scene, STANDALONE_MOUNTS.storage.targetSize);
    const mats = [];
    storageGltf.scene.traverse((child) => {
      if (!child.isMesh) return;
      const m = child.material.clone();
      if ('metalness' in m) m.metalness = 0.35;
      if ('roughness' in m) m.roughness = 0.42;
      if ('envMapIntensity' in m) m.envMapIntensity = 1.4;
      child.material = m;
      child.castShadow = false;
      child.receiveShadow = enableMeshShadows;
      mats.push(m);
    });
    return { ...fit, mats };
  }, [storageGltf.scene, enableMeshShadows]);

  // Register exact local-space flight offsets once transforms are mounted
  useLayoutEffect(() => {
    if (!caseWrapRef.current || !registryRef) return;
    caseWrapRef.current.updateMatrixWorld(true);

    const nodesByName = new Map();
    caseGltf.scene.traverse((obj) => {
      if (obj.name) nodesByName.set(obj.name, obj);
    });

    const entries = {};
    const parentQuat = new THREE.Quaternion();
    const parentScale = new THREE.Vector3();

    for (const step of ASSEMBLY_STEPS) {
      if (step.standalone === 'psu' && psuGroupRef.current) {
        const m = STANDALONE_MOUNTS.psu;
        entries[step.id] = {
          kind: 'group',
          alwaysVisible: Boolean(step.alwaysVisible),
          object: psuGroupRef.current,
          restPos: new THREE.Vector3(...m.targetPos),
          startPos: new THREE.Vector3(...m.targetPos).add(new THREE.Vector3(...m.startOffset)),
          midPos: m.midOffset
            ? new THREE.Vector3(...m.targetPos).add(new THREE.Vector3(...m.midOffset))
            : null,
          startOffset: new THREE.Vector3(...m.startOffset),
          restRot: new THREE.Euler(...m.targetRot),
          startRot: new THREE.Euler(
            m.targetRot[0] + m.startRot[0],
            m.targetRot[1] + m.startRot[1],
            m.targetRot[2] + m.startRot[2]
          ),
        };
      } else if (step.standalone === 'storage' && storageGroupRef.current) {
        const m = STANDALONE_MOUNTS.storage;
        entries[step.id] = {
          kind: 'group',
          alwaysVisible: Boolean(step.alwaysVisible),
          object: storageGroupRef.current,
          restPos: new THREE.Vector3(...m.targetPos),
          startPos: new THREE.Vector3(...m.targetPos).add(new THREE.Vector3(...m.startOffset)),
          midPos: m.midOffset
            ? new THREE.Vector3(...m.targetPos).add(new THREE.Vector3(...m.midOffset))
            : null,
          startOffset: new THREE.Vector3(...m.startOffset),
          restRot: new THREE.Euler(...m.targetRot),
          startRot: new THREE.Euler(
            m.targetRot[0] + m.startRot[0],
            m.targetRot[1] + m.startRot[1],
            m.targetRot[2] + m.startRot[2]
          ),
        };
      } else if (step.standalone === 'glass' && glassGroupRef.current) {
        entries[step.id] = {
          kind: 'group',
          alwaysVisible: Boolean(step.alwaysVisible),
          object: glassGroupRef.current,
          restPos: new THREE.Vector3(...GLASS_PANEL_MOUNT.targetPos),
          startPos: new THREE.Vector3(...GLASS_PANEL_MOUNT.targetPos).add(
            new THREE.Vector3(...GLASS_PANEL_MOUNT.startOffset)
          ),
          midPos: GLASS_PANEL_MOUNT.midOffset
            ? new THREE.Vector3(...GLASS_PANEL_MOUNT.targetPos).add(
                new THREE.Vector3(...GLASS_PANEL_MOUNT.midOffset)
              )
            : null,
          startOffset: new THREE.Vector3(...GLASS_PANEL_MOUNT.startOffset),
          restRot: new THREE.Euler(0, 0, 0),
          startRot: new THREE.Euler(...GLASS_PANEL_MOUNT.startRot),
        };
      } else {
        const names = step.meshes || step.nodes || [];
        const targets = [];
        for (const nm of names) {
          const obj = nodesByName.get(nm);
          if (!obj || !obj.parent) continue;

          obj.parent.getWorldQuaternion(parentQuat);
          obj.parent.getWorldScale(parentScale);

          const invQuat = parentQuat.clone().invert();
          const worldOffset = new THREE.Vector3(...(step.offset || [0, 0, 0]));
          const localOffset = worldOffset.applyQuaternion(invQuat);
          localOffset.x /= Math.abs(parentScale.x) > 1e-5 ? parentScale.x : 1;
          localOffset.y /= Math.abs(parentScale.y) > 1e-5 ? parentScale.y : 1;
          localOffset.z /= Math.abs(parentScale.z) > 1e-5 ? parentScale.z : 1;

          const restPos = obj.position.clone();
          const restRot = obj.rotation.clone();
          let midPos = null;
          if (step.midOffset) {
            const localMid = new THREE.Vector3(...step.midOffset).applyQuaternion(invQuat);
            localMid.x /= Math.abs(parentScale.x) > 1e-5 ? parentScale.x : 1;
            localMid.y /= Math.abs(parentScale.y) > 1e-5 ? parentScale.y : 1;
            localMid.z /= Math.abs(parentScale.z) > 1e-5 ? parentScale.z : 1;
            midPos = restPos.clone().add(localMid);
          }
          const startRot = step.rotOffset
            ? new THREE.Euler(
                restRot.x + step.rotOffset[0],
                restRot.y + step.rotOffset[1],
                restRot.z + step.rotOffset[2],
                restRot.order
              )
            : null;

          targets.push({
            object: obj,
            restPos,
            startPos: restPos.clone().add(localOffset),
            midPos,
            localOffset,
            restRot,
            startRot,
            rotOffset: step.rotOffset ? new THREE.Euler(...step.rotOffset) : null,
          });
        }
        entries[step.id] = {
          kind: 'nodes',
          alwaysVisible: Boolean(step.alwaysVisible),
          targets,
        };
      }
    }

    // Immediately park every animated part at its separated start position BEFORE frame 0 paints
    // so the PC cabinet NEVER flashes assembled at startup (only chassis starts in place).
    if (!reducedMotion) {
      Object.values(entries).forEach((entry) => {
        if (entry.alwaysVisible) return;
        if (entry.kind === 'group') {
          entry.object.position.copy(entry.startPos);
          entry.object.rotation.copy(entry.startRot);
        } else {
          entry.targets.forEach((t) => {
            t.object.position.copy(t.startPos);
            if (t.startRot) t.object.rotation.copy(t.startRot);
          });
        }
      });
      if (cpuFanGroupRef.current) {
        cpuFanGroupRef.current.position.set(...CPU_FAN_MOUNT.entryPos);
        cpuFanGroupRef.current.rotation.set(...CPU_FAN_MOUNT.entryRot);
      }
    } else if (cpuFanGroupRef.current) {
      cpuFanGroupRef.current.position.set(...CPU_FAN_MOUNT.targetPos);
      cpuFanGroupRef.current.rotation.set(...CPU_FAN_MOUNT.targetRot);
    }

    registryRef.current = {
      steps: entries,
      cpuFanGroup: cpuFanGroupRef.current,
      cpuFanBlades: cpuFanBladesRef.current,
      resetCpuFanExtraSpin: () => {
        cpuFanExtraSpinRef.current = 0;
      },
      monitorGroup: monitorGroupRef.current,
      monitorScreenMat: monitorScreenMatRef.current,
    };
    onReady?.();

    // Restore rest transforms cleanly on unmount so cached GLTF stays pristine
    return () => {
      Object.values(entries).forEach((entry) => {
        if (entry.kind === 'nodes') {
          entry.targets.forEach((t) => {
            t.object.position.copy(t.restPos);
            t.object.rotation.copy(t.restRot);
            t.object.visible = true;
          });
        }
      });
    };
  }, [caseGltf.scene, registryRef, onReady, reducedMotion]);

  // Dispose cloned materials cleanly on unmount
  useEffect(() => {
    rgbGroupsRef.current = {
      fans: caseData.fanMats,
      strips: caseData.stripMats,
    };
    return () => {
      caseData.createdMaterials.forEach((m) => m.dispose());
      psuFit.mats.forEach((m) => m.dispose());
      storageFit.mats.forEach((m) => m.dispose());
    };
  }, [caseData, psuFit.mats, storageFit.mats]);

  // Prepare built-in 4-fan animation (speed driven smoothly by powerRef.current.fanSpeed!)
  useEffect(() => {
    const action = actions?.Animation || Object.values(actions || {})[0];
    if (!action) return;
    action.reset();
    action.paused = false;
    action.setEffectiveTimeScale(0);
    action.play();
    fanActionRef.current = action;
    return () => {
      action.stop();
      fanActionRef.current = null;
    };
  }, [actions]);

  // Update RGB glow (individual staggered fan ignition!), fan rotation speed & monitor screen brightness
  useFrame(({ clock }, delta) => {
    const p = powerRef?.current || {
      fanRgb: [1, 1, 1, 1],
      stripRgb: 1,
      fanSpeed: 1,
      monitorGlow: 1,
    };
    const cf = cpuFanStateRef?.current;

    if (fanActionRef.current) {
      const spd = reducedMotion ? 0 : (p.fanSpeed ?? 0);
      fanActionRef.current.paused = spd <= 0.001;
      fanActionRef.current.setEffectiveTimeScale(spd * 1.35);
    }

    // Rotate CPU fan blades independently around local Y axis inside its +Z-facing pivot.
    // Timeline angle keeps scrubbing deterministic; extraSpin keeps blades alive during hero hold.
    if (cpuFanBladesRef.current && cf) {
      if (reducedMotion) {
        cpuFanExtraSpinRef.current = 0;
        cpuFanBladesRef.current.rotation.y = 0;
      } else {
        if (cf.continueSpin) {
          cpuFanExtraSpinRef.current += Math.min(delta, 0.05) * CPU_FAN_MOUNT.spinRateRadPerSec * (cf.spinSpeed ?? 1);
        }
        cpuFanBladesRef.current.rotation.y = -(cf.angle + cpuFanExtraSpinRef.current);
      }
    }

    const mg = p.monitorGlow ?? 0;
    if (monitorScreenMatRef.current) {
      tempScreenColor.copy(SCREEN_OFF_COLOR).lerp(SCREEN_ON_COLOR, mg);
      monitorScreenMatRef.current.color.copy(tempScreenColor);
      monitorScreenMatRef.current.emissiveIntensity = mg * 1.0;
    }
    if (monitorLedMatRef.current) {
      monitorLedMatRef.current.emissiveIntensity = mg * 1.25;
    }
    if (monitorRearBarMatRef.current) {
      monitorRearBarMatRef.current.emissiveIntensity = mg * 0.5;
    }

    const { fans, strips } = rgbGroupsRef.current;
    if (!rgbEnabled) {
      fans.forEach((e) => {
        e.mat.emissive.copy(RGB_OFF);
        e.mat.emissiveIntensity = 0;
      });
      strips.forEach((m) => {
        m.emissive.copy(RGB_OFF);
        m.emissiveIntensity = 0;
      });
      if (cpuFanAsset?.material) {
        cpuFanAsset.material.emissive.copy(RGB_OFF);
        cpuFanAsset.material.emissiveIntensity = 0;
      }
      return;
    }

    const basePhase = reducedMotion ? 0.08 : (clock.getElapsedTime() * 0.07) % 1;

    fans.forEach((entry, i) => {
      const fanLevel = Array.isArray(p.fanRgb) ? (p.fanRgb[i] ?? 0) : (p.fanRgb ?? 0);
      sampleRgbPalette(basePhase + entry.phaseOffset, fanColor);
      entry.mat.emissive.copy(fanColor);
      entry.mat.emissiveIntensity = fanLevel * 1.38;
    });

    sampleRgbPalette(basePhase + 0.14, stripColor);
    strips.forEach((m) => {
      m.emissive.copy(stripColor);
      m.emissiveIntensity = (p.stripRgb ?? 0) * 1.25;
    });

    // Dedicated CPU fan transitions smoothly from subtle startup shimmer into full coordinated RGB
    if (cpuFanAsset?.material) {
      const cpuGlow = Math.max(cf?.glow ?? 0, p.stripRgb ?? 0);
      sampleRgbPalette(basePhase + 0.04, fanColor);
      cpuFanAsset.material.emissive.copy(fanColor);
      cpuFanAsset.material.emissiveIntensity = cpuGlow * 1.28;
    }
  });

  const gp = GLASS_PANEL_MOUNT;
  const cfCfg = CPU_FAN_MOUNT;
  const halfF = cfCfg.size / 2;
  const barT = 0.032;
  const padOffset = halfF - 0.032;

  return (
    <group name="workstation-root">
      {/* Axis-aligned PC root: +X front fans, +Z tempered-glass side, y=0 floor */}
      <group ref={caseWrapRef} name="pc-assembly-aligned">
        <group
          ref={caseAnimGroupRef}
          position={caseData.posOffset}
          rotation={[0, CASE_UNYAW_RAD, 0]}
          scale={caseData.scale}
        >
          <primitive object={caseGltf.scene} />
        </group>

        {/* Standalone verified M1000 PSU (slides into bottom-rear PSU compartment) */}
        <group
          ref={psuGroupRef}
          name="standalone-psu"
          position={STANDALONE_MOUNTS.psu.targetPos}
          rotation={STANDALONE_MOUNTS.psu.targetRot}
        >
          <primitive
            object={psuGltf.scene}
            scale={psuFit.scale}
            position={psuFit.offset}
          />
        </group>

        {/* Standalone verified Samsung 980 Pro NVMe SSD (mounts flush on motherboard) */}
        <group
          ref={storageGroupRef}
          name="standalone-nvme"
          position={STANDALONE_MOUNTS.storage.targetPos}
          rotation={STANDALONE_MOUNTS.storage.targetRot}
        >
          <primitive
            object={storageGltf.scene}
            scale={storageFit.scale}
            position={storageFit.offset}
          />
        </group>

        {/* Dedicated CPU cooling fan: fixed anodized housing + independently spinning reused Object_95 blades */}
        <group
          ref={cpuFanGroupRef}
          name="standalone-cpu-fan"
          position={cfCfg.targetPos}
          rotation={cfCfg.targetRot}
        >
          <group name="cpu-fan-housing">
            {/* Perimeter frame bars (top, bottom, left, right) */}
            <mesh position={[0, halfF - barT / 2, 0]}>
              <boxGeometry args={[cfCfg.size, barT, cfCfg.depth]} />
              <meshStandardMaterial color="#161923" metalness={0.76} roughness={0.34} />
            </mesh>
            <mesh position={[0, -halfF + barT / 2, 0]}>
              <boxGeometry args={[cfCfg.size, barT, cfCfg.depth]} />
              <meshStandardMaterial color="#161923" metalness={0.76} roughness={0.34} />
            </mesh>
            <mesh position={[-halfF + barT / 2, 0, 0]}>
              <boxGeometry args={[barT, cfCfg.size - barT * 2, cfCfg.depth]} />
              <meshStandardMaterial color="#161923" metalness={0.76} roughness={0.34} />
            </mesh>
            <mesh position={[halfF - barT / 2, 0, 0]}>
              <boxGeometry args={[barT, cfCfg.size - barT * 2, cfCfg.depth]} />
              <meshStandardMaterial color="#161923" metalness={0.76} roughness={0.34} />
            </mesh>

            {/* Circular inner airflow shroud ring */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.205, 0.205, cfCfg.depth * 0.92, 28, 1, true]} />
              <meshStandardMaterial
                color="#1c212e"
                metalness={0.68}
                roughness={0.36}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Front hairline rim bevel so housing silhouette reads clearly in flight */}
            <mesh position={[0, 0, cfCfg.depth / 2]}>
              <ringGeometry args={[0.194, 0.214, 28]} />
              <meshStandardMaterial color="#2c3448" metalness={0.82} roughness={0.26} />
            </mesh>

            {/* 4 corner mounting screws / anti-vibration pads */}
            {[
              [-padOffset, padOffset],
              [padOffset, padOffset],
              [-padOffset, -padOffset],
              [padOffset, -padOffset],
            ].map(([sx, sy], idx) => (
              <mesh key={idx} position={[sx, sy, cfCfg.depth / 2 + 0.002]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.016, 0.016, 0.01, 10]} />
                <meshStandardMaterial color="#3b4254" metalness={0.88} roughness={0.24} />
              </mesh>
            ))}

            {/* Rear heatsink mounting collar seating flush against CPU surface (z=-0.375) */}
            <mesh position={[0, 0, -cfCfg.depth / 2 - 0.03]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.132, 0.145, 0.06, 20]} />
              <meshStandardMaterial color="#1f2433" metalness={0.82} roughness={0.3} />
            </mesh>
          </group>

          {/* Orientation pivot maps Object_95's local Y spin axis strictly onto PC-local +Z */}
          {cpuFanAsset && (
            <group name="cpu-fan-blade-pivot" rotation={[Math.PI / 2, 0, 0]}>
              <mesh
                ref={cpuFanBladesRef}
                name="cpu-fan-blades"
                geometry={cpuFanAsset.geometry}
                material={cpuFanAsset.material}
                scale={cfCfg.bladeScale}
              />
            </group>
          )}
        </group>

        {/* Outer tempered-glass side panel with thin dark anodized perimeter frame */}
        <group
          ref={glassGroupRef}
          name="tempered-glass-side-panel"
          position={gp.targetPos}
        >
          <mesh renderOrder={4}>
            <boxGeometry args={[gp.width, gp.height, gp.thickness]} />
            {usePhysicalGlass ? (
              <meshPhysicalMaterial
                color="#1b263b"
                transparent
                opacity={0.18}
                roughness={0.04}
                metalness={0.16}
                ior={1.52}
                clearcoat={1}
                clearcoatRoughness={0.03}
                reflectivity={0.88}
                envMapIntensity={1.85}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            ) : (
              <meshStandardMaterial
                color="#1b263b"
                transparent
                opacity={0.22}
                roughness={0.08}
                metalness={0.44}
                envMapIntensity={1.45}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            )}
          </mesh>
          {/* Thin top/bottom/left/right dark bezel trim so glass boundaries read unmistakably */}
          <mesh position={[0, gp.height / 2 - 0.02, 0.002]}>
            <boxGeometry args={[gp.width, 0.04, gp.thickness + 0.006]} />
            <meshStandardMaterial color="#11131a" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[0, -gp.height / 2 + 0.02, 0.002]}>
            <boxGeometry args={[gp.width, 0.04, gp.thickness + 0.006]} />
            <meshStandardMaterial color="#11131a" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[-gp.width / 2 + 0.02, 0, 0.002]}>
            <boxGeometry args={[0.04, gp.height, gp.thickness + 0.006]} />
            <meshStandardMaterial color="#11131a" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[gp.width / 2 - 0.02, 0, 0.002]}>
            <boxGeometry args={[0.04, gp.height, gp.thickness + 0.006]} />
            <meshStandardMaterial color="#11131a" metalness={0.78} roughness={0.32} />
          </mesh>
        </group>
      </group>

      {/* Complete modern desk, acoustic slat wall, desk mat, keyboard, mouse & ambient LEDs */}
      <WorkstationEnvironment
        powerRef={powerRef}
        rgbEnabled={rgbEnabled}
        reducedMotion={reducedMotion}
        profile={profile}
      />

      {/* Workstation studio monitor displaying Santhosh's portfolio hero */}
      <StudioMonitor
        monitorGroupRef={monitorGroupRef}
        screenRef={monitorScreenMatRef}
        powerLedRef={monitorLedMatRef}
        rearBarRef={monitorRearBarMatRef}
        profile={profile}
      />
    </group>
  );
}

useGLTF.preload(PC_MODELS.case, false, true);
useGLTF.preload(PC_MODELS.psu, false, true);
useGLTF.preload(PC_MODELS.storage, false, true);
