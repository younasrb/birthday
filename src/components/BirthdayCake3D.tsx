import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type CakeCameraPreset = 'front' | 'top' | 'angle';

interface BirthdayCake3DProps {
  lit: boolean[];
  autoSpin: boolean;
  cameraPreset: CakeCameraPreset;
  presetTick: number;
  onCandleTap: (index: number, clientX: number, clientY: number) => void;
}

const CANDLE_COUNT = 5;

const _tmpVec = new THREE.Vector3();
const _tmpCamPos = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(38, 16, 36, 0.52)');
  grad.addColorStop(0.55, 'rgba(38, 16, 36, 0.22)');
  grad.addColorStop(1, 'rgba(38, 16, 36, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createButtercreamTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fff7f9');
  grad.addColorStop(0.5, '#ffe7ef');
  grad.addColorStop(1, '#ffd9e6');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  // Subtle horizontal buttercream spatula ridges
  for (let y = 0; y < h; y += 3) {
    const alpha = 0.03 + Math.sin(y * 0.22) * 0.025;
    cCtx.fillStyle = y % 6 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(216,120,152,${alpha})`;
    cCtx.fillRect(0, y, w, 2);
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) {
    const shade = Math.round(128 + Math.sin(y * 0.35) * 28);
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(0, y, w, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createFrontPlaqueTexture(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich ivory fondant medallion background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fffdf9');
  bg.addColorStop(0.5, '#fff6f0');
  bg.addColorStop(1, '#fcebe2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Double gold filigree border
  ctx.strokeStyle = '#d49b38';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = '#e7b862';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, w - 68, h - 68);

  // Decorative corner stars
  ctx.fillStyle = '#d49b38';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', 64, 64);
  ctx.fillText('✦', w - 64, 64);
  ctx.fillText('✦', 64, h - 64);
  ctx.fillText('✦', w - 64, h - 64);

  // Main piped lettering: Happy Birthday Hani
  ctx.save();
  ctx.shadowColor = 'rgba(130, 35, 72, 0.22)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#b92e64';
  ctx.font = 'italic 700 84px Georgia, "Times New Roman", serif';
  ctx.fillText('Happy Birthday', w / 2, h * 0.38);

  ctx.fillStyle = '#d49b38';
  ctx.font = '700 108px Georgia, "Times New Roman", serif';
  ctx.fillText('Hani', w / 2, h * 0.72);
  ctx.restore();

  // Subtle highlight stroke on "Hani"
  ctx.strokeStyle = '#992252';
  ctx.lineWidth = 2.5;
  ctx.font = '700 108px Georgia, "Times New Roman", serif';
  ctx.strokeText('Hani', w / 2, h * 0.72);

  // Matching bump map for embossed icing feel
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, w, h);
  bCtx.strokeStyle = '#d8d8d8';
  bCtx.lineWidth = 10;
  bCtx.strokeRect(18, 18, w - 36, h - 36);
  bCtx.fillStyle = '#ffffff';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.font = 'italic 700 84px Georgia, "Times New Roman", serif';
  bCtx.fillText('Happy Birthday', w / 2, h * 0.38);
  bCtx.font = '700 108px Georgia, "Times New Roman", serif';
  bCtx.fillText('Hani', w / 2, h * 0.72);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createTopIcingTexture(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Creamy glossy glaze base
  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
  rad.addColorStop(0, '#fff9fb');
  rad.addColorStop(0.75, '#ffe8f0');
  rad.addColorStop(1, '#f7c5d8');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Delicate scalloped gold ring on cake top
  ctx.strokeStyle = '#d49b38';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.41, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([12, 12]);
  ctx.strokeStyle = '#e586a9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Piped "Happy Birthday Hani" text centered in lower half of top circle (below candle arc)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.shadowColor = 'rgba(130, 30, 68, 0.25)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#c43269';
  ctx.font = 'italic 700 84px Georgia, "Times New Roman", serif';
  ctx.fillText('Happy Birthday', cx, cy + 52);

  ctx.fillStyle = '#b97e1f';
  ctx.font = '700 124px Georgia, "Times New Roman", serif';
  ctx.fillText('Hani', cx, cy + 178);
  ctx.restore();

  // Small gold heart beneath Hani
  ctx.fillStyle = '#d9487b';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('♥', cx, cy + 278);

  // Matching bump map for piped frosting relief
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, size, size);
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillStyle = '#ffffff';
  bCtx.font = 'italic 700 84px Georgia, "Times New Roman", serif';
  bCtx.fillText('Happy Birthday', cx, cy + 52);
  bCtx.font = '700 124px Georgia, "Times New Roman", serif';
  bCtx.fillText('Hani', cx, cy + 178);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createTopperBannerTexture(maxAniso: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich brushed gold gradient card
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f3d488');
  grad.addColorStop(0.35, '#d8a13b');
  grad.addColorStop(0.65, '#ffe7a8');
  grad.addColorStop(1, '#c58a26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle dark plum border
  ctx.strokeStyle = '#6c1f43';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4e1230';
  ctx.font = 'italic 700 86px Georgia, "Times New Roman", serif';
  ctx.fillText('Happy Birthday Hani', w / 2, h / 2 + 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCandleStripeTexture(accentHex: string, maxAniso: number): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  for (let i = -h; i < w + h; i += 34) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + h * 0.55, h);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

interface CandleRuntime {
  outerFlame: THREE.Mesh;
  innerFlame: THREE.Mesh;
  glowSprite: THREE.Sprite;
  smokePuffs: THREE.Mesh[];
  smokeAge: number;
  baseY: number;
  phase: number;
  wasLit: boolean;
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
  grad.addColorStop(0.35, 'rgba(255, 175, 55, 0.5)');
  grad.addColorStop(1, 'rgba(255, 130, 30, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const BirthdayCake3D: React.FC<BirthdayCake3DProps> = ({
  lit,
  autoSpin,
  cameraPreset,
  presetTick,
  onCandleTap,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const litRef = useRef<boolean[]>(lit);
  const autoSpinRef = useRef<boolean>(autoSpin);
  const onCandleTapRef = useRef(onCandleTap);
  const desiredPresetRef = useRef<{ preset: CakeCameraPreset; active: boolean }>({
    preset: cameraPreset,
    active: false,
  });

  useEffect(() => {
    litRef.current = lit;
  }, [lit]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    onCandleTapRef.current = onCandleTap;
  }, [onCandleTap]);

  useEffect(() => {
    if (presetTick > 0) {
      desiredPresetRef.current = { preset: cameraPreset, active: true };
    }
  }, [cameraPreset, presetTick]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;

    // Scene & subtle studio backdrop
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1d1020');
    scene.fog = new THREE.Fog('#1d1020', 11, 24);

    // Camera positioned at an inviting 3/4 front-above angle where BOTH the front plaque
    // AND the top icing "Happy Birthday Hani" + 5 candles are clearly visible!
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 3.35, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    // Studio IBL environment map (makes brushed gold, pearls & glossy ganache gleam)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.52, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 9.8;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = !isSoftwareGl && autoSpinRef.current;
    controls.autoRotateSpeed = 0.85;
    controls.update();

    const handleControlStart = () => {
      desiredPresetRef.current.active = false;
    };
    controls.addEventListener('start', handleControlStart);

    // 3-Point Warm/Cool Studio Lighting Rig + Dynamic Candlelight
    const hemiLight = new THREE.HemisphereLight(0xffeef8, 0x3b1f38, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.75);
    keyLight.position.set(4.5, 7.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9b8ff, 0.65);
    fillLight.position.set(-5.2, 4.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb3cf, 0.9);
    rimLight.position.set(0, 4.5, -5.5);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight(0xffb44c, 3.6, 8.5, 1.7);
    candleLight.position.set(0, 3.35, 0.15);
    scene.add(candleLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Studio Table & Soft Contact Shadow (grounded at y = 0)
    const tableGeo = trackGeo(new THREE.CylinderGeometry(7.2, 7.2, 0.2, 64));
    const tableMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x261529,
        roughness: 0.72,
        metalness: 0.08,
      })
    );
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.position.y = -0.1;
    tableMesh.receiveShadow = true;
    scene.add(tableMesh);

    const shadowTex = trackTex(createContactShadowTexture());
    const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(5.6, 5.6));
    const contactShadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      })
    );
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.005;
    scene.add(contactShadow);

    // =========================================================================
    // COMPOSITE MULTI-PART 3D BIRTHDAY CAKE GROUP (bottom-center pivot at y=0)
    // =========================================================================
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Shared PBR materials with clear roughness/metalness contrast
    const brushedGoldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe6b85c,
        metalness: 0.92,
        roughness: 0.2,
        clearcoat: 0.4,
      })
    );

    const porcelainMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff8f3,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      })
    );

    const { map: buttercreamMap, bumpMap: buttercreamBump } = createButtercreamTextures(maxAniso);
    trackTex(buttercreamMap);
    trackTex(buttercreamBump);

    const tier1FrostingMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: buttercreamMap,
        bumpMap: buttercreamBump,
        bumpScale: 0.015,
        color: 0xffe4ee,
        roughness: 0.68,
        metalness: 0.02,
      })
    );

    const tier2FrostingMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: buttercreamMap,
        bumpMap: buttercreamBump,
        bumpScale: 0.012,
        color: 0xfff3f7,
        roughness: 0.64,
        metalness: 0.02,
      })
    );

    const ganacheMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd93c74,
        roughness: 0.16,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      })
    );

    const pipedCreamMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff9f5,
        roughness: 0.56,
        metalness: 0.0,
      })
    );

    // 1. Sculpted Porcelain & Gold Pedestal Cake Stand (LatheGeometry, sits at y = 0)
    const standPoints: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.05, 0.0),
      new THREE.Vector2(1.08, 0.07),
      new THREE.Vector2(0.92, 0.14),
      new THREE.Vector2(0.42, 0.24),
      new THREE.Vector2(0.32, 0.42),
      new THREE.Vector2(0.38, 0.55),
      new THREE.Vector2(1.98, 0.64),
      new THREE.Vector2(2.14, 0.72),
      new THREE.Vector2(2.08, 0.77),
      new THREE.Vector2(1.92, 0.74),
      new THREE.Vector2(0.0, 0.74),
    ];
    const standGeo = trackGeo(new THREE.LatheGeometry(standPoints, 64));
    const standMesh = new THREE.Mesh(standGeo, porcelainMat);
    standMesh.castShadow = true;
    standMesh.receiveShadow = true;
    cakeGroup.add(standMesh);

    // Gold trim ring on stand rim & base
    const standRimGeo = trackGeo(new THREE.TorusGeometry(2.11, 0.032, 16, 72));
    const standRim = new THREE.Mesh(standRimGeo, brushedGoldMat);
    standRim.rotation.x = Math.PI / 2;
    standRim.position.y = 0.745;
    cakeGroup.add(standRim);

    const standBaseRingGeo = trackGeo(new THREE.TorusGeometry(1.05, 0.025, 14, 56));
    const standBaseRing = new THREE.Mesh(standBaseRingGeo, brushedGoldMat);
    standBaseRing.rotation.x = Math.PI / 2;
    standBaseRing.position.y = 0.05;
    cakeGroup.add(standBaseRing);

    // 2. Tier 1 (Bottom Cake Tier: y = 0.74 -> 1.66, radius = 1.68)
    const tier1BaseY = 0.74;
    const tier1H = 0.92;
    const tier1R = 1.68;
    const tier1Geo = trackGeo(new THREE.CylinderGeometry(tier1R, tier1R * 1.015, tier1H, 64));
    const tier1Mesh = new THREE.Mesh(tier1Geo, tier1FrostingMat);
    tier1Mesh.position.y = tier1BaseY + tier1H / 2;
    tier1Mesh.castShadow = true;
    tier1Mesh.receiveShadow = true;
    cakeGroup.add(tier1Mesh);

    // Tier 1 glossy berry-rose ganache cap + sculpted drips around rim
    const tier1TopY = tier1BaseY + tier1H;
    const tier1CapGeo = trackGeo(new THREE.CylinderGeometry(tier1R + 0.02, tier1R + 0.025, 0.09, 64));
    const tier1Cap = new THREE.Mesh(tier1CapGeo, ganacheMat);
    tier1Cap.position.y = tier1TopY - 0.02;
    tier1Cap.castShadow = true;
    cakeGroup.add(tier1Cap);

    // Sculpted drips around Tier 1 (skip front center window where the plaque sits!)
    const dripGeo = trackGeo(new THREE.CapsuleGeometry(0.068, 0.16, 8, 12));
    const tier1DripCount = 26;
    const tier1Drips = new THREE.InstancedMesh(dripGeo, ganacheMat, tier1DripCount);
    let dripIdx = 0;
    for (let i = 0; i < tier1DripCount; i += 1) {
      const angle = (i / tier1DripCount) * Math.PI * 2;
      // Leave clean space for front plaque around angle = 0 (+Z is sin=0, cos=1)
      const dripLen = 0.12 + ((i * 7) % 5) * 0.055;
      const isFrontWindow = Math.abs(Math.sin(angle)) < 0.56 && Math.cos(angle) > 0.72;
      const scaleY = isFrontWindow ? 0.45 : 0.75 + ((i * 3) % 4) * 0.35;
      _dummy.position.set(
        Math.sin(angle) * (tier1R + 0.015),
        tier1TopY - 0.05 - (scaleY * dripLen) * 0.42,
        Math.cos(angle) * (tier1R + 0.015)
      );
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.set(0.95, scaleY, 0.9);
      _dummy.updateMatrix();
      tier1Drips.setMatrixAt(dripIdx++, _dummy.matrix);
    }
    tier1Drips.instanceMatrix.needsUpdate = true;
    tier1Drips.computeBoundingSphere();
    cakeGroup.add(tier1Drips);

    // 3. Curved Front Artisanal Plaque Reading "Happy Birthday Hani" on Tier 1
    const { map: frontPlaqueMap, bumpMap: frontPlaqueBump } = createFrontPlaqueTexture(maxAniso);
    trackTex(frontPlaqueMap);
    trackTex(frontPlaqueBump);

    const plaqueArc = 1.08; // ~62 degrees wide on front of Tier 1
    const plaqueH = 0.54;
    const plaqueR = tier1R + 0.048;
    const plaqueGeo = trackGeo(
      new THREE.CylinderGeometry(
        plaqueR,
        plaqueR,
        plaqueH,
        40,
        1,
        true,
        -plaqueArc / 2,
        plaqueArc
      )
    );
    const plaqueMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: frontPlaqueMap,
        bumpMap: frontPlaqueBump,
        bumpScale: 0.018,
        roughness: 0.36,
        metalness: 0.06,
        side: THREE.FrontSide,
      })
    );
    const frontPlaque = new THREE.Mesh(plaqueGeo, plaqueMat);
    frontPlaque.position.y = tier1BaseY + tier1H * 0.47;
    cakeGroup.add(frontPlaque);

    // Subtle backing rim behind the curved plaque so it has physical thickness
    const plaqueBackGeo = trackGeo(
      new THREE.CylinderGeometry(
        plaqueR - 0.008,
        plaqueR - 0.008,
        plaqueH + 0.035,
        40,
        1,
        true,
        -plaqueArc / 2 - 0.025,
        plaqueArc + 0.05
      )
    );
    const plaqueBack = new THREE.Mesh(plaqueBackGeo, brushedGoldMat);
    plaqueBack.position.y = frontPlaque.position.y;
    cakeGroup.add(plaqueBack);

    // 4. Tier 2 (Upper Cake Tier: y = 1.66 -> 2.42, radius = 1.18)
    const tier2BaseY = tier1TopY;
    const tier2H = 0.76;
    const tier2R = 1.18;
    const tier2Geo = trackGeo(new THREE.CylinderGeometry(tier2R, tier2R * 1.015, tier2H, 64));
    const tier2Mesh = new THREE.Mesh(tier2Geo, tier2FrostingMat);
    tier2Mesh.position.y = tier2BaseY + tier2H / 2;
    tier2Mesh.castShadow = true;
    tier2Mesh.receiveShadow = true;
    cakeGroup.add(tier2Mesh);

    const tier2TopY = tier2BaseY + tier2H;

    // Top Icing Disc with Crisp Embossed "Happy Birthday Hani" Lettering
    const { map: topIcingMap, bumpMap: topIcingBump } = createTopIcingTexture(maxAniso);
    trackTex(topIcingMap);
    trackTex(topIcingBump);

    const topDiscGeo = trackGeo(new THREE.CircleGeometry(tier2R - 0.02, 64));
    const topDiscMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: topIcingMap,
        bumpMap: topIcingBump,
        bumpScale: 0.02,
        roughness: 0.42,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const topDisc = new THREE.Mesh(topDiscGeo, topDiscMat);
    topDisc.rotation.x = -Math.PI / 2;
    topDisc.position.y = tier2TopY + 0.012;
    topDisc.receiveShadow = true;
    cakeGroup.add(topDisc);

    // Glossy berry drip collar around Tier 2 top edge
    const tier2CollarGeo = trackGeo(new THREE.TorusGeometry(tier2R - 0.01, 0.048, 16, 64));
    const tier2Collar = new THREE.Mesh(tier2CollarGeo, ganacheMat);
    tier2Collar.rotation.x = Math.PI / 2;
    tier2Collar.position.y = tier2TopY - 0.01;
    cakeGroup.add(tier2Collar);

    const tier2DripCount = 20;
    const tier2Drips = new THREE.InstancedMesh(dripGeo, ganacheMat, tier2DripCount);
    for (let i = 0; i < tier2DripCount; i += 1) {
      const angle = (i / tier2DripCount) * Math.PI * 2 + 0.15;
      const scaleY = 0.65 + ((i * 5) % 4) * 0.32;
      _dummy.position.set(
        Math.sin(angle) * (tier2R + 0.012),
        tier2TopY - 0.08 - scaleY * 0.06,
        Math.cos(angle) * (tier2R + 0.012)
      );
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.set(0.82, scaleY, 0.8);
      _dummy.updateMatrix();
      tier2Drips.setMatrixAt(i, _dummy.matrix);
    }
    tier2Drips.instanceMatrix.needsUpdate = true;
    tier2Drips.computeBoundingSphere();
    cakeGroup.add(tier2Drips);

    // 5. Piped Buttercream Rosettes (InstancedMesh around Tier 1 base, Tier 2 base & Tier 2 top rim)
    const rosetteGeo = trackGeo(new THREE.TorusKnotGeometry(0.055, 0.026, 28, 8, 2, 3));
    const totalRosettes = 28 + 20 + 18;
    const rosetteInst = new THREE.InstancedMesh(rosetteGeo, pipedCreamMat, totalRosettes);
    let rIdx = 0;
    const placeRosetteRing = (count: number, radius: number, y: number, scale: number) => {
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2;
        _dummy.position.set(Math.sin(a) * radius, y, Math.cos(a) * radius);
        _dummy.rotation.set(Math.PI / 2, 0, a);
        const s = scale * (0.94 + ((i * 11) % 5) * 0.03);
        _dummy.scale.set(s, s, s * 0.8);
        _dummy.updateMatrix();
        rosetteInst.setMatrixAt(rIdx, _dummy.matrix);
        _tmpColor.setHSL(0.95, 0.25, 0.96 - ((i % 3) * 0.02));
        rosetteInst.setColorAt(rIdx, _tmpColor);
        rIdx += 1;
      }
    };
    placeRosetteRing(28, tier1R + 0.055, tier1BaseY + 0.055, 1.1);
    placeRosetteRing(20, tier2R + 0.055, tier2BaseY + 0.055, 0.95);
    placeRosetteRing(18, tier2R - 0.05, tier2TopY + 0.045, 0.85);
    rosetteInst.instanceMatrix.needsUpdate = true;
    if (rosetteInst.instanceColor) rosetteInst.instanceColor.needsUpdate = true;
    rosetteInst.computeBoundingSphere();
    cakeGroup.add(rosetteInst);

    // 6. Brushed-Gold Sugar Pearls (InstancedMesh)
    const pearlGeo = trackGeo(new THREE.SphereGeometry(0.036, 12, 12));
    const pearlCount = 46;
    const pearlsInst = new THREE.InstancedMesh(pearlGeo, brushedGoldMat, pearlCount);
    let pIdx = 0;
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      _dummy.position.set(Math.sin(a) * (tier1R + 0.02), tier1BaseY + 0.14, Math.cos(a) * (tier1R + 0.02));
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(1.0);
      _dummy.updateMatrix();
      pearlsInst.setMatrixAt(pIdx++, _dummy.matrix);
    }
    for (let i = 0; i < 22; i += 1) {
      const a = (i / 22) * Math.PI * 2;
      _dummy.position.set(Math.sin(a) * (tier2R + 0.02), tier2BaseY + 0.13, Math.cos(a) * (tier2R + 0.02));
      _dummy.scale.setScalar(0.88);
      _dummy.updateMatrix();
      pearlsInst.setMatrixAt(pIdx++, _dummy.matrix);
    }
    pearlsInst.instanceMatrix.needsUpdate = true;
    pearlsInst.computeBoundingSphere();
    cakeGroup.add(pearlsInst);

    // 7. Fresh Sculpted 3D Strawberries on Tier 1 Shoulder
    const berryProfile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.08, 0.02),
      new THREE.Vector2(0.125, 0.08),
      new THREE.Vector2(0.115, 0.16),
      new THREE.Vector2(0.065, 0.23),
      new THREE.Vector2(0.0, 0.27),
    ];
    const berryGeo = trackGeo(new THREE.LatheGeometry(berryProfile, 20));
    const berryMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd61e42,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.9,
        clearcoatRoughness: 0.18,
      })
    );
    const leafGeo = trackGeo(new THREE.ConeGeometry(0.095, 0.06, 6));
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2d7a46,
        roughness: 0.58,
      })
    );

    const berryCount = 8;
    for (let i = 0; i < berryCount; i += 1) {
      const a = (i / berryCount) * Math.PI * 2 + Math.PI / 8;
      const r = tier2R + 0.25;
      const berryGroup = new THREE.Group();
      const bMesh = new THREE.Mesh(berryGeo, berryMat);
      bMesh.castShadow = true;
      const lMesh = new THREE.Mesh(leafGeo, leafMat);
      lMesh.position.y = 0.01;
      lMesh.rotation.x = Math.PI;
      berryGroup.add(bMesh, lMesh);
      berryGroup.position.set(Math.sin(a) * r, tier1TopY + 0.02, Math.cos(a) * r);
      berryGroup.rotation.z = Math.sin(a) * 0.25;
      berryGroup.rotation.x = -Math.cos(a) * 0.25;
      cakeGroup.add(berryGroup);
    }

    // 8. Festive Gold-Trimmed "Happy Birthday Hani" Topper Sign Behind Candles
    const topperTex = trackTex(createTopperBannerTexture(maxAniso));
    const topperGroup = new THREE.Group();
    topperGroup.position.set(0, tier2TopY + 0.96, -0.58);
    cakeGroup.add(topperGroup);

    const topperBoardGeo = trackGeo(new THREE.BoxGeometry(1.72, 0.44, 0.045));
    const topperFaceMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: topperTex,
        roughness: 0.28,
        metalness: 0.45,
      })
    );
    const topperMaterials = [
      brushedGoldMat,
      brushedGoldMat,
      brushedGoldMat,
      brushedGoldMat,
      topperFaceMat,
      topperFaceMat,
    ];
    const topperBoard = new THREE.Mesh(topperBoardGeo, topperMaterials);
    topperBoard.castShadow = true;
    topperGroup.add(topperBoard);

    // Two slender golden topper sticks anchored cleanly into Tier 2
    const stickGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 12));
    const leftStick = new THREE.Mesh(stickGeo, brushedGoldMat);
    leftStick.position.set(-0.52, -0.56, 0);
    const rightStick = new THREE.Mesh(stickGeo, brushedGoldMat);
    rightStick.position.set(0.52, -0.56, 0);
    topperGroup.add(leftStick, rightStick);

    // 9. Five Interactive 3D Taper Candles (Arc in Front of Topper, Leaving Space for Top Text)
    const candleHitTargets: THREE.Object3D[] = [];
    const candleRuntimes: CandleRuntime[] = [];

    const candlePalette = ['#e8467c', '#d49b38', '#9b59b6', '#e8467c', '#d49b38'];
    const flameGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.2, 16));
    flameGeo.translate(0, 0.09, 0);
    const innerFlameGeo = trackGeo(new THREE.ConeGeometry(0.028, 0.12, 12));
    innerFlameGeo.translate(0, 0.055, 0);
    const wickGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8));
    const holderGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.05, 16));
    const hitGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.95, 10));
    const smokeGeo = trackGeo(new THREE.SphereGeometry(0.045, 10, 10));

    const glowTex = trackTex(createGlowSpriteTexture());
    const outerFlameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff9b26,
        transparent: true,
        opacity: 0.92,
      })
    );
    const innerFlameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfff8d1,
      })
    );
    const wickMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x261d1a,
        roughness: 0.95,
      })
    );
    const hitMat = trackMat(
      new THREE.MeshBasicMaterial({
        visible: false,
      })
    );

    const candleAngles = [-0.82, -0.41, 0, 0.41, 0.82];
    const candleHeights = [0.46, 0.52, 0.57, 0.52, 0.46];

    for (let i = 0; i < CANDLE_COUNT; i += 1) {
      const a = candleAngles[i];
      const h = candleHeights[i];
      const radius = 0.62;
      const cx = Math.sin(a) * radius;
      const cz = -Math.cos(a) * radius * 0.48 - 0.02;

      const candleGroup = new THREE.Group();
      candleGroup.position.set(cx, tier2TopY, cz);
      cakeGroup.add(candleGroup);

      // Gold candle cup
      const holder = new THREE.Mesh(holderGeo, brushedGoldMat);
      holder.position.y = 0.025;
      candleGroup.add(holder);

      // Striped beeswax taper body
      const stripeTex = trackTex(createCandleStripeTexture(candlePalette[i], maxAniso));
      const waxGeo = trackGeo(new THREE.CylinderGeometry(0.046, 0.052, h, 20));
      const waxMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: stripeTex,
          roughness: 0.45,
          metalness: 0.02,
        })
      );
      const waxMesh = new THREE.Mesh(waxGeo, waxMat);
      waxMesh.position.y = 0.04 + h / 2;
      waxMesh.castShadow = true;
      candleGroup.add(waxMesh);

      // Wick
      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = 0.04 + h + 0.025;
      candleGroup.add(wick);

      const flameBaseY = 0.04 + h + 0.048;

      // Outer & inner 3D flames
      const outerFlame = new THREE.Mesh(flameGeo, outerFlameMat);
      outerFlame.position.y = flameBaseY;
      candleGroup.add(outerFlame);

      const innerFlame = new THREE.Mesh(innerFlameGeo, innerFlameMat);
      innerFlame.position.y = flameBaseY + 0.01;
      candleGroup.add(innerFlame);

      // Soft warm glow halo sprite
      const glowMat = trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.78,
        })
      );
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.position.y = flameBaseY + 0.1;
      glowSprite.scale.set(0.46, 0.46, 1);
      candleGroup.add(glowSprite);

      // Rising smoke puffs (shown briefly right after extinguishing)
      const smokePuffs: THREE.Mesh[] = [];
      for (let s = 0; s < 3; s += 1) {
        const sMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xe6dde5,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
        );
        const puff = new THREE.Mesh(smokeGeo, sMat);
        puff.position.y = flameBaseY + 0.05;
        puff.visible = false;
        candleGroup.add(puff);
        smokePuffs.push(puff);
      }

      // Oversized invisible raycast target on layer 1 for effortless tapping
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = h / 2 + 0.12;
      hitMesh.layers.set(1);
      hitMesh.userData.candleIndex = i;
      candleGroup.add(hitMesh);
      candleHitTargets.push(hitMesh);

      candleRuntimes.push({
        outerFlame,
        innerFlame,
        glowSprite,
        smokePuffs,
        smokeAge: 99,
        baseY: flameBaseY,
        phase: i * 1.37,
        wasLit: Boolean(litRef.current[i]),
      });
    }

    // 10. Floating Subtle Golden Sparkle Dust around Cake (InstancedMesh)
    const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.025, 0));
    const sparkleMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe4a0,
        transparent: true,
        opacity: 0.72,
      })
    );
    const sparkleCount = 28;
    const sparkles = new THREE.InstancedMesh(sparkleGeo, sparkleMat, sparkleCount);
    const sparkleSeeds: { r: number; y: number; a: number; speed: number }[] = [];
    for (let i = 0; i < sparkleCount; i += 1) {
      sparkleSeeds.push({
        r: 2.0 + (i % 7) * 0.24,
        y: 0.65 + ((i * 0.37) % 2.9),
        a: (i / sparkleCount) * Math.PI * 2,
        speed: 0.2 + (i % 5) * 0.06,
      });
    }
    sparkles.frustumCulled = false;
    scene.add(sparkles);

    // Pre-warm shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster (restricted to layer 1 candle proxies)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const getNormalizedCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      // Ignore drags (OrbitControls rotations)
      if (dx * dx + dy * dy > 36) return;

      getNormalizedCoords(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(candleHitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.candleIndex as number | undefined;
        if (typeof idx === 'number') {
          onCandleTapRef.current(idx, e.clientX, e.clientY);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      getNormalizedCoords(e.clientX, e.clientY);
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(candleHitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.candleIndex as number;
        renderer.domElement.style.cursor = litRef.current[idx] ? 'pointer' : 'grab';
      } else {
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // ResizeObserver for crisp responsive viewport
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop (paced with afterDraw on software WebGL, rAF on GPU)
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const getPresetCameraVectors = (preset: CakeCameraPreset) => {
      if (preset === 'top') {
        _tmpCamPos.set(0, 6.2, 2.35);
        _tmpTarget.set(0, 2.1, 0.15);
      } else if (preset === 'angle') {
        _tmpCamPos.set(4.1, 3.6, 5.1);
        _tmpTarget.set(0, 1.55, 0);
      } else {
        _tmpCamPos.set(0, 3.15, 6.35);
        _tmpTarget.set(0, 1.52, 0);
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      controls.autoRotate = !isSoftwareGl && autoSpinRef.current && !desiredPresetRef.current.active;

      // Smooth damped camera preset transitions
      if (desiredPresetRef.current.active) {
        getPresetCameraVectors(desiredPresetRef.current.preset);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _tmpCamPos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _tmpCamPos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _tmpCamPos.z, 6, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _tmpTarget.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _tmpTarget.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _tmpTarget.z, 6, delta);

        if (
          camera.position.distanceToSquared(_tmpCamPos) < 0.002 &&
          controls.target.distanceToSquared(_tmpTarget) < 0.002
        ) {
          desiredPresetRef.current.active = false;
        }
      }

      controls.update();

      // Update candles, flames, smoke wisps & candlelight intensity
      let litCount = 0;
      for (let i = 0; i < candleRuntimes.length; i += 1) {
        const rt = candleRuntimes[i];
        const isLit = Boolean(litRef.current[i]);
        if (isLit) litCount += 1;

        // Trigger smoke puff burst on transition lit -> out
        if (rt.wasLit && !isLit) {
          rt.smokeAge = 0;
        }
        rt.wasLit = isLit;

        rt.outerFlame.visible = isLit;
        rt.innerFlame.visible = isLit;
        rt.glowSprite.visible = isLit;

        if (isLit) {
          const wobble = Math.sin(elapsed * 9.5 + rt.phase) * 0.1;
          const stretch = 1 + Math.sin(elapsed * 14.2 + rt.phase * 1.7) * 0.11;
          rt.outerFlame.scale.set(1 - (stretch - 1) * 0.35, stretch, 1 - (stretch - 1) * 0.35);
          rt.outerFlame.rotation.z = wobble;
          rt.innerFlame.scale.set(1, 0.94 + stretch * 0.1, 1);
          rt.innerFlame.rotation.z = wobble * 0.7;
          const glowScale = 0.44 + Math.sin(elapsed * 11 + rt.phase) * 0.05;
          rt.glowSprite.scale.set(glowScale, glowScale, 1);
        }

        // Animate rising smoke wisps for 2.2 seconds after blow-out
        if (!isLit && rt.smokeAge < 2.2) {
          rt.smokeAge += delta;
          for (let s = 0; s < rt.smokePuffs.length; s += 1) {
            const puff = rt.smokePuffs[s];
            const age = rt.smokeAge - s * 0.18;
            if (age > 0 && age < 1.8) {
              const t = age / 1.8;
              puff.visible = true;
              puff.position.set(
                Math.sin(age * 4 + rt.phase + s) * 0.06 * t,
                rt.baseY + 0.04 + t * 0.62,
                Math.cos(age * 3 + s) * 0.04 * t
              );
              const sc = 0.65 + t * 1.65;
              puff.scale.setScalar(sc);
              (puff.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.48;
            } else {
              puff.visible = false;
            }
          }
        } else {
          for (let s = 0; s < rt.smokePuffs.length; s += 1) {
            rt.smokePuffs[s].visible = false;
          }
        }
      }

      const targetLightIntensity =
        litCount > 0 ? 1.1 + litCount * 0.56 + Math.sin(elapsed * 11.5) * 0.22 : 0;
      candleLight.intensity = THREE.MathUtils.damp(
        candleLight.intensity,
        targetLightIntensity,
        7,
        delta
      );

      // Gentle orbiting sparkle dust
      for (let i = 0; i < sparkleCount; i += 1) {
        const seed = sparkleSeeds[i];
        const a = seed.a + elapsed * seed.speed;
        const y = seed.y + Math.sin(elapsed * 1.4 + i) * 0.16;
        _tmpVec.set(Math.cos(a) * seed.r, y, Math.sin(a) * seed.r);
        _dummy.position.copy(_tmpVec);
        _dummy.rotation.set(elapsed + i, elapsed * 0.7 + i, 0);
        const pulse = 0.6 + 0.4 * Math.sin(elapsed * 3 + i * 1.3);
        _dummy.scale.setScalar(pulse);
        _dummy.updateMatrix();
        sparkles.setMatrixAt(i, _dummy.matrix);
      }
      sparkles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full select-none"
      aria-label="Interactive 3D birthday cake with Happy Birthday Hani inscription and 5 clickable candles"
    />
  );
};
