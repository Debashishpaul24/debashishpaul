export interface ProcessStage {
  step: string;
  title: string;
  summary: string;
  controlSpec: string;
}

export interface QualityItem {
  code: string;
  title: string;
  value: string;
  notes: string;
}

export interface IndustryItem {
  code: string;
  sector: string;
  components: string;
  summary: string;
}

export const manufacturingStages: ProcessStage[] = [
  {
    step: '01',
    title: 'Raw Material & PMI Inspection',
    summary:
      'Incoming bar stock and forgings undergo spectrometer positive material identification before batch release.',
    controlSpec: 'Optical Emission PMI · EN 10204 3.1 MTC Linked',
  },
  {
    step: '02',
    title: 'Closed-Die Forging & Heat Treatment',
    summary:
      'High-pressure billets are forged for aligned grain flow, followed by solution annealing and quench verification.',
    controlSpec: '1,600-Ton Closed-Die Press · 150–210 HB Verified',
  },
  {
    step: '03',
    title: '5-Axis CNC Machining',
    summary:
      'Automated multi-axis turning and mill-turn cells finish critical bore concentricity and flange faces.',
    controlSpec: '5-Axis CNC Accuracy · ±0.015 mm Critical Bore',
  },
  {
    step: '04',
    title: 'Precision Ball Lapping & Clean Assembly',
    summary:
      'Stainless balls are matched and lapped to pair with PTFE/PEEK seats inside a controlled assembly bay.',
    controlSpec: 'Mirror Ball Lapping · Ra 0.08 µm Optical Finish',
  },
  {
    step: '05',
    title: 'Hydrostatic & Pneumatic Testing',
    summary:
      'Every valve passes digital shell strength and bubble-tight low-pressure air seat closure checks.',
    controlSpec: 'Hydrostatic Bench up to 620 bar · Zero-Bubble Air Test',
  },
  {
    step: '06',
    title: 'Laser Marking & Export Dispatch',
    summary:
      'Heat code, alloy grade, and model plate are laser-etched prior to VCI corrosion wrapping and ISPM-15 crating.',
    controlSpec: '10,000 Units/Mo Capacity · FOB / CIF Export Crating',
  },
];

export const qualityMetrics: QualityItem[] = [
  {
    code: 'QMS-01',
    title: 'Quality Management Certification',
    value: 'ISO 9001:2015 · Cert #AFV-88412',
    notes: 'Audited end-to-end quality management for CNC machining, forging, and assembly.',
  },
  {
    code: 'QMS-02',
    title: 'Valve Design & Fire-Safe Standards',
    value: 'API 6D / API 607 / CE-PED',
    notes: 'Trunnion isolation, fire-safe secondary metal seating, and pressure vessel directive compliance.',
  },
  {
    code: 'QMS-03',
    title: 'Pressure Test Capacity',
    value: 'Hydro Test Bench up to 620 bar',
    notes: 'Logged digital pressure-time curves archived per serialized valve tag.',
  },
  {
    code: 'QMS-04',
    title: 'Material Traceability Policy',
    value: 'EN 10204 3.1 Heat-Code Archive',
    notes: 'Full spectral heat-number linkage across body housing, end caps, ball, and stem.',
  },
];

export const industriesServed: IndustryItem[] = [
  {
    code: 'SEC-01',
    sector: 'Oil, Gas & Refinery Skids',
    components: 'Trunnion Ball Valves · Fire-Safe Assemblies · Manifolds',
    summary: 'High-integrity shutoff and transmitter isolation manifolds for upstream and tank farm piping.',
  },
  {
    code: 'SEC-02',
    sector: 'Chemical & Petrochemical Processing',
    components: 'SS 316L Valves · PTFE/PFA Seats · Compression Fittings',
    summary: 'Corrosion-resistant fluid control hardware built with low-emission stem packing sets.',
  },
  {
    code: 'SEC-03',
    sector: 'OEM Machinery & Hydraulic Skids',
    components: 'Custom Manifold Blocks · Rack & Pinion Actuators',
    summary: 'Repeatability-tested automated actuator packages and custom drilled hydraulic blocks.',
  },
  {
    code: 'SEC-04',
    sector: 'Desalination, Power & Water Utilities',
    components: 'Flanged Isolation Valves · Instrument Headers',
    summary: 'Durable quarter-turn isolation valves engineered for long cycle intervals and straightforward servicing.',
  },
];
