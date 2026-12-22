import * as THREE from 'three';

export interface ProceduralTextureSet {
  tyreTreadNormal: THREE.DataTexture;
  tyreTreadRough: THREE.CanvasTexture;
  tyreTreadColor: THREE.CanvasTexture;
  sidewallMap: THREE.CanvasTexture;
  rotorFaceMap: THREE.CanvasTexture;
  rotorFaceBump: THREE.CanvasTexture;
  batteryLabelMap: THREE.CanvasTexture;
  oilLabelMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  floorGridMapDark: THREE.CanvasTexture;
  floorGridMapLight: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Converts a grayscale height canvas into a crisp tangent-space normal map */
function buildNormalMapFromCanvas(canvas: HTMLCanvasElement, strength = 2.6): THREE.DataTexture {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const nx = -dx * invLen;
      const ny = -dy * invLen;
      const nz = dz * invLen;
      const idx = (y * w + x) * 4;
      out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createShowroomTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Realistic Performance Radial Tyre Tread Height -> Normal + Roughness + Deep Rubber Color
  // NOTE: LatheGeometry maps U (horizontal X) around the circumference and V (vertical Y) across the profile width.
  const [treadHeightCanvas, thCtx] = createCanvas(512, 512);
  const [treadRoughCanvas, trCtx] = createCanvas(512, 512);
  const [treadColorCanvas, tcCtx] = createCanvas(512, 512);

  // Deep vulcanized matte-black rubber base
  thCtx.fillStyle = '#dcdcdc';
  thCtx.fillRect(0, 0, 512, 512);
  trCtx.fillStyle = '#d4d4d4';
  trCtx.fillRect(0, 0, 512, 512);
  tcCtx.fillStyle = '#14171d';
  tcCtx.fillRect(0, 0, 512, 512);

  // 4 deep circumferential rain evacuation channels running horizontally (along U around the tyre)
  // Placed inside the crown band of V (roughly y = 168..344 maps to the outer tread contact patch)
  const grooves = [
    { y: 196, h: 11 },
    { y: 234, h: 13 },
    { y: 278, h: 13 },
    { y: 316, h: 11 },
  ];
  grooves.forEach(({ y, h }) => {
    thCtx.fillStyle = '#121212';
    thCtx.fillRect(0, y - h / 2, 512, h);
    trCtx.fillStyle = '#f2f2f2';
    trCtx.fillRect(0, y - h / 2, 512, h);
    tcCtx.fillStyle = '#080a0d';
    tcCtx.fillRect(0, y - h / 2, 512, h);
  });

  // Directional shoulder blocks, chamfered chevron ribs, and fine water sipes across crown & shoulders
  for (let x = -64; x < 576; x += 32) {
    // Left shoulder blocks
    thCtx.strokeStyle = '#1c1c1c';
    thCtx.lineWidth = 6.5;
    thCtx.beginPath();
    thCtx.moveTo(x + 6, 132);
    thCtx.lineTo(x + 20, 189);
    thCtx.stroke();

    trCtx.strokeStyle = '#efefef';
    trCtx.lineWidth = 6.5;
    trCtx.beginPath();
    trCtx.moveTo(x + 6, 132);
    trCtx.lineTo(x + 20, 189);
    trCtx.stroke();

    tcCtx.strokeStyle = '#090b0f';
    tcCtx.lineWidth = 6.5;
    tcCtx.beginPath();
    tcCtx.moveTo(x + 6, 132);
    tcCtx.lineTo(x + 20, 189);
    tcCtx.stroke();

    // Right shoulder blocks (offset half pitch for realistic asymmetric tread)
    thCtx.beginPath();
    thCtx.moveTo(x + 18, 380);
    thCtx.lineTo(x + 4, 323);
    thCtx.stroke();

    trCtx.beginPath();
    trCtx.moveTo(x + 18, 380);
    trCtx.lineTo(x + 4, 323);
    trCtx.stroke();

    tcCtx.beginPath();
    tcCtx.moveTo(x + 18, 380);
    tcCtx.lineTo(x + 4, 323);
    tcCtx.stroke();

    // Inner diagonal micro-sipes between rain grooves
    thCtx.lineWidth = 4;
    thCtx.beginPath();
    thCtx.moveTo(x + 4, 203);
    thCtx.lineTo(x + 16, 227);
    thCtx.moveTo(x + 16, 241);
    thCtx.lineTo(x + 28, 271);
    thCtx.moveTo(x + 14, 285);
    thCtx.lineTo(x + 2, 309);
    thCtx.stroke();

    tcCtx.lineWidth = 3.5;
    tcCtx.beginPath();
    tcCtx.moveTo(x + 4, 203);
    tcCtx.lineTo(x + 16, 227);
    tcCtx.moveTo(x + 16, 241);
    tcCtx.lineTo(x + 28, 271);
    tcCtx.moveTo(x + 14, 285);
    tcCtx.lineTo(x + 2, 309);
    tcCtx.stroke();
  }

  // Subtle dark rubber micro-grain & silica speckle
  for (let i = 0; i < 6500; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const shade = 18 + Math.floor(Math.random() * 14);
    tcCtx.fillStyle = `rgba(${shade},${shade + 2},${shade + 5},0.32)`;
    tcCtx.fillRect(px, py, 2, 2);
  }

  // Gentle sidewall darkening outside the tread band so shoulders blend naturally
  const topFade = tcCtx.createLinearGradient(0, 0, 0, 140);
  topFade.addColorStop(0, '#181c23');
  topFade.addColorStop(1, 'rgba(24,28,35,0)');
  tcCtx.fillStyle = topFade;
  tcCtx.fillRect(0, 0, 512, 140);

  const botFade = tcCtx.createLinearGradient(0, 372, 0, 512);
  botFade.addColorStop(0, 'rgba(24,28,35,0)');
  botFade.addColorStop(1, '#181c23');
  tcCtx.fillStyle = botFade;
  tcCtx.fillRect(0, 372, 512, 512);

  const tyreTreadNormal = buildNormalMapFromCanvas(treadHeightCanvas, 3.2);
  tyreTreadNormal.repeat.set(6, 1);
  tyreTreadNormal.anisotropy = aniso;

  const tyreTreadRough = new THREE.CanvasTexture(treadRoughCanvas);
  tyreTreadRough.wrapS = THREE.RepeatWrapping;
  tyreTreadRough.wrapT = THREE.ClampToEdgeWrapping;
  tyreTreadRough.repeat.set(6, 1);
  tyreTreadRough.anisotropy = aniso;

  const tyreTreadColor = new THREE.CanvasTexture(treadColorCanvas);
  tyreTreadColor.colorSpace = THREE.SRGBColorSpace;
  tyreTreadColor.wrapS = THREE.RepeatWrapping;
  tyreTreadColor.wrapT = THREE.ClampToEdgeWrapping;
  tyreTreadColor.repeat.set(6, 1);
  tyreTreadColor.anisotropy = aniso;

  // 2. Molded Tyre Sidewall Ring Decal (rim protector rib + crisp subtle radial spec text)
  const [swCanvas, swCtx] = createCanvas(1024, 1024);
  swCtx.clearRect(0, 0, 1024, 1024);
  const scx = 512;
  const scy = 512;

  // Fine molded concentric ribs
  [378, 392, 464, 476].forEach((r, idx) => {
    swCtx.strokeStyle = idx % 2 === 0 ? 'rgba(180,192,210,0.16)' : 'rgba(10,12,16,0.55)';
    swCtx.lineWidth = idx === 0 || idx === 3 ? 4 : 2;
    swCtx.beginPath();
    swCtx.arc(scx, scy, r, 0, Math.PI * 2);
    swCtx.stroke();
  });

  // Subtle shoulder knurling dashes
  swCtx.strokeStyle = 'rgba(200,210,225,0.14)';
  swCtx.lineWidth = 3;
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    swCtx.beginPath();
    swCtx.moveTo(scx + Math.cos(a) * 442, scy + Math.sin(a) * 442);
    swCtx.lineTo(scx + Math.cos(a) * 458, scy + Math.sin(a) * 458);
    swCtx.stroke();
  }

