export type ProductCategory = 'all' | 'tyres' | 'batteries' | 'accessories';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: Exclude<ProductCategory, 'all'>;
  shortTagline: string;
  unitPriceInr: number;
  moq: number;
  warranty: string;
  availability: string;
  imageUrl: string;
  /** Optional quadrant crop for the 2x2 generated accessories studio sheet */
  imageCrop?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  imageAlt: string;
  featured?: boolean;
  specs: ProductSpec[];
  description: string;
}

export interface BrandPartner {
  id: string;
  name: string;
  division: string;
  category: string;
  markStyle: 'serif' | 'bold' | 'wide' | 'italic' | 'geometric';
}

export interface WholesaleTier {
  id: string;
  name: string;
  volumeLabel: string;
  discountPercent: number;
  dispatchSla: string;
  creditTerms: string;
  benefits: string[];
}

export const GENERATED_IMAGES = {
  tyrePerformance: '/src/assets/images/product_tyre_performance_1797931197354.jpg',
  tyreSuv: '/src/assets/images/product_tyre_suv_1797931198713.jpg',
  batteryAgm: '/src/assets/images/product_battery_agm_1797931200014.jpg',
  accessoriesKit: '/src/assets/images/product_accessories_kit_1797931200915.jpg',
  showroomWarehouse: '/src/assets/images/about_showroom_warehouse_1797931201685.jpg',
  fleetBay: '/src/assets/images/wholesale_fleet_bay_1797931201829.jpg',
} as const;

export const COMPANY_CONTACT = {
  name: 'Kasthuri Automobiles',
  phoneDisplay: '+91 422 249 8100',
  phoneRaw: '+914222498100',
  whatsappNumber: '919842249810',
  email: 'wholesale@kasthuriautomobiles.com',
  addressLine1: '418 Avinashi Road, Peelamedu Industrial Corridor',
  addressLine2: 'Coimbatore, Tamil Nadu 641004, India',
  hours: 'Mon – Sat · 09:00 AM to 07:30 PM IST',
} as const;

