import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Lightweight animated 3D friendly AI robot head built with pure Three.js.
 * - Rounded, soft ceramic aesthetic (no boxy shapes, no harsh neon)
 * - Eyes & head follow both mouse AND touch smoothly
 * - Tapping / clicking triggers a joyful happy blink + friendly wave bounce
 * - Mobile-first: pixel ratio capped at 2, pauses when tab is hidden
 * - Respects prefers-reduced-motion
 */
export function FallbackOrb({ onTap, isHappy }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Tap friendly AI robot to say hi"
      className="flex h-full w-full cursor-pointer items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)]"
    >
      <div
        className={`relative h-48 w-48 sm:h-64 sm:w-64 transition-transform duration-300 ${
          isHappy ? 'scale-105 -rotate-3' : 'animate-gentle-float'
        }`}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-sky-300/35 via-indigo-200/30 to-white/60 blur-2xl dark:from-sky-500/20 dark:via-indigo-500/20 dark:to-slate-900/40" />
        <div className="relative flex h-full w-full items-center justify-center rounded-[46%] border border-white/80 bg-gradient-to-br from-white via-sky-50 to-indigo-50 shadow-xl shadow-indigo-200/35 dark:border-slate-700/70 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950/60">
          <div className="flex h-20 w-36 items-center justify-center gap-5 rounded-[40%] bg-slate-900/95 shadow-inner dark:bg-slate-950">
            <span
              className={`rounded-full bg-sky-300 transition-all duration-200 ${
                isHappy ? 'h-2.5 w-6' : 'h-6 w-3.5'
              }`}
            />
            <span
              className={`rounded-full bg-sky-300 transition-all duration-200 ${
                isHappy ? 'h-2.5 w-6' : 'h-6 w-3.5'
              }`}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

export default function RobotHead3D({ isDark = false }) {
  const containerRef = useRef(null);
  const materialsRef = useRef(null);
  const reactionRef = useRef({ active: false, elapsed: 0 });
  const [webglError, setWebglError] = useState(false);
  const [fallbackHappy, setFallbackHappy] = useState(false);

  const triggerReaction = () => {
    reactionRef.current.active = true;
    reactionRef.current.elapsed = 0;
    if (webglError) {
      setFallbackHappy(true);
      setTimeout(() => setFallbackHappy(false), 750);
    }
  };

  // Smoothly update palette when light/dark theme switches without recreating WebGL context
  useEffect(() => {
    const mats = materialsRef.current;
    if (!mats) return;

    if (isDark) {
      mats.shell.color.set('#dce6f5');
      mats.shell.roughness = 0.24;
      mats.trim.color.set('#6366f1');
      mats.visor.color.set('#0b1224');
      mats.halo.color.set('#818cf8');
      mats.halo.opacity = 0.24;
      mats.keyLight.intensity = 1.45;
      mats.rimLight.intensity = 1.45;
      mats.hemiLight.intensity = 1.0;
    } else {
      mats.shell.color.set('#ffffff');
      mats.shell.roughness = 0.2;
      mats.trim.color.set('#4f46e5');
      mats.visor.color.set('#111c33');
      mats.halo.color.set('#4f46e5');
      mats.halo.opacity = 0.16;
      mats.keyLight.intensity = 1.35;
      mats.rimLight.intensity = 1.05;
      mats.hemiLight.intensity = 1.25;
    }
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 240;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const updateCameraDistance = (w, h) => {
      const aspect = Math.max(0.5, w / Math.max(h, 1));
      const fovRad = (34 * Math.PI) / 180;
      const fitWidthZ = 4.3 / (2 * Math.tan(fovRad / 2) * aspect);
      camera.position.set(0, 0.12, Math.max(5.4, Math.min(7.4, fitWidthZ)));
    };
    updateCameraDistance(width, height);

    // Soft studio lighting (no harsh neon)
    const hemiLight = new THREE.HemisphereLight('#eef6ff', '#c7d2fe', 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(3.2, 4.2, 4.5);
    scene.add(keyLight);

    const skyFill = new THREE.DirectionalLight('#7dd3fc', 0.88);
    skyFill.position.set(-4, 1.4, 2.8);
    scene.add(skyFill);

    const rimLight = new THREE.DirectionalLight('#818cf8', 1.05);
    rimLight.position.set(2.5, -1.8, -3.5);
    scene.add(rimLight);

    // Shared materials (soft ceramic + subtle sky/indigo accents)
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: '#111c33',
      roughness: 0.1,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const eyeMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });

    const cheekMat = new THREE.MeshBasicMaterial({
      color: '#a5b4fc',
      transparent: true,
      opacity: 0.28,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: '#4f46e5',
      roughness: 0.28,
      metalness: 0.25,
    });

    const earInnerMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 0.16,
      roughness: 0.25,
      metalness: 0.08,
    });

    const haloMat = new THREE.MeshBasicMaterial({
      color: '#4f46e5',
      transparent: true,
      opacity: 0.16,
    });

    materialsRef.current = {
      shell: shellMat,
      trim: trimMat,
      visor: visorMat,
      halo: haloMat,
      keyLight,
      rimLight,
      hemiLight,
    };

    const root = new THREE.Group();
    scene.add(root);

    const head = new THREE.Group();
    root.add(head);

    // Rounded smooth ceramic shell
    const headGeo = new THREE.SphereGeometry(1.12, 48, 36);
    headGeo.scale(1.16, 0.94, 0.95);
    head.add(new THREE.Mesh(headGeo, shellMat));

    // Curved glass visor
    const visorGeo = new THREE.SphereGeometry(0.95, 44, 32);
    visorGeo.scale(1.03, 0.62, 0.42);
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.position.set(0, -0.02, 0.78);
    head.add(visorMesh);

    const visorRimGeo = new THREE.TorusGeometry(0.84, 0.026, 16, 64);
    visorRimGeo.scale(1.13, 0.68, 0.55);
    const visorRim = new THREE.Mesh(visorRimGeo, trimMat);
    visorRim.position.set(0, -0.02, 0.89);
    visorRim.rotation.x = 0.02;
    head.add(visorRim);

    // Friendly eyes
    const eyesGroup = new THREE.Group();
    eyesGroup.position.set(0, 0.04, 1.18);
    head.add(eyesGroup);

    const eyeGeo = new THREE.CapsuleGeometry(0.115, 0.14, 12, 20);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.34, 0, 0);
    leftEye.scale.set(1, 1, 0.45);
    eyesGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.34, 0, 0);
    rightEye.scale.set(1, 1, 0.45);
    eyesGroup.add(rightEye);

    // Soft cheeks
    const cheekGeo = new THREE.SphereGeometry(0.11, 20, 16);
    cheekGeo.scale(1.25, 0.55, 0.25);
    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.56, -0.17, 1.07);
    leftCheek.rotation.y = -0.35;
    head.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.56, -0.17, 1.07);
    rightCheek.rotation.y = 0.35;
    head.add(rightCheek);

    // Subtle smile
    const smileGeo = new THREE.TorusGeometry(0.13, 0.022, 12, 28, Math.PI);
    const smileMesh = new THREE.Mesh(smileGeo, eyeMat);
    smileMesh.position.set(0, -0.13, 1.17);
    smileMesh.rotation.z = Math.PI;
    head.add(smileMesh);

    // Rounded ear pods
    const earOuterGeo = new THREE.SphereGeometry(0.32, 28, 22);
    earOuterGeo.scale(0.55, 0.92, 0.92);
    const earRingGeo = new THREE.TorusGeometry(0.24, 0.032, 14, 32);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(earOuterGeo, shellMat);
      ear.position.set(side * 1.32, 0, -0.02);
      head.add(ear);

      const earRing = new THREE.Mesh(earRingGeo, earInnerMat);
      earRing.position.set(side * 1.43, 0, -0.02);
      earRing.rotation.y = Math.PI / 2;
      head.add(earRing);
    });

    // Cute floating antenna + orb
    const stemGeo = new THREE.CapsuleGeometry(0.04, 0.22, 8, 16);
    const stem = new THREE.Mesh(stemGeo, shellMat);
    stem.position.set(0, 1.14, -0.05);
    head.add(stem);

    const orbGeo = new THREE.SphereGeometry(0.125, 24, 20);
    const orb = new THREE.Mesh(orbGeo, earInnerMat);
    orb.position.set(0, 1.42, -0.05);
    head.add(orb);

    // Subtle halo ring
    const haloGeo = new THREE.TorusGeometry(1.92, 0.018, 12, 96);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2.25;
    halo.rotation.y = -0.22;
    root.add(halo);

    // Companion droplets
    const dotGeo = new THREE.SphereGeometry(0.06, 16, 12);
    const dotA = new THREE.Mesh(dotGeo, earInnerMat);
    dotA.position.set(-1.62, 0.72, 0.35);
    root.add(dotA);

    const dotB = new THREE.Mesh(dotGeo, trimMat);
    dotB.scale.setScalar(0.8);
    dotB.position.set(1.58, -0.55, 0.45);
    root.add(dotB);

    if (isDark) {
      shellMat.color.set('#dce6f5');
      shellMat.roughness = 0.24;
      trimMat.color.set('#6366f1');
      visorMat.color.set('#0b1224');
      haloMat.color.set('#818cf8');
      haloMat.opacity = 0.24;
      keyLight.intensity = 1.45;
      rimLight.intensity = 1.45;
      hemiLight.intensity = 1.0;
    }

    // Track both mouse AND touch smoothly
    const targetLook = { x: 0, y: 0 };
    const updateLookFromClient = (clientX, clientY) => {
      const rect = container.getBoundingClientRect();
      const nx = ((clientX - (rect.left + rect.width / 2)) / Math.max(window.innerWidth, 1)) * 2;
      const ny = ((clientY - (rect.top + rect.height / 2)) / Math.max(window.innerHeight, 1)) * 2;
      targetLook.x = Math.max(-1, Math.min(1, nx));
      targetLook.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerMove = (e) => updateLookFromClient(e.clientX, e.clientY);
    const handlePointerDown = (e) => updateLookFromClient(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        updateLookFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      updateCameraDistance(w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = null;
    let isPaused = document.hidden;
    let blinkTimer = 3.0;
    let blinkProgress = 0;
    let isBlinking = false;
    const clock = new THREE.Clock();

    const renderFrame = () => renderer.render(scene, camera);

    const animate = () => {
      if (isPaused) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Happy bounce & friendly wave when tapped
      let waveY = 0;
      let waveZ = 0;
      let happyEyeScaleY = 1;
      let happyEyeScaleX = 1;
      let smileScale = 1;
      let orbHop = 0;
      let cheekOpacity = 0.28;

      if (reactionRef.current.active) {
        reactionRef.current.elapsed += dt;
        const p = reactionRef.current.elapsed / 1.05; // 1.05s joyful wave + double blink
        if (p >= 1) {
          reactionRef.current.active = false;
        } else {
          const envelope = Math.sin(p * Math.PI);
          waveY = Math.sin(p * Math.PI * 2) * 0.14 * envelope;
          waveZ = Math.sin(p * Math.PI * 3) * 0.22 * envelope; // cheerful head-tilt wave
          happyEyeScaleY = Math.max(0.28, 1 - 0.68 * Math.pow(envelope, 0.7));
          happyEyeScaleX = 1 + 0.28 * envelope;
          smileScale = 1 + 0.28 * envelope;
          orbHop = Math.sin(p * Math.PI * 2) * 0.14 * envelope;
          cheekOpacity = 0.28 + 0.28 * envelope;
        }
      }

      root.position.y = Math.sin(t * 1.45) * 0.1 + waveY;
      orb.position.y = 1.42 + Math.sin(t * 2.4) * 0.04 + orbHop;
      halo.rotation.z = t * 0.14;
      dotA.position.y = 0.72 + Math.sin(t * 1.9 + 1.1) * 0.1 + waveY * 0.6;
      dotB.position.y = -0.55 + Math.cos(t * 1.7 + 0.5) * 0.09 + waveY * 0.5;

      // Smooth pointer / touch look-around
      const desiredRotY = targetLook.x * 0.36 + Math.sin(t * 0.55) * 0.06;
      const desiredRotX = targetLook.y * 0.18 + Math.cos(t * 0.65) * 0.03;
      head.rotation.y += (desiredRotY - head.rotation.y) * Math.min(1, dt * 5.2);
      head.rotation.x += (desiredRotX - head.rotation.x) * Math.min(1, dt * 5.2);
      head.rotation.z += (waveZ - head.rotation.z) * Math.min(1, dt * 10);

      eyesGroup.position.x += (targetLook.x * 0.065 - eyesGroup.position.x) * Math.min(1, dt * 7);
      eyesGroup.position.y += (0.04 - targetLook.y * 0.045 - eyesGroup.position.y) * Math.min(1, dt * 7);

      smileMesh.scale.set(smileScale, smileScale, 1);
      cheekMat.opacity = cheekOpacity;

      // Idle blink cycle (paused during happy reaction squint)
      let blinkScaleY = 1;
      blinkTimer -= dt;
      if (!reactionRef.current.active && !isBlinking && blinkTimer <= 0) {
        isBlinking = true;
        blinkProgress = 0;
        blinkTimer = 3.0 + Math.random() * 2.6;
      }
      if (isBlinking) {
        blinkProgress += dt * 7.5;
        blinkScaleY = Math.max(0.12, Math.abs(Math.cos(Math.min(blinkProgress, Math.PI))));
        if (blinkProgress >= Math.PI) {
          isBlinking = false;
          blinkScaleY = 1;
        }
      }

      const finalEyeY = reactionRef.current.active ? happyEyeScaleY : blinkScaleY;
      leftEye.scale.set(happyEyeScaleX, finalEyeY, 0.45);
      rightEye.scale.set(happyEyeScaleX, finalEyeY, 0.45);

      renderFrame();
      rafId = requestAnimationFrame(animate);
    };

    let isInViewport = true;
    const syncPauseState = () => {
      if (document.hidden || !isInViewport) {
        isPaused = true;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!prefersReducedMotion && isPaused) {
        isPaused = false;
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleVisibility = syncPauseState;
    document.addEventListener('visibilitychange', handleVisibility);

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInViewport = entries.some((entry) => entry.isIntersecting);
              syncPauseState();
            },
            { threshold: 0.05 }
          )
        : null;
    visibilityObserver?.observe(container);

    head.rotation.set(-0.04, -0.18, 0);
    renderFrame();
    if (!prefersReducedMotion && !isPaused) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      visibilityObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('touchmove', handleTouchMove);
      resizeObserver.disconnect();
      materialsRef.current = null;

      [
        headGeo,
        visorGeo,
        visorRimGeo,
        eyeGeo,
        cheekGeo,
        smileGeo,
        earOuterGeo,
        earRingGeo,
        stemGeo,
        orbGeo,
        haloGeo,
        dotGeo,
      ].forEach((g) => g.dispose());
      [shellMat, visorMat, eyeMat, cheekMat, trimMat, earInnerMat, haloMat].forEach((m) =>
        m.dispose()
      );
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return <FallbackOrb onTap={triggerReaction} isHappy={fallbackHappy} />;
  }

  return (
    <button
      ref={containerRef}
      type="button"
      aria-label="Friendly AI robot — tap or press Enter for a happy wave"
      onClick={triggerReaction}
      style={{ touchAction: 'manipulation' }}
      className="block h-full w-full cursor-pointer select-none rounded-full border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indigo)]"
    />
  );
}