  // Curved embossed spec text around sidewall
  const drawArcText = (text: string, radius: number, startAngle: number, step: number) => {
    swCtx.save();
    swCtx.font = '700 28px system-ui, sans-serif';
    swCtx.fillStyle = 'rgba(220, 228, 240, 0.34)';
    swCtx.textAlign = 'center';
    swCtx.textBaseline = 'middle';
    for (let i = 0; i < text.length; i++) {
      const angle = startAngle + i * step;
      swCtx.save();
      swCtx.translate(scx + Math.cos(angle) * radius, scy + Math.sin(angle) * radius);
      swCtx.rotate(angle + Math.PI / 2);
      swCtx.fillText(text[i], 0, 0);
      swCtx.restore();
    }
    swCtx.restore();
  };

  drawArcText('KASTHURI  SPORT  RS', 426, -Math.PI * 0.72, 0.082);
  drawArcText('255/35 ZR20  97Y XL', 426, Math.PI * 0.28, 0.08);

  const sidewallMap = new THREE.CanvasTexture(swCanvas);
  sidewallMap.colorSpace = THREE.SRGBColorSpace;
  sidewallMap.anisotropy = aniso;

  // 3. Cross-Drilled + Slotted Floating Brake Rotor Face Texture
  const [rotorCanvas, rCtx] = createCanvas(512, 512);
  const [rotorBumpCanvas, rbCtx] = createCanvas(512, 512);
  rCtx.fillStyle = '#bcc4cf';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#d4d4d4';
  rbCtx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;
  for (let rad = 112; rad < 250; rad += 2) {
    rCtx.strokeStyle = rad % 4 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(20,26,38,0.12)';
    rCtx.lineWidth = 1.2;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    rCtx.stroke();
  }

