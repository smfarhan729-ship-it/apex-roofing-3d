import * as THREE from 'three';

export type MaterialMapKind =
  | 'slate'
  | 'zinc'
  | 'terracotta'
  | 'composite'
  | 'timber'
  | 'membrane'
  | 'insulation'
  | 'solar';

export interface ProceduralPBRSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

const mapCache = new Map<MaterialMapKind, ProceduralPBRSet>();

// Deterministic fast PRNG (mulberry32) so textures look consistent across renders
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function generateSlateMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(101);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#252930';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B8B8B8';
  rCtx.fillRect(0, 0, size, size);

  // Subtle horizontal metamorphic cleavage strata
  for (let i = 0; i < 420; i++) {
    const y = rng() * size;
    const h = 1 + rng() * 14;
    const v = 26 + Math.floor(rng() * 34);
    const blue = v + 4 + Math.floor(rng() * 8);
    aCtx.fillStyle = `rgba(${v},${v + 2},${blue},${0.16 + rng() * 0.22})`;
    aCtx.fillRect(0, y, size, h);

    const bv = 80 + Math.floor(rng() * 90);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},${0.25 + rng() * 0.25})`;
    bCtx.fillRect(0, y, size, h * 0.7);

    const rv = 135 + Math.floor(rng() * 90);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rCtx.fillRect(0, y, size, h);
  }

  // Fine stone fracture edges & mineral specks
  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 4 + rng() * 36;
    const shade = rng() > 0.5 ? 255 : 0;
    aCtx.fillStyle = `rgba(${shade},${shade},${shade},${rng() * 0.045})`;
    aCtx.fillRect(x, y, w, 1);
    bCtx.fillStyle = `rgba(${shade},${shade},${shade},${rng() * 0.14})`;
    bCtx.fillRect(x, y, w, 1.5);
  }

  // Architectural faint slate grid seams
  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      const y = r * ch;
      const tint = Math.floor((rng() - 0.5) * 16);
      aCtx.fillStyle = `rgba(${40 + tint},${45 + tint},${54 + tint},0.35)`;
      aCtx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      aCtx.strokeStyle = 'rgba(8,10,13,0.68)';
      aCtx.lineWidth = 2.5;
      aCtx.strokeRect(x, y, cw, ch);

      bCtx.strokeStyle = '#141414';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(x, y, cw, ch);
      bCtx.fillStyle = 'rgba(200,200,200,0.08)';
      bCtx.fillRect(x, y + ch - 8, cw, 6);
    }
  }

  const map = configureTexture(albedoC, 1, 1, true);
  const bumpMap = configureTexture(bumpC, 1, 1, false);
  const roughnessMap = configureTexture(roughC, 1, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateZincMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(202);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#4A525C';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#585858';
  rCtx.fillRect(0, 0, size, size);

  // Longitudinal brushed titanium-zinc grain
  for (let i = 0; i < 1400; i++) {
    const x = rng() * size;
    const w = 0.6 + rng() * 2.2;
    const lum = 55 + Math.floor(rng() * 55);
    aCtx.fillStyle = `rgba(${lum},${lum + 6},${lum + 14},${0.08 + rng() * 0.14})`;
    aCtx.fillRect(x, 0, w, size);

    const bv = 105 + Math.floor(rng() * 50);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
    bCtx.fillRect(x, 0, w, size);

    const rv = 45 + Math.floor(rng() * 68);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.18)`;
    rCtx.fillRect(x, 0, w, size);
  }

  // Subtle horizontal oxidation banding
  for (let i = 0; i < 18; i++) {
    const grad = aCtx.createLinearGradient(0, rng() * size, size, rng() * size);
    grad.addColorStop(0, 'rgba(20,24,30,0)');
    grad.addColorStop(0.5, 'rgba(20,24,30,0.08)');
    grad.addColorStop(1, 'rgba(20,24,30,0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, size, size);
  }

  // Crisp subtle seam lines
  const seams = 4;
  for (let s = 0; s < seams; s++) {
    const sx = (s / seams) * size;
    aCtx.fillStyle = 'rgba(18,21,26,0.6)';
    aCtx.fillRect(sx, 0, 5, size);
    aCtx.fillStyle = 'rgba(148,163,184,0.32)';
    aCtx.fillRect(sx + 5, 0, 2, size);
    bCtx.fillStyle = '#FFFFFF';
    bCtx.fillRect(sx, 0, 7, size);
  }

  const map = configureTexture(albedoC, 1, 1, true);
  const bumpMap = configureTexture(bumpC, 1, 1, false);
  const roughnessMap = configureTexture(roughC, 1, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateTerracottaMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(303);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#7E3526';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D4D4D4';
  rCtx.fillRect(0, 0, size, size);

  // Kiln-fired clay mottling
  for (let i = 0; i < 650; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 6 + rng() * 34;
    const g = aCtx.createRadialGradient(x, y, 0, x, y, rad);
    const dark = rng() > 0.55;
    g.addColorStop(0, dark ? 'rgba(62,22,16,0.18)' : 'rgba(182,84,54,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Fine mineral porosity grain
  for (let i = 0; i < 5500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const sz = 1 + rng() * 2.2;
    const tone = rng() > 0.5 ? 230 : 30;
    aCtx.fillStyle = `rgba(${tone},${Math.floor(tone * 0.6)},${Math.floor(tone * 0.45)},${rng() * 0.08})`;
    aCtx.fillRect(x, y, sz, sz);
    bCtx.fillStyle = `rgba(${tone},${tone},${tone},${0.14 + rng() * 0.14})`;
    bCtx.fillRect(x, y, sz, sz);
    const rv = 180 + Math.floor(rng() * 65);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.2)`;
    rCtx.fillRect(x, y, sz * 1.4, sz * 1.4);
  }

  const map = configureTexture(albedoC, 1, 1, true);
  const bumpMap = configureTexture(bumpC, 1, 1, false);
  const roughnessMap = configureTexture(roughC, 1, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateCompositeMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(404);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#181A1F';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#CECECE';
  rCtx.fillRect(0, 0, size, size);

  // Basalt architectural granule texture
  for (let i = 0; i < 12000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const s = 1 + rng() * 2;
    const v = 14 + Math.floor(rng() * 34);
    aCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    aCtx.fillRect(x, y, s, s);
    const bv = 60 + Math.floor(rng() * 145);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, s, s);
    const rv = 165 + Math.floor(rng() * 75);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, s, s);
  }

  // Subtle interlocking architectural shingle shadow lines
  const rows = 8;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    aCtx.fillStyle = 'rgba(0,0,0,0.48)';
    aCtx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#151515';
    bCtx.fillRect(0, y, size, 4);

    const joints = 4;
    const offset = r % 2 === 0 ? 0 : size / (joints * 2);
    for (let j = 0; j < joints; j++) {
      const x = (j * (size / joints) + offset) % size;
      aCtx.fillStyle = 'rgba(0,0,0,0.42)';
      aCtx.fillRect(x, y, 2, rh);
      bCtx.fillStyle = '#1D1D1D';
      bCtx.fillRect(x, y, 3, rh);
    }
  }

  const map = configureTexture(albedoC, 1, 1, true);
  const bumpMap = configureTexture(bumpC, 1, 1, false);
  const roughnessMap = configureTexture(roughC, 1, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateTimberMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(505);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#3B2F26';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#C8C8C8';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 320; i++) {
    const y = rng() * size;
    const h = 1 + rng() * 5;
    const r = 46 + Math.floor(rng() * 34);
    const g = 34 + Math.floor(rng() * 24);
    const b = 26 + Math.floor(rng() * 18);
    aCtx.fillStyle = `rgba(${r},${g},${b},${0.35 + rng() * 0.3})`;
    aCtx.fillRect(0, y, size, h);
    const bv = 90 + Math.floor(rng() * 75);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    bCtx.fillRect(0, y, size, h * 0.7);
  }

  const map = configureTexture(albedoC, 2, 1, true);
  const bumpMap = configureTexture(bumpC, 2, 1, false);
  const roughnessMap = configureTexture(roughC, 2, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateMembraneMaps(): ProceduralPBRSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#141920';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D8D8D8';
  rCtx.fillRect(0, 0, size, size);

  // Subtle woven diamond grid
  aCtx.strokeStyle = 'rgba(148,163,184,0.12)';
  aCtx.lineWidth = 1;
  bCtx.strokeStyle = 'rgba(220,220,220,0.22)';
  bCtx.lineWidth = 1;
  const step = 16;
  for (let i = 0; i <= size; i += step) {
    aCtx.beginPath();
    aCtx.moveTo(i, 0);
    aCtx.lineTo(i, size);
    aCtx.moveTo(0, i);
    aCtx.lineTo(size, i);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i, size);
    bCtx.moveTo(0, i);
    bCtx.lineTo(size, i);
    bCtx.stroke();
  }

  // Technical amber overlap datum line
  aCtx.strokeStyle = 'rgba(245,158,11,0.55)';
  aCtx.lineWidth = 2;
  aCtx.setLineDash([14, 8]);
  aCtx.beginPath();
  aCtx.moveTo(0, size * 0.25);
  aCtx.lineTo(size, size * 0.25);
  aCtx.moveTo(0, size * 0.75);
  aCtx.lineTo(size, size * 0.75);
  aCtx.stroke();

  const map = configureTexture(albedoC, 2, 2, true);
  const bumpMap = configureTexture(bumpC, 2, 2, false);
  const roughnessMap = configureTexture(roughC, 2, 2, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateInsulationMaps(): ProceduralPBRSet {
  const size = 512;
  const rng = createRng(707);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#B89B72';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B0B0B0';
  rCtx.fillRect(0, 0, size, size);

  // Subtle closed-cell rigid foam grain
  for (let i = 0; i < 2400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = 140 + Math.floor(rng() * 55);
    aCtx.fillStyle = `rgba(${v},${Math.floor(v * 0.84)},${Math.floor(v * 0.62)},0.18)`;
    aCtx.fillRect(x, y, 2, 2);
    const bv = 100 + Math.floor(rng() * 55);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Board seam lines
  aCtx.strokeStyle = 'rgba(42,32,20,0.55)';
  aCtx.lineWidth = 3;
  aCtx.strokeRect(2, 2, size * 0.5 - 4, size - 4);
  aCtx.strokeRect(size * 0.5 + 2, 2, size * 0.5 - 4, size - 4);

  const map = configureTexture(albedoC, 2, 2, true);
  const bumpMap = configureTexture(bumpC, 2, 2, false);
  const roughnessMap = configureTexture(roughC, 2, 2, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function generateSolarMaps(): ProceduralPBRSet {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#0B0E14';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#242424';
  rCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 4;
      const y = r * ch + 4;
      const w = cw - 8;
      const h = ch - 8;
      const grad = aCtx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, '#0F1522');
      grad.addColorStop(0.5, '#131C2E');
      grad.addColorStop(1, '#0C111B');
      aCtx.fillStyle = grad;
      aCtx.fillRect(x, y, w, h);

      // Hairline silver busbars
      aCtx.fillStyle = 'rgba(148,163,184,0.28)';
      for (let b = 1; b <= 3; b++) {
        aCtx.fillRect(x + (w * b) / 4, y, 1, h);
      }
      aCtx.fillStyle = 'rgba(148,163,184,0.08)';
      for (let fy = y + 8; fy < y + h; fy += 8) {
        aCtx.fillRect(x, fy, w, 0.7);
      }

      bCtx.fillStyle = '#A8A8A8';
      bCtx.fillRect(x, y, w, h);
      rCtx.fillStyle = '#181818';
      rCtx.fillRect(x, y, w, h);
    }
  }

  const map = configureTexture(albedoC, 1, 1, true);
  const bumpMap = configureTexture(bumpC, 1, 1, false);
  const roughnessMap = configureTexture(roughC, 1, 1, false);
  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function getProceduralPBR(kind: MaterialMapKind): ProceduralPBRSet {
  const existing = mapCache.get(kind);
  if (existing) return existing;

  let set: ProceduralPBRSet;
  switch (kind) {
    case 'slate':
      set = generateSlateMaps();
      break;
    case 'zinc':
      set = generateZincMaps();
      break;
    case 'terracotta':
      set = generateTerracottaMaps();
      break;
    case 'composite':
      set = generateCompositeMaps();
      break;
    case 'timber':
      set = generateTimberMaps();
      break;
    case 'membrane':
      set = generateMembraneMaps();
      break;
    case 'insulation':
      set = generateInsulationMaps();
      break;
    case 'solar':
      set = generateSolarMaps();
      break;
  }

  mapCache.set(kind, set);
  return set;
}

export function getSwatchDataUrl(kind: 'slate' | 'zinc' | 'solar' | 'composite'): string {
  const pbr = getProceduralPBR(kind);
  const canvas = pbr.map.image as HTMLCanvasElement;
  return canvas.toDataURL('image/png');
}