export const CATALOG_PRODUCTS: ProductItem[] = [
  {
    id: 'pilot-sport-radial',
    sku: 'KA-TYR-25535',
    name: 'Pilot Sport 4S Radial',
    brand: 'Michelin',
    category: 'tyres',
    shortTagline: '255/35 ZR20 · Ultra-High-Performance',
    unitPriceInr: 18400,
    moq: 12,
    warranty: '5-Year Manufacturer Warranty',
    availability: 'In Stock · Same-Day Dispatch',
    imageUrl: GENERATED_IMAGES.tyrePerformance,
    imageAlt: 'Ultra-high-performance Michelin radial tyre mounted on dark graphite forged alloy wheel',
    featured: true,
    description:
      'Dual-compound asymmetric tread engineered for sharp dry-road steering response and short wet braking distances. Supplied directly from factory-sealed batch pallets.',
    specs: [
      { label: 'Section / Rim', value: '255/35 ZR20' },
      { label: 'Load / Speed', value: '97Y XL' },
      { label: 'Tread Depth', value: '7.8 mm' },
      { label: 'Construction', value: 'Aramid-Nylon Radial' },
    ],
  },
  {
    id: 'all-terrain-ko2',
    sku: 'KA-TYR-28570',
    name: 'All-Terrain T/A KO2',
    brand: 'BFGoodrich',
    category: 'tyres',
    shortTagline: '285/70 R17 · SUV & Commercial 4×4',
    unitPriceInr: 16200,
    moq: 16,
    warranty: '5-Year / 80,000 km Coverage',
    availability: 'In Stock · 24h Regional Freight',
    imageUrl: GENERATED_IMAGES.tyreSuv,
    imageAlt: 'All-terrain SUV tyre with deep tread blocks on brushed metallic silver split-spoke wheel',
    featured: true,
    description:
      'CoreGard split-resistant sidewall rubber and interlocking tread blocks built for highway stability, monsoon drainage, and heavy SUV fleet duty across South India.',
    specs: [
      { label: 'Section / Rim', value: '285/70 R17' },
      { label: 'Load / Speed', value: '121/118R' },
      { label: 'Ply Rating', value: '10-Ply Load Range E' },
      { label: 'Tread Depth', value: '11.9 mm' },
    ],
  },
  {
    id: 'agm-start-stop-80',
    sku: 'KA-BAT-AGM80',
    name: 'PowerCore AGM 80Ah',
    brand: 'Bosch',
    category: 'batteries',
    shortTagline: '12V 80Ah · 800 CCA Start-Stop',
    unitPriceInr: 11850,
    moq: 10,
    warranty: '48 Months Pro-Rata',
    availability: 'Fresh Batch · Charged & Ready',
    imageUrl: GENERATED_IMAGES.batteryAgm,
    imageAlt: 'Matte graphite AGM 12V automotive battery with machined aluminum handle and brass terminals',
    featured: true,
    description:
      'Absorbent Glass Mat sealed lead-acid battery tailored for modern start-stop sedans, luxury SUVs, and high-accessory commercial vehicles with zero acid maintenance.',
    specs: [
      { label: 'Voltage / Capacity', value: '12V · 80 Ah' },
      { label: 'Cold Cranking', value: '800 CCA (EN)' },
      { label: 'Case Group', value: 'DIN74 / H7' },
      { label: 'Terminal Layout', value: 'Standard SAE Left (+)' },
    ],
  },
  {
    id: 'matrix-led-projector',
    sku: 'KA-ACC-LED24',
    name: 'Matrix LED Headlamp',
    brand: 'Hella',
    category: 'accessories',
    shortTagline: '6000K Bi-LED · OE-Fit Assembly',
    unitPriceInr: 9400,
    moq: 8,
    warranty: '24 Months Replacement',
    availability: 'In Stock · Export Packed',
    imageUrl: GENERATED_IMAGES.accessoriesKit,
    imageCrop: 'top-left',
    imageAlt: 'Precision matrix LED automotive headlight projector module on dark stone',
    description:
      'High-output adaptive bi-LED optical headlamp assembly with cast aluminum heat-sink fins and IP67 sealed polycarbonate lens for crisp night illumination.',
    specs: [
      { label: 'Color Temp', value: '6000K Daylight White' },
      { label: 'Luminance', value: '12,400 lm / pair' },
      { label: 'Ingress Rating', value: 'IP67 Weather Sealed' },
      { label: 'Voltage Input', value: '9V – 32V DC' },
    ],
  },
  {
    id: 'carbon-mirror-housing',
    sku: 'KA-ACC-CFM09',
    name: 'Dry-Carbon Mirror Housing',
    brand: 'Kasthuri Pro',
    category: 'accessories',
    shortTagline: '2×2 Twill Carbon · UV Clearcoat',
    unitPriceInr: 4850,
    moq: 10,
    warranty: '24 Months Finish Guarantee',
    availability: 'In Stock · Ready to Ship',
    imageUrl: GENERATED_IMAGES.accessoriesKit,
    imageCrop: 'top-right',
    imageAlt: 'Glossy twill carbon fiber automotive wing mirror housing',
    description:
      'Autoclave-cured pre-preg carbon fiber wing mirror caps with precision OE snap clips and multi-layer UV-resistant automotive clearcoat finish.',
    specs: [
      { label: 'Material', value: '3K 2×2 Twill Carbon' },
      { label: 'Coating', value: 'High-Gloss UV Lacquer' },
      { label: 'Fitment', value: 'Direct Clip-On OE' },
      { label: 'Pack Unit', value: 'Matched L/R Pair' },
    ],
  },
  {
    id: 'synthetic-oil-5w30',
    sku: 'KA-ACC-OIL5W',
    name: 'Full Synthetic 5W-30 Oil',
    brand: 'Castrol',
    category: 'accessories',
    shortTagline: 'API SP · ACEA A3/B4 Canister',
    unitPriceInr: 1920,
    moq: 24,
    warranty: 'Batch Seal Authenticated',
    availability: 'Pallet Ready · 48h Dispatch',
    imageUrl: GENERATED_IMAGES.accessoriesKit,
    imageCrop: 'bottom-left',
    imageAlt: 'Brushed silver metallic 5W-30 full synthetic motor oil canister',
    description:
      'Thermal-stable full synthetic engine lubricant engineered for turbocharged direct-injection petrol and diesel platforms operating in high ambient temperatures.',
    specs: [
      { label: 'Viscosity Grade', value: 'SAE 5W-30' },
      { label: 'Standards', value: 'API SP · ILSAC GF-6' },
      { label: 'Pack Size', value: '1 L / 4 L Sealed Tin' },
      { label: 'Carton Quantity', value: '12 Tins / Master Case' },
    ],
  },
  {
    id: 'slotted-brake-system',
    sku: 'KA-ACC-BRK38',
    name: 'Drilled Rotor & Caliper Kit',
    brand: 'Brembo',
    category: 'accessories',
    shortTagline: '380 mm Ventilated · 6-Piston',
    unitPriceInr: 24500,
    moq: 4,
    warranty: '36 Months Structural',
    availability: 'In Stock · Dealer Allocation',
    imageUrl: GENERATED_IMAGES.accessoriesKit,
    imageCrop: 'bottom-right',
    imageAlt: 'Cross-drilled metallic brake rotor with electric blue anodized 6-piston caliper',
    description:
      'High-carbon floating cross-drilled brake disc paired with forged monoblock anodized caliper for consistent thermal dissipation and reduced pedal fade.',
    specs: [
      { label: 'Rotor Diameter', value: '380 mm × 34 mm' },
      { label: 'Caliper Type', value: '6-Piston Monoblock' },
      { label: 'Finish', value: 'Anodized Electric Blue' },
      { label: 'Pad Compound', value: 'Low-Dust Ceramic' },
    ],
  },
  {
    id: 'heavy-duty-efb-65',
    sku: 'KA-BAT-EFB65',
    name: 'EnduraCharge EFB 65Ah',
    brand: 'Amaron',
    category: 'batteries',
    shortTagline: '12V 65Ah · Tropical Grid Formula',
    unitPriceInr: 6850,
    moq: 12,
    warranty: '36 Months Free + 24 Pro-Rata',
    availability: 'In Stock · Bulk Rack Pricing',
    imageUrl: GENERATED_IMAGES.batteryAgm,
    imageAlt: 'Sealed maintenance-free EFB 65Ah automotive battery with metallic handle',
    description:
      'Enhanced Flooded Battery designed specifically for high-heat urban cycles, commercial taxis, and multi-stop fleets demanding rapid recharge acceptance.',
    specs: [
      { label: 'Voltage / Capacity', value: '12V · 65 Ah' },
      { label: 'Cold Cranking', value: '620 CCA' },
      { label: 'Alloy Tech', value: 'SilvenX Calcium Grid' },
      { label: 'Shelf Life', value: '18 Months Sealed' },
    ],
  },
];