  // Swept radial cooling slots + cross-drilled ventilation holes
  for (let arm = 0; arm < 10; arm++) {
    const baseAngle = (arm / 10) * Math.PI * 2;
    // Slot groove
    rCtx.strokeStyle = '#1f2633';
    rCtx.lineWidth = 5;
    rCtx.beginPath();
    rCtx.moveTo(cx + Math.cos(baseAngle - 0.14) * 136, cy + Math.sin(baseAngle - 0.14) * 136);
    rCtx.lineTo(cx + Math.cos(baseAngle + 0.08) * 238, cy + Math.sin(baseAngle + 0.08) * 238);
    rCtx.stroke();

    rbCtx.strokeStyle = '#141414';
    rbCtx.lineWidth = 6;
    rbCtx.beginPath();
    rbCtx.moveTo(cx + Math.cos(baseAngle - 0.14) * 136, cy + Math.sin(baseAngle - 0.14) * 136);
    rbCtx.lineTo(cx + Math.cos(baseAngle + 0.08) * 238, cy + Math.sin(baseAngle + 0.08) * 238);
    rbCtx.stroke();

    // 4 drilled holes next to each slot
    const holeAngle = baseAngle + Math.PI / 10;
    for (let j = 0; j < 4; j++) {
      const dist = 138 + j * 28;
      const a = holeAngle + j * 0.09;
      const hx = cx + Math.cos(a) * dist;
      const hy = cy + Math.sin(a) * dist;
      rCtx.fillStyle = '#0e1218';
      rCtx.beginPath();
      rCtx.arc(hx, hy, 5.8, 0, Math.PI * 2);
      rCtx.fill();

      rbCtx.fillStyle = '#080808';
      rbCtx.beginPath();
      rbCtx.arc(hx, hy, 6.2, 0, Math.PI * 2);
      rbCtx.fill();
    }
  }

  rCtx.fillStyle = '#1b222e';
  rCtx.beginPath();
  rCtx.arc(cx, cy, 114, 0, Math.PI * 2);
  rCtx.fill();

  const rotorFaceMap = new THREE.CanvasTexture(rotorCanvas);
  rotorFaceMap.colorSpace = THREE.SRGBColorSpace;
  rotorFaceMap.anisotropy = aniso;

