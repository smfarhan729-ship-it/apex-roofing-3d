export type RoofMaterialId = 'slate' | 'metal' | 'clay' | 'shingle';
export type TimeOfDayId = 'noon' | 'golden' | 'dusk';
export type WeatherModeId = 'rain' | 'hail' | 'clear';

export interface ArchAct {
  id: string;
  index: number;
  label: string;
  chapter: string;
  range: [number, number];
}

export const ACTS: ArchAct[] = [
  { id: 'approach', index: 0, label: '01', chapter: 'Golden-Hour Approach', range: [0, 0.16] },
  { id: 'cutaway', index: 1, label: '02', chapter: 'Architectural Cutaway', range: [0.16, 0.34] },
  { id: 'studio', index: 2, label: '03', chapter: 'Material & Daylight', range: [0.34, 0.52] },
  { id: 'weather', index: 3, label: '04', chapter: 'Weather Performance', range: [0.52, 0.7] },
  { id: 'showcase', index: 4, label: '05', chapter: 'Estate Portfolio', range: [0.7, 0.88] },
  { id: 'finale', index: 5, label: '06', chapter: 'Twilight Consultation', range: [0.88, 1.0] },
];

export interface RoofLayerCallout {
  index: string;
  title: string;
  protection: string;
  thickness: string;
}

export const ROOF_LAYERS: RoofLayerCallout[] = [
  {
    index: '05',
    title: 'Outer Roofing Cladding',
    protection: 'Primary weather armor, UV stability & architectural shadow lines',
    thickness: '12–38 mm',
  },
  {
    index: '04',
    title: 'Synthetic Underlayment',
    protection: 'Breathable secondary moisture barrier resistant to wind-driven rain',
    thickness: '2.4 mm',
  },
  {
    index: '03',
    title: 'Ice & Water Shield',
    protection: 'Self-adhering membrane sealing eaves, valleys & chimney flashings',
    thickness: '1.5 mm',
  },
  {
    index: '02',
    title: 'Plywood Sheathing Deck',
    protection: 'Exterior CDX structural diaphragm distributing wind & snow loads',
    thickness: '19 mm',
  },
  {
    index: '01',
    title: 'Structural Timber Rafters',
    protection: 'Engineered kiln-dried Douglas fir framing at 400 mm centers',
    thickness: '240 mm',
  },
];

export interface RoofMaterialOption {
  id: RoofMaterialId;
  name: string;
  shortName: string;
  subtitle: string;
  swatchCss: string;
  windRating: string;
  warranty: string;
  weight: string;
  lifespan: string;
}

export const ROOF_MATERIALS: RoofMaterialOption[] = [
  {
    id: 'slate',
    name: 'Architectural Slate',
    shortName: 'Slate',
    subtitle: 'Natural layered charcoal-blue stone with hand-dressed edges.',
    swatchCss: 'linear-gradient(135deg, #2D333C, #525B68)',
    windRating: '165 mph',
    warranty: 'Lifetime',
    weight: '8.8 lb/ft²',
    lifespan: '100+ Years',
  },
  {
    id: 'metal',
    name: 'Standing-Seam Matte Metal',
    shortName: 'Standing-Seam',
    subtitle: 'Crisp concealed-fastener vertical ribs with satin bronze-charcoal sheen.',
    swatchCss: 'linear-gradient(135deg, #32363C, #6E7682)',
    windRating: '185 mph',
    warranty: '50 Years',
    weight: '1.4 lb/ft²',
    lifespan: '75+ Years',
  },
  {
    id: 'clay',
    name: 'Mediterranean Clay Tile',
    shortName: 'Clay Tile',
    subtitle: 'Kiln-fired curved terracotta ridges engineered for sunlit coastal estates.',
    swatchCss: 'linear-gradient(135deg, #8A3F29, #C86D4A)',
    windRating: '150 mph',
    warranty: '75 Years',
    weight: '7.9 lb/ft²',
    lifespan: '80+ Years',
  },
  {
    id: 'shingle',
    name: 'Designer Charcoal Shingle',
    shortName: 'Shingle',
    subtitle: 'Multi-tab dimensional architectural asphalt with basalt mineral granules.',
    swatchCss: 'linear-gradient(135deg, #24262A, #4A4D52)',
    windRating: '140 mph',
    warranty: '40 Years',
    weight: '3.2 lb/ft²',
    lifespan: '35+ Years',
  },
];

export interface TimeOfDayOption {
  id: TimeOfDayId;
  label: string;
}

export const TIME_OPTIONS: TimeOfDayOption[] = [
  { id: 'noon', label: 'Bright Noon' },
  { id: 'golden', label: 'Golden Hour' },
  { id: 'dusk', label: 'Evening Dusk' },
];

