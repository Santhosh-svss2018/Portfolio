import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

const RGB_STOP_1 = new THREE.Color('#00d8ff');
const RGB_STOP_2 = new THREE.Color('#3b82f6');
const RGB_STOP_3 = new THREE.Color('#a855f7');
const tempA = new THREE.Color();
const tempB = new THREE.Color();

function sampleRgbPalette(phase, out) {
  const scaled = (phase % 1) * 3;
  if (scaled < 1) {
    return out.copy(RGB_STOP_1).lerp(RGB_STOP_2, scaled);
  }
  if (scaled < 2) {
    return out.copy(RGB_STOP_2).lerp(RGB_STOP_3, scaled - 1);
  }
  return out.copy(RGB_STOP_3).lerp(RGB_STOP_1, scaled - 2);
}

export default function Lighting({ rgbEnabled = true, reducedMotion = false }) {
  const ramMoboLight = useRef(null);
  const gpuMidLight = useRef(null);
  const rearFanLight = useRef(null);
  const frontIntakeLight = useRef(null);

  useFrame(({ clock }) => {
    if (
      !ramMoboLight.current ||
      !gpuMidLight.current ||
      !rearFanLight.current ||
      !frontIntakeLight.current
    ) {
      return;
    }

    if (!rgbEnabled) {
      ramMoboLight.current.intensity = 0;
      gpuMidLight.current.intensity = 0;
      rearFanLight.current.intensity = 0;
      frontIntakeLight.current.intensity = 0;
      return;
    }

    const basePhase = reducedMotion ? 0.08 : (clock.getElapsedTime() * 0.065) % 1;
    sampleRgbPalette(basePhase, tempA);
    sampleRgbPalette((basePhase + 0.22) % 1, tempB);

    ramMoboLight.current.color.copy(tempA);
    ramMoboLight.current.intensity = 2.35;

    gpuMidLight.current.color.copy(tempB);
    gpuMidLight.current.intensity = 1.85;

    rearFanLight.current.color.copy(tempB);
    rearFanLight.current.intensity = 1.35;

    frontIntakeLight.current.color.copy(tempA);
    frontIntakeLight.current.intensity = 1.55;
  });

  return (
    <>
      {/* Rich dark charcoal studio backdrop so black cabinet edges remain sharp & readable */}
      <color attach="background" args={['#171a24']} />
      <fog attach="fog" args={['#171a24', 12, 34]} />

      {/* Balanced base fill keeping internal hardware crisp without washing out depth */}
      <ambientLight intensity={0.44} color="#dde4f0" />
      <hemisphereLight args={['#c7d2fe', '#1f2230', 0.68]} />

      {/* Main elevated softbox key light (sculpts front bezel, top edge & cabinet planes) */}
      <directionalLight
        position={[2.8, 5.8, 5.4]}
        intensity={2.65}
        color="#f8fafc"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-1}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Viewing-side fill straight into motherboard, GPU & RAM through tempered glass */}
      <directionalLight position={[-1.8, 1.9, 4.9]} intensity={1.45} color="#e2e8f0" />

      {/* Low front-edge kicker bringing out front intake bezel, glass perimeter & feet */}
      <directionalLight position={[3.2, 0.85, 4.2]} intensity={0.6} color="#dbeafe" />

      {/* Dual rear rim lights carving out the black anodized cabinet silhouette */}
      <directionalLight position={[-4.8, 3.8, -3.2]} intensity={2.25} color="#93c5fd" />
      <directionalLight position={[4.8, 3.0, -2.5]} intensity={1.65} color="#e2e8f0" />

      {/* Coordinated RGB interior & front-fan accent lights */}
      <pointLight
        ref={ramMoboLight}
        position={[0.12, 1.58, -0.05]}
        color="#00d8ff"
        intensity={rgbEnabled ? 2.35 : 0}
        distance={3.4}
        decay={2}
      />
      <pointLight
        ref={gpuMidLight}
        position={[0.18, 1.12, 0.32]}
        color="#3b82f6"
        intensity={rgbEnabled ? 1.85 : 0}
        distance={3.2}
        decay={2}
      />
      <pointLight
        ref={rearFanLight}
        position={[-0.58, 1.76, -0.22]}
        color="#a855f7"
        intensity={rgbEnabled ? 1.35 : 0}
        distance={2.7}
        decay={2}
      />
      <pointLight
        ref={frontIntakeLight}
        position={[0.98, 1.3, 0.72]}
        color="#00d8ff"
        intensity={rgbEnabled ? 1.55 : 0}
        distance={2.6}
        decay={2}
      />

      {/* Procedural studio HDR softboxes including angled strip for authentic tempered glass sheen */}
      <Environment resolution={256} frames={1} environmentIntensity={1.05}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#f8fafc"
          scale={[6.5, 2.2, 1]}
          position={[2.2, 5.2, 3.2]}
          rotation={[Math.PI / 3, -Math.PI / 8, 0]}
        />
        {/* Tall diagonal reflection strip giving subtle realistic highlight across the glass panel */}
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#e0f2fe"
          scale={[0.85, 5.4, 1]}
          position={[-2.9, 2.4, 4.4]}
          rotation={[0, 0.52, -0.18]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#93c5fd"
          scale={[1.4, 5.2, 1]}
          position={[-4.8, 2.2, 1.6]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#e2e8f0"
          scale={[2.2, 4.8, 1]}
          position={[4.8, 2.2, -1.8]}
          rotation={[0, -Math.PI / 1.75, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.25}
          color="#f1f5f9"
          scale={5.5}
          position={[0, 6.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Matte charcoal studio floor + grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial color="#1a1d27" roughness={0.86} metalness={0.14} />
      </mesh>
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.6}
        scale={7.2}
        blur={2.3}
        far={3.5}
        resolution={512}
        color="#050608"
      />
    </>
  );
}
