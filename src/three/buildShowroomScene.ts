import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { createShowroomTextures } from './proceduralTextures';

export type ShowroomTheme = 'light' | 'dark';

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export interface ShowroomRig {
  scene: THREE.Scene;
  turntable: THREE.Group;
  tyreGroup: THREE.Group;
  wheelAssembly: {
    tyreMesh: THREE.Mesh;
    sidewallFront: THREE.Mesh;
    sidewallBack: THREE.Mesh;
    rimGroup: THREE.Group;
    rotorGroup: THREE.Group;
    caliperGroup: THREE.Group;
    hubCapGroup: THREE.Group;
  };
  batteryGroup: THREE.Group;
  oilGroup: THREE.Group;
  applyExplodeFactor: (factor: number) => void;
  applyTheme: (theme: ShowroomTheme) => void;
  dispose: () => void;
}

export function buildShowroomScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  initialTheme: ShowroomTheme = 'light',
): ShowroomRig {
  const scene = new THREE.Scene();

  // Studio environment reflections (RoomEnvironment) on EVERY device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  const textures = createShowroomTextures(renderer.capabilities.getMaxAnisotropy());
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // --- Physically Realistic PBR Material Library ---
  const rubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb8bec8,
      map: textures.tyreTreadColor,
      normalMap: textures.tyreTreadNormal,
      normalScale: new THREE.Vector2(1.5, 1.5),
      roughnessMap: textures.tyreTreadRough,
      roughness: 0.9,
      metalness: 0.04,
      envMapIntensity: 0.22,
    }),
  );

  const sidewallDecalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.sidewallMap,
      transparent: true,
      roughness: 0.78,
      metalness: 0.06,
      envMapIntensity: 0.22,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );

  const forgedAlloyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8d99ab,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.004,
    }),
  );

  const machinedLipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6ecf4,
      metalness: 0.98,
      roughness: 0.12,
      clearcoat: 0.8,
      clearcoatRoughness: 0.08,
    }),
  );

  const darkGraphiteMetalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e2531,
      metalness: 0.86,
      roughness: 0.32,
      clearcoat: 0.4,
      clearcoatRoughness: 0.22,
    }),
  );

  const electricBlueAnodizedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    }),
  );

  const brassTerminalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a84f,
      metalness: 0.95,
      roughness: 0.22,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.003,
    }),
  );

  const steelTerminalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.18,
    }),
  );

  const matteBatteryCaseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161c26,
      roughness: 0.74,
      metalness: 0.08,
      envMapIntensity: 0.5,
    }),
  );

  const batteryLidMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x263041,
      roughness: 0.38,
      metalness: 0.16,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    }),
  );

  const ceramicPadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d333d,
      roughness: 0.92,
      metalness: 0.05,
    }),
  );

  const emissiveBlueRingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 1.5,
      roughness: 0.18,
      metalness: 0.1,
    }),
  );

  const emissiveCeilingStripMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xbfdbfe,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
  );

  const plinthBaseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8dfe8,
      metalness: 0.35,
      roughness: 0.32,
      clearcoat: 0.4,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.45,
    }),
  );

  const plinthTopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fb,
      map: textures.floorGridMapLight,
      metalness: 0.22,
      roughness: 0.26,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.38,
    }),
  );

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.floorGridMapLight,
      roughness: 0.42,
      metalness: 0.18,
      envMapIntensity: 0.25,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );

  const backdropMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6ecf4,
      roughness: 0.9,
      metalness: 0.05,
      side: THREE.BackSide,
    }),
  );

  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    }),
  );

  // --- Balanced 3-Point Studio Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc8d2e2, 1.35);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.25);
  keyLight.position.set(6.5, 9.0, 7.2);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.6);
  rimLight.position.set(-7.5, 4.5, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xe0ecff, 0.85);
  fillLight.position.set(-4.5, 2.8, 6.2);
  scene.add(fillLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const overheadSoftbox = new THREE.RectAreaLight(0xffffff, 3.4, 8.5, 2.4);
    overheadSoftbox.position.set(0, 6.2, 1.2);
    overheadSoftbox.lookAt(0, 0.9, 0);
    scene.add(overheadSoftbox);

    const sideAccentBox = new THREE.RectAreaLight(0x60a5fa, 2.0, 4.2, 1.4);
    sideAccentBox.position.set(-4.8, 2.6, 2.5);
    sideAccentBox.lookAt(0, 1.0, 0);
    scene.add(sideAccentBox);
  }

  // --- Showroom Architectural Floor & Cyclorama Sweep ---
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(40, 40)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.02;
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  const backdropGeo = trackGeo(
    new THREE.CylinderGeometry(12, 12, 9, 48, 1, true, Math.PI * 0.6, Math.PI * 0.8),
  );
  const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
  backdrop.position.set(0, 4.4, 0);
  scene.add(backdrop);

  const overheadRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.2, 0.042, 14, 72)),
    emissiveCeilingStripMat,
  );
  overheadRing.rotation.x = Math.PI / 2;
  overheadRing.position.set(0, 4.88, -0.4);
  scene.add(overheadRing);

  // --- Main Turntable Group ---
  const turntable = new THREE.Group();
  scene.add(turntable);

  // Tiered circular showroom plinth (top surface sits strictly at y = 0.22)
  const plinthBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.64, 3.84, 0.14, 64)),
    plinthBaseMat,
  );
  plinthBase.position.y = 0.07;
  plinthBase.receiveShadow = !isSoftwareGl;
  turntable.add(plinthBase);

  const plinthLed = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.54, 0.025, 12, 72)),
    emissiveBlueRingMat,
  );
  plinthLed.rotation.x = Math.PI / 2;
  plinthLed.position.y = 0.145;
  turntable.add(plinthLed);

  const plinthInnerLed = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.74, 0.012, 8, 64)),
    emissiveBlueRingMat,
  );
  plinthInnerLed.rotation.x = Math.PI / 2;
  plinthInnerLed.position.y = 0.222;
  turntable.add(plinthInnerLed);

  const plinthDeck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.48, 3.57, 0.08, 64)),
    plinthTopMat,
  );
  plinthDeck.position.y = 0.18;
  plinthDeck.receiveShadow = !isSoftwareGl;
  turntable.add(plinthDeck);

  const DECK_Y = 0.22;

  const plinthShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.45, 48)), contactShadowMat);
  plinthShadow.rotation.x = -Math.PI / 2;
  plinthShadow.position.y = 0.004;
  turntable.add(plinthShadow);

  // =========================================================================
  // 1. REALISTIC COMPOSITE: Radial Tyre + Concave Forged Wheel + 6-Piston Brake
  // =========================================================================
  const tyreGroup = new THREE.Group();
  const TYRE_OUTER_R = 1.09;
  const TYRE_WIDTH = 0.74;
  tyreGroup.position.set(-1.12, DECK_Y + TYRE_OUTER_R, 0.06);
  tyreGroup.rotation.y = 0.42;
  turntable.add(tyreGroup);

  const tyreShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.12, 36)), contactShadowMat);
  tyreShadow.rotation.x = -Math.PI / 2;
  tyreShadow.position.set(tyreGroup.position.x, DECK_Y + 0.016, tyreGroup.position.z);
  tyreShadow.scale.set(1.02, 0.66, 1.0);
  turntable.add(tyreShadow);

  // Sculpted radial profile with bead lip, bulging sidewall, curved shoulders, & flat crown
  const hw = TYRE_WIDTH / 2;
  const tyreProfilePoints = [
    new THREE.Vector2(0.72, -hw * 0.8),
    new THREE.Vector2(0.77, -hw * 0.88),
    new THREE.Vector2(0.86, -hw * 0.99),
    new THREE.Vector2(0.96, -hw * 1.02),
    new THREE.Vector2(1.045, -hw * 0.92),
    new THREE.Vector2(1.08, -hw * 0.68),
    new THREE.Vector2(1.092, -hw * 0.3),
    new THREE.Vector2(1.095, 0),
    new THREE.Vector2(1.092, hw * 0.3),
    new THREE.Vector2(1.08, hw * 0.68),
    new THREE.Vector2(1.045, hw * 0.92),
    new THREE.Vector2(0.96, hw * 1.02),
    new THREE.Vector2(0.86, hw * 0.99),
    new THREE.Vector2(0.77, hw * 0.88),
    new THREE.Vector2(0.72, hw * 0.8),
    new THREE.Vector2(0.72, -hw * 0.8),
  ];
  const tyreGeo = trackGeo(new THREE.LatheGeometry(tyreProfilePoints, 64));
  tyreGeo.rotateX(Math.PI / 2);
  const tyreMesh = new THREE.Mesh(tyreGeo, rubberMat);
  tyreMesh.castShadow = !isSoftwareGl;
  tyreMesh.receiveShadow = !isSoftwareGl;
  tyreGroup.add(tyreMesh);

  // Embossed radial sidewall text decals (front & rear, seated outside bulging shoulder)
  const sidewallGeo = trackGeo(new THREE.RingGeometry(0.75, 1.03, 64));
  const sidewallFront = new THREE.Mesh(sidewallGeo, sidewallDecalMat);
  sidewallFront.position.z = hw * 1.035;
  tyreGroup.add(sidewallFront);

  const sidewallBack = new THREE.Mesh(sidewallGeo, sidewallDecalMat);
  sidewallBack.rotation.y = Math.PI;
  sidewallBack.position.z = -hw * 1.035;
  tyreGroup.add(sidewallBack);

  // Forged Alloy Rim Assembly
  const rimGroup = new THREE.Group();
  tyreGroup.add(rimGroup);

  const barrelPoints = [
    new THREE.Vector2(0.695, -0.32),
    new THREE.Vector2(0.742, -0.32),
    new THREE.Vector2(0.742, 0.32),
    new THREE.Vector2(0.695, 0.32),
    new THREE.Vector2(0.665, 0.27),
    new THREE.Vector2(0.665, -0.27),
    new THREE.Vector2(0.695, -0.32),
  ];
  const barrelGeo = trackGeo(new THREE.LatheGeometry(barrelPoints, 56));
  barrelGeo.rotateX(Math.PI / 2);
  const barrelMesh = new THREE.Mesh(barrelGeo, darkGraphiteMetalMat);
  barrelMesh.castShadow = !isSoftwareGl;
  rimGroup.add(barrelMesh);

  // Polished stepped front & inner rim flange lips
  const frontLip = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.728, 0.028, 16, 64)),
    machinedLipMat,
  );
  frontLip.position.z = 0.305;
  rimGroup.add(frontLip);

  const innerAccentLip = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.685, 0.012, 10, 56)),
    electricBlueAnodizedMat,
  );
  innerAccentLip.position.z = 0.255;
  rimGroup.add(innerAccentLip);

  // Precision air valve stem + electric-blue anodized valve cap
  const valveStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.014, 0.075, 12)),
    machinedLipMat,
  );
  valveStem.position.set(0, -0.665, 0.265);
  rimGroup.add(valveStem);
  const valveCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.025, 8)),
    electricBlueAnodizedMat,
  );
  valveCap.position.set(0, -0.635, 0.265);
  rimGroup.add(valveCap);

  // Sculpted concave 5×2 split forged Y-spokes with chamfered edges
  const spokeShape = new THREE.Shape();
  spokeShape.moveTo(-0.022, 0.165);
  spokeShape.lineTo(0.022, 0.165);
  spokeShape.lineTo(0.036, 0.44);
  spokeShape.lineTo(0.026, 0.695);
  spokeShape.lineTo(-0.026, 0.695);
  spokeShape.lineTo(-0.036, 0.44);
  spokeShape.closePath();

  const spokeGeo = trackGeo(
    new THREE.ExtrudeGeometry(spokeShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );

  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    [-0.175, 0.175].forEach((offsetAngle) => {
      const spoke = new THREE.Mesh(spokeGeo, forgedAlloyMat);
      spoke.rotation.z = baseAngle + offsetAngle;
      spoke.position.z = 0.21;
      spoke.rotation.x = -0.11; // Realistic concave wheel dish
      spoke.castShadow = !isSoftwareGl;
      rimGroup.add(spoke);
    });
  }

  // Deep recessed hub seat
  const hubBaseGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.265, 0.16, 36));
  hubBaseGeo.rotateX(Math.PI / 2);
  const hubBase = new THREE.Mesh(hubBaseGeo, darkGraphiteMetalMat);
  hubBase.position.z = 0.16;
  rimGroup.add(hubBase);

  // Center Cap + 5 Recessed Lug Bolts
  const hubCapGroup = new THREE.Group();
  tyreGroup.add(hubCapGroup);

  const centerCapGeo = trackGeo(new THREE.CylinderGeometry(0.112, 0.126, 0.068, 32));
  centerCapGeo.rotateX(Math.PI / 2);
  const centerCap = new THREE.Mesh(centerCapGeo, darkGraphiteMetalMat);
  centerCap.position.z = 0.255;
  hubCapGroup.add(centerCap);

  const centerLockRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.095, 0.014, 12, 32)),
    electricBlueAnodizedMat,
  );
  centerLockRing.position.z = 0.292;
  hubCapGroup.add(centerLockRing);

  const centerEmblemDot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.018, 24)),
    machinedLipMat,
  );
  centerEmblemDot.rotation.x = Math.PI / 2;
  centerEmblemDot.position.z = 0.29;
  hubCapGroup.add(centerEmblemDot);

  const lugGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.065, 6));
  lugGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 10;
    const lug = new THREE.Mesh(lugGeo, steelTerminalMat);
    lug.position.set(Math.cos(a) * 0.176, Math.sin(a) * 0.176, 0.255);
    hubCapGroup.add(lug);
  }

  // Floating Cross-Drilled & Slotted Brake Rotor + Aluminum Hat + Bobbins
  const rotorGroup = new THREE.Group();
  tyreGroup.add(rotorGroup);

  const rotorDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rotorFaceMap,
      bumpMap: textures.rotorFaceBump,
      bumpScale: 0.02,
      metalness: 0.9,
      roughness: 0.24,
    }),
  );
  const rotorEdgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8e98a8,
      metalness: 0.9,
      roughness: 0.3,
    }),
  );
  const rotorGeo = trackGeo(new THREE.CylinderGeometry(0.565, 0.565, 0.075, 56));
  rotorGeo.rotateX(Math.PI / 2);
  const rotorMesh = new THREE.Mesh(rotorGeo, [rotorEdgeMat, rotorDiscMat, rotorDiscMat]);
  rotorMesh.position.z = -0.02;
  rotorGroup.add(rotorMesh);

  // Floating rotor mounting bobbins (10 brass anodized pins around hat)
  const bobbinGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.095, 12));
  bobbinGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pin = new THREE.Mesh(bobbinGeo, brassTerminalMat);
    pin.position.set(Math.cos(a) * 0.265, Math.sin(a) * 0.265, -0.02);
    rotorGroup.add(pin);
  }

  // Detailed 6-Piston Monoblock Anodized Brake Caliper
  const caliperGroup = new THREE.Group();
  tyreGroup.add(caliperGroup);

  const caliperShape = new THREE.Shape();
  caliperShape.moveTo(0.36, -0.245);
  caliperShape.quadraticCurveTo(0.665, -0.265, 0.675, 0.0);
  caliperShape.quadraticCurveTo(0.665, 0.265, 0.36, 0.245);
  caliperShape.lineTo(0.32, 0.175);
  caliperShape.lineTo(0.32, -0.175);
  caliperShape.closePath();

  const caliperGeo = trackGeo(
    new THREE.ExtrudeGeometry(caliperShape, {
      depth: 0.21,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 3,
    }),
  );
  caliperGeo.translate(0, 0, -0.105);
  const caliperMesh = new THREE.Mesh(caliperGeo, electricBlueAnodizedMat);
  caliperMesh.rotation.z = 0.22;
  caliperMesh.position.z = -0.02;
  caliperMesh.castShadow = !isSoftwareGl;
  caliperGroup.add(caliperMesh);

  // 3 visible machined piston bosses + bridge bolts + bleed valve
  const pistonBossGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.038, 0.025, 20));
  pistonBossGeo.rotateX(Math.PI / 2);
  [-0.11, 0, 0.11].forEach((py) => {
    const boss = new THREE.Mesh(pistonBossGeo, machinedLipMat);
    boss.position.set(0.51, py + 0.06, 0.112);
    boss.rotation.z = 0.22;
    caliperGroup.add(boss);
  });

  const bleedValve = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.018, 0.065, 8)),
    brassTerminalMat,
  );
  bleedValve.position.set(0.49, 0.295, -0.02);
  caliperGroup.add(bleedValve);

  // =========================================================================
  // 2. REALISTIC COMPOSITE: Flagship AGM 12V Automotive Battery (DIN74)
  // =========================================================================
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(1.56, DECK_Y, 0.44);
  batteryGroup.rotation.y = -0.46;
  turntable.add(batteryGroup);

  const batteryShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.16, 36)), contactShadowMat);
  batteryShadow.rotation.x = -Math.PI / 2;
  batteryShadow.position.set(batteryGroup.position.x, DECK_Y + 0.017, batteryGroup.position.z);
  batteryShadow.scale.set(1.06, 0.72, 1.0);
  turntable.add(batteryShadow);

  // Molded lower DIN hold-down mounting flange
  const footFlange = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.56, 0.055, 1.02)),
    batteryLidMat,
  );
  footFlange.position.y = 0.0275;
  batteryGroup.add(footFlange);

  // Rounded-corner lower battery housing
  const caseShape = new THREE.Shape();
  const bw = 0.72;
  const bd = 0.46;
  const br = 0.06;
  caseShape.moveTo(-bw + br, -bd);
  caseShape.lineTo(bw - br, -bd);
  caseShape.quadraticCurveTo(bw, -bd, bw, -bd + br);
  caseShape.lineTo(bw, bd - br);
  caseShape.quadraticCurveTo(bw, bd, bw - br, bd);
  caseShape.lineTo(-bw + br, bd);
  caseShape.quadraticCurveTo(-bw, bd, -bw, bd - br);
  caseShape.lineTo(-bw, -bd + br);
  caseShape.quadraticCurveTo(-bw, -bd, -bw + br, -bd);

  const caseGeo = trackGeo(
    new THREE.ExtrudeGeometry(caseShape, {
      depth: 0.84,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    }),
  );
  caseGeo.rotateX(-Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseGeo, matteBatteryCaseMat);
  caseMesh.position.y = 0.045;
  caseMesh.castShadow = !isSoftwareGl;
  caseMesh.receiveShadow = !isSoftwareGl;
  batteryGroup.add(caseMesh);

  // Structural vertical cooling ribs
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.66, 0.036));
  for (let i = -5; i <= 5; i++) {
    const ribF = new THREE.Mesh(ribGeo, batteryLidMat);
    ribF.position.set(i * 0.115, 0.43, bd + 0.022);
    batteryGroup.add(ribF);

    const ribB = new THREE.Mesh(ribGeo, batteryLidMat);
    ribB.position.set(i * 0.115, 0.43, -bd - 0.022);
    batteryGroup.add(ribB);
  }

  // Front machined spec badge plate
  const labelPlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.batteryLabelMap,
      roughness: 0.28,
      metalness: 0.42,
    }),
  );
  const labelPlate = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.18, 0.56)), labelPlateMat);
  labelPlate.position.set(0, 0.48, bd + 0.044);
  batteryGroup.add(labelPlate);

  // Multi-step upper cover lid + aluminum accent collar
  const lidMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.52, 0.135, 0.98)),
    batteryLidMat,
  );
  lidMesh.position.y = 0.94;
  lidMesh.castShadow = !isSoftwareGl;
  batteryGroup.add(lidMesh);

  // 6 recessed AGM cell manifold vent caps along rear deck
  const ventGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.044, 0.025, 16));
  for (let i = 0; i < 6; i++) {
    const vx = -0.45 + i * 0.18;
    const vent = new THREE.Mesh(ventGeo, darkGraphiteMetalMat);
    vent.position.set(vx, 1.01, -0.24);
    batteryGroup.add(vent);
  }

  // Optical charge-status indicator eye lens
  const eyeRing = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.048, 0.052, 0.026, 20)),
    forgedAlloyMat,
  );
  eyeRing.position.set(0.24, 1.01, 0.2);
  batteryGroup.add(eyeRing);
  const eyeLens = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 20)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 1.2,
        roughness: 0.1,
      }),
    ),
  );
  eyeLens.position.set(0.24, 1.013, 0.2);
  batteryGroup.add(eyeLens);

  // Subtle front status strip
  const ledBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.02, 0.03)), emissiveBlueRingMat);
  ledBar.position.set(0, 0.96, 0.495);
  batteryGroup.add(ledBar);

  // Folding brushed aluminum carry handle in pivot sockets
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 1.0, 0),
    new THREE.Vector3(-0.30, 1.24, 0),
    new THREE.Vector3(0, 1.27, 0),
    new THREE.Vector3(0.30, 1.24, 0),
    new THREE.Vector3(0.34, 1.0, 0),
  ]);
  const handleMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(handleCurve, 28, 0.038, 14, false)),
    forgedAlloyMat,
  );
  handleMesh.castShadow = !isSoftwareGl;
  batteryGroup.add(handleMesh);

  // Forged Brass (+) & Steel (−) SAE Terminal Clamps with hex compression bolts
  const postBaseGeo = trackGeo(new THREE.BoxGeometry(0.27, 0.06, 0.29));
  const postCylGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.078, 0.15, 24));
  const postBoltGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.065, 6));

  const posBase = new THREE.Mesh(postBaseGeo, forgedAlloyMat);
  posBase.position.set(-0.54, 1.03, 0.18);
  batteryGroup.add(posBase);
  const posPost = new THREE.Mesh(postCylGeo, brassTerminalMat);
  posPost.position.set(-0.54, 1.12, 0.18);
  batteryGroup.add(posPost);
  const posRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.088, 0.016, 10, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.15 })),
  );
  posRing.rotation.x = Math.PI / 2;
  posRing.position.set(-0.54, 1.07, 0.18);
  batteryGroup.add(posRing);
  const posBolt = new THREE.Mesh(postBoltGeo, brassTerminalMat);
  posBolt.position.set(-0.54, 1.21, 0.18);
  batteryGroup.add(posBolt);

  const negBase = new THREE.Mesh(postBaseGeo, forgedAlloyMat);
  negBase.position.set(0.54, 1.03, 0.18);
  batteryGroup.add(negBase);
  const negPost = new THREE.Mesh(postCylGeo, steelTerminalMat);
  negPost.position.set(0.54, 1.12, 0.18);
  batteryGroup.add(negPost);
  const negRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.088, 0.016, 10, 24)),
    electricBlueAnodizedMat,
  );
  negRing.rotation.x = Math.PI / 2;
  negRing.position.set(0.54, 1.07, 0.18);
  batteryGroup.add(negRing);
  const negBolt = new THREE.Mesh(postBoltGeo, steelTerminalMat);
  negBolt.position.set(0.54, 1.21, 0.18);
  batteryGroup.add(negBolt);

  // =========================================================================
  // 3. REALISTIC ACCESSORY: Rolled-Seam Synthetic Oil Tin + Ceramic Brake Pad
  // =========================================================================
  const oilGroup = new THREE.Group();
  oilGroup.position.set(0.56, DECK_Y, -1.28);
  oilGroup.rotation.y = -0.18;
  turntable.add(oilGroup);

  const oilShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.68, 28)), contactShadowMat);
  oilShadow.rotation.x = -Math.PI / 2;
  oilShadow.position.set(oilGroup.position.x, DECK_Y + 0.018, oilGroup.position.z);
  turntable.add(oilShadow);

  const riserMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.5, 0.54, 0.17, 40)),
    darkGraphiteMetalMat,
  );
  riserMesh.position.y = 0.085;
  oilGroup.add(riserMesh);

  const canFrontMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.oilLabelMap,
      metalness: 0.72,
      roughness: 0.24,
    }),
  );
  const canMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.58, 0.94, 0.28)),
    [forgedAlloyMat, forgedAlloyMat, forgedAlloyMat, forgedAlloyMat, canFrontMat, forgedAlloyMat],
  );
  canMesh.position.y = 0.64;
  canMesh.castShadow = !isSoftwareGl;
  oilGroup.add(canMesh);

  // Rolled brushed metallic top & bottom crimp seams
  const seamGeo = trackGeo(new THREE.BoxGeometry(0.605, 0.026, 0.305));
  const seamTop = new THREE.Mesh(seamGeo, machinedLipMat);
  seamTop.position.y = 1.11;
  oilGroup.add(seamTop);
  const seamBot = new THREE.Mesh(seamGeo, machinedLipMat);
  seamBot.position.y = 0.185;
  oilGroup.add(seamBot);

  const capNeck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068, 0.074, 0.08, 20)),
    machinedLipMat,
  );
  capNeck.position.set(-0.14, 1.16, 0);
  oilGroup.add(capNeck);

  const capTop = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.072, 16)),
    electricBlueAnodizedMat,
  );
  capTop.position.set(-0.14, 1.225, 0);
  oilGroup.add(capTop);

  // Bonus Realistic Prop: Low-Dust Ceramic Brake Pad resting flush on plinth with shadow
  const padGroup = new THREE.Group();
  padGroup.position.set(0.24, DECK_Y + 0.028, 1.18);
  padGroup.rotation.y = 0.48;
  turntable.add(padGroup);

  const padShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.46, 24)), contactShadowMat);
  padShadow.rotation.x = -Math.PI / 2;
  padShadow.position.set(padGroup.position.x, DECK_Y + 0.015, padGroup.position.z);
  padShadow.scale.set(1.15, 0.58, 1.0);
  turntable.add(padShadow);

  const padShape = new THREE.Shape();
  padShape.moveTo(-0.26, -0.09);
  padShape.quadraticCurveTo(0, -0.14, 0.26, -0.09);
  padShape.lineTo(0.29, 0.09);
  padShape.quadraticCurveTo(0, 0.14, -0.29, 0.09);
  padShape.closePath();

  const backingGeo = trackGeo(
    new THREE.ExtrudeGeometry(padShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    }),
  );
  backingGeo.rotateX(Math.PI / 2);
  const backingMesh = new THREE.Mesh(backingGeo, electricBlueAnodizedMat);
  padGroup.add(backingMesh);

  const frictionGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.044, 0.14));
  const frictionMesh = new THREE.Mesh(frictionGeo, ceramicPadMat);
  frictionMesh.position.y = 0.032;
  padGroup.add(frictionMesh);

  // --- Exploded View Assembly Offsets ---
  const applyExplodeFactor = (rawFactor: number) => {
    const f = THREE.MathUtils.clamp(rawFactor, 0, 1);
    tyreMesh.position.z = -f * 0.58;
    sidewallFront.position.z = hw * 1.035 - f * 0.58;
    sidewallBack.position.z = -hw * 1.035 - f * 0.58;
    rimGroup.position.z = f * 0.6;
    hubCapGroup.position.z = f * 1.22;
    rotorGroup.position.z = -f * 0.1;
    caliperGroup.position.z = f * 0.08;
    caliperGroup.position.x = f * 0.28;
  };

  // --- Seamless Live Light / Dark Studio Theme Switching ---
  const applyTheme = (theme: ShowroomTheme) => {
    const isLight = theme === 'light';
    const bgColor = isLight ? 0xeef2f7 : 0x07090d;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.FogExp2(bgColor, isLight ? 0.032 : 0.042);

    floorMat.map = isLight ? textures.floorGridMapLight : textures.floorGridMapDark;
    floorMat.color.setHex(isLight ? 0xffffff : 0x161f2e);
    floorMat.roughness = isLight ? 0.44 : 0.38;
    floorMat.metalness = isLight ? 0.14 : 0.3;
    floorMat.envMapIntensity = isLight ? 0.22 : 0.18;
    floorMat.needsUpdate = true;

    plinthTopMat.map = isLight ? textures.floorGridMapLight : textures.floorGridMapDark;
    plinthTopMat.color.setHex(isLight ? 0xf6f8fc : 0x101724);
    plinthTopMat.metalness = isLight ? 0.18 : 0.44;
    plinthTopMat.roughness = isLight ? 0.28 : 0.24;
    plinthTopMat.envMapIntensity = isLight ? 0.34 : 0.24;
    plinthTopMat.needsUpdate = true;

    plinthBaseMat.color.setHex(isLight ? 0xd4dce6 : 0x1a212d);
    backdropMat.color.setHex(isLight ? 0xe6ecf4 : 0x090d14);

    emissiveBlueRingMat.emissiveIntensity = isLight ? 1.15 : 2.55;
    emissiveCeilingStripMat.emissiveIntensity = isLight ? 1.2 : 1.8;
    contactShadowMat.opacity = isLight ? 0.36 : 0.68;

    hemiLight.color.setHex(isLight ? 0xffffff : 0x7ca6e8);
    hemiLight.groundColor.setHex(isLight ? 0xc8d4e6 : 0x05070a);
    hemiLight.intensity = isLight ? 1.3 : 0.75;

    keyLight.color.setHex(isLight ? 0xfffaf2 : 0xfff1dc);
    keyLight.intensity = isLight ? 2.15 : 2.5;

    rimLight.color.setHex(isLight ? 0x3b82f6 : 0x60a5fa);
    rimLight.intensity = isLight ? 1.45 : 2.35;

    fillLight.color.setHex(isLight ? 0xdbeafe : 0x93c5fd);
    fillLight.intensity = isLight ? 0.9 : 0.72;
  };

  applyTheme(initialTheme);

  return {
    scene,
    turntable,
    tyreGroup,
    wheelAssembly: {
      tyreMesh,
      sidewallFront,
      sidewallBack,
      rimGroup,
      rotorGroup,
      caliperGroup,
      hubCapGroup,
    },
    batteryGroup,
    oilGroup,
    applyExplodeFactor,
    applyTheme,
    dispose: () => {
      envTarget.dispose();
      textures.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
