import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';

const DEFAULT_TARGET = new THREE.Vector3(0, 1.17, 0);

// Iconic ~45/45 front three-quarter hero direction derived from case.glb's 141.8 deg yaw:
// frames both the 3 front RGB cooling fans (~47 deg) and the tempered glass interior (~44 deg),
// with a low-hero ~9.5 deg elevation so the cabinet reads substantial and monumental.
const HERO_DIRECTION = new THREE.Vector3(0.17, 0.16, 0.97).normalize();

// Normalized cabinet bounds (W: 2.28, H: 2.35, D: 2.12)
const FIT_HEIGHT = 2.42;
const FIT_WIDTH = 2.15;

function computeHeroDistance(camera, aspect) {
  const vFov = THREE.MathUtils.degToRad(camera.fov || 36);
  const tanHalfV = Math.tan(vFov / 2);
  const tanHalfH = tanHalfV * Math.max(aspect, 0.35);

  // Larger cinematic presence: ~76% vertical fill on desktop, ~82% horizontal fill on mobile portrait
  const distForHeight = (FIT_HEIGHT * 0.5) / (tanHalfV * 0.76);
  const distForWidth = (FIT_WIDTH * 0.5) / (tanHalfH * 0.82);
  return Math.max(distForHeight, distForWidth);
}

function getCameraPositionAtDistance(distance) {
  return DEFAULT_TARGET.clone().addScaledVector(HERO_DIRECTION, distance);
}

export default function CameraAnimation({
  controlsEnabled = true,
  reducedMotion = false,
  resetSignal = 0,
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef(null);
  const hasPlayedIntro = useRef(false);
  const tweenRef = useRef(null);

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const restDistance = computeHeroDistance(camera, aspect);
    const restPos = getCameraPositionAtDistance(restDistance);

    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
    }

    const applyTarget = () => {
      if (controlsRef.current) {
        controlsRef.current.target.copy(DEFAULT_TARGET);
        controlsRef.current.update();
      } else {
        camera.lookAt(DEFAULT_TARGET);
      }
    };

    if (reducedMotion) {
      camera.position.copy(restPos);
      applyTarget();
      hasPlayedIntro.current = true;
      return;
    }

    if (!hasPlayedIntro.current) {
      // Very subtle settle from 1.07x distance so the opening frame already looks heroic
      const introStartPos = getCameraPositionAtDistance(restDistance * 1.07);
      introStartPos.y += 0.14;
      camera.position.copy(introStartPos);
      hasPlayedIntro.current = true;
    }

    applyTarget();

    tweenRef.current = gsap.to(camera.position, {
      x: restPos.x,
      y: restPos.y,
      z: restPos.z,
      duration: 1.0,
      ease: 'power2.out',
      onUpdate: applyTarget,
      onComplete: () => {
        tweenRef.current = null;
      },
    });

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
    };
  }, [camera, size.width, size.height, reducedMotion, resetSignal]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={controlsEnabled}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={2.8}
      maxDistance={13.5}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI * 0.49}
      target={[DEFAULT_TARGET.x, DEFAULT_TARGET.y, DEFAULT_TARGET.z]}
    />
  );
}
