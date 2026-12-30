export type ForgeMaterialId = 'obsidian' | 'copper' | 'titanium' | 'solar';
export type StormModeId = 'hurricane' | 'hail' | 'solar';

export interface ActDefinition {
  id: string;
  index: number;
  code: string;
  title: string;
  subtitle: string;
  range: [number, number];
  altitudeStart: number;
  altitudeEnd: number;
}

export const ACTS: ActDefinition[] = [
  {
    id: 'descent',
    index: 0,
    code: 'ACT 01',
    title: 'THE DESCENT',
    subtitle: 'Atmospheric Entry',
    range: [0, 0.16],
    altitudeStart: 640,
    altitudeEnd: 120,
  },
  {
    id: 'laser',
    index: 1,
    code: 'ACT 02',
    title: 'LASER X-RAY',
    subtitle: '5-Strata Separation',
    range: [0.16, 0.34],
    altitudeStart: 120,
    altitudeEnd: 46,
  },
  {
    id: 'forge',
    index: 2,
    code: 'ACT 03',
    title: 'MATERIAL FORGE',
    subtitle: 'GLSL Surface Morph',
    range: [0.34, 0.52],
    altitudeStart: 46,
    altitudeEnd: 14,
  },
  {
    id: 'storm',
    index: 3,
    code: 'ACT 04',
    title: 'STORM ARENA',
    subtitle: 'Extreme Aerodynamics',
    range: [0.52, 0.7],
    altitudeStart: 14,
    altitudeEnd: 38,
  },
  {
    id: 'orbit',
    index: 4,
    code: 'ACT 05',
    title: 'ZERO-G ORBIT',
    subtitle: 'Flagship Commissions',
    range: [0.7, 0.88],
    altitudeStart: 38,
    altitudeEnd: 290,
  },
  {
    id: 'finale',
    index: 5,
    code: 'ACT 06',
    title: 'REASSEMBLY',
    subtitle: 'Horizon Finale',
    range: [0.88, 1.0],
    altitudeStart: 290,
    altitudeEnd: 28,
  },
];

export interface StratumCallout {
  code: string;
  label: string;
  spec: string;
  yOffset: number;
}

export const STRATA_LAYERS: StratumCallout[] = [
  { code: 'L-05', label: 'Titanium Standing-Seam Shell', spec: '0.8 mm Double-Lock', yOffset: 1.95 },
  { code: 'L-04', label: 'Acoustic Thermal Core', spec: '140 mm PIR · λ 0.022', yOffset: 1.15 },
  { code: 'L-03', label: 'Hydro-Shield Membrane', spec: '2.4 mm Vapor-Open', yOffset: 0.42 },
  { code: 'L-02', label: 'Carbon-Reinforced Battens', spec: '40 mm Vent Cavity', yOffset: -0.32 },
  { code: 'L-01', label: 'Structural Timber Truss', spec: '220 mm Steel-Glulam', yOffset: -1.12 },
];

export interface ForgeMaterial {
  id: ForgeMaterialId;
  name: string;
  code: string;
  tagline: string;
  baseColor: [number, number, number];
  accentColor: [number, number, number];
  roughness: number;
  metalness: number;
  rippleAmp: number;
  emissiveEdge: number;
  swatchCss: string;
  specs: {
    wind: string;
    sri: string;
    mass: string;
  };
  chimeFreq: number;
}