export const BRAND_PARTNERS: BrandPartner[] = [
  { id: 'michelin', name: 'MICHELIN', division: 'Performance Tyres', category: 'Tyres', markStyle: 'bold' },
  { id: 'bridgestone', name: 'BRIDGESTONE', division: 'Radial & Fleet', category: 'Tyres', markStyle: 'wide' },
  { id: 'continental', name: 'Continental', division: 'Touring & EV', category: 'Tyres', markStyle: 'serif' },
  { id: 'bfgoodrich', name: 'BFGoodrich', division: 'All-Terrain 4×4', category: 'Tyres', markStyle: 'geometric' },
  { id: 'bosch', name: 'BOSCH', division: 'AGM Power Systems', category: 'Batteries', markStyle: 'wide' },
  { id: 'amaron', name: 'AMARON', division: 'EFB & Commercial', category: 'Batteries', markStyle: 'bold' },
  { id: 'exide', name: 'EXIDE', division: 'Automotive Energy', category: 'Batteries', markStyle: 'italic' },
  { id: 'brembo', name: 'brembo', division: 'Braking Hardware', category: 'Accessories', markStyle: 'geometric' },
  { id: 'castrol', name: 'Castrol', division: 'Synthetic Lubricants', category: 'Accessories', markStyle: 'serif' },
  { id: 'hella', name: 'HELLA', division: 'Matrix Lighting', category: 'Accessories', markStyle: 'bold' },
];

export const WHOLESALE_TIERS: WholesaleTier[] = [
  {
    id: 'silver',
    name: 'Silver Dealer',
    volumeLabel: '25 – 74 Units / Month',
    discountPercent: 8,
    dispatchSla: '48-Hour Regional Freight',
    creditTerms: 'Immediate / 7-Day Cycle',
    benefits: [
      'Direct wholesale price list across tyres & batteries',
      'GST-compliant consolidated invoicing',
      'Standard factory warranty claim desk',
    ],
  },
  {
    id: 'gold',
    name: 'Gold Partner',
    volumeLabel: '75 – 249 Units / Month',
    discountPercent: 14,
    dispatchSla: '24-Hour Priority Dispatch',
    creditTerms: '30-Day Revolving Credit',
    benefits: [
      'Dedicated territory supply coordinator',
      'Quarterly rebate incentives on core SKUs',
      'Display racks & co-branded workshop signage',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Fleet',
    volumeLabel: '250+ Units / Month',
    discountPercent: 20,
    dispatchSla: 'Same-Day Dedicated Truck',
    creditTerms: 'Custom 45-Day Terms',
    benefits: [
      'Guaranteed safety-stock allocation per SKU',
      'Multi-branch scheduled replenishment drops',
      'On-site battery & tyre technical audits',
    ],
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    index: '01.',
    title: 'Direct Factory Sourcing',
    body: 'Every tyre, battery, and accessory moves straight from authorized OEM lines into our climate-managed hub with verified batch codes and intact warranty seals.',
    proof: '100% Authentic Batch Traceability',
  },
  {
    index: '02.',
    title: 'Structured Wholesale Margins',
    body: 'Transparent volume slabs built for independent retailers, multi-brand service bays, and commercial fleets so your margin stays predictable through market shifts.',
    proof: 'Up to 20% Slab Discount on Core SKUs',
  },
  {
    index: '03.',
    title: 'Dependable Regional Dispatch',
    body: 'Organized pallet racking and route-scheduled carriers keep fast-moving 14"–20" radials and fresh-charged batteries arriving before your bay runs low.',
    proof: '98.4% On-Time Fill Rate · 24–48h SLA',
  },
  {
    index: '04.',
    title: 'Responsive Dealer Support',
    body: 'Speak directly with experienced automotive parts specialists for fitment cross-checks, urgent stock holds, and expedited warranty replacements over phone or WhatsApp.',
    proof: 'Dedicated B2B Desk · Mon–Sat',
  },
];

export const COMPANY_METRICS = [
  { value: '18+', label: 'Years in wholesale trade' },
  { value: '640+', label: 'Active dealer partners' },
  { value: '12,000+', label: 'SKUs ready in hub' },
  { value: '24–48h', label: 'Average dispatch window' },
];
