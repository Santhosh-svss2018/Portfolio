import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RGB_PALETTE } from './AssemblyConfig.js';

const RGB_STOP_1 = new THREE.Color(RGB_PALETTE.cyan);
const RGB_STOP_2 = new THREE.Color(RGB_PALETTE.blue);
const RGB_STOP_3 = new THREE.Color(RGB_PALETTE.purple);

function sampleRgb(phase, out) {
  const scaled = (((phase % 1) + 1) % 1) * 3;
  if (scaled < 1) return out.copy(RGB_STOP_1).lerp(RGB_STOP_2, scaled);
  if (scaled < 2) return out.copy(RGB_STOP_2).lerp(RGB_STOP_3, scaled - 1);
  return out.copy(RGB_STOP_3).lerp(RGB_STOP_1, scaled - 2);
}

/**
 * Generates a subtle dark brushed-carbon/walnut desk texture with matched roughness map.
 * Zero external image fetches and disposed cleanly on unmount.
 */
function createDeskTextures(size = 512, anisotropy = 4) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#181c26';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#8c8c8c';
  rCtx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed matte grain
  for (let i = 0; i < 420; i++) {
    const y = (i / 420) * size;
    const tone = Math.sin(i * 1.73) * 0.5 + 0.5;
    const alpha = 0.03 + tone * 0.05;
    cCtx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha * 0.45})` : `rgba(0,0,0,${alpha})`;
    cCtx.fillRect(0, y, size, 1 + (i % 3 === 0 ? 1 : 0));

    const rTone = Math.floor(110 + tone * 45);
    rCtx.fillStyle = `rgb(${rTone},${rTone},${rTone})`;
    rCtx.fillRect(0, y, size, 1.5);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.4);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 1.4);

  return { map, roughnessMap };
}

/**
 * Generates an acoustic vertical slat wall InstancedMesh transform array (1 draw call).
 */
function AcousticSlats({ enableShadows = true }) {
  const slatRef = useRef(null);
  const count = 34;

  useEffect(() => {
    if (!slatRef.current) return;
    const dummy = new THREE.Object3D();
    const startX = -3.95;
    const spacing = 0.295;
    for (let i = 0; i < count; i++) {
      dummy.position.set(startX + i * spacing, 1.65, -1.78);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slatRef.current.setMatrixAt(i, dummy.matrix);
    }
    slatRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={slatRef} args={[null, null, count]} receiveShadow={enableShadows}>
      <boxGeometry args={[0.145, 7.6, 0.085]} />
      <meshStandardMaterial color="#181c28" roughness={0.78} metalness={0.14} />
    </instancedMesh>
  );
}

/**
 * Compact TKL mechanical keyboard with instanced sculpted keycaps (1 draw call)
 * and subtle coordinated RGB backlight deck flush on the desk mat.
 */
function MechanicalKeyboard({ rgbMatRef, enableShadows = true }) {
  const keyRef = useRef(null);

  const keyTransforms = useMemo(() => {
    const items = [];
    const rows = [
      { z: -0.155, cols: 14, width: 0.068, xStart: -0.535, step: 0.082 },
      { z: -0.075, cols: 14, width: 0.068, xStart: -0.535, step: 0.082 },
      { z: 0.005, cols: 13, width: 0.068, xStart: -0.495, step: 0.082 },
      { z: 0.085, cols: 12, width: 0.068, xStart: -0.455, step: 0.082 },
    ];
    for (const r of rows) {
      for (let c = 0; c < r.cols; c++) {
        items.push({ x: r.xStart + c * r.step, z: r.z, w: r.width });
      }
    }
    // Bottom modifier row + spacebar
    items.push(
      { x: -0.52, z: 0.165, w: 0.09 },
      { x: -0.40, z: 0.165, w: 0.09 },
      { x: -0.28, z: 0.165, w: 0.09 },
      { x: 0.0, z: 0.165, w: 0.42 }, // Spacebar
      { x: 0.28, z: 0.165, w: 0.09 },
      { x: 0.40, z: 0.165, w: 0.09 },
      { x: 0.52, z: 0.165, w: 0.09 }
    );
    return items;
  }, []);

  useEffect(() => {
    if (!keyRef.current) return;
    const dummy = new THREE.Object3D();
    keyTransforms.forEach((k, i) => {
      dummy.position.set(k.x, 0.056, k.z);
      dummy.rotation.set(0.06, 0, 0);
      dummy.scale.set(k.w, 0.032, 0.064);
      dummy.updateMatrix();
      keyRef.current.setMatrixAt(i, dummy.matrix);
    });
    keyRef.current.instanceMatrix.needsUpdate = true;
  }, [keyTransforms]);

  return (
    <group name="mechanical-keyboard" position={[2.12, 0.012, 0.62]} rotation={[0, -0.06, 0]}>
      {/* Anodized aluminum keyboard chassis */}
      <mesh position={[0, 0.025, 0]} rotation={[0.06, 0, 0]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[1.28, 0.044, 0.45]} />
        <meshStandardMaterial color="#151821" metalness={0.76} roughness={0.34} />
      </mesh>
      {/* Subtle RGB switch plate glow under keycaps */}
      <mesh position={[0, 0.044, 0]} rotation={[0.06, 0, 0]}>
        <boxGeometry args={[1.18, 0.01, 0.38]} />
        <meshStandardMaterial
          ref={rgbMatRef}
          color="#0e172a"
          emissive={RGB_PALETTE.cyan}
          emissiveIntensity={0}
          toneMapped
        />
      </mesh>
      {/* Sculpted keycap grid (instanced) */}
      <instancedMesh ref={keyRef} args={[null, null, keyTransforms.length]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#202533" roughness={0.58} metalness={0.18} />
      </instancedMesh>
    </group>
  );
}

/**
 * Contoured wireless gaming mouse with subtle RGB accent strip flush on the desk mat.
 */
function GamingMouse({ rgbMatRef, enableShadows = true }) {
  return (
    <group name="gaming-mouse" position={[3.28, 0.012, 0.64]} rotation={[0, -0.1, 0]}>
      {/* Main sculpted shell */}
      <mesh position={[0, 0.036, 0]} scale={[1.0, 0.46, 1.65]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <sphereGeometry args={[0.105, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#161922" roughness={0.38} metalness={0.28} />
      </mesh>
      {/* Lower flat glide base */}
      <mesh position={[0, 0.008, 0]} scale={[1.0, 0.08, 1.65]} receiveShadow={enableShadows}>
        <cylinderGeometry args={[0.102, 0.104, 0.14, 20]} />
        <meshStandardMaterial color="#0f1117" roughness={0.65} metalness={0.2} />
      </mesh>
      {/* Scroll wheel */}
      <mesh position={[0, 0.068, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.024, 14]} />
        <meshStandardMaterial color="#272c3a" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Subtle palm RGB accent strip */}
      <mesh position={[0, 0.044, 0.102]} rotation={[0.42, 0, 0]}>
        <boxGeometry args={[0.042, 0.012, 0.012]} />
        <meshStandardMaterial
          ref={rgbMatRef}
          color="#0e172a"
          emissive={RGB_PALETTE.blue}
          emissiveIntensity={0}
          toneMapped
        />
      </mesh>
    </group>
  );
}

/**
 * Complete modern developer workstation environment anchored strictly to y = 0 (desk top surface):
 * - Brushed matte dark desk + beveled edge + steel frame/legs
 * - Deep charcoal-navy architectural room walls + fluted acoustic slat panels
 * - Woven desk mat + TKL mechanical keyboard + contoured wireless gaming mouse
 * - Synchronized ambient LED wall bias strip + keyboard/mouse RGB backlighting
 */
export default function WorkstationEnvironment({
  powerRef,
  rgbEnabled = true,
  reducedMotion = false,
  profile,
}) {
  const deskTexSize = profile?.deskTexSize ?? 512;
  const anisotropy = profile?.anisotropy ?? 4;
  const enableShadows = profile?.enableDeskCastShadow ?? true;
  const deskTextures = useMemo(
    () => createDeskTextures(deskTexSize, anisotropy),
    [deskTexSize, anisotropy]
  );
  const wallStripMatRef = useRef(null);
  const deskGlowLightRef = useRef(null);
  const kbRgbMatRef = useRef(null);
  const mouseRgbMatRef = useRef(null);
  const deskMatBorderRef = useRef(null);
  const tempColorA = useMemo(() => new THREE.Color(), []);
  const tempColorB = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    return () => {
      deskTextures.map.dispose();
      deskTextures.roughnessMap.dispose();
    };
  }, [deskTextures]);

  useFrame(({ clock }) => {
    const p = powerRef?.current || { deskAmbient: 1, studioLight: 1 };
    const amb = rgbEnabled ? (p.deskAmbient ?? 0) : 0;
    const basePhase = reducedMotion ? 0.08 : (clock.getElapsedTime() * 0.065) % 1;

    sampleRgb(basePhase, tempColorA);
    sampleRgb(basePhase + 0.18, tempColorB);

    if (wallStripMatRef.current) {
      wallStripMatRef.current.emissive.copy(tempColorA);
      wallStripMatRef.current.emissiveIntensity = amb * 1.15;
    }
    if (deskGlowLightRef.current) {
      deskGlowLightRef.current.color.copy(tempColorA);
      deskGlowLightRef.current.intensity = amb * 3.4;
    }
    if (kbRgbMatRef.current) {
      kbRgbMatRef.current.emissive.copy(tempColorA);
      kbRgbMatRef.current.emissiveIntensity = amb * 1.1;
    }
    if (mouseRgbMatRef.current) {
      mouseRgbMatRef.current.emissive.copy(tempColorB);
      mouseRgbMatRef.current.emissiveIntensity = amb * 1.25;
    }
    if (deskMatBorderRef.current) {
      deskMatBorderRef.current.emissive.copy(tempColorB);
      deskMatBorderRef.current.emissiveIntensity = amb * 0.45;
    }
  });

  return (
    <group name="developer-workstation-environment">
      {/* === MODERN COMPUTER DESK (top surface strictly y = 0.000) === */}
      <group name="studio-desk">
        <mesh position={[1.05, -0.055, 0.18]} castShadow={enableShadows} receiveShadow={enableShadows}>
          <boxGeometry args={[8.8, 0.11, 3.6]} />
          <meshStandardMaterial
            map={deskTextures.map}
            roughnessMap={deskTextures.roughnessMap}
            color="#d8dde8"
            roughness={0.44}
            metalness={0.36}
            envMapIntensity={1.45}
          />
        </mesh>

        {/* Crisp anodized front edge trim */}
        <mesh position={[1.05, -0.055, 1.985]}>
          <boxGeometry args={[8.82, 0.11, 0.02]} />
          <meshStandardMaterial color="#1f2432" metalness={0.82} roughness={0.28} />
        </mesh>

        {/* Recessed rear ambient LED bar washing soft cyan/blue/purple up the acoustic wall */}
        <mesh position={[1.05, -0.02, -1.635]}>
          <boxGeometry args={[7.4, 0.032, 0.022]} />
          <meshStandardMaterial
            ref={wallStripMatRef}
            color="#0b0f18"
            emissive={RGB_PALETTE.cyan}
            emissiveIntensity={0}
            toneMapped
          />
        </mesh>
        <pointLight
          ref={deskGlowLightRef}
          position={[1.05, 0.55, -1.48]}
          color={RGB_PALETTE.cyan}
          intensity={0}
          distance={enableShadows ? 7.5 : 6.0}
          decay={2}
        />

        {/* Architectural matte steel legs & crossbar reaching room floor at y = -2.9 */}
        <mesh position={[-2.85, -1.5, 0.18]} castShadow={enableShadows} receiveShadow={enableShadows}>
          <boxGeometry args={[0.14, 2.8, 2.9]} />
          <meshStandardMaterial color="#12151e" metalness={0.78} roughness={0.36} />
        </mesh>
        <mesh position={[4.95, -1.5, 0.18]} castShadow={enableShadows} receiveShadow={enableShadows}>
          <boxGeometry args={[0.14, 2.8, 2.9]} />
          <meshStandardMaterial color="#12151e" metalness={0.78} roughness={0.36} />
        </mesh>
        <mesh position={[1.05, -1.85, -1.05]} castShadow={enableShadows} receiveShadow={enableShadows}>
          <boxGeometry args={[7.8, 0.14, 0.12]} />
          <meshStandardMaterial color="#141822" metalness={0.74} roughness={0.4} />
        </mesh>
      </group>

      {/* === WOVEN DESK MAT (flush on desk y = 0 -> 0.012) === */}
      <group name="desk-mat" position={[2.68, 0.006, 0.62]}>
        <mesh receiveShadow={enableShadows}>
          <boxGeometry args={[2.95, 0.012, 1.18]} />
          <meshStandardMaterial color="#11141c" roughness={0.92} metalness={0.06} />
        </mesh>
        {/* Hairline front stitched rim */}
        <mesh position={[0, 0.002, 0.592]}>
          <boxGeometry args={[2.96, 0.008, 0.01]} />
          <meshStandardMaterial
            ref={deskMatBorderRef}
            color="#1e293b"
            emissive={RGB_PALETTE.blue}
            emissiveIntensity={0}
            toneMapped
          />
        </mesh>
      </group>

      {/* === PERIPHERALS === */}
      <MechanicalKeyboard rgbMatRef={kbRgbMatRef} enableShadows={enableShadows} />
      <GamingMouse rgbMatRef={mouseRgbMatRef} enableShadows={enableShadows} />

      {/* === ARCHITECTURAL DARK ROOM BACKGROUND === */}
      <group name="studio-room">
        {/* Main back wall behind desk */}
        <mesh position={[1.05, 1.65, -1.86]} receiveShadow={enableShadows}>
          <planeGeometry args={[26, 10]} />
          <meshStandardMaterial color="#0f131e" roughness={0.9} metalness={0.08} />
        </mesh>

        {/* Vertical fluted acoustic wall slat panel backdrop */}
        <AcousticSlats enableShadows={enableShadows} />

        {/* Subtle recessed architectural wall trim bar above workstation */}
        <mesh position={[1.05, 3.85, -1.73]}>
          <boxGeometry args={[9.8, 0.08, 0.14]} />
          <meshStandardMaterial color="#1e2330" metalness={0.62} roughness={0.42} />
        </mesh>

        {/* Left & right return walls enclosing the room during sweeping camera & orbit */}
        <mesh position={[-10.5, 1.65, 6.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow={enableShadows}>
          <planeGeometry args={[22, 10]} />
          <meshStandardMaterial color="#0c101a" roughness={0.92} metalness={0.06} />
        </mesh>
        <mesh position={[11.5, 1.65, 6.0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow={enableShadows}>
          <planeGeometry args={[22, 10]} />
          <meshStandardMaterial color="#0c101a" roughness={0.92} metalness={0.06} />
        </mesh>

        {/* Lower room floor far beneath the desk */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.05, -2.9, 1.5]} receiveShadow={enableShadows}>
          <planeGeometry args={[32, 32]} />
          <meshStandardMaterial color="#0b0d14" roughness={0.88} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
}
