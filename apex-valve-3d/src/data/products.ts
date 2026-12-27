import { siteConfig } from './site';

export type ProductCategory =
  | 'All'
  | 'Ball Valves'
  | 'Manifold Blocks'
  | 'Actuators'
  | 'Stainless Fittings';

export interface ProductSpecRow {
  parameter: string;
  value: string;
}

export interface ProductItem {
  slug: string;
  modelCode: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  bodyMaterial: string;
  indicativePriceUsd: string;
  shortSummary: string;
  applicationNote: string;
  isHeroFeatured?: boolean;
  highlights: string[];
  specTable: ProductSpecRow[];
}

export const productCategories: ProductCategory[] = [
  'All',
  'Ball Valves',
  'Manifold Blocks',
  'Actuators',
  'Stainless Fittings',
];

export const products: ProductItem[] = [
  {
    slug: 'afv-800-three-piece-trunnion-ball-valve',
    modelCode: 'AFV-800',
    name: 'Three-Piece Trunnion Ball Valve',
    category: 'Ball Valves',
    bodyMaterial: 'ASTM A105 / CF8M SS 316L',
    indicativePriceUsd: '185.00',
    shortSummary:
      'Heavy-wall 3-piece swing-out isolation valve built for modular maintenance and tight shutoff.',
    applicationNote: 'Process isolation lines, skid manifolds, and batching loops',
    isHeroFeatured: true,
    highlights: [
      'Modular 3-piece bolted construction allows inline seal replacement',
      'Anti-blowout 17-4PH stem shoulder with ISO 5211 top flange',
      'Bi-directional spring-loaded PTFE/PEEK seat ring interface',
      'Lockable ductile-iron handle in powder-coated #64B37C green finish',
    ],
    specTable: [
      { parameter: 'Nominal Bore Range', value: 'DN15–DN300 (NPS 1/2"–12")' },
      { parameter: 'Pressure Class Rating', value: 'ASME Class 150 / 300 / 600 (PN16–PN100)' },
      { parameter: 'Operating Temperature', value: '-29°C to +220°C (-20°F to +428°F)' },
      { parameter: 'Body / End Cap Alloy', value: 'ASTM A105 / CF8M Stainless Steel' },
      { parameter: 'Seat & Packing Trim', value: 'Glass-Filled PTFE / Grafoil Chevron Rings' },
      { parameter: 'End Connections', value: 'ASME B16.5 RF Flange / BW / NPT / SW' },
      { parameter: 'Testing Standard', value: 'API 598 & ISO 5208 Rate A Zero-Leakage' },
      { parameter: 'Standard Lead Time', value: '2–3 Weeks Ex-Works' },
    ],
  },
  {
    slug: 'afv-420-two-piece-flanged-floating-valve',
    modelCode: 'AFV-420',
    name: 'Two-Piece Flanged Floating Ball Valve',
    category: 'Ball Valves',
    bodyMaterial: 'CF8M / WCB Cast Steel',
    indicativePriceUsd: '145.00',
    shortSummary:
      'Full-bore split-body flanged valve engineered for general plant utilities and hydrocarbon transfer.',
    applicationNote: 'Transfer headers, storage tanks, and utility distribution',
    highlights: [
      'One-piece integral flanged body half minimizes external leak paths',
      'Anti-static spring grounding between ball, stem, and body',
      'Secondary metal-to-metal fire-safe lip tested to API 607 design standard',
    ],
    specTable: [
      { parameter: 'Nominal Bore Range', value: 'DN15–DN200 (NPS 1/2"–8")' },
      { parameter: 'Pressure Class Rating', value: 'ASME Class 150 / 300 / PN40' },
      { parameter: 'Operating Temperature', value: '-29°C to +200°C (-20°F to +392°F)' },
      { parameter: 'Body Material', value: 'CF8M Stainless / ASTM A216 WCB' },
      { parameter: 'End Connections', value: 'EN 1092-1 PN40 / ASME B16.5 RF Flange' },
      { parameter: 'Lead Time', value: '1–2 Weeks Ex-Works' },
    ],
  },
  {
    slug: 'afm-600-five-valve-instrumentation-manifold',
    modelCode: 'AFM-600',
    name: 'Five-Valve Instrumentation Manifold',
    category: 'Manifold Blocks',
    bodyMaterial: 'ASTM A182 F316 Forged Bar',
    indicativePriceUsd: '95.00',
    shortSummary:
      'CNC-machined differential-pressure transmitter manifold integrating isolate, equalize, and vent bonnets.',
    applicationNote: 'Differential pressure transmitters and flow metering skids',
    highlights: [
      'Machined from solid grain-oriented forged SS 316 bar stock',
      'Non-rotating hardened needle tips prevent seat galling',
      'Back-seated bonnet stems ensure safe repacking under isolation',
    ],
    specTable: [
      { parameter: 'Configuration', value: '5-Valve (2 Isolate, 1 Equalize, 2 Vent)' },
      { parameter: 'Max Working Pressure', value: '414 bar (6,000 psi) at 38°C' },
      { parameter: 'Process / Instrument Port', value: '1/2" NPT Female × IEC 61518 Flange' },
      { parameter: 'Alloy Grade', value: 'ASTM A182 F316 · NACE MR0175 Compliant' },
      { parameter: 'Lead Time', value: 'Stock to 7 Days Ex-Works' },
    ],
  },
  {
    slug: 'afm-210-hydraulic-distribution-block',
    modelCode: 'AFM-210',
    name: 'High-Pressure Hydraulic Manifold Block',
    category: 'Manifold Blocks',
    bodyMaterial: 'ASTM A105 / Zinc-Nickel Plated',
    indicativePriceUsd: '120.00',
    shortSummary:
      'Custom-drilled multi-station distribution block machined to buyer CAD schematics.',
    applicationNote: 'Hydraulic power units (HPUs) and test benches',
    highlights: [
      '5-axis CNC cross-drilling with ultrasonic deburring',
      'Zero-porosity forged billet substrate',
      'Surface treatments in Trivalent Cr-free Zinc-Nickel or Hard Black Oxide',
    ],
    specTable: [
      { parameter: 'Port Count', value: '4 to 16 Machined Cartridge Stations' },
      { parameter: 'Max Working Pressure', value: '350 bar Continuous (5,000 psi)' },
      { parameter: 'Material Options', value: 'ASTM A105 / SS 316L / 7075-T6' },
      { parameter: 'Port Standards', value: 'SAE J1926 O-Ring Boss / BSPP / NPTF' },
      { parameter: 'Lead Time', value: '2–4 Weeks per Buyer STEP / DXF' },
    ],
  },
  {
    slug: 'afa-90-rack-pinion-pneumatic-actuator',
    modelCode: 'AFA-90',
    name: 'Double-Acting Rack & Pinion Actuator',
    category: 'Actuators',
    bodyMaterial: 'Hard-Anodized Extruded Aluminum',
    indicativePriceUsd: '115.00',
    shortSummary:
      'Quarter-turn pneumatic rotary actuator with direct ISO 5211 & NAMUR solenoid mounting.',
    applicationNote: 'Automated ESD packages and remote PLC-controlled skids',
    highlights: [
      'Dual-piston opposing rack assembly for balanced torque output',
      'Blowout-resistant nickel-plated alloy pinion shaft',
      'Bi-directional ±5° external stroke travel adjusters',
    ],
    specTable: [
      { parameter: 'Torque Output Range', value: '18–4,200 N·m at 6 bar Supply' },
      { parameter: 'Air Supply Range', value: '2.5–8 bar Clean Dry Air / Nitrogen' },
      { parameter: 'Mounting Interfaces', value: 'ISO 5211 Bottom · NAMUR Solenoid Pad' },
      { parameter: 'Configurations', value: 'Double-Acting & Spring-Return Fail-Close/Open' },
      { parameter: 'Lead Time', value: '1–2 Weeks Ex-Works' },
    ],
  },
  {
    slug: 'aff-300-twin-ferrule-tube-fittings',
    modelCode: 'AFF-300',
    name: 'Twin-Ferrule Compression Tube Fittings',
    category: 'Stainless Fittings',
    bodyMaterial: 'Cold-Drawn SS 316L Bar',
    indicativePriceUsd: '18.00',
    shortSummary:
      'Precision instrument tube unions, elbows, tees, and bulkhead adapters engineered for vibration immunity.',
    applicationNote: 'Analyzer shelters, impulse tubing, and hydrogen test rigs',
    highlights: [
      'Silver-plated nut threads reduce galling during repeated make-break cycles',
      'Case-hardened rear ferrule grips without collapsing thin-wall tubing',
      'Full heat-number traceability etched on body flats',
    ],
    specTable: [
      { parameter: 'Tube OD Range', value: '1/8"–1" OD (6 mm–25 mm Metric)' },
      { parameter: 'Thread Types', value: 'NPT / BSPT / SAE / ISO Parallel' },
      { parameter: 'Alloy Bar Spec', value: 'ASTM A479 / A276 SS 316L' },
      { parameter: 'Burst Safety Factor', value: '4:1 Minimum Hydrostatic Rupture Ratio' },
      { parameter: 'Packaging', value: 'Individually capped · 25-piece OEM box lots' },
    ],
  },
];

export function getProductBySlug(slug: string): ProductItem | undefined {
  return products.find((p) => p.slug === slug);
}

/**
 * Builds complete Schema.org Product JSON-LD with valid B2B Offer metadata
 * so Google Search Console rich-result checks pass without critical Offer issues.
 */
export function buildProductJsonLd(product: ProductItem, displayName?: string) {
  const baseUrl = siteConfig.domainUrl.replace(/\/$/, '');
  const productUrl = `${baseUrl}/products/${product.slug}/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: displayName || `${product.modelCode} ${product.name}`,
    sku: product.modelCode,
    mpn: product.modelCode,
    category: product.category,
    material: product.bodyMaterial,
    description: product.shortSummary,
    url: productUrl,
    image: ['https://www.debashishpaul.in/assets/apex-forge-showcase.jpg'],
    brand: {
      '@type': 'Brand',
      name: siteConfig.companyName,
    },
    manufacturer: {
      '@type': 'Organization',
      name: siteConfig.companyName,
      url: `${baseUrl}/`,
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'USD',
      price: product.indicativePriceUsd,
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: siteConfig.companyName,
        url: `${baseUrl}/`,
      },
    },
  };
}
