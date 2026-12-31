import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export type ArchTextureKind =
  | 'slate'
  | 'metal'
  | 'clay'
  | 'shingle'
  | 'stucco'
  | 'stone'
  | 'cedar'
  | 'grass'
  | 'driveway'
  | 'underlayment'
  | 'iceShield'
  | 'plywood';

const cache = new Map<ArchTextureKind, PBRTextureSet>();

function rng(seed: number) {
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
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return [c, c.getContext('2d')!];
}

function wrapTex(canvas: HTMLCanvasElement, rx = 1, ry = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildSlate(): PBRTextureSet {
  const s = 512;
  const r = rng(11);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#38404B';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#A8A8A8';
  rg.fillRect(0, 0, s, s);

  // Subtle horizontal metamorphic cleavage grain
  for (let i = 0; i < 650; i++) {
    const y = r() * s;
    const h = 1 + r() * 10;
    const v = 42 + Math.floor(r() * 44);
    a.fillStyle = `rgba(${v},${v + 5},${v + 14},${0.16 + r() * 0.22})`;
    a.fillRect(0, y, s, h);
    const bv = 80 + Math.floor(r() * 95);
    b.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    b.fillRect(0, y, s, h * 0.7);
  }

  // Dressed layered slate courses
  const rows = 4;
  const cols = 4;
  const cw = s / cols;
  const ch = s / rows;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = row * ch;
      const t = Math.floor((r() - 0.5) * 24);
      a.fillStyle = `rgba(${56 + t},${64 + t},${76 + t},0.55)`;
      a.fillRect(x + 2, y + 2, cw - 4, ch - 4);
      a.strokeStyle = 'rgba(20,24,30,0.72)';
      a.lineWidth = 3;
      a.strokeRect(x, y, cw, ch);
      b.strokeStyle = '#181818';
      b.lineWidth = 5;
      b.strokeRect(x, y, cw, ch);
      const rv = 130 + Math.floor(r() * 80);
      rg.fillStyle = `rgb(${rv},${rv},${rv})`;
      rg.fillRect(x + 3, y + 3, cw - 6, ch - 6);
    }
  }
  return { map: wrapTex(ac, 2, 1), bumpMap: wrapTex(bc, 2, 1, false), roughnessMap: wrapTex(rc, 2, 1, false) };
}

function buildMetal(): PBRTextureSet {
  const s = 512;
  const r = rng(22);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#4B5058';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#686868';
  rg.fillRect(0, 0, s, s);

  for (let i = 0; i < 1100; i++) {
    const x = r() * s;
    const w = 0.8 + r() * 2;
    const v = 60 + Math.floor(r() * 44);
    a.fillStyle = `rgba(${v},${v + 3},${v + 7},0.16)`;
    a.fillRect(x, 0, w, s);
    const rv = 75 + Math.floor(r() * 48);
    rg.fillStyle = `rgba(${rv},${rv},${rv},0.18)`;
    rg.fillRect(x, 0, w, s);
  }
  return { map: wrapTex(ac, 2, 1), bumpMap: wrapTex(bc, 2, 1, false), roughnessMap: wrapTex(rc, 2, 1, false) };
}

function buildClay(): PBRTextureSet {
  const s = 512;
  const r = rng(33);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#A85234';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#C8C8C8';
  rg.fillRect(0, 0, s, s);

  for (let i = 0; i < 800; i++) {
    const x = r() * s;
    const y = r() * s;
    const rad = 8 + r() * 28;
    const g = a.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() > 0.5 ? 'rgba(206,112,72,0.22)' : 'rgba(116,48,28,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = g;
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();
  }
  for (let i = 0; i < 4500; i++) {
    const x = r() * s;
    const y = r() * s;
    const bv = 90 + Math.floor(r() * 85);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 2, 2);
  }
  return { map: wrapTex(ac, 1, 1), bumpMap: wrapTex(bc, 1, 1, false), roughnessMap: wrapTex(rc, 1, 1, false) };
}

function buildShingle(): PBRTextureSet {
  const s = 512;
  const r = rng(44);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#2B2E33';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#D8D8D8';
  rg.fillRect(0, 0, s, s);

  const rows = 8;
  const rh = s / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rh;
    let x = -((row * 47) % 80);
    while (x < s) {
      const tw = 64 + Math.floor(r() * 58);
      const t = Math.floor((r() - 0.5) * 26);
      a.fillStyle = `rgb(${42 + t},${45 + t},${50 + t})`;
      a.fillRect(x + 1, y + 1, tw - 2, rh - 2);
      a.fillStyle = 'rgba(0,0,0,0.52)';
      a.fillRect(x, y + rh - 6, tw, 6);
      const bv = 100 + Math.floor(r() * 90);
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(x + 1, y + 1, tw - 2, rh - 5);
      b.fillStyle = '#181818';
      b.fillRect(x, y + rh - 4, tw, 4);
      x += tw;
    }
  }
  // Fine asphalt mineral granules
  for (let i = 0; i < 14000; i++) {
    const gx = r() * s;
    const gy = r() * s;
    const v = 24 + Math.floor(r() * 48);
    a.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    a.fillRect(gx, gy, 1.5, 1.5);
  }
  return { map: wrapTex(ac, 2, 2), bumpMap: wrapTex(bc, 2, 2, false), roughnessMap: wrapTex(rc, 2, 2, false) };
}