  const rotorFaceBump = new THREE.CanvasTexture(rotorBumpCanvas);
  rotorFaceBump.anisotropy = aniso;

  // 4. AGM Battery front machined industrial badge plate
  const [batCanvas, bCtx] = createCanvas(512, 256);
  const batGrad = bCtx.createLinearGradient(0, 0, 512, 256);
  batGrad.addColorStop(0, '#161e2b');
  batGrad.addColorStop(0.5, '#0f141d');
  batGrad.addColorStop(1, '#090c12');
  bCtx.fillStyle = batGrad;
  bCtx.fillRect(0, 0, 512, 256);

  bCtx.strokeStyle = 'rgba(203, 213, 225, 0.38)';
  bCtx.lineWidth = 3;
  bCtx.strokeRect(12, 12, 488, 232);

  const barGrad = bCtx.createLinearGradient(34, 0, 250, 0);
  barGrad.addColorStop(0, '#3b82f6');
  barGrad.addColorStop(1, '#1d4ed8');
  bCtx.fillStyle = barGrad;
  bCtx.fillRect(36, 36, 168, 7);

  bCtx.fillStyle = '#f8fafc';
  bCtx.font = '700 42px system-ui, sans-serif';
  bCtx.fillText('KASTHURI', 36, 98);

  bCtx.fillStyle = '#94a3b8';
  bCtx.font = '600 18px system-ui, sans-serif';
  bCtx.fillText('POWERCORE AGM START-STOP', 36, 128);

  bCtx.fillStyle = '#f1f5f9';
  bCtx.font = '600 46px monospace';
  bCtx.fillText('12V · 80Ah', 36, 200);

  bCtx.fillStyle = '#60a5fa';
  bCtx.font = '600 22px monospace';
  bCtx.fillText('800 CCA', 356, 198);

  bCtx.fillStyle = 'rgba(148,163,184,0.7)';
  bCtx.font = '500 14px monospace';
  bCtx.fillText('DIN74 · H7 · SEALED', 36, 226);

  const batteryLabelMap = new THREE.CanvasTexture(batCanvas);
  batteryLabelMap.colorSpace = THREE.SRGBColorSpace;
  batteryLabelMap.anisotropy = aniso;

  // 5. Brushed Synthetic Oil Tin front label
  const [oilCanvas, oCtx] = createCanvas(256, 512);
  const oilGrad = oCtx.createLinearGradient(0, 0, 256, 512);
  oilGrad.addColorStop(0, '#333f52');
  oilGrad.addColorStop(0.42, '#161e2b');
  oilGrad.addColorStop(1, '#0c1118');
  oCtx.fillStyle = oilGrad;
  oCtx.fillRect(0, 0, 256, 512);

  oCtx.fillStyle = '#3b82f6';
  oCtx.fillRect(28, 72, 200, 7);

  oCtx.fillStyle = '#f8fafc';
  oCtx.font = '700 48px system-ui, sans-serif';
  oCtx.fillText('5W-30', 26, 148);

  oCtx.fillStyle = '#e2e8f0';
  oCtx.font = '600 18px system-ui, sans-serif';
  oCtx.fillText('FULL SYNTHETIC', 28, 182);

  oCtx.fillStyle = '#93c5fd';
  oCtx.font = '500 15px monospace';
  oCtx.fillText('API SP · ACEA A3/B4', 28, 228);

  oCtx.strokeStyle = 'rgba(255,255,255,0.18)';
  oCtx.lineWidth = 2;
  oCtx.beginPath();
  oCtx.moveTo(28, 396);
  oCtx.lineTo(228, 396);
  oCtx.stroke();

  oCtx.fillStyle = '#cbd5e1';
  oCtx.font = '600 16px monospace';
  oCtx.fillText('KASTHURI PRO', 28, 434);
  oCtx.fillStyle = '#94a3b8';
  oCtx.fillText('4.0 LITRE SEALED', 28, 462);

  const oilLabelMap = new THREE.CanvasTexture(oilCanvas);
  oilLabelMap.colorSpace = THREE.SRGBColorSpace;
  oilLabelMap.anisotropy = aniso;

