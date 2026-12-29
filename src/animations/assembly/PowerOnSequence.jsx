import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { RGB_PALETTE } from './AssemblyConfig.js';

const RGB_STOP_1 = new THREE.Color(RGB_PALETTE.cyan);
const RGB_STOP_2 = new THREE.Color(RGB_PALETTE.blue);
const RGB_STOP_3 = new THREE.Color(RGB_PALETTE.purple);
const DARK_BG = new THREE.Color('#090d16');
const STUDIO_BG = new THREE.Color('#131928');
const tempBg = new THREE.Color();

function sampleRgbPalette(phase, out) {
  const scaled = (((phase % 1) + 1) % 1) * 3;
  if (scaled < 1) return out.copy(RGB_STOP_1).lerp(RGB_STOP_2, scaled);
  if (scaled < 2) return out.copy(RGB_STOP_2).lerp(RGB_STOP_3, scaled - 1);
  return out.copy(RGB_STOP_3).lerp(RGB_STOP_1, scaled - 2);
}

export default function PowerOnSequence({
  powerRef,
  rgbEnabled = true,
  reducedMotion = false,
}) {
  const bgRef = useRef(null);
  const fogRef = useRef(null);
  const ambientRef = useRef(null);
  const hemiRef = useRef(null);
  const keyRef = useRef(null);
  const fillRef = useRef(null);
  const rimLeftRef = useRef(null);
  const rimRightRef = useRef(null);

  const moboRamLight = useRef(null);
  const gpuLight = useRef(null);
  const frontFansLight = useRef(null);
  const rearFanLight = useRef(null);

  const colorA = useMemo(() => new THREE.Color(), []);
  const colorB = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const p = powerRef?.current || {
      studioLight: 1,
      fogReveal: 1,
      fanRgb: [1, 1, 1, 1],
      stripRgb: 1,
      interiorLight: 1,
    };

    const s = p.studioLight ?? 1;
    const f = p.fogReveal ?? 1;

    // Smooth dark opening -> illuminated studio reveal
    tempBg.copy(DARK_BG).lerp(STUDIO_BG, s);
    if (bgRef.current) bgRef.current.copy(tempBg);
    if (fogRef.current) {
      fogRef.current.color.copy(tempBg);
      fogRef.current.near = THREE.MathUtils.lerp(11, 19, f);
      fogRef.current.far = THREE.MathUtils.lerp(30, 48, f);
    }

    if (ambientRef.current) ambientRef.current.intensity = THREE.MathUtils.lerp(0.18, 0.52, s);
    if (hemiRef.current) hemiRef.current.intensity = THREE.MathUtils.lerp(0.24, 0.72, s);
    if (keyRef.current) keyRef.current.intensity = THREE.MathUtils.lerp(0.55, 2.5, s);
    if (fillRef.current) fillRef.current.intensity = THREE.MathUtils.lerp(0.28, 1.75, s);
    if (rimLeftRef.current) rimLeftRef.current.intensity = THREE.MathUtils.lerp(0.45, 2.15, s);
    if (rimRightRef.current) rimRightRef.current.intensity = THREE.MathUtils.lerp(0.32, 1.55, s);

    // Progressive staggered RGB interior & front-fan lights
    const fanAvg = Array.isArray(p.fanRgb)
      ? (p.fanRgb[0] + p.fanRgb[1] + p.fanRgb[2] + p.fanRgb[3]) / 4
      : p.fanRgb || 0;
    const intensityScale = rgbEnabled ? p.interiorLight : 0;

    const basePhase = reducedMotion ? 0.08 : (clock.getElapsedTime() * 0.07) % 1;
    sampleRgbPalette(basePhase, colorA);
    sampleRgbPalette(basePhase + 0.22, colorB);

    if (moboRamLight.current) {
      moboRamLight.current.color.copy(colorA);
      moboRamLight.current.intensity = 2.0 * intensityScale * p.stripRgb;
    }
    if (gpuLight.current) {
      gpuLight.current.color.copy(colorB);
      gpuLight.current.intensity = 1.55 * intensityScale * p.stripRgb;
    }
    if (frontFansLight.current) {
      frontFansLight.current.color.copy(colorA);
      frontFansLight.current.intensity = 1.45 * intensityScale * fanAvg;
    }
    if (rearFanLight.current) {
      rearFanLight.current.color.copy(colorB);
      rearFanLight.current.intensity = 1.05 * intensityScale * (p.fanRgb?.[3] ?? fanAvg);
    }
  });

  return (
    <>
      <color ref={bgRef} attach="background" args={['#090d16']} />
      <fog ref={fogRef} attach="fog" args={['#090d16', 11, 30]} />

      <ambientLight ref={ambientRef} intensity={0.16} color="#d6deee" />
      <hemisphereLight ref={hemiRef} args={['#c7d2fe', '#191c28', 0.22]} />

      {/* Elevated key softbox */}
      <directionalLight
        ref={keyRef}
        position={[3.6, 6.4, 5.8]}
        intensity={0.45}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5.5}
        shadow-camera-right={6.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-1.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Viewing-side neutral fill illuminating motherboard, GPU, RAM, PSU & SSD cleanly before RGB */}
      <directionalLight ref={fillRef} position={[-1.4, 2.1, 5.4]} intensity={0.28} color="#edf2f7" />

      {/* Dual rear rim lights carving out black anodized cabinet & monitor edges */}
      <directionalLight ref={rimLeftRef} position={[-5.2, 3.8, -3.5]} intensity={0.45} color="#93c5fd" />
      <directionalLight ref={rimRightRef} position={[6.2, 3.2, -3.0]} intensity={0.3} color="#e2e8f0" />

      {/* Progressive interior & front-fan RGB lights */}
      <pointLight
        ref={moboRamLight}
        position={[-0.1, 1.58, 0.08]}
        color={RGB_PALETTE.cyan}
        intensity={0}
        distance={3.4}
        decay={2}
      />
      <pointLight
        ref={gpuLight}
        position={[-0.3, 1.08, 0.35]}
        color={RGB_PALETTE.blue}
        intensity={0}
        distance={3.2}
        decay={2}
      />
      <pointLight
        ref={frontFansLight}
        position={[1.25, 1.3, 0.25]}
        color={RGB_PALETTE.cyan}
        intensity={0}
        distance={3.2}
        decay={2}
      />
      <pointLight
        ref={rearFanLight}
        position={[-0.82, 1.85, 0.15]}
        color={RGB_PALETTE.purple}
        intensity={0}
        distance={2.6}
        decay={2}
      />

      {/* Procedural studio HDR softboxes (zero external HDR fetch) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.95}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#f8fafc"
          scale={[8, 2.4, 1]}
          position={[2.0, 5.5, 3.5]}
          rotation={[Math.PI / 3, -Math.PI / 10, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#e0f2fe"
          scale={[0.9, 5.4, 1]}
          position={[-2.6, 2.4, 4.8]}
          rotation={[0, 0.45, -0.18]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#93c5fd"
          scale={[1.6, 5.0, 1]}
          position={[-5.2, 2.2, 1.5]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#e2e8f0"
          scale={[2.6, 4.6, 1]}
          position={[6.2, 2.2, -1.6]}
          rotation={[0, -Math.PI / 1.75, 0]}
        />
      </Environment>

      {/* Grounded contact shadows directly on top of the desk surface (y = 0.002) */}
      <ContactShadows
        position={[1.15, 0.002, 0.15]}
        opacity={0.62}
        scale={9.2}
        blur={2.1}
        far={3.5}
        resolution={512}
        color="#030408"
      />
    </>
  );
}
