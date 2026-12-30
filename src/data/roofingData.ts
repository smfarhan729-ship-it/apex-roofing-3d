export type RoofMaterialId = 'slate' | 'zinc' | 'terracotta' | 'composite';
export type LightingPresetId = 'golden' | 'storm' | 'night';
export type WeatherModeId = 'wind' | 'rain' | 'hail' | 'thermal';

export interface HeroLayerInfo {
  id: string;
  index: string;
  name: string;
  thickness: string;
  spec: string;
  yOffset: number;
}

export const HERO_LAYERS: HeroLayerInfo[] = [
  {
    id: 'outer-panels',
    index: 'L-05',
    name: 'Architectural Outer Shell',
    thickness: '12 mm',
    spec: 'Hand-split slate / CNC standing-seam zinc with concealed locks',
    yOffset: 1.75,
  },
  {
    id: 'battens',
    index: 'L-04',
    name: 'Ventilated Counter-Batten Grid',
    thickness: '40 mm',
    spec: 'Anodized marine-grade aluminum rails & acoustic isolators',
    yOffset: 1.05,
  },
  {
    id: 'membrane',
    index: 'L-03',
    name: 'Vapor-Open Membrane Barrier',
    thickness: '2.4 mm',
    spec: 'Hydrostatic-sealed triple-layer synthetic micro-weave',
    yOffset: 0.42,
  },
  {
    id: 'insulation',
    index: 'L-02',
    name: 'PIR Thermal Core Assembly',
    thickness: '140 mm',
    spec: 'Closed-cell foil-faced rigid core — λ 0.022 W/m·K',
    yOffset: -0.25,
  },
  {
    id: 'structure',
    index: 'L-01',
    name: 'Engineered Truss & Deck',
    thickness: '220 mm',
    spec: 'Carbon-steel reinforced glulam rafters & acoustic soffit deck',
    yOffset: -0.98,
  },
];

export interface CraftsmanshipSystem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  code: string;
  description: string;
  thickness: string;
  windRating: string;
  lifespan: string;
  mass: string;
  finish: string;
  accentHex: string;
  swatchType: 'slate' | 'zinc' | 'solar' | 'composite';
  layerStack: string[];
  zeroGOrigin: { x: number; y: number; rot: number };
}

export const CRAFTSMANSHIP_SYSTEMS: CraftsmanshipSystem[] = [
  {
    id: 'architectural-slate',
    index: '01',
    title: 'Architectural Slate',
    subtitle: 'Quarried Metamorphic Cladding',
    code: 'APX-SL-01',
    description:
      'Extracted from high-density Iberian veins and diamond-dressed to sub-millimeter tolerances. Double-lapped over concealed copper-stainless hooks to outlast generations without warping or delamination.',
    thickness: '9–12 mm',
    windRating: '265 km/h',
    lifespan: '120+ yrs',
    mass: '42.8 kg/m²',
    finish: 'Riven Obsidian Graphite',
    accentHex: '#F59E0B',
    swatchType: 'slate',
    layerStack: ['Quarried Slate', 'Stainless Hook', 'Vent Batten', 'Hydro Membrane'],
    zeroGOrigin: { x: -48, y: -36, rot: -6 },
  },
  {
    id: 'titanium-zinc',
    index: '02',
    title: 'Standing-Seam Titanium Zinc',
    subtitle: 'Double-Lock Patinated Alloy',
    code: 'APX-ZN-02',
    description:
      'Roll-formed on site in continuous 28-meter lengths with zero exposed fasteners. The self-healing zinc-carbonate patina deepens gracefully while resisting coastal salt spray and seismic shear.',
    thickness: '0.8 mm',
    windRating: '295 km/h',
    lifespan: '100+ yrs',
    mass: '6.4 kg/m²',
    finish: 'Brushed Anthracite Pre-Weather',
    accentHex: '#F59E0B',
    swatchType: 'zinc',
    layerStack: ['Titanium-Zinc Coil', 'Sliding Halters', 'Acoustic Mat', 'Timber Deck'],
    zeroGOrigin: { x: 42, y: -52, rot: 5 },
  },
  {
    id: 'solar-glass',
    index: '03',
    title: 'Solar-Integrated Glass Tile',
    subtitle: 'Monocrystalline Active Envelope',
    code: 'APX-PV-03',
    description:
      'Low-iron tempered architectural glass concealing high-efficiency N-type photovoltaic arrays behind an anti-glare obsidian matrix. Generates silent baseload power while visually reading as pure slate stone.',
    thickness: '6.8 mm',
    windRating: '250 km/h',
    lifespan: '50+ yrs',
    mass: '18.2 kg/m²',
    finish: 'Micro-Etched Matte Obsidian',
    accentHex: '#F59E0B',
    swatchType: 'solar',
    layerStack: ['Tempered Glass', 'N-Type Cell Bus', 'IP68 Loom', 'Thermal Cavity'],
    zeroGOrigin: { x: -34, y: 44, rot: 4 },
  },
  {
    id: 'composite-shingle',
    index: '04',
    title: 'Impact-Rated Composite Shingle',
    subtitle: 'Basalt-Polymer Matrix System',
    code: 'APX-CM-04',
    description:
      'Compression-molded recycled basalt minerals suspended in UV-stabilized aerospace polymer. Achieves UL 2218 Class-4 hail resilience at half the dead load of natural stone, engineered for steep alpine pitches.',
    thickness: '16 mm',
    windRating: '285 km/h',
    lifespan: '75+ yrs',
    mass: '14.6 kg/m²',
    finish: 'Matte Carbon Mineral',
    accentHex: '#F59E0B',
    swatchType: 'composite',
    layerStack: ['Basalt Matrix', 'Interlock Channel', 'Ice Shield', 'PIR Core'],
    zeroGOrigin: { x: 52, y: 38, rot: -5 },
  },
];

