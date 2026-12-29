import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import Computer from './Computer.jsx';
import Lighting from './Lighting.jsx';
import CameraAnimation from './CameraAnimation.jsx';
import LoadingFallback from './components/LoadingFallback.jsx';
import WebGLFallback from './components/WebGLFallback.jsx';
import SceneErrorBoundary from './components/SceneErrorBoundary.jsx';
import PreviewOverlay from './components/PreviewOverlay.jsx';
import './introScene.css';

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export default function IntroScene() {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [controlsEnabled, setControlsEnabled] = useState(import.meta.env.DEV);
  const [rgbEnabled, setRgbEnabled] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const cleanupCanvasRef = useRef(null);

  useEffect(() => {
    setWebglAvailable(checkWebGLSupport());

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const handler = (event) => setReducedMotion(event.matches);
    mq.addEventListener('change', handler);
    return () => {
      mq.removeEventListener('change', handler);
      cleanupCanvasRef.current?.();
    };
  }, []);

  const handleCreated = useCallback(({ gl }) => {
    const canvas = gl.domElement;
    const onLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);
    cleanupCanvasRef.current = () => {
      canvas.removeEventListener('webglcontextlost', onLost, false);
      canvas.removeEventListener('webglcontextrestored', onRestored, false);
    };
  }, []);

  const handleInspectReady = useCallback((info) => {
    if (import.meta.env.DEV) {
      console.info('[IntroScene] PC model ready:', info);
    }
  }, []);

  if (!webglAvailable || contextLost) {
    return (
      <div className="pc-intro-root">
        <WebGLFallback
          reason={
            contextLost
              ? 'The WebGL rendering context was interrupted. Please reload or return to the portfolio.'
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <section className="pc-intro-root" aria-label="3D Glass Cabinet PC Preview">
      <PreviewOverlay
        controlsEnabled={controlsEnabled}
        onToggleControls={() => setControlsEnabled((v) => !v)}
        rgbEnabled={rgbEnabled}
        onToggleRgb={() => setRgbEnabled((v) => !v)}
        reducedMotion={reducedMotion}
        onResetCamera={() => setResetSignal((n) => n + 1)}
      />

      <SceneErrorBoundary>
        <div className="pc-intro-canvas-wrap">
          <Suspense fallback={<LoadingFallback />}>
            <Canvas
              shadows="percentage"
              dpr={[1, 1.75]}
              camera={{ fov: 36, near: 0.1, far: 60, position: [0.89, 2.15, 5.08] }}
              gl={{
                antialias: true,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.08,
              }}
              onCreated={handleCreated}
            >
              <Lighting rgbEnabled={rgbEnabled} reducedMotion={reducedMotion} />
              <Computer
                rgbEnabled={rgbEnabled}
                reducedMotion={reducedMotion}
                onInspectReady={handleInspectReady}
              />
              <CameraAnimation
                controlsEnabled={controlsEnabled}
                reducedMotion={reducedMotion}
                resetSignal={resetSignal}
              />
            </Canvas>
          </Suspense>
        </div>
      </SceneErrorBoundary>

      <div className="pc-intro-vignette" aria-hidden="true" />
    </section>
  );
}
