import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ASSEMBLY_STEPS,
  CPU_FAN_MOUNT,
  CPU_FAN_TIMING,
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
  cpuFanStateRef,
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

      if (cpuFanStateRef?.current) {
        cpuFanStateRef.current.angle = assembled ? 40 : 0;
        cpuFanStateRef.current.spinSpeed = assembled ? 1 : 0;
        cpuFanStateRef.current.glow = assembled ? 1 : 0;
        cpuFanStateRef.current.continueSpin = false;
      }
      reg.resetCpuFanExtraSpin?.();
      if (reg.cpuFanGroup) {
        reg.cpuFanGroup.visible = true;
        reg.cpuFanGroup.position.set(...(assembled ? CPU_FAN_MOUNT.targetPos : CPU_FAN_MOUNT.entryPos));
        reg.cpuFanGroup.rotation.set(...(assembled ? CPU_FAN_MOUNT.targetRot : CPU_FAN_MOUNT.entryRot));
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

    // 2b. Dedicated Cinematic CPU Fan Installation (after CPU seats at 3.20s, before Glass at 6.05s)
    //     Reused circular blade mesh spins independently around local Y while housing stays fixed after lock.
    if (reg.cpuFanGroup) {
      const cf = CPU_FAN_MOUNT;
      const t = CPU_FAN_TIMING;
      const fPos = reg.cpuFanGroup.position;
      const fRot = reg.cpuFanGroup.rotation;

      // Phase 1: Enter smoothly from off-screen RIGHT to detached hover staging spot
      tl.fromTo(
        fPos,
        { x: cf.entryPos[0], y: cf.entryPos[1], z: cf.entryPos[2] },
        {
          x: cf.stagePos[0],
          y: cf.stagePos[1],
          z: cf.stagePos[2],
          duration: t.enterEnd - t.enterStart,
          ease: 'power2.out',
          immediateRender: false,
        },
        t.enterStart
      );
      tl.fromTo(
        fRot,
        { x: cf.entryRot[0], y: cf.entryRot[1], z: cf.entryRot[2] },
        {
          x: cf.stageRot[0],
          y: cf.stageRot[1],
          z: cf.stageRot[2],
          duration: t.travelStart - t.enterStart,
          ease: 'power2.out',
          immediateRender: false,
        },
        t.enterStart
      );

      // Phase 2: Right-to-left cinematic sweep with subtle camera-facing arc toward CPU bay
      const travelDur = t.travelEnd - t.travelStart;
      const halfA = travelDur * 0.46;
      const halfB = travelDur * 0.54;
      tl.fromTo(
        fPos,
        { x: cf.stagePos[0], y: cf.stagePos[1], z: cf.stagePos[2] },
        {
          x: cf.arcPos[0],
          y: cf.arcPos[1],
          z: cf.arcPos[2],
          duration: halfA,
          ease: 'sine.inOut',
          immediateRender: false,
        },
        t.travelStart
      );
      tl.fromTo(
        fPos,
        { x: cf.arcPos[0], y: cf.arcPos[1], z: cf.arcPos[2] },
        {
          x: cf.preInsertPos[0],
          y: cf.preInsertPos[1],
          z: cf.preInsertPos[2],
          duration: halfB,
          ease: 'power2.out',
          immediateRender: false,
        },
        t.travelStart + halfA
      );
      tl.fromTo(
        fRot,
        { x: cf.stageRot[0], y: cf.stageRot[1], z: cf.stageRot[2] },
        {
          x: cf.arcRot[0],
          y: cf.arcRot[1],
          z: cf.arcRot[2],
          duration: halfA,
          ease: 'sine.inOut',
          immediateRender: false,
        },
        t.travelStart
      );

      // Phase 3: Align squarely onto CPU bracket & slide straight inward along -Z
      tl.fromTo(
        fRot,
        { x: cf.arcRot[0], y: cf.arcRot[1], z: cf.arcRot[2] },
        {
          x: cf.targetRot[0],
          y: cf.targetRot[1],
          z: cf.targetRot[2],
          duration: 0.42,
          ease: 'power2.inOut',
          immediateRender: false,
        },
        t.alignStart
      );
      tl.fromTo(
        fPos,
        { x: cf.preInsertPos[0], y: cf.preInsertPos[1], z: cf.preInsertPos[2] },
        {
          x: cf.preLockPos[0],
          y: cf.preLockPos[1],
          z: cf.preLockPos[2],
          duration: t.insertEnd - t.alignStart,
          ease: 'power2.inOut',
          immediateRender: false,
        },
        t.alignStart
      );

      // Phase 4: Crisp mechanical lock-in click (decisive push-in + subtle recoil settle)
      tl.fromTo(
        fPos,
        { x: cf.preLockPos[0], y: cf.preLockPos[1], z: cf.preLockPos[2] },
        {
          x: cf.lockOverPos[0],
          y: cf.lockOverPos[1],
          z: cf.lockOverPos[2],
          duration: t.lockPeak - t.lockStart,
          ease: 'power3.in',
          immediateRender: false,
        },
        t.lockStart
      );
      tl.fromTo(
        fPos,
        { x: cf.lockOverPos[0], y: cf.lockOverPos[1], z: cf.lockOverPos[2] },
        {
          x: cf.targetPos[0],
          y: cf.targetPos[1],
          z: cf.targetPos[2],
          duration: t.lockEnd - t.lockPeak,
          ease: 'power2.out',
          immediateRender: false,
        },
        t.lockPeak
      );
    }

    // Independent CPU fan blade spin acceleration & continuous rotation (deterministic angle!)
    if (cpuFanStateRef?.current) {
      const st = cpuFanStateRef.current;
      const t = CPU_FAN_TIMING;
      const rate = CPU_FAN_MOUNT.spinRateRadPerSec;
      const rampDur = 0.88;
      const rampEnd = t.startupStart + rampDur;
      // Exact integral of smooth acceleration (power2.in ~ 1/3 avg) + steady spin afterward
      const rampAngle = rate * rampDur * 0.48;
      const cruiseAngle = rampAngle + rate * (TIMELINE_MARKERS.totalDuration - rampEnd);

      tl.fromTo(
        st,
        { spinSpeed: 0, glow: 0 },
        { spinSpeed: 1, glow: 0.36, duration: rampDur, ease: 'power2.in', immediateRender: false },
        t.startupStart
      );
      tl.fromTo(
        st,
        { angle: 0 },
        { angle: rampAngle, duration: rampDur, ease: 'power2.in', immediateRender: false },
        t.startupStart
      );
      tl.fromTo(
        st,
        { angle: rampAngle },
        { angle: cruiseAngle, duration: TIMELINE_MARKERS.totalDuration - rampEnd, ease: 'none', immediateRender: false },
        rampEnd
      );
      tl.fromTo(
        st,
        { glow: 0.36 },
        { glow: 1, duration: 0.55, ease: 'power2.out', immediateRender: false },
        TIMELINE_MARKERS.powerOnStart
      );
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
      if (cpuFanStateRef?.current) cpuFanStateRef.current.continueSpin = false;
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
          if (!reducedMotion && cpuFanStateRef?.current && endT >= CPU_FAN_TIMING.startupStart && !autoEnterPortfolio) {
            cpuFanStateRef.current.continueSpin = true;
          }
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
            if (cpuFanStateRef?.current) cpuFanStateRef.current.continueSpin = false;
            if (nextPaused) onSoundPauseRef.current?.();
            onPauseRef.current?.(nextPaused);
          } else {
            const cur = tl.time();
            if (cur >= masterEnd - 0.05) {
              lastPhase = '';
              reg.resetCpuFanExtraSpin?.();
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
          reg.resetCpuFanExtraSpin?.();
          onSoundResetRef.current?.();
          playRange(0, masterEnd, () => {
            if (autoEnterPortfolio) onCompleteRef.current?.();
          });
        },
        seek: (ratio) => {
          killActive();
          const t = Math.max(0, Math.min(1, ratio)) * TIMELINE_MARKERS.totalDuration;
          // Let GSAP evaluate every tween deterministically (no manual wipe before jump!)
          reg.resetCpuFanExtraSpin?.();
          if (cpuFanStateRef?.current) cpuFanStateRef.current.continueSpin = false;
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
  }, [ready, registryRef, cameraStateRef, powerRef, cpuFanStateRef, portalFadeRef, reducedMotion, autoEnterPortfolio, controllerRef]);

  return null;
}