export interface ConfiguratorMaterial {
  id: RoofMaterialId;
  name: string;
  shortName: string;
  code: string;
  tagline: string;
  swatchColor: string;
  swatchAccent: string;
  windRatingKmh: number;
  windRatingMph: number;
  lifespanYears: number;
  thermalReflectivity: number;
  sri: number;
  weightKgM2: number;
  acousticDb: number;
  fireClass: string;
  priceTier: string;
}

export const CONFIGURATOR_MATERIALS: ConfiguratorMaterial[] = [
  {
    id: 'slate',
    name: 'Natural Architectural Slate',
    shortName: 'Slate',
    code: 'SL-400',
    tagline: 'Hand-split metamorphic stone with staggered shadow lines.',
    swatchColor: '#2B3038',
    swatchAccent: '#48505C',
    windRatingKmh: 265,
    windRatingMph: 165,
    lifespanYears: 120,
    thermalReflectivity: 38,
    sri: 42,
    weightKgM2: 42.8,
    acousticDb: 46,
    fireClass: 'Class A / A1',
    priceTier: '$$$$',
  },
  {
    id: 'zinc',
    name: 'Standing-Seam Titanium Zinc',
    shortName: 'Standing-Seam',
    code: 'ZN-900',
    tagline: 'Continuous concealed-lock alloy ribs with sharp geometry.',
    swatchColor: '#3E454D',
    swatchAccent: '#7C8794',
    windRatingKmh: 295,
    windRatingMph: 183,
    lifespanYears: 100,
    thermalReflectivity: 68,
    sri: 78,
    weightKgM2: 6.4,
    acousticDb: 41,
    fireClass: 'Class A / A1',
    priceTier: '$$$$',
  },
  {
    id: 'terracotta',
    name: 'Kiln-Fired Terracotta Tile',
    shortName: 'Terracotta',
    code: 'TC-720',
    tagline: 'Architectural barrel clay fired in darkened iron-oxide kilns.',
    swatchColor: '#7C3526',
    swatchAccent: '#B45338',
    windRatingKmh: 240,
    windRatingMph: 149,
    lifespanYears: 95,
    thermalReflectivity: 54,
    sri: 61,
    weightKgM2: 38.5,
    acousticDb: 44,
    fireClass: 'Class A / A1',
    priceTier: '$$$',
  },
  {
    id: 'composite',
    name: 'Matte Obsidian Composite',
    shortName: 'Obsidian',
    code: 'OB-550',
    tagline: 'Ultra-dark basalt-polymer interlocking shingles, Class-4 impact.',
    swatchColor: '#191B20',
    swatchAccent: '#363A45',
    windRatingKmh: 285,
    windRatingMph: 177,
    lifespanYears: 75,
    thermalReflectivity: 46,
    sri: 52,
    weightKgM2: 14.6,
    acousticDb: 43,
    fireClass: 'Class A',
    priceTier: '$$$',
  },
];

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  elevation: string;
  colorTemp: string;
}

