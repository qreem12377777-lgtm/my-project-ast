import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ASSETS } from '../../data/initialData';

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
 * High-resolution monocrystalline silicon solar panel texture
 * with realistic bevelled cells, silver micro-busbars, and subtle colour iridescence
 */
function createPhotovoltaicTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Deep sapphire silicon wafer base gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#040d24');
  grad.addColorStop(0.28, '#0b2a66');
  grad.addColorStop(0.55, '#13408f');
  grad.addColorStop(0.78, '#092458');
  grad.addColorStop(1, '#040b1d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 4;
  const cw = w / cols;
  const ch = h / rows;
  const rng = mulberry32(7731);

  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      const x = gx * cw + 4;
      const y = gy * ch + 4;
      const iw = cw - 8;
      const ih = ch - 8;

      // Subtle per-wafer anti-reflective coating shift
      const hueShift = rng() * 0.14;
      const cg = ctx.createLinearGradient(x, y, x + iw, y + ih);
      cg.addColorStop(0, `rgba(18, 62, 138, ${0.88 + hueShift})`);
      cg.addColorStop(0.5, `rgba(30, 88, 178, ${0.65 + hueShift})`);
      cg.addColorStop(1, `rgba(8, 28, 72, ${0.9})`);
      ctx.fillStyle = cg;
      ctx.fillRect(x, y, iw, ih);

      // Chamfered corners characteristic of real monocrystalline spacecraft cells
      ctx.fillStyle = '#d1d5db';
      const chf = 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + chf, y);
      ctx.lineTo(x, y + chf);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + iw, y);
      ctx.lineTo(x + iw - chf, y);
      ctx.lineTo(x + iw, y + chf);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y + ih);
      ctx.lineTo(x + chf, y + ih);
      ctx.lineTo(x, y + ih - chf);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + iw, y + ih);
      ctx.lineTo(x + iw - chf, y + ih);
      ctx.lineTo(x + iw, y + ih - chf);
      ctx.closePath();
      ctx.fill();

      // Ultra-fine horizontal silver micro-fingers
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.22)';
      ctx.lineWidth = 1;
      for (let fy = y + 8; fy < y + ih; fy += 8) {
        ctx.beginPath();
        ctx.moveTo(x + 2, fy);
        ctx.lineTo(x + iw - 2, fy);
        ctx.stroke();
      }

      // Twin crisp vertical silver busbars
      ctx.strokeStyle = 'rgba(226, 238, 255, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + iw * 0.32, y);
      ctx.lineTo(x + iw * 0.32, y + ih);
      ctx.moveTo(x + iw * 0.68, y);
      ctx.lineTo(x + iw * 0.68, y + ih);
      ctx.stroke();

      // Outer cell dark border seam
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, iw, ih);
    }
  }

  // Structural anodized titanium frame bars dividing major bays
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Paired roughness + bump texture for crumpled Kapton Gold MLI thermal blankets
 */
function createGoldFoilTextures() {
  const s = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = s;
  bumpCanvas.height = s;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = s;
  roughCanvas.height = s;
  const rCtx = roughCanvas.getContext('2d')!;

  const rng = mulberry32(99173);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#525252';
  rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 950; i++) {
    const v = 55 + Math.floor(rng() * 165);
    const rv = 40 + Math.floor(rng() * 90);
    const x = rng() * s;
    const y = rng() * s;
    const x2 = x + (rng() - 0.5) * 28;
    const y2 = y + (rng() - 0.5) * 28;
    const x3 = x + (rng() - 0.5) * 28;
    const y3 = y + (rng() - 0.5) * 28;

    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x2, y2);
    bCtx.lineTo(x3, y3);
    bCtx.closePath();
    bCtx.fill();

    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x2, y2);
    rCtx.lineTo(x3, y3);
    rCtx.closePath();
    rCtx.fill();
  }

  // Subtle quilted stitching seams
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 2;
  for (let k = 64; k < s; k += 64) {
    bCtx.beginPath();
    bCtx.moveTo(k, 0);
    bCtx.lineTo(k, s);
    bCtx.moveTo(0, k);
    bCtx.lineTo(s, k);
    bCtx.stroke();
  }

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  const roughTex = new THREE.CanvasTexture(roughCanvas);
  return { bumpTex, roughTex };
}

