import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import ComponentAssembly from './assembly/ComponentAssembly.jsx';
import PowerOnSequence from './assembly/PowerOnSequence.jsx';
import CameraPath from './assembly/CameraPath.jsx';
import AssemblyTimeline from './assembly/AssemblyTimeline.jsx';
import AssemblyOverlay from './assembly/AssemblyOverlay.jsx';
import { createAssemblySoundEngine } from './assembly/soundEngine.js';
import { getDeviceRenderProfile } from './assembly/deviceProfile.js';
import LoadingFallback from './components/LoadingFallback.jsx';
import WebGLFallback from './components/WebGLFallback.jsx';
import SceneErrorBoundary from './components/SceneErrorBoundary.jsx';
import './introScene.css';
import './assemblyScene.css';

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

export default function AssemblyScene({ onComplete, autoEnterPortfolio = true }) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [assemblyReady, setAssemblyReady] = useState(false);
  const [profile] = useState(() => getDeviceRenderProfile());

  const [phaseLabel, setPhaseLabel] = useState('Entering Workspace');
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [controlsEnabled, setControlsEnabled] = useState(false);
  const [rgbEnabled, setRgbEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [showSoundPrompt, setShowSoundPrompt] = useState(false);

  const registryRef = useRef(null);
  const controllerRef = useRef(null);
  const portalFadeRef = useRef(null);
  const cleanupCanvasRef = useRef(null);
  const soundEngineRef = useRef(null);
  const completedRef = useRef(false);
  const promptDismissedRef = useRef(false);
  const promptTimerRef = useRef(null);

  const cameraStateRef = useRef({
    approach: 0,
    assemblyStage: 0,
    toHero: 0,
    monitor: 0,
  });

  const powerRef = useRef({
    studioLight: 0.22,
    fogReveal: 0.2,
    fanRgb: [0, 0, 0, 0],
    stripRgb: 0,
    interiorLight: 0,
    deskAmbient: 0,
    fanSpeed: 0,
    monitorGlow: 0,
  });

  const cpuFanStateRef = useRef({
    angle: 0,
    spinSpeed: 0,
    glow: 0,
    continueSpin: false,
  });

  useEffect(() => {
    setWebglAvailable(checkWebGLSupport());
    const engine = createAssemblySoundEngine({
      onStateChange: ({ enabled, blocked }) => {
        setSoundEnabled(enabled);
        setAudioBlocked(blocked);
        if (!blocked || !enabled) {
          promptDismissedRef.current = true;
          setShowSoundPrompt(false);
          if (promptTimerRef.current) {
            clearTimeout(promptTimerRef.current);
            promptTimerRef.current = null;
          }
        } else if (!promptDismissedRef.current) {
          setShowSoundPrompt(true);
          if (!promptTimerRef.current) {
            promptTimerRef.current = setTimeout(() => {
              promptDismissedRef.current = true;
              setShowSoundPrompt(false);
              promptTimerRef.current = null;
            }, 5500);
          }
        }
      },
    });
    soundEngineRef.current = engine;

    const cleanupPrompt = () => {
      if (promptTimerRef.current) {
        clearTimeout(promptTimerRef.current);
        promptTimerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        engine.onPause();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const onChange = (e) => setReducedMotion(e.matches);
      mq.addEventListener('change', onChange);
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        mq.removeEventListener('change', onChange);
        cleanupPrompt();
        cleanupCanvasRef.current?.();
        engine.dispose({ graceful: completedRef.current });
        soundEngineRef.current = null;
      };
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cleanupPrompt();
      cleanupCanvasRef.current?.();
      engine.dispose({ graceful: completedRef.current });
      soundEngineRef.current = null;
    };
  }, []);

  // Mobile safety net: ensures slow/throttled mobile browsers can never remain stuck on the intro forever.
  // Gated on assemblyReady so slow cellular GLB downloads aren't cut off mid-animation,
  // with a longer 45s load failsafe if hardware loading itself stalls.
  useEffect(() => {
    if (!autoEnterPortfolio || reducedMotion || isPaused || controlsEnabled || !profile.failsafeTimeoutMs) return;
    const timeoutMs = assemblyReady ? profile.failsafeTimeoutMs : 45000;
    const id = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
    }, timeoutMs);
    return () => clearTimeout(id);
  }, [autoEnterPortfolio, reducedMotion, isPaused, controlsEnabled, assemblyReady, profile.failsafeTimeoutMs, onComplete]);

  const handleCreated = useCallback(({ gl }) => {
    const canvas = gl.domElement;
    const onLost = (e) => {
      e.preventDefault();
      soundEngineRef.current?.onPause();
      setContextLost(true);
    };
    const onRestored = () => setContextLost(false);
    canvas.addEventListener('webglcontextlost', onLost, false);
    canvas.addEventListener('webglcontextrestored', onRestored, false);
    cleanupCanvasRef.current = () => {
      canvas.removeEventListener('webglcontextlost', onLost, false);
      canvas.removeEventListener('webglcontextrestored', onRestored, false);
    };
  }, []);

  const handleReady = useCallback(() => {
    setAssemblyReady(true);
  }, []);

  const handleComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  }, [onComplete]);

  const handleEnterPortfolio = useCallback(() => {
    setControlsEnabled(false);
    if (controllerRef.current) {
      controllerRef.current.enterPortfolio();
    } else {
      handleComplete();
    }
  }, [handleComplete]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  const handleReplay = useCallback(() => {
    completedRef.current = false;
    setControlsEnabled(false);
    controllerRef.current?.replay();
  }, []);

  const handleToggleSound = useCallback(() => {
    const engine = soundEngineRef.current;
    // If sound is enabled but browser autoplay kept AudioContext suspended, a single click unlocks it
    if (soundEnabled && (audioBlocked || engine?.isBlocked?.())) {
      engine?.unlock?.();
      return;
    }
    const next = !soundEnabled;
    setSoundEnabled(next);
    engine?.setEnabled(next);
  }, [soundEnabled, audioBlocked]);

  const handleTimeUpdate = useCallback((t) => {
    soundEngineRef.current?.onTimelineTick(t);
  }, []);

  const handleSoundReset = useCallback(() => {
    soundEngineRef.current?.onReset();
  }, []);

  const handleSoundSeek = useCallback((t) => {
    soundEngineRef.current?.onSeek(t);
  }, []);

  const handleSoundPause = useCallback(() => {
    soundEngineRef.current?.onPause();
  }, []);

  if (!webglAvailable || contextLost) {
    return (
      <div className="asm-root">
        <WebGLFallback
          reason={
            contextLost
              ? 'WebGL rendering context was interrupted. You can continue straight to the portfolio.'
              : undefined
          }
          onContinue={handleSkip}
        />
      </div>
    );
  }

  return (
    <section className="asm-root" aria-label="3D PC Assembly Cinematic Intro">
      <AssemblyOverlay
        phaseLabel={phaseLabel}
        progress={progress}
        isPaused={isPaused}
        controlsEnabled={controlsEnabled}
        rgbEnabled={rgbEnabled}
        soundEnabled={soundEnabled}
        audioBlocked={audioBlocked}
        showSoundPrompt={showSoundPrompt}
        reducedMotion={reducedMotion}
        onTogglePause={() => controllerRef.current?.togglePause()}
        onReplay={handleReplay}
        onToggleControls={() => setControlsEnabled((v) => !v)}
        onToggleRgb={() => setRgbEnabled((v) => !v)}
        onToggleSound={handleToggleSound}
        onSeek={(ratio) => controllerRef.current?.seek(ratio)}
        onEnterPortfolio={handleEnterPortfolio}
        onSkip={handleSkip}
      />

      <SceneErrorBoundary>
        <div className="asm-canvas-wrap">
          <Suspense
            fallback={
              <LoadingFallback
                label="Preparing 3D Workstation"
                sub="Loading cabinet, PSU & NVMe hardware…"
              />
            }
          >
            <Canvas
              shadows={profile.shadows}
              dpr={profile.dpr}
              camera={{ fov: 36, near: 0.1, far: 95, position: [-7.8, 2.02, 16.2] }}
              gl={{
                antialias: profile.antialias,
                powerPreference: profile.powerPreference,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.06,
              }}
              onCreated={handleCreated}
            >
              <PowerOnSequence
                powerRef={powerRef}
                rgbEnabled={rgbEnabled}
                reducedMotion={reducedMotion}
                profile={profile}
              />
              <ComponentAssembly
                registryRef={registryRef}
                powerRef={powerRef}
                cpuFanStateRef={cpuFanStateRef}
                rgbEnabled={rgbEnabled}
                reducedMotion={reducedMotion}
                profile={profile}
                onReady={handleReady}
              />
              <CameraPath
                cameraStateRef={cameraStateRef}
                controlsEnabled={controlsEnabled}
                reducedMotion={reducedMotion}
              />
              <AssemblyTimeline
                ready={assemblyReady}
                registryRef={registryRef}
                cameraStateRef={cameraStateRef}
                powerRef={powerRef}
                cpuFanStateRef={cpuFanStateRef}
                portalFadeRef={portalFadeRef}
                reducedMotion={reducedMotion}
                autoEnterPortfolio={autoEnterPortfolio}
                onProgress={setProgress}
                onPhaseChange={setPhaseLabel}
                onPauseChange={setIsPaused}
                onTimeUpdate={handleTimeUpdate}
                onSoundReset={handleSoundReset}
                onSoundSeek={handleSoundSeek}
                onSoundPause={handleSoundPause}
                onComplete={handleComplete}
                controllerRef={controllerRef}
              />
            </Canvas>
          </Suspense>
        </div>
      </SceneErrorBoundary>

      <div ref={portalFadeRef} className="asm-portal-fade" aria-hidden="true" />
      <div className="asm-vignette" aria-hidden="true" />
    </section>
  );
}