export const LIGHTING_PRESETS: LightingPreset[] = [
  { id: 'golden', label: 'Golden Hour', elevation: '14° Low Sun', colorTemp: '3400K' },
  { id: 'storm', label: 'Overcast Storm', elevation: '72° Diffuse', colorTemp: '6800K' },
  { id: 'night', label: 'Night Architectural', elevation: 'Soffit Uplight', colorTemp: '2700K / 8200K' },
];

export interface WeatherLabMode {
  id: WeatherModeId;
  label: string;
  shortLabel: string;
  code: string;
  description: string;
  metrics: {
    label: string;
    value: number;
    unit: string;
    decimals?: number;
  }[];
  statusTag: string;
}

export const WEATHER_LAB_MODES: WeatherLabMode[] = [
  {
    id: 'wind',
    label: 'Category-5 Wind Tunnel',
    shortLabel: 'Cat-5 Wind',
    code: 'TEST-W05',
    description:
      'Aerodynamic ridge geometry breaks laminar vortex lift across the eaves, holding uplift deflection well below structural fastener yield limits.',
    statusTag: 'ZERO UPLIFT DETECTED',
    metrics: [
      { label: 'Peak Velocity', value: 285, unit: 'km/h' },
      { label: 'Negative Pressure', value: -4.8, unit: 'kPa', decimals: 1 },
      { label: 'Seam Deflection', value: 0.42, unit: 'mm', decimals: 2 },
    ],
  },
  {
    id: 'rain',
    label: 'Monsoon Deluge',
    shortLabel: 'Monsoon',
    code: 'TEST-R08',
    description:
      'Triple-baffle side channels and hydrostatic underlayment evacuate torrential rainfall directly into concealed perimeter box gutters with zero capillary ingress.',
    statusTag: '0.00% INGRESS VERIFIED',
    metrics: [
      { label: 'Rainfall Load', value: 320, unit: 'mm/hr' },
      { label: 'Drain Velocity', value: 4.6, unit: 'm/s', decimals: 1 },
      { label: 'Hydrostatic Margin', value: 99.9, unit: '%', decimals: 1 },
    ],
  },
  {
    id: 'hail',
    label: 'Class-4 Hail Impact',
    shortLabel: 'Class-4 Hail',
    code: 'TEST-H04',
    description:
      'Solid 50 mm steel-equivalent ice spheres strike perpendicular to the panel plane at terminal velocity. Kinetic energy dissipates elastically into the batten isolators.',
    statusTag: 'UL 2218 CLASS-4 PASS',
    metrics: [
      { label: 'Ice Sphere Diameter', value: 50, unit: 'mm' },
      { label: 'Impact Energy', value: 38.4, unit: 'J', decimals: 1 },
      { label: 'Core Penetration', value: 0, unit: 'mm' },
    ],
  },
  {
    id: 'thermal',
    label: 'Thermal Solar Deflection',
    shortLabel: 'Solar Thermal',
    code: 'TEST-T12',
    description:
      'Infrared-reflective mineral pigments paired with a 40 mm ventilated cavity exhaust solar heat gain before it ever reaches the conditioned interior envelope.',
    statusTag: 'COOL ENVELOPE ACTIVE',
    metrics: [
      { label: 'IR Deflection', value: 78, unit: '%' },
      { label: 'Attic Temp ΔT', value: -19.4, unit: '°C', decimals: 1 },
      { label: 'HVAC Load Reduction', value: 34, unit: '%' },
    ],
  },
];