/**
 * High-detail metallic Earth Observation Spacecraft (30+ precision parts)
 * Inspired by Sentinel-2 / WorldView Legion / Pleiades Neo luxury orbital architecture
 */
function buildFlagshipSatellite(
  solarTex: THREE.Texture,
  foilBump: THREE.Texture,
  foilRough: THREE.Texture
) {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(obj: T): T => {
    disposables.push(obj);
    return obj;
  };

  // Aerospace PBR materials
  const titaniumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdce4ef,
      metalness: 0.9,
      roughness: 0.24,
    })
  );

  const brushedAlumMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9fb0c4,
      metalness: 0.86,
      roughness: 0.34,
    })
  );

  const carbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161d2b,
      metalness: 0.45,
      roughness: 0.48,
    })
  );

  const goldMliMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe3b14a,
      metalness: 0.96,
      roughness: 0.36,
      bumpMap: foilBump,
      bumpScale: 0.055,
      roughnessMap: foilRough,
    })
  );

  const copperAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb9784a,
      metalness: 0.9,
      roughness: 0.3,
    })
  );

  const radiatorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xeef5fc,
      metalness: 0.35,
      roughness: 0.16,
    })
  );

  const solarMat = track(
    new THREE.MeshPhysicalMaterial({
      map: solarTex,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
      emissive: new THREE.Color(0x1d4ed8),
      emissiveIntensity: 0.22,
    })
  );

  const lensGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.15,
      metalness: 0.15,
      roughness: 0.05,
      clearcoat: 1.0,
      transmission: 0.3,
    })
  );

  const lensCoreMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
    })
  );

  // ── 1. Octagonal Spacecraft Bus wrapped in quilted Kapton Gold MLI ──
  const busBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.46, 0.5, 1.08, 8)),
    goldMliMat
  );
  busBody.rotation.z = Math.PI / 2;
  root.add(busBody);

  // Structural anodized titanium end-bulkhead collars
  const endRingGeo = track(new THREE.TorusGeometry(0.48, 0.042, 12, 8));
  const ringLeft = new THREE.Mesh(endRingGeo, titaniumMat);
  ringLeft.rotation.y = Math.PI / 2;
  ringLeft.position.x = -0.52;
  root.add(ringLeft);

  const ringRight = new THREE.Mesh(endRingGeo, titaniumMat);
  ringRight.rotation.y = Math.PI / 2;
  ringRight.position.x = 0.52;
  root.add(ringRight);

  // Longitudinal carbon-titanium truss rails framing the gold core
  const railGeo = track(new THREE.BoxGeometry(1.16, 0.048, 0.048));
  [
    [0.36, 0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [-0.36, -0.36],
  ].forEach(([ry, rz]) => {
    const rail = new THREE.Mesh(railGeo, brushedAlumMat);
    rail.position.set(0, ry, rz);
    root.add(rail);
  });

  // Thermal radiator fin bank on the rear dorsal side
  const radBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.06, 0.44)), radiatorMat);
  radBase.position.set(0.18, 0.48, 0);
  root.add(radBase);
  const finGeo = track(new THREE.BoxGeometry(0.54, 0.09, 0.02));
  for (let i = -3; i <= 3; i++) {
    const fin = new THREE.Mesh(finGeo, titaniumMat);
    fin.position.set(0.18, 0.53, i * 0.055);
    root.add(fin);
  }

  // Avionics side module box
  const avionicsBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.28, 0.16)), brushedAlumMat);
  avionicsBox.position.set(0.12, -0.04, 0.49);
  root.add(avionicsBox);

  const avionicsTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.2, 0.04)), goldMliMat);
  avionicsTrim.position.set(0.12, -0.04, 0.58);
  root.add(avionicsTrim);

  // ── 2. Forward High-Resolution Optical Telescope Payload (MSI/LiDAR) ──
  const payloadGroup = new THREE.Group();
  payloadGroup.position.set(-0.56, -0.18, 0);

  const shroud = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.31, 0.36, 0.52, 24)),
    carbonMat
  );
  shroud.position.y = -0.12;
  payloadGroup.add(shroud);

  // Machined cooling ribs around telescope barrel
  const ribGeo = track(new THREE.TorusGeometry(0.335, 0.02, 10, 28));
  [-0.02, -0.12, -0.22, -0.32].forEach((yy) => {
    const r = new THREE.Mesh(ribGeo, titaniumMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = yy;
    payloadGroup.add(r);
  });

  // Gold optical interface collar
  const collar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.38, 0.38, 0.1, 24)),
    goldMliMat
  );
  collar.position.y = 0.14;
  payloadGroup.add(collar);

  // Angled protective sunshade baffle door
  const baffle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.03, 0.42)),
    carbonMat
  );
  baffle.position.set(-0.34, -0.42, 0);
  baffle.rotation.z = -0.78;
  payloadGroup.add(baffle);

  // Multi-coated glowing sapphire objective lens assembly
  const lensBezel = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.032, 14, 32)),
    copperAccentMat
  );
  lensBezel.rotation.x = Math.PI / 2;
  lensBezel.position.y = -0.39;
  payloadGroup.add(lensBezel);

  const lensOptic = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.23, 32)),
    lensGlassMat
  );
  lensOptic.rotation.x = Math.PI / 2;
  lensOptic.position.y = -0.392;
  payloadGroup.add(lensOptic);

  const lensHotspot = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.11, 24)),
    lensCoreMat
  );
  lensHotspot.rotation.x = Math.PI / 2;
  lensHotspot.position.y = -0.396;
  payloadGroup.add(lensHotspot);

  root.add(payloadGroup);

  // ── 3. Aft Propulsion Thruster Module & RCS Nozzles ──
  const aftCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.38, 0.44, 0.22, 16)),
    carbonMat
  );
  aftCap.rotation.z = Math.PI / 2;
  aftCap.position.x = 0.62;
  root.add(aftCap);

  const mainNozzle = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.14, 0.28, 20, 1, true)),
    copperAccentMat
  );
  mainNozzle.rotation.z = Math.PI / 2;
  mainNozzle.position.x = 0.84;
  root.add(mainNozzle);

  // Tiny subtle electric-ion cyan exhaust glow at aft nozzle
  const ionGlowMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const ionPlume = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.11, 0.75, 16, 1, true)),
    ionGlowMat
  );
  ionPlume.rotation.z = Math.PI / 2;
  ionPlume.position.x = 1.24;
  root.add(ionPlume);

  // ── 4. High-Gain Parabolic Ka-Band Dish Antenna + Feed Horn Tripod ──
  const dishGroup = new THREE.Group();
  dishGroup.position.set(0.08, 0.62, -0.26);

  const dishMast = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.028, 0.036, 0.42, 12)),
    titaniumMat
  );
  dishMast.position.y = -0.14;
  dishGroup.add(dishMast);

  const dishBowl = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.32, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.44)),
    radiatorMat
  );
  dishBowl.rotation.x = Math.PI * 0.82;
  dishBowl.rotation.z = -0.35;
  dishBowl.position.set(0, 0.14, -0.02);
  dishGroup.add(dishBowl);

  const dishRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.315, 0.015, 10, 32)),
    goldMliMat
  );
  dishRim.rotation.copy(dishBowl.rotation);
  dishRim.rotation.x += Math.PI / 2;
  dishRim.position.set(-0.04, 0.08, -0.06);
  dishGroup.add(dishRim);

  const feedHorn = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.032, 0.02, 0.12, 12)),
    copperAccentMat
  );
  feedHorn.position.set(0.1, 0.28, 0.16);
  feedHorn.rotation.set(0.55, 0, -0.4);
  dishGroup.add(feedHorn);

  root.add(dishGroup);

  // ── 5. Star-Tracker Pods & Strobe Navigation Beacons ──
  const trackerGeo = track(new THREE.CylinderGeometry(0.058, 0.082, 0.19, 14));
  const trackerA = new THREE.Mesh(trackerGeo, carbonMat);
  trackerA.position.set(-0.24, 0.48, 0.28);
  trackerA.rotation.set(0.45, 0, 0.35);
  root.add(trackerA);

  const trackerB = new THREE.Mesh(trackerGeo, carbonMat);
  trackerB.position.set(0.34, 0.26, 0.44);
  trackerB.rotation.set(0.95, 0, -0.25);
  root.add(trackerB);

  const strobeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
    })
  );
  const strobeSphere = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 12, 12)), strobeMat);
  strobeSphere.position.set(-0.46, 0.56, 0.14);
  root.add(strobeSphere);

  const navRedMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
    })
  );
  const navRed = new THREE.Mesh(track(new THREE.SphereGeometry(0.03, 10, 10)), navRedMat);
  navRed.position.set(0.46, -0.34, 0.48);
  root.add(navRed);

  // ── 6. Articulated Triple-Bay Solar Array Wings (left & right) ──
  const createSolarWing = (side: -1 | 1) => {
    const wing = new THREE.Group();

    // Solar drive yoke joint protruding from bus
    const driveMotor = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.095, 0.11, 0.26, 16)),
      titaniumMat
    );
    driveMotor.rotation.x = Math.PI / 2;
    driveMotor.position.z = side * 0.56;
    wing.add(driveMotor);

    // Structural Y-yoke struts
    const strutGeo = track(new THREE.BoxGeometry(0.038, 0.038, 0.52));
    const strutA = new THREE.Mesh(strutGeo, brushedAlumMat);
    strutA.position.set(0.18, 0, side * 0.78);
    strutA.rotation.y = side * 0.34;
    wing.add(strutA);

    const strutB = new THREE.Mesh(strutGeo, brushedAlumMat);
    strutB.position.set(-0.18, 0, side * 0.78);
    strutB.rotation.y = -side * 0.34;
    wing.add(strutB);

    // 3 hinged high-res photovoltaic panels per side
    const bayWidth = 1.12;
    const bayLen = 1.32;
    const bayGeo = track(new THREE.BoxGeometry(bayWidth, 0.032, bayLen));
    const hingeGeo = track(new THREE.CylinderGeometry(0.028, 0.028, bayWidth + 0.06, 10));
    const rimGeo = track(new THREE.BoxGeometry(bayWidth + 0.05, 0.044, 0.032));

    for (let i = 0; i < 3; i++) {
      const zCenter = side * (1.66 + i * (bayLen + 0.09));
      const bay = new THREE.Mesh(bayGeo, solarMat);
      bay.position.set(0, 0, zCenter);
      wing.add(bay);

      // Anodized end frames
      const endRim = new THREE.Mesh(rimGeo, brushedAlumMat);
      endRim.position.set(0, 0, zCenter + side * (bayLen / 2));
      wing.add(endRim);

      // Articulated deployment hinge
      const hinge = new THREE.Mesh(hingeGeo, carbonMat);
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(0, 0, zCenter - side * (bayLen / 2 + 0.045));
      wing.add(hinge);
    }

    // Center spine boom running beneath the panels for authentic spacecraft stiffness
    const spine = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.065, 0.04, 4.4)),
      titaniumMat
    );
    spine.position.set(0, -0.028, side * 2.95);
    wing.add(spine);

    wing.rotation.z = 0.22;
    return wing;
  };

  root.add(createSolarWing(-1));
  root.add(createSolarWing(1));

  // ── 7. Luxury Volumetric Multispectral Scan Cone with Moving Scan Rings ──
  const beamUniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(0x60a5fa) },
    uCoreColor: { value: new THREE.Color(0xe0f2fe) },
  };

  const beamVertex = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPos;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vViewPos = -mv.xyz;
      gl_Position = projectionMatrix * mv;
    }
  `;

  const outerBeamGeo = track(new THREE.ConeGeometry(2.15, 6.8, 56, 1, true));
  outerBeamGeo.translate(0, -3.4, 0);
  const outerBeamMat = track(
    new THREE.ShaderMaterial({
      uniforms: beamUniforms,
      vertexShader: beamVertex,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uCoreColor;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float vertical = pow(vUv.y, 1.65);
          float fresnel = abs(dot(normalize(vNormal), normalize(vViewPos)));
          float softCone = pow(fresnel, 1.5);
          // Soft horizontal LiDAR scan rings travelling down toward Earth
          float wave1 = smoothstep(0.92, 1.0, sin((vUv.y + uTime * 0.28) * 18.0));
          float wave2 = smoothstep(0.95, 1.0, sin((vUv.y + uTime * 0.16) * 32.0));
          float pulse = 0.85 + 0.15 * sin(uTime * 2.1);
          vec3 col = mix(uColor, uCoreColor, wave1 * 0.55 + vUv.y * 0.25);
          float alpha = vertical * softCone * (0.24 + wave1 * 0.14 + wave2 * 0.08) * pulse;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const outerBeam = new THREE.Mesh(outerBeamGeo, outerBeamMat);
  outerBeam.position.set(-0.56, -0.57, 0);
  root.add(outerBeam);

  // Tight luminous inner laser core
  const innerBeamGeo = track(new THREE.ConeGeometry(0.75, 4.9, 32, 1, true));
  innerBeamGeo.translate(0, -2.45, 0);
  const innerBeamMat = track(
    new THREE.ShaderMaterial({
      uniforms: beamUniforms,
      vertexShader: beamVertex,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uCoreColor;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float vertical = pow(vUv.y, 2.0);
          float fresnel = pow(abs(dot(normalize(vNormal), normalize(vViewPos))), 1.7);
          float shimmer = 0.88 + 0.12 * sin(uTime * 3.0 + vUv.y * 10.0);
          gl_FragColor = vec4(uCoreColor, vertical * fresnel * 0.26 * shimmer);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const innerBeam = new THREE.Mesh(innerBeamGeo, innerBeamMat);
  innerBeam.position.set(-0.56, -0.57, 0);
  root.add(innerBeam);

  return {
    root,
    beamUniforms,
    strobeMat,
    navRedMat,
    ionGlowMat,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export function OrbitalHeroScene() {
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const satMountRef = useRef<HTMLDivElement>(null);
  const earthLayerRef = useRef<HTMLDivElement>(null);

  // Smooth mouse & scroll parallax on the photorealistic Earth horizon
  useEffect(() => {
    const earthEl = earthLayerRef.current;
    if (!earthEl) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * -28;
      targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -18;
    };
    const onScroll = () => {
      scrollY = Math.min(window.innerHeight, window.scrollY);
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;
      const scrollShift = scrollY * 0.14;
      earthEl.style.transform = `translate3d(${currentX.toFixed(2)}px, ${(currentY + scrollShift).toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Twinkling stars, flowing orbital trajectory arc & rare meteor streak
  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rng = mulberry32(42117);

    const stars = Array.from({ length: 150 }, () => ({
      x: rng(),
      y: rng(),
      r: 0.45 + rng() * 1.65,
      phase: rng() * Math.PI * 2,
      speed: 0.5 + rng() * 1.4,
      hue: rng() > 0.7 ? '186, 230, 253' : rng() > 0.55 ? '254, 240, 138' : '241, 245, 249',
      driftX: (rng() - 0.5) * 0.000018,
      driftY: (rng() - 0.5) * 0.000012,
    }));

    const shootingStars = [
      { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, cooldown: 3.0 },
    ];

    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Luminous dashed orbital flight track sweeping across the upper sky
      ctx.save();
      const arcGrad = ctx.createLinearGradient(0, h * 0.3, w, h * 0.16);
      arcGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      arcGrad.addColorStop(0.28, 'rgba(56, 189, 248, 0.18)');
      arcGrad.addColorStop(0.68, 'rgba(186, 230, 253, 0.32)');
      arcGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.strokeStyle = arcGrad;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([5, 9]);
      ctx.lineDashOffset = prefersReduced ? 0 : -t * 18;
      ctx.beginPath();
      ctx.moveTo(-w * 0.08, h * 0.33);
      ctx.quadraticCurveTo(w * 0.48, h * 0.04, w * 1.08, h * 0.28);
      ctx.stroke();
      ctx.restore();

      // Twinkling deep-space stars
      for (const s of stars) {
        if (!prefersReduced) {
          s.x = (s.x + s.driftX * (dt * 60) + 1) % 1;
          s.y = (s.y + s.driftY * (dt * 60) + 1) % 1;
        }
        const twinkle = prefersReduced
          ? 0.72
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(${s.hue}, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rare delicate meteor streak
      if (!prefersReduced) {
        const m = shootingStars[0];
        if (!m.active) {
          m.cooldown -= dt;
          if (m.cooldown <= 0) {
            m.active = true;
            m.x = w * (0.08 + rng() * 0.45);
            m.y = h * (0.05 + rng() * 0.14);
            m.vx = w * 0.26;
            m.vy = h * 0.11;
            m.life = 0;
            m.maxLife = 1.05;
          }
        } else {
          m.life += dt;
          const p = m.life / m.maxLife;
          if (p >= 1) {
            m.active = false;
            m.cooldown = 5.5 + rng() * 7;
          } else {
            const x1 = m.x + m.vx * p;
            const y1 = m.y + m.vy * p;
            const x0 = x1 - 78;
            const y0 = y1 - 30;
            const g = ctx.createLinearGradient(x0, y0, x1, y1);
            g.addColorStop(0, 'rgba(186,230,253,0)');
            g.addColorStop(1, `rgba(224,242,254,${(Math.sin(p * Math.PI) * 0.65).toFixed(3)})`);
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    draw(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Autonomous gliding flagship Three.js 3D Satellite
  useEffect(() => {
    const container = satMountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 80);
    camera.position.set(0, 0, 11.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    container.appendChild(renderer.domElement);

    // Rich metallic studio reflections for gold Kapton MLI & sapphire solar arrays
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Cinematic 3-point orbital lighting rig
    const sunKey = new THREE.DirectionalLight(0xfff5e4, 3.2);
    sunKey.position.set(7, 5, 6);
    scene.add(sunKey);

    const earthBounce = new THREE.DirectionalLight(0x38bdf8, 2.2);
    earthBounce.position.set(-4, -7, 3.5);
    scene.add(earthBounce);

    const coldRim = new THREE.DirectionalLight(0xbae6fd, 1.4);
    coldRim.position.set(-8, 4, -5);
    scene.add(coldRim);

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b162c, 0.55);
    scene.add(hemi);

    const solarTex = createPhotovoltaicTexture();
    const { bumpTex: foilBump, roughTex: foilRough } = createGoldFoilTextures();
    const sat = buildFlagshipSatellite(solarTex, foilBump, foilRough);
    scene.add(sat.root);

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointer.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('resize', onResize);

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
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const t = clock.getElapsedTime();
      sat.beamUniforms.uTime.value = t;

      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / Math.max(h, 1);
      const scaleFactor = w < 640 ? 0.56 : w < 1024 ? 0.72 : 0.88;

      if (prefersReduced) {
        sat.root.position.set(aspect * 1.95, 2.05, 0);
        sat.root.rotation.set(0.32, -0.66, -0.34);
        sat.root.scale.setScalar(scaleFactor);
      } else {
        // Autonomous sweeping orbital pass across the upper sky above Earth's limb
        // Completes one smooth, majestic figure-orbit cycle ~every 34 seconds
        const orbitPhase = t * 0.22 + 0.55;
        const travelX = Math.sin(orbitPhase) * (aspect * 2.15) + aspect * 0.25;
        const travelY = 1.95 + Math.cos(orbitPhase * 1.0) * 0.36 + Math.sin(t * 0.55) * 0.08;
        const travelZ = Math.cos(orbitPhase) * 1.35 - 0.5;

        // Subtle dynamic depth scaling so the spacecraft feels massive as it passes closer
        const depthScale = scaleFactor * (1 + travelZ * 0.14);

        sat.root.position.set(
          travelX + pointer.x * 0.24,
          travelY + pointer.y * 0.16,
          travelZ
        );
        sat.root.scale.setScalar(depthScale);

        // Graceful banking/attitude keeping the optical telescope aimed down toward Earth
        const velX = Math.cos(orbitPhase);
        sat.root.rotation.x = 0.28 + Math.sin(t * 0.38) * 0.05 + pointer.y * 0.04;
        sat.root.rotation.y = -0.45 - velX * 0.38 + pointer.x * 0.06;
        sat.root.rotation.z = -0.18 - velX * 0.16 + Math.sin(t * 0.52) * 0.03;

        // Realistic aerospace strobe pulse + subtle ion thruster shimmer
        const blink = Math.pow(Math.max(0, Math.sin(t * 3.6)), 10);
        sat.strobeMat.color.setHex(blink > 0.4 ? 0xffffff : 0x0284c7);
        sat.navRedMat.color.setHex(Math.sin(t * 2.2) > 0.65 ? 0xfb7185 : 0x4c0519);
        sat.ionGlowMat.opacity = 0.52 + 0.28 * Math.sin(t * 9.0);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);

      solarTex.dispose();
      foilBump.dispose();
      foilRough.dispose();
      sat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#030916]" aria-hidden="true">
      {/* Parallax container wrapping the photorealistic orbital Earth photograph */}
      <div ref={earthLayerRef} className="absolute -inset-8 will-change-transform">
        <img
          src={ASSETS.authOrbitalEarth}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[center_26%] animate-orbital-drift opacity-95"
        />
      </div>

      {/* Breathing electric-blue atmospheric horizon glow along Earth's curved limb */}
      <div
        className="absolute inset-0 pointer-events-none animate-horizon-glow"
        style={{
          background:
            'radial-gradient(ellipse 68% 36% at 52% 48%, rgba(56, 189, 248, 0.26) 0%, rgba(37, 99, 235, 0.12) 45%, transparent 74%)',
        }}
      />

      {/* Deep-space cosmic vignette & subtle top/bottom legibility gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(3, 9, 22, 0.72) 0%, rgba(3, 9, 22, 0.22) 44%, rgba(3, 9, 22, 0.44) 76%, rgba(6, 15, 34, 0.96) 100%), radial-gradient(circle at 50% 48%, rgba(3, 9, 22, 0.22) 0%, rgba(3, 9, 22, 0.56) 100%)',
        }}
      />

      {/* Subtle geospatial micro-dot matrix */}
      <div className="absolute inset-0 pointer-events-none orbital-dot-grid opacity-50" />

      {/* Animated stars, sweeping orbital arc & faint meteor streaks */}
      <canvas ref={starCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Autonomous gliding flagship 3D Earth Observation Satellite */}
      <div ref={satMountRef} className="absolute inset-0 w-full h-full pointer-events-none" />
    </div>
  );
}