export interface WeatherOption {
  id: WeatherModeId;
  label: string;
  headline: string;
  stats: { label: string; value: string }[];
}

export const WEATHER_OPTIONS: WeatherOption[] = [
  {
    id: 'rain',
    label: 'Heavy Rain',
    headline: 'Continuous box gutters evacuate 12 in/hr rainfall without overflow.',
    stats: [
      { label: 'Drain Rate', value: '12 in/hr' },
      { label: 'Ingress', value: '0.00%' },
      { label: 'Seam Rating', value: 'ASTM E1646' },
    ],
  },
  {
    id: 'hail',
    label: 'Hailstorm',
    headline: 'Class-4 impact underlayment absorbs 2-inch hail strikes cleanly.',
    stats: [
      { label: 'Hail Rating', value: 'Class 4' },
      { label: 'Impact Size', value: '2.0 in' },
      { label: 'Deck Damage', value: 'None' },
    ],
  },
  {
    id: 'clear',
    label: 'Clear Sun',
    headline: 'Reflective pigments and vented eaves cool attic temperatures by 32°F.',
    stats: [
      { label: 'Solar Reflect', value: 'SRI 68' },
      { label: 'Attic Drop', value: '-32°F' },
      { label: 'UV Rating', value: 'Class A' },
    ],
  },
];

export interface EstateCaseStudy {
  id: string;
  title: string;
  location: string;
  year: string;
  architect: string;
  material: string;
  windRating: string;
  warranty: string;
  area: string;
  pitch: string;
  image: string;
  summary: string;
  highlights: string[];
  quote: string;
  quoteAuthor: string;
}

export const CASE_STUDIES: EstateCaseStudy[] = [
  {
    id: 'pacific-ridge',
    title: 'Pacific Ridge Estate',
    location: 'Big Sur, California',
    year: '2026',
    architect: 'Marlow & Vance Architects',
    material: 'Mediterranean Clay Tile',
    windRating: '150 mph Coastal',
    warranty: '75-Year Transferable',
    area: '6,800 sq ft',
    pitch: '5:12 Hip',
    image: '/images/pacific-ridge.jpg',
    summary:
      'Coastal brutalist residence draped in reduction-fired terracotta barrel tiles anchored with marine-grade bronze hurricane ties.',
    highlights: [
      'Class-A wildfire ember-proof soffit screening',
      'Marine bronze concealed valley flashings',
      'Integrated rainwater cistern gutter routing',
    ],
    quote:
      'When low Pacific golden light hits those kiln-fired barrel ridges, the whole roofline reads like sculpture.',
    quoteAuthor: 'Elena Vance, Principal Architect',
  },
  {
    id: 'villa-valais',
    title: 'Villa Valais Residence',
    location: 'Zermatt, Switzerland',
    year: '2026',
    architect: 'Atelier Kaelen',
    material: 'Architectural Slate',
    windRating: '165 mph Alpine',
    warranty: 'Lifetime Stone',
    area: '5,400 sq ft',
    pitch: '8:12 Dual Slope',
    image: '/images/villa-valais.jpg',
    summary:
      'High-altitude concrete and glass sanctuary crowned with razor-sharp Iberian slate engineered for deep alpine snow loads.',
    highlights: [
      'Concealed hydronic eave snow-melt tracing',
      'Hand-split 12 mm overlapping slate courses',
      'Zero-tolerance knife-edge copper-zinc fascia',
    ],
    quote:
      'APEX turned the most exposed element of the villa into its defining architectural silhouette.',
    quoteAuthor: 'Lukas Kaelen, Zurich',
  },
  {
    id: 'kyoto-pavilion',
    title: 'Arashiyama Cliff House',
    location: 'Kyoto, Japan',
    year: '2025',
    architect: 'Takahashi Spatial Works',
    material: 'Standing-Seam Matte Metal',
    windRating: '185 mph Typhoon',
    warranty: '50-Year Weathertight',
    area: '4,100 sq ft',
    pitch: '4.5:12 Extended Eave',
    image: '/images/kyoto-pavilion.jpg',
    summary:
      'Charred cedar pavilion protected by continuous standing-seam alloy panels with whisper-quiet acoustic damping beneath warm soffits.',
    highlights: [
      'Site-formed 62 ft fastener-free metal trays',
      'Acoustic elastomer rain-dampening mat',
      'Recessed warm LED cedar soffit grazing',
    ],
    quote:
      'During typhoon downpours the interior feels hushed and timeless. Millimeter perfection on every seam.',
    quoteAuthor: 'Kenji Takahashi, Kyoto',
  },
];