  // 6. Soft radial contact shadow disc
  const [shCanvas, sCtx] = createCanvas(256, 256);
  const shGrad = sCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
  shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  shGrad.addColorStop(0.48, 'rgba(0, 0, 0, 0.36)');
  shGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  sCtx.fillStyle = shGrad;
  sCtx.fillRect(0, 0, 256, 256);

  const contactShadowMap = new THREE.CanvasTexture(shCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  // 7. Dual-Theme Architectural Showroom Floors
  const buildFloorTexture = (isLight: boolean) => {
    const [flCanvas, fCtx] = createCanvas(1024, 1024);
    fCtx.fillStyle = isLight ? '#eef2f7' : '#090c12';
    fCtx.fillRect(0, 0, 1024, 1024);

    const fGrad = fCtx.createRadialGradient(512, 512, 40, 512, 512, 512);
    if (isLight) {
      fGrad.addColorStop(0, '#ffffff');
      fGrad.addColorStop(0.42, '#edf1f7');
      fGrad.addColorStop(0.8, '#e3e9f2');
      fGrad.addColorStop(1, '#dce3ee');
    } else {
      fGrad.addColorStop(0, '#182233');
      fGrad.addColorStop(0.38, '#0f141e');
      fGrad.addColorStop(0.75, '#090c12');
      fGrad.addColorStop(1, '#07090d');
    }
    fCtx.fillStyle = fGrad;
    fCtx.fillRect(0, 0, 1024, 1024);

    fCtx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.055)' : 'rgba(148, 163, 184, 0.08)';
    fCtx.lineWidth = 1.5;
    for (let i = 0; i <= 1024; i += 64) {
      fCtx.beginPath();
      fCtx.moveTo(i, 0);
      fCtx.lineTo(i, 1024);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(0, i);
      fCtx.lineTo(1024, i);
      fCtx.stroke();
    }

    [180, 270, 360, 450].forEach((radius, idx) => {
      fCtx.strokeStyle =
        idx === 1
          ? isLight
            ? 'rgba(37, 99, 235, 0.24)'
            : 'rgba(59, 130, 246, 0.28)'
          : isLight
            ? 'rgba(15, 23, 42, 0.08)'
            : 'rgba(226, 232, 240, 0.09)';
      fCtx.lineWidth = idx === 1 ? 2.5 : 1.5;
      fCtx.beginPath();
      fCtx.arc(512, 512, radius, 0, Math.PI * 2);
      fCtx.stroke();
    });

    const tex = new THREE.CanvasTexture(flCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    return tex;
  };

  const floorGridMapDark = buildFloorTexture(false);
  const floorGridMapLight = buildFloorTexture(true);

  // 8. Fine brushed metallic bump map
  const [bmCanvas, bmCtx] = createCanvas(256, 256);
  bmCtx.fillStyle = '#808080';
  bmCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 104 + Math.floor(Math.random() * 44);
    bmCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bmCtx.fillRect(0, y, 256, 1);
  }
  const brushedMetalBump = new THREE.CanvasTexture(bmCanvas);
  brushedMetalBump.wrapS = THREE.RepeatWrapping;
  brushedMetalBump.wrapT = THREE.RepeatWrapping;
  brushedMetalBump.anisotropy = aniso;

  return {
    tyreTreadNormal,
    tyreTreadRough,
    tyreTreadColor,
    sidewallMap,
    rotorFaceMap,
    rotorFaceBump,
    batteryLabelMap,
    oilLabelMap,
    contactShadowMap,
    floorGridMapDark,
    floorGridMapLight,
    brushedMetalBump,
    dispose: () => {
      tyreTreadNormal.dispose();
      tyreTreadRough.dispose();
      tyreTreadColor.dispose();
      sidewallMap.dispose();
      rotorFaceMap.dispose();
      rotorFaceBump.dispose();
      batteryLabelMap.dispose();
      oilLabelMap.dispose();
      contactShadowMap.dispose();
      floorGridMapDark.dispose();
      floorGridMapLight.dispose();
      brushedMetalBump.dispose();
    },
  };
}
