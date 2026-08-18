import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import confetti from 'canvas-confetti';
import { playBambooRattle, playTempleGong, playCelestialChime } from '../utils/audio';
import { CiamSiStick } from '../types';
import { Sparkles, Flame, RefreshCw, HandMetal } from 'lucide-react';

interface CiamSi3DCanvasProps {
  onStickSelected: (stickNumber: number) => void;
  targetStickId?: number;
  isDrawing: boolean;
  setIsDrawing: (drawing: boolean) => void;
  disabled?: boolean;
}

export const CiamSi3DCanvas: React.FC<CiamSi3DCanvasProps> = ({
  onStickSelected,
  targetStickId = 1,
  isDrawing,
  setIsDrawing,
  disabled = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [shakeIntensity, setShakeIntensity] = useState<number>(0);
  const [shakeProgress, setShakeProgress] = useState<number>(0);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const [hasLanded, setHasLanded] = useState<boolean>(false);
  const [drawnNumber, setDrawnNumber] = useState<number | null>(null);

  // Three.js object references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const shakerGroupRef = useRef<THREE.Group | null>(null);
  const sticksGroupRef = useRef<THREE.Group | null>(null);
  const activeStickMeshRef = useRef<THREE.Mesh | null>(null);
  const smokeParticlesRef = useRef<THREE.Points | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const shakeStartTimeRef = useRef<number>(0);
  const isMouseDownRef = useRef<boolean>(false);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const shakeVelocityRef = useRef<number>(0);

  // Helper to create procedural wood texture
  const createWoodTexture = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.Texture();

    // Bamboo amber gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#c28b38');
    grad.addColorStop(0.3, '#dfaa52');
    grad.addColorStop(0.5, '#b4782b');
    grad.addColorStop(0.7, '#e4b665');
    grad.addColorStop(1, '#8e5917');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Wood rings & vertical grain
    ctx.fillStyle = 'rgba(70, 35, 5, 0.12)';
    for (let i = 0; i < 512; i += 4) {
      if (Math.random() > 0.4) {
        ctx.fillRect(i, 0, 2 + Math.random() * 3, 512);
      }
    }

    // Bamboo nodes
    ctx.fillStyle = 'rgba(50, 20, 0, 0.35)';
    ctx.fillRect(0, 140, 512, 6);
    ctx.fillRect(0, 360, 512, 6);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, []);

  // Helper to create cylinder red ribbon texture with gold text
  const createRibbonTexture = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.Texture();

    // Crimson red silk background
    ctx.fillStyle = '#a81515';
    ctx.fillRect(0, 0, 512, 128);

    // Golden border lines
    ctx.strokeStyle = '#f5c542';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 120);
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, 492, 108);

    // Golden Chinese text
    ctx.fillStyle = '#fce588';
    ctx.font = 'bold 36px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('籤   吉   星   高   照   籤', 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  // Setup 3D Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 450;

    // Scene
    const scene = new THREE.Scene();
    scene.background = null; // transparent background so Tailwind styling shows through
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 3.8, 8.2);
    camera.lookAt(0, 1.2, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffeedd, 1.2);
    scene.add(ambientLight);

    const mainSpot = new THREE.SpotLight(0xffdf88, 3.5);
    mainSpot.position.set(3, 8, 5);
    mainSpot.angle = Math.PI / 4;
    mainSpot.penumbra = 0.6;
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.width = 1024;
    mainSpot.shadow.mapSize.height = 1024;
    scene.add(mainSpot);

    const redRimLight = new THREE.PointLight(0xff3322, 2.0, 10);
    redRimLight.position.set(-4, 3, -2);
    scene.add(redRimLight);

    const goldFillLight = new THREE.PointLight(0xffbb33, 1.5, 10);
    goldFillLight.position.set(4, 1, 2);
    scene.add(goldFillLight);

    // Altar Table Base
    const tableGeo = new THREE.CylinderGeometry(4.2, 4.4, 0.4, 32);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x4a1111,
      roughness: 0.4,
      metalness: 0.2,
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.set(0, -0.2, 0);
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    // Altar Gold Trim Ring
    const trimGeo = new THREE.TorusGeometry(4.25, 0.08, 16, 64);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xe6b800,
      metalness: 0.85,
      roughness: 0.2,
    });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.rotation.x = Math.PI / 2;
    trimMesh.position.set(0, 0, 0);
    scene.add(trimMesh);

    // Bamboo Shaker Group
    const shakerGroup = new THREE.Group();
    shakerGroup.position.set(0, 0.0, 0);
    scene.add(shakerGroup);
    shakerGroupRef.current = shakerGroup;

    // Bamboo Cup Outer Cylinder
    const woodTexture = createWoodTexture();
    const cupGeo = new THREE.CylinderGeometry(1.25, 1.1, 3.4, 32, 1, true);
    const cupMat = new THREE.MeshStandardMaterial({
      map: woodTexture,
      roughness: 0.5,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const cupMesh = new THREE.Mesh(cupGeo, cupMat);
    cupMesh.position.y = 1.7;
    cupMesh.castShadow = true;
    cupMesh.receiveShadow = true;
    shakerGroup.add(cupMesh);

    // Cup Bottom Disc
    const bottomGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.2, 32);
    const bottomMat = new THREE.MeshStandardMaterial({
      color: 0x7c4918,
      roughness: 0.7,
    });
    const bottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
    bottomMesh.position.y = 0.1;
    shakerGroup.add(bottomMesh);

    // Top Gold Rim on Cup
    const topRimGeo = new THREE.TorusGeometry(1.26, 0.07, 16, 32);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      metalness: 0.85,
      roughness: 0.25,
    });
    const topRim = new THREE.Mesh(topRimGeo, goldMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 3.4;
    shakerGroup.add(topRim);

    // Red Ribbon Band with gold inscription
    const ribbonTexture = createRibbonTexture();
    const ribbonGeo = new THREE.CylinderGeometry(1.27, 1.25, 0.85, 32);
    const ribbonMat = new THREE.MeshStandardMaterial({
      map: ribbonTexture,
      roughness: 0.4,
      metalness: 0.1,
    });
    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbonMesh.position.y = 1.7;
    shakerGroup.add(ribbonMesh);

    // Bamboo Fortune Sticks Group
    const sticksGroup = new THREE.Group();
    shakerGroup.add(sticksGroup);
    sticksGroupRef.current = sticksGroup;

    // Generate ~30 Sticks inside the cup
    const stickCount = 32;
    const stickGeo = new THREE.BoxGeometry(0.1, 4.4, 0.035);
    const stickWoodMat = new THREE.MeshStandardMaterial({
      color: 0xdfb470,
      roughness: 0.6,
      metalness: 0.05,
    });
    const stickRedTipMat = new THREE.MeshStandardMaterial({
      color: 0xcc1111,
      roughness: 0.3,
      metalness: 0.2,
    });

    const activeIndex = Math.floor(stickCount / 2);

    for (let i = 0; i < stickCount; i++) {
      const isTarget = i === activeIndex;
      // Multi-material for stick: wood body, red tip on top
      const stickMesh = new THREE.Mesh(stickGeo, [
        stickWoodMat,
        stickWoodMat,
        isTarget ? stickRedTipMat : stickWoodMat,
        stickWoodMat,
        stickWoodMat,
        stickWoodMat,
      ]);

      // Distribute in a bundle inside cylinder
      const angle = (i / stickCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const radius = 0.2 + Math.random() * 0.75;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const tiltX = (Math.random() - 0.5) * 0.16 + (x / 1.2) * 0.08;
      const tiltZ = (Math.random() - 0.5) * 0.16 + (z / 1.2) * 0.08;

      stickMesh.position.set(x, 1.8 + Math.random() * 0.25, z);
      stickMesh.rotation.set(tiltX, Math.random() * Math.PI, tiltZ);
      stickMesh.castShadow = true;

      // Store initial base position in userData for rattle animation
      stickMesh.userData = {
        baseY: stickMesh.position.y,
        baseRotX: tiltX,
        baseRotZ: tiltZ,
        origX: x,
        origZ: z,
        isTarget,
        rattlePhase: Math.random() * Math.PI * 2,
      };

      if (isTarget) {
        activeStickMeshRef.current = stickMesh;
      }

      sticksGroup.add(stickMesh);
    }

    // Incense Burner on the side (Altar detail)
    const burnerGroup = new THREE.Group();
    burnerGroup.position.set(-2.5, 0, 0.8);
    scene.add(burnerGroup);

    const burnerGeo = new THREE.CylinderGeometry(0.5, 0.35, 0.45, 16);
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x8a6332,
      metalness: 0.8,
      roughness: 0.4,
    });
    const burnerMesh = new THREE.Mesh(burnerGeo, bronzeMat);
    burnerMesh.position.y = 0.22;
    burnerMesh.castShadow = true;
    burnerGroup.add(burnerMesh);

    // 3 Incense Sticks (Hio)
    for (let h = -1; h <= 1; h++) {
      const hioGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.4, 8);
      const hioMat = new THREE.MeshStandardMaterial({ color: 0xaa2222 });
      const hioMesh = new THREE.Mesh(hioGeo, hioMat);
      hioMesh.position.set(h * 0.1, 0.8, 0);
      hioMesh.rotation.z = h * 0.08;
      burnerGroup.add(hioMesh);

      // Glowing Ember Tip
      const emberGeo = new THREE.SphereGeometry(0.025, 8, 8);
      const emberMat = new THREE.MeshBasicMaterial({ color: 0xff6600 });
      const emberMesh = new THREE.Mesh(emberGeo, emberMat);
      emberMesh.position.set(h * 0.1, 1.5, 0);
      burnerGroup.add(emberMesh);
    }

    // Smoke Particles from Incense
    const particleCount = 45;
    const smokeGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let p = 0; p < particleCount; p++) {
      positions[p * 3] = -2.5 + (Math.random() - 0.5) * 0.2;
      positions[p * 3 + 1] = 1.5 + Math.random() * 2.5;
      positions[p * 3 + 2] = 0.8 + (Math.random() - 0.5) * 0.2;
    }
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const smokeMat = new THREE.PointsMaterial({
      color: 0xdddddd,
      size: 0.14,
      transparent: true,
      opacity: 0.45,
    });
    const smokeParticles = new THREE.Points(smokeGeo, smokeMat);
    scene.add(smokeParticles);
    smokeParticlesRef.current = smokeParticles;

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smoke particle animation
      if (smokeParticlesRef.current) {
        const posAttr = smokeParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          arr[i * 3 + 1] += 0.012; // Rise
          arr[i * 3] += Math.sin(elapsedTime * 2 + i) * 0.003; // Drift
          if (arr[i * 3 + 1] > 4.0) {
            arr[i * 3 + 1] = 1.5;
            arr[i * 3] = -2.5 + (Math.random() - 0.5) * 0.1;
          }
        }
        posAttr.needsUpdate = true;
      }

      // Render
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      if (rendererRef.current) rendererRef.current.dispose();
    };
  }, [createWoodTexture, createRibbonTexture]);

  // Handle Shaking & Animation Tick
  useEffect(() => {
    let intervalId: any = null;

    if (isShaking && !hasLanded) {
      shakeStartTimeRef.current = Date.now();
      let lastAudioPlay = 0;

      intervalId = setInterval(() => {
        const shaker = shakerGroupRef.current;
        const sticksGroup = sticksGroupRef.current;
        const activeStick = activeStickMeshRef.current;
        if (!shaker || !sticksGroup || !activeStick) return;

        const now = Date.now();
        const elapsed = (now - shakeStartTimeRef.current) / 1000;

        // Progress increases up to 100% in ~2.8 seconds
        const progress = Math.min(100, Math.round((elapsed / 2.8) * 100));
        setShakeProgress(progress);
        setShakeIntensity(Math.min(1.0, 0.4 + (progress / 100) * 0.6));

        // Clattering sound periodically
        if (now - lastAudioPlay > 120 - (progress / 100) * 60) {
          playBambooRattle(0.5 + (progress / 100) * 0.5);
          lastAudioPlay = now;
        }

        // Shaker cylinder physical harmonic shake
        const shakeFreq = 18 + (progress / 100) * 8;
        const shakeAmp = 0.22 + (progress / 100) * 0.15;
        shaker.rotation.z = Math.sin(elapsed * shakeFreq) * shakeAmp;
        shaker.rotation.x = Math.cos(elapsed * shakeFreq * 0.8) * (shakeAmp * 0.6);
        shaker.position.y = Math.abs(Math.sin(elapsed * shakeFreq)) * 0.12;

        // Sticks inside jumping
        sticksGroup.children.forEach((child) => {
          const mesh = child as THREE.Mesh;
          const u = mesh.userData;
          if (!u.isTarget) {
            const jump = Math.abs(Math.sin(elapsed * 15 + u.rattlePhase)) * 0.25 * (progress / 100);
            mesh.position.y = u.baseY + jump;
            mesh.rotation.z = u.baseRotZ + Math.sin(elapsed * 20 + u.rattlePhase) * 0.08;
          }
        });

        // The chosen target stick rises progressively higher!
        const targetRise = (progress / 100) * 1.8;
        activeStick.position.y = activeStick.userData.baseY + targetRise;
        activeStick.rotation.x = activeStick.userData.baseRotX + (progress / 100) * 0.25;

        // Complete shake when progress reaches 100%
        if (progress >= 100) {
          clearInterval(intervalId);
          setIsShaking(false);
          triggerStickPopOut();
        }
      }, 30);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isShaking, hasLanded]);

  // Stick Pop-Out & Landing Animation
  const triggerStickPopOut = useCallback(() => {
    const shaker = shakerGroupRef.current;
    const activeStick = activeStickMeshRef.current;
    if (!shaker || !activeStick) return;

    setIsDrawing(true);
    setHasLanded(true);

    // Audio & celebratory FX
    playTempleGong();
    setTimeout(() => playCelestialChime(), 400);

    // Gold confetti explosion
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f5c542', '#e63946', '#ffbe0b', '#d4af37', '#ffffff'],
    });

    // Animate stick flying out and floating towards front
    let startY = activeStick.position.y;
    let startTime = Date.now();
    const duration = 1200;

    const flyAnim = () => {
      const now = Date.now();
      const t = Math.min(1, (now - startTime) / duration);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - t, 3);

      // Arc trajectory
      activeStick.position.y = startY + Math.sin(ease * Math.PI) * 2.2 - ease * 0.8;
      activeStick.position.z = activeStick.userData.origZ + ease * 3.5;
      activeStick.position.x = THREE.MathUtils.lerp(activeStick.userData.origX, 0, ease);
      activeStick.rotation.x = THREE.MathUtils.lerp(activeStick.userData.baseRotX, Math.PI * 0.45, ease);
      activeStick.rotation.y = THREE.MathUtils.lerp(0, Math.PI * 2, ease);

      // Shaker returns to upright position
      shaker.rotation.z = THREE.MathUtils.lerp(shaker.rotation.z, 0, 0.1);
      shaker.rotation.x = THREE.MathUtils.lerp(shaker.rotation.x, 0, 0.1);
      shaker.position.y = THREE.MathUtils.lerp(shaker.position.y, 0, 0.1);

      if (t < 1) {
        requestAnimationFrame(flyAnim);
      } else {
        setDrawnNumber(targetStickId);
        onStickSelected(targetStickId);
        setIsDrawing(false);
      }
    };

    requestAnimationFrame(flyAnim);
  }, [targetStickId, onStickSelected, setIsDrawing]);

  // Reset Shaker
  const handleReset = () => {
    setHasLanded(false);
    setDrawnNumber(null);
    setShakeProgress(0);
    setShakeIntensity(0);
    setIsShaking(false);

    if (shakerGroupRef.current && sticksGroupRef.current && activeStickMeshRef.current) {
      shakerGroupRef.current.rotation.set(0, 0, 0);
      shakerGroupRef.current.position.set(0, 0, 0);

      sticksGroupRef.current.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        const u = mesh.userData;
        mesh.position.set(u.origX, u.baseY, u.origZ);
        mesh.rotation.set(u.baseRotX, 0, u.baseRotZ);
      });
    }
  };

  // Mouse / Touch Drag Shaking on Canvas
  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled || isDrawing || hasLanded) return;
    isMouseDownRef.current = true;
    mousePosRef.current = { x: e.clientX, y: e.clientY };
    setIsShaking(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isMouseDownRef.current || hasLanded) return;
    const deltaX = e.clientX - mousePosRef.current.x;
    const deltaY = e.clientY - mousePosRef.current.y;
    mousePosRef.current = { x: e.clientX, y: e.clientY };

    const speed = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    shakeVelocityRef.current = speed;
  };

  const handlePointerUp = () => {
    isMouseDownRef.current = false;
  };

  return (
    <div className="relative w-full flex flex-col items-center select-none" id="ciam-si-3d-stage">
      {/* 3D Canvas Viewport */}
      <div
        ref={mountRef}
        className="w-full h-[360px] sm:h-[440px] md:h-[480px] rounded-3xl overflow-hidden cursor-grab active:cursor-grabbing relative flex items-center justify-center bg-radial from-amber-950/40 via-red-950/60 to-stone-950 shadow-2xl border border-amber-500/20"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        title="Klik dan seret atau tekan tombol kocok untuk mengguncang tabung Ciam Si"
      />

      {/* Floating Instructions & Status Badge */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-stone-900/80 backdrop-blur border border-amber-500/30 text-amber-300 text-xs sm:text-sm font-medium flex items-center gap-2 shadow-lg">
          <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>Tabung Ciam Si Klenteng 3D</span>
        </div>

        {hasLanded && drawnNumber && (
          <div className="px-4 py-1.5 rounded-full bg-red-900/90 backdrop-blur border border-amber-400 text-amber-200 text-xs sm:text-sm font-bold animate-bounce shadow-xl flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Bilah Terpilih: No. {drawnNumber}</span>
          </div>
        )}
      </div>

      {/* Shaking Resonance Progress Bar */}
      {isShaking && (
        <div className="absolute bottom-28 left-8 right-8 max-w-md mx-auto pointer-events-none">
          <div className="bg-stone-900/90 backdrop-blur p-3 rounded-2xl border border-amber-500/40 shadow-2xl">
            <div className="flex justify-between text-xs font-semibold text-amber-300 mb-1.5">
              <span className="flex items-center gap-1">
                <HandMetal className="w-3.5 h-3.5 text-amber-400" /> Mengguncang Berkah Ciam Si...
              </span>
              <span>{shakeProgress}%</span>
            </div>
            <div className="w-full h-2.5 bg-stone-800 rounded-full overflow-hidden border border-amber-600/30">
              <div
                className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-red-500 transition-all duration-75 rounded-full shadow-[0_0_12px_rgba(245,197,66,0.8)]"
                style={{ width: `${shakeProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Controls Bar */}
      <div className="w-full max-w-lg mt-4 flex flex-wrap items-center justify-center gap-3 px-2">
        {!hasLanded ? (
          <>
            <button
              id="btn-kocok-ciamsi"
              disabled={disabled || isShaking || isDrawing}
              onClick={() => setIsShaking(true)}
              className="flex-1 min-w-[200px] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-red-700 via-red-600 to-amber-600 hover:from-red-600 hover:to-amber-500 active:scale-98 text-amber-100 font-bold text-base sm:text-lg shadow-xl shadow-red-950/60 border border-amber-400/50 flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-red-700"
            >
              <HandMetal className={`w-5 h-5 ${isShaking ? 'animate-bounce' : ''}`} />
              <span>{isShaking ? 'Sedang Mengguncang...' : 'Kocok Ciam Si (Minta Petunjuk)'}</span>
            </button>

            {isShaking && (
              <button
                id="btn-tarik-sekarang"
                onClick={triggerStickPopOut}
                className="py-3.5 px-5 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-98 text-stone-950 font-bold text-sm sm:text-base shadow-lg border border-yellow-200 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-stone-900" />
                <span>Bilah Keluar!</span>
              </button>
            )}
          </>
        ) : (
          <div className="flex items-center gap-3 w-full justify-center">
            <button
              id="btn-kocok-ulang"
              onClick={handleReset}
              className="py-3 px-5 rounded-xl bg-stone-800 hover:bg-stone-700 active:scale-98 text-stone-200 font-medium text-sm border border-stone-600 flex items-center gap-2 transition-all cursor-pointer shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Kocok Ulang Tabung</span>
            </button>
          </div>
        )}
      </div>

      {/* Tip text */}
      <p className="text-stone-400 text-xs text-center mt-2.5">
        {!hasLanded
          ? '💡 Tips: Pusatkan niat dan sebutkan nama serta tahun lahir dalam hati sebelum mengocok tabung.'
          : '✨ Batang bambu Ciam Si telah terlempar keluar! Simak ramalan lengkap di bawah ini.'}
      </p>
    </div>
  );
};
