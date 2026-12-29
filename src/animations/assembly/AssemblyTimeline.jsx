import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ASSEMBLY_STEPS,
  PHASE_LABELS,
  TIMELINE_MARKERS,
} from './AssemblyConfig.js';

/**
 * Deterministic master GSAP timeline using explicit fromTo() tweens for EVERY property
 * so scrubbing, replaying, and React StrictMode double-mounts NEVER cache stale start values
 * or reverse assembly direction (components ALWAYS start outside & move strictly inward).
 */
export default function AssemblyTimeline({
  ready,
  registryRef,
  cameraStateRef,
  powerRef,
  portalFadeRef,
  reducedMotion = false,
  autoEnterPortfolio = false,
  onProgress,
  onPhaseChange,
  onPauseChange,
  onTimeUpdate,
  onSoundReset,
  onSoundSeek,
  onSoundPause,
  onComplete,
  controllerRef,
}) {
  const onProgressRef = useRef(onProgress);
  const onPhaseRef = useRef(onPhaseChange);
  const onPauseRef = useRef(onPauseChange);
  const onTimeRef = useRef(onTimeUpdate);
  const onSoundResetRef = useRef(onSoundReset);
  const onSoundSeekRef = useRef(onSoundSeek);
  const onSoundPauseRef = useRef(onSoundPause);
  const onCompleteRef = useRef(onComplete);
  onProgressRef.current = onProgress;
  onPhaseRef.current = onPhaseChange;
  onPauseRef.current = onPauseChange;
  onTimeRef.current = onTimeUpdate;
  onSoundResetRef.current = onSoundReset;
  onSoundSeekRef.current = onSoundSeek;
  onSoundPauseRef.current = onSoundPause;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const reg = registryRef?.current;
    if (!ready || !reg || !cameraStateRef?.current || !powerRef?.current) return;

    // Keep timeline progression smooth on mobile frame hitches without skipping the intro
    gsap.ticker.lagSmoothing(500, 33);

    let activeTween = null;
    let lastPhase = '';

    const killActive = () => {
      if (activeTween) {
        activeTween.kill();
        activeTween = null;
      }
    };

    let lastHudTick = -1;
    const updateHud = (time, force = false) => {
      if (force || Math.abs(time - lastHudTick) >= 0.045) {
        lastHudTick = time;
        onProgressRef.current?.(Math.max(0, Math.min(1, time / TIMELINE_MARKERS.totalDuration)));
      }
      let active = PHASE_LABELS[0].text;
      for (const p of PHASE_LABELS) {
        if (time >= p.at) active = p.text;
      }
      if (active !== lastPhase) {
        lastPhase = active;
        onPhaseRef.current?.(active);
      }
    };

    // Ensure fanRgb array exists cleanly
    if (!Array.isArray(powerRef.current.fanRgb)) {
      powerRef.current.fanRgb = [0, 0, 0, 0];
    }

    const applyExplicitState = (assembled) => {
      cameraStateRef.current.approach = assembled ? 1 : 0;
      cameraStateRef.current.assemblyStage = assembled ? 1 : 0;
      cameraStateRef.current.toHero = assembled ? 1 : 0;
      cameraStateRef.current.monitor = 0;

      powerRef.current.studioLight = assembled ? 1 : 0.22;
      powerRef.current.fogReveal = assembled ? 1 : 0.2;
      powerRef.current.stripRgb = assembled ? 1 : 0;
      powerRef.current.interiorLight = assembled ? 1 : 0;
      powerRef.current.deskAmbient = assembled ? 1 : 0;
      powerRef.current.fanSpeed = 0;
      powerRef.current.monitorGlow = assembled ? 1 : 0;
      for (let i = 0; i < 4; i++) {
        powerRef.current.fanRgb[i] = assembled ? 1 : 0;
      }

      if (portalFadeRef?.current) {
        portalFadeRef.current.style.opacity = '0';
      }

      for (const step of ASSEMBLY_STEPS) {
        const entry = reg.steps[step.id];
        if (!entry) continue;
        if (entry.kind === 'group') {
          entry.object.visible = true;
          entry.object.position.copy(assembled || entry.alwaysVisible ? entry.restPos : entry.startPos);
          entry.object.rotation.copy(assembled || entry.alwaysVisible ? entry.restRot : entry.startRot);
        } else {
          entry.targets.forEach((t) => {
            t.object.visible = true;
            t.object.position.copy(assembled || entry.alwaysVisible ? t.restPos : t.startPos);
            if (t.startRot) {
              t.object.rotation.copy(assembled || entry.alwaysVisible ? t.restRot : t.startRot);
            } else {
              t.object.rotation.copy(t.restRot);
            }
          });
        }
      }
    };

    // Start deterministically in empty-chassis / off-monitor / off-RGB / stationary-fans state
    applyExplicitState(reducedMotion);

    const masterEnd = autoEnterPortfolio
      ? TIMELINE_MARKERS.monitorEnd
      : TIMELINE_MARKERS.heroHoldEnd;

    const tl = gsap.timeline({ paused: true });

    // 1. Progressive room lighting & curved opening reveal (0 -> 2.1s)
    tl.fromTo(
      powerRef.current,
      { studioLight: 0.22, fogReveal: 0.2 },
      { studioLight: 1, fogReveal: 1, duration: 1.85, ease: 'power2.out', immediateRender: false },
      0.05
    );
    tl.fromTo(
      cameraStateRef.current,
      { approach: 0 },
      { approach: 1, duration: TIMELINE_MARKERS.approachEnd, ease: 'sine.out', immediateRender: false },
      0
    );

    // 1b. Synchronized 5-point camera choreography flowing through Groups 2 -> 6
    tl.fromTo(
      cameraStateRef.current,
      { assemblyStage: 0 },
      {
        assemblyStage: 1,
        duration: TIMELINE_MARKERS.assemblyEnd - TIMELINE_MARKERS.approachEnd,
        ease: 'none',
        immediateRender: false,
      },
      TIMELINE_MARKERS.approachEnd
    );

    // 2. Coordinated 6-group hardware assembly — explicit fromTo() guarantees inward direction ONLY
    for (const step of ASSEMBLY_STEPS) {
      if (step.alwaysVisible) continue;
      const entry = reg.steps[step.id];
      if (!entry) continue;

      if (entry.kind === 'group') {
        if (entry.midPos) {
          const halfA = step.duration * 0.48;
          const halfB = step.duration * 0.52;
          tl.fromTo(
            entry.object.position,
            { x: entry.startPos.x, y: entry.startPos.y, z: entry.startPos.z },
            {
              x: entry.midPos.x,
              y: entry.midPos.y,
              z: entry.midPos.z,
              duration: halfA,
              ease: 'power2.out',
              immediateRender: false,
            },
            step.start
          );
          tl.fromTo(
            entry.object.position,
            { x: entry.midPos.x, y: entry.midPos.y, z: entry.midPos.z },
            {
              x: entry.restPos.x,
              y: entry.restPos.y,
              z: entry.restPos.z,
              duration: halfB,
              ease: 'power2.inOut',
              immediateRender: false,
            },
            step.start + halfA
          );
        } else {
          tl.fromTo(
            entry.object.position,
            { x: entry.startPos.x, y: entry.startPos.y, z: entry.startPos.z },
            {
              x: entry.restPos.x,
              y: entry.restPos.y,
              z: entry.restPos.z,
              duration: step.duration,
              ease: step.ease,
              immediateRender: false,
            },
            step.start
          );
        }
        tl.fromTo(
          entry.object.rotation,
          { x: entry.startRot.x, y: entry.startRot.y, z: entry.startRot.z },
          {
            x: entry.restRot.x,
            y: entry.restRot.y,
            z: entry.restRot.z,
            duration: step.duration,
            ease: step.ease,
            immediateRender: false,
          },
          step.start
        );
      } else {
        entry.targets.forEach((t) => {
          if (t.midPos) {
            const halfA = step.duration * 0.48;
            const halfB = step.duration * 0.52;
            tl.fromTo(
              t.object.position,
              { x: t.startPos.x, y: t.startPos.y, z: t.startPos.z },
              {
                x: t.midPos.x,
                y: t.midPos.y,
                z: t.midPos.z,
                duration: halfA,
                ease: 'power2.out',
                immediateRender: false,
              },
              step.start
            );
            tl.fromTo(
              t.object.position,
              { x: t.midPos.x, y: t.midPos.y, z: t.midPos.z },
              {
                x: t.restPos.x,
                y: t.restPos.y,
                z: t.restPos.z,
                duration: halfB,
                ease: 'power2.inOut',
                immediateRender: false,
              },
              step.start + halfA
            );
          } else {
            tl.fromTo(
              t.object.position,
              { x: t.startPos.x, y: t.startPos.y, z: t.startPos.z },
              {
                x: t.restPos.x,
                y: t.restPos.y,
                z: t.restPos.z,
                duration: step.duration,
                ease: step.ease,
                immediateRender: false,
              },
              step.start
            );
          }
          if (t.startRot) {
            tl.fromTo(
              t.object.rotation,
              { x: t.startRot.x, y: t.startRot.y, z: t.startRot.z },
              {
                x: t.restRot.x,
                y: t.restRot.y,
                z: t.restRot.z,
                duration: step.duration,
                ease: step.ease,
                immediateRender: false,
              },
              step.start
            );
          }
        });
      }
    }

    // 3. Progressive power-on sequence (all strictly 0 before powerOnStart!)
    tl.fromTo(
      powerRef.current,
      { stripRgb: 0, interiorLight: 0 },
      { stripRgb: 1, interiorLight: 0.72, duration: 0.58, ease: 'power2.out', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart
    );
    [0, 1, 2, 3].forEach((idx) => {
      tl.fromTo(
        powerRef.current.fanRgb,
        { [idx]: 0 },
        { [idx]: 1, duration: 0.34, ease: 'power2.out', immediateRender: false },
        TIMELINE_MARKERS.powerOnStart + 0.28 + idx * 0.12
      );
    });
    tl.fromTo(
      powerRef.current,
      { interiorLight: 0.72 },
      { interiorLight: 1, duration: 0.65, ease: 'power2.out', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart + 0.45
    );
    tl.fromTo(
      powerRef.current,
      { fanSpeed: 0 },
      { fanSpeed: 1, duration: 1.25, ease: 'power2.inOut', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart + 0.4
    );
    tl.fromTo(
      powerRef.current,
      { deskAmbient: 0 },
      { deskAmbient: 1, duration: 0.95, ease: 'power2.out', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart + 0.65
    );
    tl.fromTo(
      powerRef.current,
      { monitorGlow: 0 },
      { monitorGlow: 1, duration: 0.9, ease: 'power2.out', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart + 0.85
    );

    // 4. Pull smoothly into Developer Workstation Hero Shot
    tl.fromTo(
      cameraStateRef.current,
      { toHero: 0 },
      { toHero: 1, duration: 1.48, ease: 'power2.inOut', immediateRender: false },
      TIMELINE_MARKERS.powerOnStart + 0.38
    );

    // 5. Preserved monitor-to-portfolio zoom & cross-fade
    tl.fromTo(
      cameraStateRef.current,
      { monitor: 0 },
      {
        monitor: 1,
        duration: TIMELINE_MARKERS.monitorEnd - TIMELINE_MARKERS.monitorStart,
        ease: 'power2.inOut',
        immediateRender: false,
      },
      TIMELINE_MARKERS.monitorStart
    );
    if (portalFadeRef?.current) {
      tl.fromTo(
        portalFadeRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.62, ease: 'power2.in', immediateRender: false },
        TIMELINE_MARKERS.monitorEnd - 0.62
      );
    }

    const playRange = (fromTime, toTime, onDone) => {
      killActive();
      tl.pause(fromTime, false);
      updateHud(fromTime, true);
      onPauseRef.current?.(false);
      activeTween = tl.tweenFromTo(fromTime, toTime, {
        ease: 'none',
        onUpdate: () => {
          const cur = tl.time();
          updateHud(cur);
          onTimeRef.current?.(cur);
        },
        onComplete: () => {
          activeTween = null;
          const endT = tl.time();
          updateHud(endT, true);
          onTimeRef.current?.(endT);
          onPauseRef.current?.(true);
          onDone?.();
        },
      });
    };

    if (controllerRef) {
      controllerRef.current = {
        togglePause: () => {
          if (activeTween) {
            const nextPaused = !activeTween.paused();
            activeTween.paused(nextPaused);
            if (nextPaused) onSoundPauseRef.current?.();
            onPauseRef.current?.(nextPaused);
          } else {
            const cur = tl.time();
            if (cur >= masterEnd - 0.05) {
              lastPhase = '';
              onSoundResetRef.current?.();
              playRange(0, masterEnd, () => {
                if (autoEnterPortfolio) onCompleteRef.current?.();
              });
            } else {
              onSoundSeekRef.current?.(cur);
              playRange(cur, masterEnd, () => {
                if (autoEnterPortfolio) onCompleteRef.current?.();
              });
            }
          }
        },
        replay: () => {
          killActive();
          lastPhase = '';
          onSoundResetRef.current?.();
          playRange(0, masterEnd, () => {
            if (autoEnterPortfolio) onCompleteRef.current?.();
          });
        },
        seek: (ratio) => {
          killActive();
          const t = Math.max(0, Math.min(1, ratio)) * TIMELINE_MARKERS.totalDuration;
          // Let GSAP evaluate every tween deterministically (no manual wipe before jump!)
          onSoundSeekRef.current?.(t);
          tl.pause(t, false);
          updateHud(t, true);
          onPauseRef.current?.(true);
        },
        enterPortfolio: () => {
          if (reducedMotion) {
            onCompleteRef.current?.();
            return;
          }
          onSoundSeekRef.current?.(TIMELINE_MARKERS.monitorStart);
          playRange(TIMELINE_MARKERS.monitorStart, TIMELINE_MARKERS.monitorEnd, () => {
            onCompleteRef.current?.();
          });
        },
      };
    }

    if (reducedMotion) {
      applyExplicitState(true);
      tl.time(TIMELINE_MARKERS.heroHoldEnd, false);
      powerRef.current.fanSpeed = 0;
      cameraStateRef.current.monitor = 0;
      onSoundSeekRef.current?.(TIMELINE_MARKERS.heroHoldEnd);
      updateHud(TIMELINE_MARKERS.heroHoldEnd, true);
      onPauseRef.current?.(true);
    } else {
      onSoundResetRef.current?.();
      playRange(0, masterEnd, () => {
        if (autoEnterPortfolio) onCompleteRef.current?.();
      });
    }

    return () => {
      killActive();
      tl.kill();
    };
  }, [ready, registryRef, cameraStateRef, powerRef, portalFadeRef, reducedMotion, autoEnterPortfolio, controllerRef]);

  return null;
}
