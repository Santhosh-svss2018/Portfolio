/**
 * Centralized adaptive rendering profile.
 * Desktop settings remain 100% identical to the approved cinematic experience;
 * mobile/low-end settings dramatically cut GPU FBO passes, shader cost, and VRAM
 * while preserving the complete 3D PC assembly animation and RGB aesthetic.
 */

export function getDeviceRenderProfile() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return buildProfile(false, false);
  }

  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  const isNarrowScreen = window.innerWidth <= 900;
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;

  const isMobile = Boolean(isMobileUA || isIPadOS || (isCoarsePointer && isNarrowScreen));
  const cores = navigator.hardwareConcurrency;
  const mem = navigator.deviceMemory;
  const hasLowCores = typeof cores === 'number' && cores <= 4;
  const hasLowMem = typeof mem === 'number' && mem <= 4;
  const isLowEnd = isMobile && (hasLowCores || hasLowMem);

  return buildProfile(isMobile, isLowEnd);
}

function buildProfile(isMobile, isLowEnd) {
  if (!isMobile) {
    // Desktop: exact existing high-quality settings untouched
    return {
      isMobile: false,
      isLowEnd: false,
      dpr: [1, 1.75],
      antialias: true,
      powerPreference: 'high-performance',
      shadows: 'percentage',
      shadowMapSize: 1024,
      useContactShadows: true,
      envResolution: 256,
      usePhysicalGlass: true,
      useSecondaryLights: true,
      deskTexSize: 512,
      monitorTexScale: 1,
      anisotropy: 4,
      enableDeskCastShadow: true,
      enableMeshShadows: true,
      failsafeTimeoutMs: 0,
    };
  }

  // Mobile: smooth 60fps-friendly budget preserving the full cinematic animation & RGB look
  return {
    isMobile: true,
    isLowEnd,
    dpr: isLowEnd ? [1, 1] : [1, 1.15],
    antialias: !isLowEnd,
    powerPreference: 'default',
    shadows: false,
    shadowMapSize: 0,
    useContactShadows: false,
    envResolution: 128,
    usePhysicalGlass: false,
    useSecondaryLights: false,
    deskTexSize: 256,
    monitorTexScale: 0.5,
    anisotropy: 1,
    enableDeskCastShadow: false,
    enableMeshShadows: false,
    failsafeTimeoutMs: 26000,
  };
}
