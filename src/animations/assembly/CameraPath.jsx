import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { STUDIO_MONITOR } from './AssemblyConfig.js';

/**
 * Exact front-center camera pose facing the widescreen monitor squarely
 * for the preserved monitor-to-portfolio transition.
 */
function getMonitorFocusPose() {
  const { position, rotationY, screenCenterY, panelDepth } = STUDIO_MONITOR;
  const normal = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
  const screenWorldCenter = new THREE.Vector3(position[0], screenCenterY, position[2]).addScaledVector(
    normal,
    panelDepth / 2 + 0.002
  );
  const closePos = screenWorldCenter.clone().addScaledVector(normal, 1.42);
  const midPos = screenWorldCenter.clone().addScaledVector(normal, 4.1);
  midPos.y += 0.25;
  return { screenWorldCenter, midPos, closePos };
}

export default function CameraPath({
  cameraStateRef,
  controlsEnabled = false,
  reducedMotion = false,
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef(null);
  const lastLookRef = useRef(new THREE.Vector3(-0.2, 1.4, -0.1));
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Vector3(), []);
  const tempUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const pcCenter = useMemo(() => new THREE.Vector3(0, 1.175, 0), []);

  // 1. Far-away dark room forward approach: strictly approaching from 18.1u -> 5.25u,
  //    gentle upward arc (+0.15u crest only so horizon never drops into a pull-back illusion).
  const approachCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-7.8, 2.02, 16.2), // 0.0s: far distant dark room launch
        new THREE.Vector3(-4.5, 2.18, 10.8), // smooth forward arc revealing desk & wall
        new THREE.Vector3(-1.85, 1.94, 6.85), // curved sweep toward PC cabinet
        new THREE.Vector3(-0.78, 1.72, 5.15), // tangent-matched arrival into assembly view
      ]),
    []
  );

  const approachLookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, 1.24, 0.2), // room depth & desk edge visible on frame 0
        new THREE.Vector3(-1.1, 1.26, 0.0), // smoothly centers onto PC cabinet
        new THREE.Vector3(-0.42, 1.32, -0.06), // aligns onto interior hardware
        new THREE.Vector3(-0.2, 1.42, -0.1), // locked cleanly onto motherboard/CPU bay
      ]),
    []
  );

  // 2. Smooth living assembly camera synchronized to Groups 2 -> 6 (no abrupt turn at 2.5s)
  const assemblyPosCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 1.72, 5.15), // exact match with approachCurve end
        new THREE.Vector3(0.08, 1.62, 4.78), // Group 3: RAM + NVMe SSD
        new THREE.Vector3(-0.48, 1.22, 4.86), // Group 4: GPU + PSU lower sweep
        new THREE.Vector3(0.42, 1.56, 5.04), // Group 5: Cooler + 4 Fans
        new THREE.Vector3(0.62, 1.54, 5.12), // Group 6: Tempered Glass closure
      ]),
    []
  );

  const assemblyLookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.2, 1.42, -0.1), // exact match with approachLookCurve end
        new THREE.Vector3(-0.1, 1.4, -0.16),
        new THREE.Vector3(-0.3, 0.96, -0.05),
        new THREE.Vector3(0.0, 1.26, 0.0),
        new THREE.Vector3(0.02, 1.22, 0.0),
      ]),
    []
  );

  const monitorPose = useMemo(() => getMonitorFocusPose(), []);

  // 3. Complete developer workstation hero shot: fuller, richer presence on desktop & mobile
  const heroTarget = useMemo(() => new THREE.Vector3(1.18, 1.12, -0.05), []);
  const heroPos = useMemo(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const vFov = THREE.MathUtils.degToRad(camera.fov || 36);
    const tanHalfV = Math.tan(vFov / 2);
    const tanHalfH = tanHalfV * Math.max(aspect, 0.35);

    const distH = 2.65 / (2 * tanHalfV * 0.68);
    const distW = 5.65 / (2 * tanHalfH * 0.86);
    const dist = Math.max(distH, distW);
    const dir = new THREE.Vector3(0.2, 0.14, 0.969).normalize();
    return heroTarget.clone().addScaledVector(dir, dist);
  }, [camera.fov, heroTarget, size.width, size.height]);

  // Snap camera immediately to initial frame ONCE on mount (prevents 1-frame flash at default R3F pos
  // without resetting the camera when mobile orientation changes or browser UI resizes heroPos).
  const initializedRef = useRef(false);
  const lastReducedRef = useRef(reducedMotion);
  useEffect(() => {
    if (initializedRef.current && lastReducedRef.current === reducedMotion) return;
    initializedRef.current = true;
    lastReducedRef.current = reducedMotion;

    if (reducedMotion) {
      camera.up.copy(THREE.Object3D.DEFAULT_UP);
      camera.position.copy(heroPos);
      camera.lookAt(heroTarget);
      lastLookRef.current.copy(heroTarget);
    } else {
      approachCurve.getPointAt(0, tempPos);
      approachLookCurve.getPointAt(0, tempLook);
      camera.up.copy(THREE.Object3D.DEFAULT_UP);
      camera.position.copy(tempPos);
      camera.lookAt(tempLook);
      lastLookRef.current.copy(tempLook);
    }
    if (controlsRef.current) {
      controlsRef.current.target.copy(lastLookRef.current);
      controlsRef.current.update();
    }
  }, [camera, heroPos, heroTarget, reducedMotion, approachCurve, approachLookCurve, tempPos, tempLook]);

  // Dev-only camera sample ring buffer for runtime verification in browser console
  const traceCountRef = useRef(0);
  useEffect(() => {
    if (import.meta.env.DEV) {
      window.__PC_CAMERA_TRACE__ = [];
    }
  }, []);

  useFrame(() => {
    // Only OrbitControls moves the camera when user explicitly enables inspection
    if (controlsEnabled) return;
    const st = cameraStateRef?.current;
    if (!st) return;

    if (st.monitor > 0.001) {
      // Preserved monitor-to-portfolio transition
      const m = st.monitor;
      if (m < 0.45) {
        const k = m / 0.45;
        const eased = k * k * (3 - 2 * k);
        tempPos.copy(heroPos).lerp(monitorPose.midPos, eased);
        tempLook.copy(heroTarget).lerp(monitorPose.screenWorldCenter, eased);
      } else {
        const k = (m - 0.45) / 0.55;
        const eased = k * k * k;
        tempPos.copy(monitorPose.midPos).lerp(monitorPose.closePos, eased);
        tempLook.copy(monitorPose.screenWorldCenter);
      }
      camera.up.copy(THREE.Object3D.DEFAULT_UP);
    } else if (st.toHero > 0.001) {
      // Smooth pull-back into complete Developer Workstation Hero Shot
      const asmEnd = assemblyPosCurve.getPoint(1);
      const asmLookEnd = assemblyLookCurve.getPoint(1);
      const k = st.toHero;
      const eased = k * k * (3 - 2 * k);
      tempPos.copy(asmEnd).lerp(heroPos, eased);
      tempLook.copy(asmLookEnd).lerp(heroTarget, eased);
      camera.up.copy(THREE.Object3D.DEFAULT_UP);
    } else if (st.assemblyStage > 0.001) {
      // Coordinated assembly camera gliding between wide & subtle detail views
      const s = THREE.MathUtils.clamp(st.assemblyStage, 0, 1);
      assemblyPosCurve.getPointAt(s, tempPos);
      assemblyLookCurve.getPointAt(s, tempLook);
      camera.up.copy(THREE.Object3D.DEFAULT_UP);
    } else {
      // Smooth forward curved approach — compute camera.up BEFORE lookAt (zero 1-frame snap!)
      const t = THREE.MathUtils.clamp(st.approach, 0, 1);
      approachCurve.getPointAt(t, tempPos);
      approachLookCurve.getPointAt(t, tempLook);

      const bankEnvelope = Math.sin(t * Math.PI);
      const damp = t > 0.78 ? 1 - (t - 0.78) / 0.22 : 1;
      const bankAngle = bankEnvelope * damp * 0.042;
      tempUp.set(Math.sin(bankAngle), Math.cos(bankAngle), 0).normalize();
      camera.up.copy(tempUp);
    }

    camera.position.copy(tempPos);
    camera.lookAt(tempLook);
    lastLookRef.current.copy(tempLook);

    if (import.meta.env.DEV && window.__PC_CAMERA_TRACE__ && traceCountRef.current < 180) {
      traceCountRef.current += 1;
      if (traceCountRef.current % 6 === 0) {
        window.__PC_CAMERA_TRACE__.push({
          approach: +st.approach.toFixed(3),
          assemblyStage: +st.assemblyStage.toFixed(3),
          toHero: +st.toHero.toFixed(3),
          distPC: +tempPos.distanceTo(pcCenter).toFixed(2),
          pos: tempPos.toArray().map((v) => +v.toFixed(2)),
        });
      }
    }
  });

  // Mount OrbitControls ONLY during explicit inspection so it can never fight playback or re-renders
  if (!controlsEnabled) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={2.2}
      maxDistance={24}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.49}
      target={lastLookRef.current}
    />
  );
}