function buildStucco(): PBRTextureSet {
  const s = 512;
  const r = rng(55);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#ECE6DC';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#E0E0E0';
  rg.fillRect(0, 0, s, s);

  for (let i = 0; i < 9000; i++) {
    const x = r() * s;
    const y = r() * s;
    const v = 216 + Math.floor(r() * 28);
    a.fillStyle = `rgba(${v},${v - 5},${v - 13},0.35)`;
    a.fillRect(x, y, 2.5, 2.5);
    const bv = 100 + Math.floor(r() * 65);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 2, 2);
  }
  return { map: wrapTex(ac, 3, 2), bumpMap: wrapTex(bc, 3, 2, false), roughnessMap: wrapTex(rc, 3, 2, false) };
}

function buildStone(): PBRTextureSet {
  const s = 512;
  const r = rng(66);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#736D63';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#202020';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#D8D8D8';
  rg.fillRect(0, 0, s, s);

  const rows = 10;
  const rh = s / rows;
  for (let row = 0; row < rows; row++) {
    let x = -((row * 63) % 90);
    while (x < s) {
      const w = 72 + Math.floor(r() * 96);
      const t = Math.floor((r() - 0.5) * 32);
      a.fillStyle = `rgb(${152 + t},${145 + t},${134 + t})`;
      a.fillRect(x + 2, row * rh + 2, w - 4, rh - 4);
      const bv = 140 + Math.floor(r() * 80);
      b.fillStyle = `rgb(${bv},${bv},${bv})`;
      b.fillRect(x + 2, row * rh + 2, w - 4, rh - 4);
      x += w;
    }
  }
  return { map: wrapTex(ac, 1.5, 2.5), bumpMap: wrapTex(bc, 1.5, 2.5, false), roughnessMap: wrapTex(rc, 1.5, 2.5, false) };
}

function buildCedar(): PBRTextureSet {
  const s = 512;
  const r = rng(77);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#6A4A33';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#C4C4C4';
  rg.fillRect(0, 0, s, s);

  const slats = 12;
  const sw = s / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    const t = Math.floor((r() - 0.5) * 22);
    a.fillStyle = `rgb(${112 + t},${76 + Math.floor(t * 0.7)},${50 + Math.floor(t * 0.5)})`;
    a.fillRect(x + 2, 0, sw - 4, s);
    for (let g = 0; g < 35; g++) {
      const gx = x + 3 + r() * (sw - 6);
      a.fillStyle = 'rgba(42,24,12,0.16)';
      a.fillRect(gx, 0, 1.2, s);
    }
    a.fillStyle = '#2B1D14';
    a.fillRect(x, 0, 3, s);
    b.fillStyle = '#181818';
    b.fillRect(x, 0, 4, s);
  }
  return { map: wrapTex(ac, 2, 1), bumpMap: wrapTex(bc, 2, 1, false), roughnessMap: wrapTex(rc, 2, 1, false) };
}

function buildGrass(): PBRTextureSet {
  const s = 512;
  const r = rng(88);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#536D3E';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#E4E4E4';
  rg.fillRect(0, 0, s, s);

  // Subtle estate lawn mowing stripes
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) {
      a.fillStyle = 'rgba(116,144,78,0.14)';
      a.fillRect(i * (s / 8), 0, s / 8, s);
    }
  }
  // Multi-tone sunlit meadow patches
  for (let i = 0; i < 500; i++) {
    const x = r() * s;
    const y = r() * s;
    const rad = 10 + r() * 34;
    const g = a.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() > 0.45 ? 'rgba(98,128,64,0.22)' : 'rgba(64,86,44,0.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    a.fillStyle = g;
    a.beginPath();
    a.arc(x, y, rad, 0, Math.PI * 2);
    a.fill();
  }
  // Blade micro-specks
  for (let i = 0; i < 16000; i++) {
    const x = r() * s;
    const y = r() * s;
    const g = 88 + Math.floor(r() * 58);
    a.fillStyle = `rgb(${Math.floor(g * 0.72)},${g},${Math.floor(g * 0.48)})`;
    a.fillRect(x, y, 1.5, 3);
    const bv = 90 + Math.floor(r() * 90);
    b.fillStyle = `rgb(${bv},${bv},${bv})`;
    b.fillRect(x, y, 1.5, 2.5);
  }
  return { map: wrapTex(ac, 14, 14), bumpMap: wrapTex(bc, 14, 14, false), roughnessMap: wrapTex(rc, 14, 14, false) };
}