export interface CaseStudy {
  id: string;
  index: string;
  title: string;
  location: string;
  country: string;
  year: string;
  architect: string;
  system: string;
  area: string;
  pitch: string;
  windSpec: string;
  image: string;
  layoutClass: string;
  aspectClass: string;
  summary: string;
  challenge: string;
  solution: string;
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'villa-valais',
    index: '01',
    title: 'Villa Valais',
    location: 'Zermatt Ridge, 2,140 m',
    country: 'Switzerland',
    year: '2026',
    architect: 'Atelier Kaelen & Partner',
    system: 'Architectural Slate (APX-SL-01)',
    area: '640 m²',
    pitch: '38° Dual Cantilever',
    windSpec: '265 km/h Alpine',
    image: '/images/villa-valais.jpg',
    layoutClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    summary:
      'A cantilevered board-formed concrete residence anchored into sheer granite, crowned with razor-thin Iberian obsidian slate.',
    challenge:
      'Extreme freeze-thaw cycling, 4.2-meter snowpack shear loads, and zero-tolerance knife-edge fascia detailing across an 11-meter overhang.',
    solution:
      'Custom stainless tension-clip substructure integrated directly with embedded hydronic snow-melt channels beneath hand-dressed 12 mm slate courses.',
    quote:
      'APEX transformed the roof from a protective lid into the sharpest architectural gesture on the entire ridge.',
    quoteAuthor: 'Lukas Kaelen',
    quoteRole: 'Principal Architect, Zurich',
  },
  {
    id: 'kyoto-pavilion',
    index: '02',
    title: 'Kyoto Cliff Pavilion',
    location: 'Arashiyama Highlands',
    country: 'Japan',
    year: '2025',
    architect: 'Takahashi Spatial Works',
    system: 'Standing-Seam Titanium Zinc',
    area: '380 m²',
    pitch: '24° Extended Eave',
    windSpec: '295 km/h Typhoon',
    image: '/images/kyoto-pavilion.jpg',
    layoutClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3] lg:aspect-[5/4]',
    summary:
      'Charred cedar sanctuary hovering above forested mist, sheltered by continuous dark titanium-zinc ribs with concealed warm soffit grazing.',
    challenge:
      'High humidity, heavy monsoon deluges, and acoustic rain tranquility above a silent tea pavilion with paper-thin visual eave lines.',
    solution:
      'Continuous 19-meter site-formed zinc trays mounted over a high-damping acoustic elastomer mat and double-baffle hidden ridge ventilation.',
    quote:
      'During typhoon season the rain sounds like distant silk. Every standing seam aligns to the millimeter with the cedar joinery.',
    quoteAuthor: 'Kenji Takahashi',
    quoteRole: 'Founder, Takahashi Spatial Works',
  },
  {
    id: 'nordic-glass',
    index: '03',
    title: 'Nordic Glass House',
    location: 'Aurland Fjord',
    country: 'Norway',
    year: '2026',
    architect: 'Svalbard Form Studio',
    system: 'Solar-Integrated Glass Tile',
    area: '410 m²',
    pitch: '18° Monopitch Plane',
    windSpec: '250 km/h Coastal',
    image: '/images/nordic-glass.jpg',
    layoutClass: 'lg:col-span-4',
    aspectClass: 'aspect-[3/4]',
    summary:
      'Off-grid coastal monolith generating 118% of annual household energy through matte obsidian photovoltaic glass roof shingles.',
    challenge:
      'Zero tolerance for conventional bolted solar racking on a landmark fjord site exposed to salt corrosion and low-angle Arctic twilight.',
    solution:
      'Micro-etched anti-glare N-type solar tiles capturing diffuse northern light, wired internally through sealed titanium busways.',
    quote:
      'Nobody realizes the entire house runs completely off-grid until they step inside the battery vault.',
    quoteAuthor: 'Ingrid Halvorsen',
    quoteRole: 'Lead Architect, Oslo',
  },
  {
    id: 'pacific-ridge',
    index: '04',
    title: 'Pacific Ridge Estate',
    location: 'Big Sur Coastline',
    country: 'United States',
    year: '2025',
    architect: 'Marlow & Vance Architects',
    system: 'Kiln-Fired Terracotta Tile',
    area: '890 m²',
    pitch: '26° Hip Assembly',
    windSpec: '240 km/h Pacific',
    image: '/images/pacific-ridge.jpg',
    layoutClass: 'lg:col-span-8',
    aspectClass: 'aspect-[16/9]',
    summary:
      'Coastal brutalist compound overlooking the Pacific, pairing raw basalt masonry with custom dark iron-oxide barrel terracotta.',
    challenge:
      'Intense wildfire ember exposure (Class A), relentless marine salt fog, and achieving rich earth warmth without rustic clichés.',
    solution:
      'Custom reduction-fired clay barrel tiles double-secured with marine bronze hurricane ties over a continuous ember-proof stainless soffit screen.',
    quote:
      'The way low Pacific amber light catches those darkened barrel ridges at dusk feels timeless—sculpted rather than tiled.',
    quoteAuthor: 'Elena Vance',
    quoteRole: 'Partner, Marlow & Vance',
  },
  {
    id: 'patagonia-monolith',
    index: '05',
    title: 'Patagonia Monolith',
    location: 'Torres del Paine Basin',
    country: 'Chile',
    year: '2026',
    architect: 'Cordillera Lab',
    system: 'Impact-Rated Composite Shingle',
    area: '520 m²',
    pitch: '34° Aerodynamic Facet',
    windSpec: '285 km/h Gale',
    image: '/images/patagonia-monolith.jpg',
    layoutClass: 'lg:col-span-6',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Low-slung weathered steel sanctuary engineered to cut katabatic Andean winds in half while hugging the glacial moraine.',
    challenge:
      'Sustained 160 km/h crosswinds with extreme gusts and remote helicopter logistics requiring ultra-lightweight structural mass.',
    solution:
      'High-strength basalt-polymer interlocking shingles shipped in weather-sealed crates, cutting roof dead load by 62% versus natural stone.',
    quote:
      'Our wind instruments hit 172 km/h in winter and the interior fireplace didn’t even flicker. Unrivaled envelope engineering.',
    quoteAuthor: 'Mateo Rojas',
    quoteRole: 'Structural Director, Cordillera Lab',
  },
  {
    id: 'aurum-penthouse',
    index: '06',
    title: 'Aurum Penthouse',
    location: 'Mayfair Conservation Zone',
    country: 'United Kingdom',
    year: '2026',
    architect: 'Bramwell Architectural',
    system: 'Folded Zinc & Solar Slate',
    area: '310 m²',
    pitch: '52° Mansard Profile',
    windSpec: '260 km/h Urban',
    image: '/images/aurum-penthouse.jpg',
    layoutClass: 'lg:col-span-6',
    aspectClass: 'aspect-[4/3]',
    summary:
      'Heritage rooftop extension reimagined with precision-folded dark mansard planes and recessed linear bronze-amber perimeter light channels.',
    challenge:
      'Strict Mayfair heritage skyline regulations, crane-free central London hoist access, and seamless integration of architectural lighting.',
    solution:
      'Prefabricated modular cassettes featuring micro-faceted dark zinc flashings with IP68 recessed 2700K architectural reveal extrusions.',
    quote:
      'Planning officers approved it on the first review; residents see it as contemporary jewelry above historic Portland stone.',
    quoteAuthor: 'Arthur Bramwell',
    quoteRole: 'Director, Bramwell Architectural',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'APEX is the only roofing partner we bring in at schematic design. They engineer drainage, acoustics, and wind geometry as pure architecture.',
    author: 'Lukas Kaelen',
    role: 'Principal — Atelier Kaelen, Zurich',
    project: 'Villa Valais',
  },
  {
    quote:
      'Every standing seam, drip edge, and concealed gutter lands with watchmaking precision. Zero visual clutter, total structural certainty.',
    author: 'Kenji Takahashi',
    role: 'Founder — Takahashi Spatial Works, Kyoto',
    project: 'Kyoto Cliff Pavilion',
  },
  {
    quote:
      'Our coastal estates endure salt, wildfire risk, and gale shear. APEX delivers museum-grade material beauty with aerospace test data behind it.',
    author: 'Elena Vance',
    role: 'Partner — Marlow & Vance, California',
    project: 'Pacific Ridge Estate',
  },
];