export const FORGE_MATERIALS: ForgeMaterial[] = [
  {
    id: 'obsidian',
    name: 'Obsidian Slate',
    code: 'SL-01',
    tagline: 'Riven metamorphic basalt-stone finish with matte shadow absorption.',
    baseColor: [0.16, 0.18, 0.22],
    accentColor: [0.34, 0.39, 0.48],
    roughness: 0.72,
    metalness: 0.26,
    rippleAmp: 0.08,
    emissiveEdge: 0.15,
    swatchCss: 'linear-gradient(135deg, #1E222A, #444D5C)',
    specs: { wind: '265 km/h', sri: '42', mass: '42.8 kg/m²' },
    chimeFreq: 196,
  },
  {
    id: 'copper',
    name: 'Molten Copper',
    code: 'CU-02',
    tagline: 'Oxidized architectural copper bronze alive with warm incandescent sheen.',
    baseColor: [0.76, 0.34, 0.16],
    accentColor: [1.0, 0.68, 0.24],
    roughness: 0.28,
    metalness: 0.92,
    rippleAmp: 0.13,
    emissiveEdge: 0.52,
    swatchCss: 'linear-gradient(135deg, #7C2D12, #F59E0B)',
    specs: { wind: '280 km/h', sri: '64', mass: '9.2 kg/m²' },
    chimeFreq: 261.63,
  },
  {
    id: 'titanium',
    name: 'Brushed Titanium',
    code: 'TI-03',
    tagline: 'Aerospace-grade satin alloy reflecting cold studio horizon lines.',
    baseColor: [0.54, 0.59, 0.67],
    accentColor: [0.88, 0.92, 0.98],
    roughness: 0.2,
    metalness: 0.96,
    rippleAmp: 0.06,
    emissiveEdge: 0.28,
    swatchCss: 'linear-gradient(135deg, #475569, #E2E8F0)',
    specs: { wind: '295 km/h', sri: '78', mass: '6.4 kg/m²' },
    chimeFreq: 329.63,
  },
  {
    id: 'solar',
    name: 'Solar Glass',
    code: 'PV-04',
    tagline: 'Active monocrystalline obsidian glass harvesting silent baseload power.',
    baseColor: [0.06, 0.09, 0.16],
    accentColor: [0.96, 0.62, 0.04],
    roughness: 0.08,
    metalness: 0.78,
    rippleAmp: 0.05,
    emissiveEdge: 0.42,
    swatchCss: 'linear-gradient(135deg, #090D16, #1E3A5F 65%, #F59E0B)',
    specs: { wind: '250 km/h', sri: '71', mass: '18.2 kg/m²' },
    chimeFreq: 392.0,
  },
];

export interface StormModeConfig {
  id: StormModeId;
  label: string;
  code: string;
  status: string;
  metrics: { label: string; value: string }[];
}

export const STORM_MODES: StormModeConfig[] = [
  {
    id: 'hurricane',
    label: 'Cat-5 Hurricane',
    code: 'ATMO-W05',
    status: 'LAMINAR DEFLECTION VERIFIED',
    metrics: [
      { label: 'GUST VELOCITY', value: '295 km/h' },
      { label: 'UPLIFT LOAD', value: '-4.8 kPa' },
      { label: 'SEAM DRIFT', value: '0.38 mm' },
    ],
  },
  {
    id: 'hail',
    label: 'Class-4 Hail',
    code: 'IMPACT-H04',
    status: 'UL 2218 ZERO PENETRATION',
    metrics: [
      { label: 'ICE DIAMETER', value: '50 mm' },
      { label: 'KINETIC LOAD', value: '38.4 J' },
      { label: 'DENT DEPTH', value: '0.00 mm' },
    ],
  },
  {
    id: 'solar',
    label: 'Solar Heat Shield',
    code: 'THERM-S12',
    status: 'IR REFLECTION ACTIVE',
    metrics: [
      { label: 'IR DEFLECTED', value: '78%' },
      { label: 'CAVITY ΔT', value: '-19.4 °C' },
      { label: 'COOLING SAVE', value: '34%' },
    ],
  },
];

export interface OrbitProject {
  id: string;
  index: string;
  title: string;
  location: string;
  country: string;
  year: string;
  architect: string;
  system: string;
  area: string;
  wind: string;
  pitch: string;
  image: string;
  sculptureType: 'slate-cantilever' | 'zinc-pavilion' | 'solar-monolith' | 'terracotta-hip';
  summary: string;
  challenge: string;
  solution: string;
  quote: string;
  quoteAuthor: string;
}