function buildDriveway(): PBRTextureSet {
  const s = 512;
  const r = rng(99);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);

  a.fillStyle = '#B8B1A5';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#404040';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#D0D0D0';
  rg.fillRect(0, 0, s, s);

  const cols = 4;
  const rows = 4;
  const cw = s / cols;
  const ch = s / rows;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = row * ch;
      const t = Math.floor((r() - 0.5) * 18);
      a.fillStyle = `rgb(${196 + t},${190 + t},${180 + t})`;
      a.fillRect(x + 4, y + 4, cw - 8, ch - 8);
      b.fillStyle = '#B8B8B8';
      b.fillRect(x + 4, y + 4, cw - 8, ch - 8);
    }
  }
  return { map: wrapTex(ac, 3, 6), bumpMap: wrapTex(bc, 3, 6, false), roughnessMap: wrapTex(rc, 3, 6, false) };
}

function buildUnderlayment(): PBRTextureSet {
  const s = 256;
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);
  a.fillStyle = '#46515E';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#C8C8C8';
  rg.fillRect(0, 0, s, s);
  a.strokeStyle = 'rgba(255,255,255,0.14)';
  for (let i = 0; i < s; i += 16) {
    a.beginPath();
    a.moveTo(i, 0);
    a.lineTo(i, s);
    a.moveTo(0, i);
    a.lineTo(s, i);
    a.stroke();
  }
  a.strokeStyle = '#C89B3C';
  a.lineWidth = 3;
  a.setLineDash([14, 10]);
  a.beginPath();
  a.moveTo(0, 64);
  a.lineTo(s, 64);
  a.moveTo(0, 192);
  a.lineTo(s, 192);
  a.stroke();
  return { map: wrapTex(ac, 2, 2), bumpMap: wrapTex(bc, 2, 2, false), roughnessMap: wrapTex(rc, 2, 2, false) };
}

function buildIceShield(): PBRTextureSet {
  const s = 256;
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);
  a.fillStyle = '#25292F';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#707070';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#8C8C8C';
  rg.fillRect(0, 0, s, s);
  a.fillStyle = 'rgba(200,155,60,0.45)';
  a.fillRect(0, 120, s, 6);
  return { map: wrapTex(ac, 2, 2), bumpMap: wrapTex(bc, 2, 2, false), roughnessMap: wrapTex(rc, 2, 2, false) };
}

function buildPlywood(): PBRTextureSet {
  const s = 512;
  const r = rng(123);
  const [ac, a] = makeCanvas(s);
  const [bc, b] = makeCanvas(s);
  const [rc, rg] = makeCanvas(s);
  a.fillStyle = '#B89265';
  a.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);
  rg.fillStyle = '#D4D4D4';
  rg.fillRect(0, 0, s, s);
  for (let i = 0; i < 360; i++) {
    const y = r() * s;
    a.fillStyle = `rgba(110,72,38,${0.08 + r() * 0.16})`;
    a.fillRect(0, y, s, 1 + r() * 6);
  }
  a.strokeStyle = 'rgba(72,48,26,0.45)';
  a.lineWidth = 3;
  a.strokeRect(2, 2, s / 2 - 4, s - 4);
  a.strokeRect(s / 2 + 2, 2, s / 2 - 4, s - 4);
  return { map: wrapTex(ac, 2, 2), bumpMap: wrapTex(bc, 2, 2, false), roughnessMap: wrapTex(rc, 2, 2, false) };
}

export function getArchTexture(kind: ArchTextureKind): PBRTextureSet {
  const hit = cache.get(kind);
  if (hit) return hit;

  let set: PBRTextureSet;
  switch (kind) {
    case 'slate':
      set = buildSlate();
      break;
    case 'metal':
      set = buildMetal();
      break;
    case 'clay':
      set = buildClay();
      break;
    case 'shingle':
      set = buildShingle();
      break;
    case 'stucco':
      set = buildStucco();
      break;
    case 'stone':
      set = buildStone();
      break;
    case 'cedar':
      set = buildCedar();
      break;
    case 'grass':
      set = buildGrass();
      break;
    case 'driveway':
      set = buildDriveway();
      break;
    case 'underlayment':
      set = buildUnderlayment();
      break;
    case 'iceShield':
      set = buildIceShield();
      break;
    case 'plywood':
      set = buildPlywood();
      break;
  }
  cache.set(kind, set);
  return set;
}
