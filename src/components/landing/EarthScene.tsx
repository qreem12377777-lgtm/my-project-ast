import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Deterministic pseudo-random generator for reproducible procedural geography
 */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates paired procedural equirectangular Earth textures (albedo, bump,
 * roughness, night lights, and cloud layer) entirely in HTML5 Canvas — zero 404s.
 */
function createEarthTextures() {
  const width = 1024;
  const height = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const emissiveCtx = emissiveCanvas.getContext('2d')!;

  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = width;
  cloudCanvas.height = height;
  const cloudCtx = cloudCanvas.getContext('2d')!;

  // 1. Deep bathymetric ocean base
  const oceanGrad = albedoCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0f2847');
  oceanGrad.addColorStop(0.18, '#0b2548');
  oceanGrad.addColorStop(0.5, '#071d3d');
  oceanGrad.addColorStop(0.82, '#0a2346');
  oceanGrad.addColorStop(1, '#102a4b');
  albedoCtx.fillStyle = oceanGrad;
  albedoCtx.fillRect(0, 0, width, height);

  // Subtle oceanic shelf variation
  const rng = mulberry32(42019);
  for (let i = 0; i < 90; i++) {
    const cx = rng() * width;
    const cy = rng() * height;
    const rx = 30 + rng() * 140;
    const ry = 18 + rng() * 65;
    const g = albedoCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, 'rgba(14, 116, 178, 0.22)');
    g.addColorStop(1, 'rgba(7, 29, 61, 0)');
    albedoCtx.fillStyle = g;
    albedoCtx.beginPath();
    albedoCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    albedoCtx.fill();
  }

  // Ocean roughness (shiny water = dark value)
  roughCtx.fillStyle = '#333333';
  roughCtx.fillRect(0, 0, width, height);

  // Bump base
  bumpCtx.fillStyle = '#141414';
  bumpCtx.fillRect(0, 0, width, height);

  // Emissive base (black)
  emissiveCtx.fillStyle = '#000000';
  emissiveCtx.fillRect(0, 0, width, height);

  // Helper to paint stylized realistic landmass polygons (normalized lon/lat -> px)
  const lonLat = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  const continents: Array<{ pts: Array<[number, number]>; tone: string; desert?: boolean }> = [
    // North America
    {
      tone: '#274e3b',
      pts: [
        [-168, 66], [-145, 70], [-122, 68], [-94, 70], [-78, 62], [-64, 54],
        [-58, 46], [-72, 41], [-80, 26], [-84, 30], [-96, 26], [-98, 18],
        [-84, 10], [-78, 8], [-86, 13], [-94, 16], [-105, 20], [-115, 29],
        [-123, 38], [-126, 48], [-138, 59], [-156, 58], [-164, 56],
      ],
    },
    // Greenland
    {
      tone: '#c2d3df',
      pts: [
        [-54, 62], [-42, 61], [-28, 68], [-22, 78], [-38, 83], [-60, 81],
        [-70, 76], [-56, 70],
      ],
    },
    // South America
    {
      tone: '#1f4d35',
      pts: [
        [-78, 9], [-68, 10], [-56, 6], [-48, -2], [-36, -6], [-39, -15],
        [-42, -23], [-52, -32], [-58, -38], [-64, -46], [-68, -54], [-74, -52],
        [-73, -38], [-71, -18], [-80, -4], [-79, 4],
      ],
    },
    // Europe
    {
      tone: '#345940',
      pts: [
        [-9, 38], [-8, 44], [2, 50], [8, 56], [5, 62], [16, 69],
        [29, 70], [42, 66], [48, 56], [40, 46], [28, 41], [22, 37],
        [14, 41], [8, 44], [2, 42], [-5, 36],
      ],
    },
    // Africa
    {
      tone: '#6e6442',
      desert: true,
      pts: [
        [-17, 15], [-10, 32], [6, 37], [14, 32], [25, 32], [33, 31],
        [43, 12], [51, 11], [44, 0], [40, -14], [35, -24], [28, -33],
        [18, -34], [14, -22], [12, -8], [8, 4], [-4, 5], [-15, 11],
      ],
    },
    // Eurasia / Asia
    {
      tone: '#2d4f3d',
      pts: [
        [36, 44], [48, 56], [52, 68], [76, 72], [108, 74], [142, 70],
        [172, 66], [166, 56], [146, 54], [136, 44], [122, 38], [120, 26],
        [108, 20], [104, 8], [100, 14], [92, 22], [80, 10], [72, 18],
        [66, 25], [56, 24], [48, 30], [36, 32], [34, 38],
      ],
    },
    // Arabian Peninsula accent
    {
      tone: '#8f7752',
      desert: true,
      pts: [
        [34, 31], [44, 30], [56, 26], [59, 22], [51, 14], [43, 13], [38, 21],
      ],
    },
    // Japan / Maritime SE Asia
    {
      tone: '#2a563e',
      pts: [[131, 32], [138, 36], [143, 44], [140, 40], [134, 34]],
    },
    {
      tone: '#225238',
      pts: [[106, -6], [116, -8], [120, -4], [110, -2]],
    },
    // Australia
    {
      tone: '#8b6844',
      desert: true,
      pts: [
        [114, -22], [128, -14], [142, -12], [150, -22], [153, -29],
        [148, -38], [136, -34], [124, -34], [114, -32], [113, -26],
      ],
    },
    // Antarctica
    {
      tone: '#c8d6e3',
      pts: [
        [-180, -72], [-120, -74], [-60, -68], [0, -72], [60, -70],
        [120, -68], [180, -72], [180, -90], [-180, -90],
      ],
    },
  ];

  continents.forEach((c) => {
    const drawPoly = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      c.pts.forEach(([lon, lat], idx) => {
        const [x, y] = lonLat(lon, lat);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    };

    // Subtle coastal shelf glow in albedo
    albedoCtx.save();
    drawPoly(albedoCtx);
    albedoCtx.lineWidth = 10;
    albedoCtx.strokeStyle = 'rgba(34, 150, 210, 0.25)';
    albedoCtx.stroke();
    albedoCtx.fillStyle = c.tone;
    albedoCtx.fill();
    albedoCtx.clip();

    // Organic biome patches inside each continent
    for (let i = 0; i < 65; i++) {
      const p = c.pts[Math.floor(rng() * c.pts.length)];
      const [bx, by] = lonLat(p[0], p[1]);
      const ox = bx + (rng() - 0.5) * 140;
      const oy = by + (rng() - 0.5) * 70;
      const rad = 12 + rng() * 44;
      const grad = albedoCtx.createRadialGradient(ox, oy, 1, ox, oy, rad);
      if (c.desert) {
        grad.addColorStop(0, rng() > 0.3 ? 'rgba(176, 146, 98, 0.42)' : 'rgba(54, 92, 60, 0.35)');
      } else if (c.tone === '#c2d3df' || c.tone === '#c8d6e3') {
        grad.addColorStop(0, 'rgba(226, 238, 248, 0.45)');
      } else {
        grad.addColorStop(0, rng() > 0.42 ? 'rgba(42, 108, 72, 0.42)' : 'rgba(130, 122, 82, 0.28)');
      }
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      albedoCtx.fillStyle = grad;
      albedoCtx.beginPath();
      albedoCtx.arc(ox, oy, rad, 0, Math.PI * 2);
      albedoCtx.fill();
    }
    albedoCtx.restore();

    // Land roughness (matte)
    roughCtx.save();
    drawPoly(roughCtx);
    roughCtx.fillStyle = c.tone === '#c8d6e3' ? '#d8d8d8' : '#d2d2d2';
    roughCtx.fill();
    roughCtx.restore();

    // Elevation bump
    bumpCtx.save();
    drawPoly(bumpCtx);
    bumpCtx.fillStyle = '#757575';
    bumpCtx.fill();
    bumpCtx.lineWidth = 4;
    bumpCtx.strokeStyle = '#3d3d3d';
    bumpCtx.stroke();
    bumpCtx.restore();
  });

  // Paint delicate golden city light clusters on Europe, MENA, East Asia, Americas
  const cityHubs: Array<[number, number, number]> = [
    [-74, 41, 18], [-87, 42, 14], [-118, 34, 14], [-99, 19, 10], [-46, -23, 12],
    [-0.1, 51.5, 16], [2.3, 48.8, 16], [12.5, 42, 14], [13.4, 52.5, 14], [37.6, 55.7, 14],
    [31.2, 30.0, 16], [35.9, 31.9, 10], [46.7, 24.7, 12], [55.3, 25.2, 12],
    [77.2, 28.6, 18], [72.8, 19.1, 15], [103.8, 1.3, 12], [116.4, 39.9, 20],
    [121.5, 31.2, 18], [139.7, 35.7, 16], [151.2, -33.8, 10], [28.0, -26.2, 10],
  ];

  cityHubs.forEach(([lon, lat, count]) => {
    const [cx, cy] = lonLat(lon, lat);
    for (let i = 0; i < count; i++) {
      const x = cx + (rng() - 0.5) * 26;
      const y = cy + (rng() - 0.5) * 18;
      const r = 1 + rng() * 2.6;
      const g = emissiveCtx.createRadialGradient(x, y, 0, x, y, r * 2.4);
      g.addColorStop(0, 'rgba(255, 206, 118, 0.92)');
      g.addColorStop(0.5, 'rgba(245, 158, 11, 0.35)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      emissiveCtx.fillStyle = g;
      emissiveCtx.beginPath();
      emissiveCtx.arc(x, y, r * 2.4, 0, Math.PI * 2);
      emissiveCtx.fill();
    }
  });

  // Procedural cloud streaks
  cloudCtx.clearRect(0, 0, width, height);
  for (let i = 0; i < 160; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const rx = 20 + rng() * 88;
    const ry = 6 + rng() * 20;
    const angle = (rng() - 0.5) * 0.45;
    cloudCtx.save();
    cloudCtx.translate(x, y);
    cloudCtx.rotate(angle);
    const g = cloudCtx.createRadialGradient(0, 0, 1, 0, 0, rx);
    g.addColorStop(0, `rgba(226, 240, 255, ${0.08 + rng() * 0.2})`);
    g.addColorStop(0.55, `rgba(200, 224, 248, ${0.04 + rng() * 0.08})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    cloudCtx.fillStyle = g;
    cloudCtx.scale(1, ry / rx);
    cloudCtx.beginPath();
    cloudCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cloudCtx.fill();
    cloudCtx.restore();
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  const bumpTex = new THREE.CanvasTexture(bumpCanvas);

  const emissiveTex = new THREE.CanvasTexture(emissiveCanvas);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;

  const cloudTex = new THREE.CanvasTexture(cloudCanvas);
  cloudTex.colorSpace = THREE.SRGBColorSpace;

  return { albedoTex, roughTex, bumpTex, emissiveTex, cloudTex };
}

/**
 * Generates a procedural solar panel photovoltaic cell texture for the satellite wings.
 */
function createSolarPanelTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0c2459';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a composite multi-part Earth Observation Satellite (8+ distinct components).
 */
function createSatelliteGroup(solarTex: THREE.Texture): THREE.Group {
  const sat = new THREE.Group();

  const goldMliMat = new THREE.MeshStandardMaterial({
    color: 0xd4a443,
    metalness: 0.88,
    roughness: 0.34,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.78,
    roughness: 0.28,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.65,
    roughness: 0.42,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x06b6d4,
    emissive: 0x0891b2,
    emissiveIntensity: 0.75,
    metalness: 0.2,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    metalness: 0.55,
    roughness: 0.22,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.18,
  });

  // 1. Primary hexagonal bus wrapped in gold MLI foil
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 8), goldMliMat);
  sat.add(bus);

  // 2. Instrument payload collar
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), chassisMat);
  collar.position.set(0, -0.14, 0);
  sat.add(collar);

  // 3. Nadir optical imaging telescope barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 16), darkMetalMat);
  barrel.position.set(0, -0.22, 0);
  sat.add(barrel);

  // 4. Sapphire optical lens aperture facing Earth
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.015, 16), lensMat);
  lens.position.set(0, -0.28, 0);
  sat.add(lens);

  // 5. Left & right solar boom struts
  const boom = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.022, 0.022), chassisMat);
  boom.position.set(0, 0.02, 0);
  sat.add(boom);

  // 6 & 7. Solar array wings
  const wingGeo = new THREE.BoxGeometry(0.42, 0.016, 0.22);
  const leftWing = new THREE.Mesh(wingGeo, solarMat);
  leftWing.position.set(-0.37, 0.02, 0);
  sat.add(leftWing);

  const rightWing = new THREE.Mesh(wingGeo, solarMat);
  rightWing.position.set(0.37, 0.02, 0);
  sat.add(rightWing);

  // 8. Top communication dish & mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.12, 8), chassisMat);
  mast.position.set(0, 0.16, 0);
  sat.add(mast);

  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.045, 16, 1, true), chassisMat);
  dish.rotation.x = Math.PI;
  dish.position.set(0, 0.22, 0);
  sat.add(dish);

  // 9. Small subtle beacon LED on top mast
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  beacon.position.set(0, 0.24, 0);
  sat.add(beacon);

  sat.scale.setScalar(1.15);
  return sat;
}

// Pre-allocated math helpers outside render loop (zero GC churn)
const _satPos = new THREE.Vector3();
const _targetOrigin = new THREE.Vector3(0, 0, 0);

interface EarthSceneProps {
  className?: string;
}

export function EarthScene({ className = '' }: EarthSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    camera.position.set(0, 0.35, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio environment map for crisp metallic satellite reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Lighting rig: warm solar key, cool space hemisphere fill, cyan limb backlight
    const sunKey = new THREE.DirectionalLight(0xfff5e6, 2.75);
    sunKey.position.set(7.5, 2.8, 5.2);
    scene.add(sunKey);

    const spaceHemi = new THREE.HemisphereLight(0x60a5fa, 0x0b1224, 0.48);
    scene.add(spaceHemi);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.35);
    rimLight.position.set(-7, -1.5, -5);
    scene.add(rimLight);

    // Textures
    const { albedoTex, roughTex, bumpTex, emissiveTex, cloudTex } = createEarthTextures();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    albedoTex.anisotropy = maxAniso;
    cloudTex.anisotropy = maxAniso;
    const solarTex = createSolarPanelTexture();

    // World root shifted subtly to the right on desktop so left hero copy stays crisp
    const worldGroup = new THREE.Group();
    const getOffsetX = (w: number) => (w >= 1024 ? 1.85 : 0);
    worldGroup.position.set(getOffsetX(width), -0.1, 0);
    scene.add(worldGroup);

    // Earth Sphere
    const earthGeo = new THREE.SphereGeometry(2.35, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      roughnessMap: roughTex,
      bumpMap: bumpTex,
      bumpScale: 0.045,
      emissive: new THREE.Color(0xffb84d),
      emissiveMap: emissiveTex,
      emissiveIntensity: 0.9,
      roughness: 0.85,
      metalness: 0.06,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.rotation.z = THREE.MathUtils.degToRad(16);
    earthMesh.rotation.y = -1.3;
    worldGroup.add(earthMesh);

    // Cloud Deck Sphere
    const cloudGeo = new THREE.SphereGeometry(2.39, 48, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.rotation.z = THREE.MathUtils.degToRad(16);
    worldGroup.add(cloudMesh);

    // Custom GLSL Fresnel Atmospheric Glow
    const atmoGeo = new THREE.SphereGeometry(2.54, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        glowColor: { value: new THREE.Color(0x38bdf8) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float rim = clamp(0.68 - dot(vNormal, viewDir), 0.0, 1.0);
          float intensity = pow(rim, 3.2) * 1.15;
          gl_FragColor = vec4(glowColor, intensity);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    worldGroup.add(atmoMesh);

    // Subtle Orbital Telemetry Ring & Track
    const orbitRadius = 3.25;
    const orbitCurvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      orbitCurvePts.push(new THREE.Vector3(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitCurvePts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
    });
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.z = THREE.MathUtils.degToRad(24);
    orbitGroup.rotation.x = THREE.MathUtils.degToRad(14);
    orbitGroup.add(new THREE.Line(orbitGeo, orbitMat));

    // Composite secondary tilted orbit ring for depth
    const secondOrbitMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.16,
    });
    const secondOrbitLine = new THREE.Line(orbitGeo, secondOrbitMat);
    secondOrbitLine.rotation.y = 0.8;
    secondOrbitLine.rotation.x = -0.65;
    secondOrbitLine.scale.setScalar(1.08);
    worldGroup.add(secondOrbitLine);

    // Orbiting Satellite
    const satellite = createSatelliteGroup(solarTex);
    orbitGroup.add(satellite);
    worldGroup.add(orbitGroup);

    // Deep Starfield & Ambient Space Dust
    const starCount = 1600;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starRng = mulberry32(99123);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + starRng() * 55;
      const theta = starRng() * Math.PI * 2;
      const phi = Math.acos(2 * starRng() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);

      const tint = starRng();
      if (tint > 0.8) {
        starColors[i * 3] = 0.65;
        starColors[i * 3 + 1] = 0.84;
        starColors[i * 3 + 2] = 1.0;
      } else if (tint > 0.65) {
        starColors[i * 3] = 0.92;
        starColors[i * 3 + 1] = 0.86;
        starColors[i * 3 + 2] = 1.0;
      } else {
        starColors[i * 3] = 0.88;
        starColors[i * 3 + 1] = 0.92;
        starColors[i * 3 + 2] = 0.98;
      }
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starsGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starsMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse parallax & scroll offset targets
    const pointer = { x: 0, y: 0 };
    let scrollProgress = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointer.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };

    const handleScroll = () => {
      scrollProgress = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      worldGroup.position.x = getOffsetX(w);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    // Animation loop with software-WebGL afterDraw pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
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
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Continuous smooth Earth & cloud rotation
      earthMesh.rotation.y += dt * 0.075;
      cloudMesh.rotation.y += dt * 0.105;
      stars.rotation.y += dt * 0.006;

      // Orbiting satellite kinematics
      const orbitAngle = elapsed * 0.34 + 0.6;
      _satPos.set(Math.cos(orbitAngle) * orbitRadius, 0, Math.sin(orbitAngle) * orbitRadius);
      satellite.position.copy(_satPos);
      satellite.lookAt(_targetOrigin);
      satellite.rotateX(Math.PI / 2);

      // Subtle exponential parallax damping
      const targetCamX = pointer.x * 0.45;
      const targetCamY = 0.35 + pointer.y * 0.25 - scrollProgress * 0.6;
      const targetCamZ = 8.2 + scrollProgress * 1.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.0, dt);
      camera.lookAt(worldGroup.position.x * 0.15, 0, 0);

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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      secondOrbitMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
      albedoTex.dispose();
      roughTex.dispose();
      bumpTex.dispose();
      emissiveTex.dispose();
      cloudTex.dispose();
      solarTex.dispose();
      envTex.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-hidden="true" />;
}
