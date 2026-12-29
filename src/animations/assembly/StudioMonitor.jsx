import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { STUDIO_MONITOR } from './AssemblyConfig.js';

/**
 * Generates a crisp, lightweight CanvasTexture depicting Santhosh Sekar's actual portfolio hero
 * so the monitor screen feels authentic during the Hero Shot & Monitor-to-Portfolio transition.
 * Zero external image/network fetches and properly disposed on unmount.
 */
function createPortfolioScreenTexture(scale = 1, anisotropy = 4) {
  const width = 1024;
  const height = 576;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  if (scale !== 1) ctx.scale(scale, scale);

  // Deep navy portfolio background matching Portfolio.css
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#050811');
  bg.addColorStop(0.55, '#090e1a');
  bg.addColorStop(1, '#0d1527');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient glow orbs
  const orb1 = ctx.createRadialGradient(140, 110, 10, 140, 110, 280);
  orb1.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
  orb1.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, width, height);

  const orb2 = ctx.createRadialGradient(890, 470, 10, 890, 470, 320);
  orb2.addColorStop(0, 'rgba(168, 85, 247, 0.18)');
  orb2.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, width, height);

  // Top nav bar
  ctx.fillStyle = 'rgba(5, 8, 17, 0.78)';
  ctx.fillRect(0, 0, width, 62);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.fillRect(0, 62, width, 1);

  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Santhosh', 58, 39);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('.dev', 158, 39);

  // Nav links
  const navItems = ['Home', 'About', 'Skills', 'Projects', 'Certificates', 'Contact'];
  ctx.font = '500 15px system-ui, -apple-system, sans-serif';
  let nx = 470;
  navItems.forEach((item, idx) => {
    ctx.fillStyle = idx === 0 ? '#38bdf8' : '#94a3b8';
    ctx.fillText(item, nx, 38);
    nx += item.length * 8 + 30;
  });

  // Status pill
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 58, 126, 336, 32, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(76, 142, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#34d399';
  ctx.fillText('Member of Technical Team @ JM Creations', 92, 147);

  // Hero heading
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText("Hello there! I'm", 58, 202);

  ctx.font = '800 62px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Santhosh ', 58, 266);
  const nameGrad = ctx.createLinearGradient(340, 220, 560, 270);
  nameGrad.addColorStop(0, '#00d8ff');
  nameGrad.addColorStop(0.5, '#3b82f6');
  nameGrad.addColorStop(1, '#a855f7');
  ctx.fillStyle = nameGrad;
  ctx.fillText('Sekar', 344, 266);

  ctx.font = '700 28px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('Full Stack Web Developer', 58, 314);

  // Description lines
  ctx.font = '400 16px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Computer Science & Engineering student building responsive,', 58, 358);
  ctx.fillText('high-performance web applications and AI-powered solutions.', 58, 384);

  // CTA buttons
  const btnGrad = ctx.createLinearGradient(58, 418, 232, 464);
  btnGrad.addColorStop(0, '#00d8ff');
  btnGrad.addColorStop(0.5, '#3b82f6');
  btnGrad.addColorStop(1, '#a855f7');
  ctx.fillStyle = btnGrad;
  roundRect(ctx, 58, 418, 174, 46, 23);
  ctx.fill();
  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#050811';
  ctx.fillText('View My Work →', 86, 446);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.strokeStyle = 'rgba(148,163,184,0.32)';
  roundRect(ctx, 250, 418, 148, 46, 23);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('Get Resume', 280, 446);

  // Right-side stylized code/profile card
  const cardX = 650;
  const cardY = 128;
  const cardW = 310;
  const cardH = 310;
  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
  cardGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.16)');
  cardGrad.addColorStop(1, 'rgba(168, 85, 247, 0.22)');
  ctx.fillStyle = cardGrad;
  roundRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();

  ctx.fillStyle = '#0d1527';
  roundRect(ctx, cardX + 6, cardY + 6, cardW - 12, cardH - 12, 23);
  ctx.fill();

  // Inner code window decoration on monitor card
  ctx.fillStyle = '#f87171';
  ctx.beginPath();
  ctx.arc(cardX + 34, cardY + 34, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(cardX + 52, cardY + 34, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.arc(cardX + 70, cardY + 34, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '500 15px monospace';
  const codeLines = [
    ['const ', '#a855f7', 'dev = {', '#e2e8f0'],
    ['  name: ', '#94a3b8', '"Santhosh Sekar",', '#38bdf8'],
    ['  role: ', '#94a3b8', '"Full Stack Dev",', '#34d399'],
    ['  stack: ', '#94a3b8', '["React", "Three.js",', '#fbbf24'],
    ['          ', '#94a3b8', ' "Python", "GenAI"],', '#fbbf24'],
    ['  status: ', '#94a3b8', '"Building…"', '#38bdf8'],
    ['};', '#e2e8f0', '', ''],
  ];
  codeLines.forEach(([a, ac, b, bc], i) => {
    const cy = cardY + 96 + i * 28;
    ctx.fillStyle = ac;
    ctx.fillText(a, cardX + 30, cy);
    if (b) {
      ctx.fillStyle = bc;
      ctx.fillText(b, cardX + 30 + ctx.measureText(a).width, cy);
    }
  });

  // Subtle bottom stats strip
  ctx.fillStyle = 'rgba(14, 22, 41, 0.78)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  roundRect(ctx, 58, 496, 902, 54, 14);
  ctx.fill();
  ctx.stroke();

  const stats = [
    ['16+', 'Certifications'],
    ['4+', 'Internships'],
    ['5+', 'Web Projects'],
    ['100%', 'Responsive'],
  ];
  stats.forEach(([val, lbl], i) => {
    const sx = 128 + i * 222;
    ctx.font = '800 20px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(val, sx, 523);
    ctx.font = '500 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(lbl, sx, 540);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function StudioMonitor({
  screenRef,
  monitorGroupRef,
  powerLedRef,
  rearBarRef,
  profile,
}) {
  const localScreenMatRef = useRef(null);
  const localLedRef = useRef(null);
  const localRearBarRef = useRef(null);
  const texScale = profile?.monitorTexScale ?? 1;
  const anisotropy = profile?.anisotropy ?? 4;
  const enableShadows = profile?.enableMeshShadows ?? true;
  const screenTexture = useMemo(
    () => createPortfolioScreenTexture(texScale, anisotropy),
    [texScale, anisotropy]
  );

  useEffect(() => {
    if (screenRef) screenRef.current = localScreenMatRef.current;
    if (powerLedRef) powerLedRef.current = localLedRef.current;
    if (rearBarRef) rearBarRef.current = localRearBarRef.current;
    return () => {
      screenTexture.dispose();
    };
  }, [screenRef, powerLedRef, rearBarRef, screenTexture]);

  const { position, rotationY, screenWidth, screenHeight, screenCenterY, bezelThickness, panelDepth } =
    STUDIO_MONITOR;
  const frameW = screenWidth + bezelThickness * 2;
  const frameH = screenHeight + bezelThickness * 2.4;

  return (
    <group
      ref={monitorGroupRef}
      name="studio-monitor-root"
      position={position}
      rotation={[0, rotationY, 0]}
    >
      {/* Heavy matte anodized base plate */}
      <mesh position={[0, 0.022, 0.02]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[0.88, 0.044, 0.56]} />
        <meshStandardMaterial color="#181b23" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Angled brushed aluminum neck stand */}
      <mesh position={[0, 0.56, -0.14]} rotation={[0.14, 0, 0]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[0.18, 1.12, 0.065]} />
        <meshStandardMaterial color="#202430" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Display housing */}
      <group position={[0, screenCenterY, -0.02]}>
        <mesh castShadow={enableShadows} receiveShadow={enableShadows}>
          <boxGeometry args={[frameW, frameH, panelDepth]} />
          <meshStandardMaterial color="#12151c" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Subtle rear accent bar (starts OFF until power-on) */}
        <mesh position={[0, 0, -panelDepth / 2 - 0.008]}>
          <boxGeometry args={[screenWidth * 0.65, 0.03, 0.012]} />
          <meshStandardMaterial
            ref={localRearBarRef}
            color="#11151d"
            emissive="#3b82f6"
            emissiveIntensity={0}
          />
        </mesh>

        {/* Portfolio display panel (completely dark/off at t=0, wakes up during power-on) */}
        <mesh position={[0, 0.01, panelDepth / 2 + 0.002]}>
          <planeGeometry args={[screenWidth, screenHeight]} />
          <meshStandardMaterial
            ref={localScreenMatRef}
            map={screenTexture}
            emissiveMap={screenTexture}
            emissive="#ffffff"
            emissiveIntensity={0}
            roughness={0.14}
            metalness={0.08}
            color="#07090e"
          />
        </mesh>

        {/* Thin bottom power LED indicator (starts OFF until power-on) */}
        <mesh position={[frameW * 0.44, -frameH * 0.47, panelDepth / 2 + 0.004]}>
          <sphereGeometry args={[0.012, 12, 12]} />
          <meshStandardMaterial
            ref={localLedRef}
            color="#0b121c"
            emissive="#00d8ff"
            emissiveIntensity={0}
          />
        </mesh>
      </group>
    </group>
  );
}