export const ORBIT_PROJECTS: OrbitProject[] = [
  {
    id: 'villa-valais',
    index: '01',
    title: 'Villa Valais',
    location: 'Zermatt Ridge, 2,140 m',
    country: 'Switzerland',
    year: '2026',
    architect: 'Atelier Kaelen',
    system: 'Obsidian Slate · APX-SL-01',
    area: '640 m²',
    wind: '265 km/h',
    pitch: '38° Cantilever',
    image: '/images/villa-valais.jpg',
    sculptureType: 'slate-cantilever',
    summary:
      'Cantilevered board-formed concrete anchored into alpine granite, crowned by knife-edge hand-split obsidian slate.',
    challenge: 'Extreme freeze-thaw cycling and 4.2m snowpack shear loads across an 11m overhang.',
    solution: 'Stainless tension-clip rails with embedded hydronic snow-melt channels under 12mm slate.',
    quote: 'The roof became the sharpest architectural gesture on the entire ridge.',
    quoteAuthor: 'Lukas Kaelen, Zurich',
  },
  {
    id: 'kyoto-pavilion',
    index: '02',
    title: 'Kyoto Cliff Pavilion',
    location: 'Arashiyama Highlands',
    country: 'Japan',
    year: '2025',
    architect: 'Takahashi Spatial Works',
    system: 'Brushed Titanium Zinc · APX-TI-03',
    area: '380 m²',
    wind: '295 km/h',
    pitch: '24° Deep Eave',
    image: '/images/kyoto-pavilion.jpg',
    sculptureType: 'zinc-pavilion',
    summary:
      'Charred cedar sanctuary hovering above forested mist beneath continuous 19m standing-seam titanium zinc trays.',
    challenge: 'Typhoon deluges requiring whisper-quiet acoustic damping over a silent tea pavilion.',
    solution: 'Site-formed standing seams decoupled by high-density elastomer acoustic membranes.',
    quote: 'During typhoon season the rain sounds like distant silk.',
    quoteAuthor: 'Kenji Takahashi, Kyoto',
  },
  {
    id: 'nordic-glass',
    index: '03',
    title: 'Nordic Glass House',
    location: 'Aurland Fjord',
    country: 'Norway',
    year: '2026',
    architect: 'Svalbard Form Studio',
    system: 'Solar Glass · APX-PV-04',
    area: '410 m²',
    wind: '250 km/h',
    pitch: '18° Monopitch',
    image: '/images/nordic-glass.jpg',
    sculptureType: 'solar-monolith',
    summary:
      'Off-grid coastal residence generating 118% of annual power through anti-glare obsidian solar glass tiles.',
    challenge: 'Harsh Arctic salt fog and zero tolerance for bolted photovoltaic racking.',
    solution: 'Low-iron tempered N-type glass tiles wired invisibly through sealed titanium busways.',
    quote: 'Nobody realizes the entire house runs off-grid until they enter the battery vault.',
    quoteAuthor: 'Ingrid Halvorsen, Oslo',
  },
  {
    id: 'pacific-ridge',
    index: '04',
    title: 'Pacific Ridge Estate',
    location: 'Big Sur Coastline',
    country: 'USA',
    year: '2025',
    architect: 'Marlow & Vance',
    system: 'Molten Copper / Clay Hybrid',
    area: '890 m²',
    wind: '240 km/h',
    pitch: '26° Hip Plane',
    image: '/images/pacific-ridge.jpg',
    sculptureType: 'terracotta-hip',
    summary:
      'Coastal brutalist compound merging darkened basalt masonry with custom kiln-fired barrel architecture and bronze flashing.',
    challenge: 'Class-A wildfire ember exposure and relentless Pacific marine salt corrosion.',
    solution: 'Bronze hurricane ties and ember-proof stainless micro-mesh soffit barriers.',
    quote: 'When low Pacific amber light grazes those ridges, it reads as sculpture.',
    quoteAuthor: 'Elena Vance, California',
  },
];
