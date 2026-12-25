export interface HeroValvePart {
  id: string;
  index: string;
  name: string;
  material: string;
  functionDesc: string;
  accentNote?: string;
  explodeOffset: [number, number, number];
  calloutAnchor: [number, number, number];
}

export const heroValveParts: HeroValvePart[] = [
  {
    id: 'end-cap-left',
    index: '01',
    name: 'Forged Upstream End Cap',
    material: 'ASTM A105 Forged Carbon Steel',
    functionDesc:
      'Bolts onto the inlet flange line to compress the seat retainer and contain full line pressure.',
    explodeOffset: [-1.35, 0, 0],
    calloutAnchor: [-1.05, 0.85, 0.15],
  },
  {
    id: 'seat-rings',
    index: '02',
    name: 'Energized Primary Seat Rings (Pair)',
    material: 'Glass-Filled PTFE / SS 316L Carrier',
    functionDesc:
      'Maintains bi-directional zero-leakage shutoff against the lapped ball across pressure surges.',
    explodeOffset: [-0.68, 0, 0],
    calloutAnchor: [-0.56, 0.52, 0.25],
  },
  {
    id: 'bore-ball',
    index: '03',
    name: 'Precision-Lapped Full-Bore Ball',
    material: 'Solid Bar-Stock SS 316L',
    functionDesc:
      'Mirror-finished spherical closure element engineered for low-torque 90° flow isolation.',
    explodeOffset: [0, 0, 0.34],
    calloutAnchor: [0, -0.62, 0.35],
  },
  {
    id: 'center-body',
    index: '04',
    name: 'Heavy-Wall Center Body Housing',
    material: 'CF8M Investment-Cast Stainless Steel',
    functionDesc:
      'Machined pressure-retaining chamber featuring an integral ISO 5211 top actuator mounting pad.',
    explodeOffset: [0.9, 0, -0.05],
    calloutAnchor: [0.72, 0.82, 0.15],
  },
  {
    id: 'control-stem',
    index: '05',
    name: 'Anti-Blowout Control Stem',
    material: '17-4PH Precipitation-Hardened Stainless',
    functionDesc:
      'High-shear drive stem with integral bottom collar that prevents upward ejection under line pressure.',
    explodeOffset: [0, 0.44, 0],
    calloutAnchor: [-0.3, 0.72, 0.2],
  },
  {
    id: 'gland-packing',
    index: '06',
    name: 'Chevron Gland Packing Stack',
    material: 'Virgin PTFE & Flexible Grafoil Rings',
    functionDesc:
      'Multi-lip sealing stack energized by belleville washers to minimize fugitive stem emissions.',
    explodeOffset: [0, 0.78, 0],
    calloutAnchor: [0.35, 0.92, 0.2],
  },
  {
    id: 'safety-lever',
    index: '07',
    name: 'Lockable Lever & Gear Hub',
    material: 'Ductile Iron · Brand Green #64B37C Coat',
    functionDesc:
      'High-visibility quarter-turn operator handle with mechanical stop plate and padlock lug.',
    accentNote: 'BRAND ACCENT PART',
    explodeOffset: [0, 1.12, 0],
    calloutAnchor: [0.65, 0.62, 0.25],
  },
];
