'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroValveParts } from '@/data/heroParts';
import { siteConfig } from '@/data/site';
import { WebGLGuard, detectWebGLSupport } from './three/WebGLGuard';

const ValveStudioCanvas = dynamic(
  () => import('./three/ValveStudioCanvas').then((m) => m.ValveStudioCanvas),
  { ssr: false }
);

export function HeroStageShell() {
  const stageRunwayRef = useRef<HTMLElement>(null);
  const explodeProgressRef = useRef(0);
  const rotationProgressRef = useRef(-0.35);

  const [explodeUi, setExplodeUi] = useState(0);
  const [stagePhaseLabel, setStagePhaseLabel] = useState('01 // ASSEMBLED OVERVIEW');
  const [selectedPartId, setSelectedPartId] = useState<string | null>(heroValveParts[0].id);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const handler = () => setReducedMotion(mq.matches);
      mq.addEventListener?.('change', handler);
      return () => mq.removeEventListener?.('change', handler);
    }
  }, []);

  useEffect(() => {
    if (reducedMotion || !stageRunwayRef.current) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    const applyProgress = (p: number) => {
      let explodeVal = 0;
      let rotY = -0.35;
      let phaseLabel = '01 // ASSEMBLED VALVE';
      let activePartIndex = 0;

      if (p < 0.16) {
        explodeVal = 0;
        rotY = -0.35 + (p / 0.16) * 0.55;
        phaseLabel = '01 // ASSEMBLED ROTATION';
        activePartIndex = 0;
      } else if (p < 0.68) {
        const sub = (p - 0.16) / 0.52;
        explodeVal = gsap.parseEase('power2.out')(sub);
        rotY = 0.2 - sub * 0.85;
        phaseLabel = '02 // EXPLODED PART BY PART';
        activePartIndex = Math.min(
          heroValveParts.length - 1,
          Math.floor(sub * heroValveParts.length)
        );
      } else if (p < 0.82) {
        explodeVal = 1;
        rotY = -0.65 + ((p - 0.68) / 0.14) * 0.3;
        phaseLabel = '03 // FULL 7-PART INSPECTION';
        activePartIndex = heroValveParts.length - 1;
      } else {
        const sub = (p - 0.82) / 0.18;
        explodeVal = 1 - gsap.parseEase('power2.inOut')(sub);
        rotY = -0.35;
        phaseLabel = '04 // PRECISION REASSEMBLY';
        activePartIndex = 2;
      }

      explodeProgressRef.current = explodeVal;
      rotationProgressRef.current = rotY;
      setExplodeUi(Math.round(explodeVal * 100));
      setStagePhaseLabel(phaseLabel);
      setSelectedPartId(heroValveParts[activePartIndex].id);
    };

    mm.add('(min-width: 1024px)', () => {
      ScrollTrigger.create({
        trigger: stageRunwayRef.current,
        start: 'top top+=72',
        end: 'bottom bottom',
        scrub: 0.35,
        onUpdate: (self) => applyProgress(self.progress),
      });
    });

    mm.add('(max-width: 1023px)', () => {
      ScrollTrigger.create({
        trigger: stageRunwayRef.current,
        start: 'top 65%',
        end: 'bottom 35%',
        scrub: 0.35,
        onUpdate: (self) => applyProgress(self.progress),
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  function updateExplodeSlider(nextPct: number) {
    setExplodeUi(nextPct);
    explodeProgressRef.current = nextPct / 100;
    setStagePhaseLabel(nextPct > 15 ? 'MANUAL EXPLODED INSPECTION' : '01 // ASSEMBLED VALVE');
  }

  const staticFallback = (
    <div className="studio-cyclorama flex h-full w-full items-center justify-center">
      <img
        src={`${siteConfig.basePath}/images/valve-blueprint.svg`}
        alt="Static technical cutaway fallback of AFV-800 Three-Piece Trunnion Ball Valve"
        className="h-full w-full object-contain"
      />
    </div>
  );

  const activePart = heroValveParts.find((p) => p.id === selectedPartId) || heroValveParts[0];

  return (
    <section
      id="exploded-stage"
      ref={stageRunwayRef}
      aria-labelledby="exploded-stage-heading"
      className={`studio-pearl-band border-y border-[#64B37C]/45 ${
        reducedMotion ? 'py-16 sm:py-20' : 'py-12 lg:min-h-[240vh] lg:py-16'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:sticky lg:top-20 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
              Section 01 // Concept &mdash; &quot;{siteConfig.brandTagline}&quot;
            </p>
            <h2
              id="exploded-stage-heading"
              className="mt-1.5 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl"
            >
              7-Part Modular Trunnion Architecture
            </h2>
          </div>
          <p className="max-w-xl text-sm font-medium text-[#457A4C]/85">
            Scroll to rotate and separate the{' '}
            <strong className="font-semibold text-[#457A4C] underline decoration-[#93D486] decoration-2 underline-offset-4">
              {siteConfig.heroProductName}
            </strong>{' '}
            part by part, inspect each alloy &amp; function, then watch it reassemble cleanly above
            your RFQ desk.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Interactive Daylight 3D Studio Viewport */}
          <div className="gloss-card relative overflow-hidden rounded-2xl p-4 sm:p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#64B37C]/25 pb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#457A4C]">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#64B37C] ring-4 ring-[#DCEFC4]" aria-hidden="true" />
                {stagePhaseLabel}
              </span>
              <span className="gloss-badge rounded-full px-3 py-0.5 text-[10px] font-bold">
                {reducedMotion
                  ? 'Reduced Motion Active'
                  : webglReady && !contextLost
                    ? 'Interactive 3D Studio'
                    : 'Static CAD Fallback'}
              </span>
            </div>

            <div className="studio-cyclorama relative h-[320px] w-full overflow-hidden rounded-xl border border-[#64B37C]/40 sm:h-[410px]">
              {webglReady && !contextLost ? (
                <WebGLGuard fallback={staticFallback}>
                  <ValveStudioCanvas
                    explodeProgressRef={explodeProgressRef}
                    rotationProgressRef={reducedMotion ? undefined : rotationProgressRef}
                    selectedPartId={selectedPartId}
                    onSelectPart={(id) => setSelectedPartId(id || null)}
                    reducedMotion={reducedMotion}
                    glbUrl={siteConfig.optionalGlbModelPath || undefined}
                    onContextLost={() => setContextLost(true)}
                  />
                </WebGLGuard>
              ) : (
                staticFallback
              )}

              {/* Crisp In-Studio Telemetry Label Overlay on Tablet/Desktop */}
              {activePart && (
                <div className="gloss-card pointer-events-none absolute left-3 top-3 z-10 hidden max-w-[270px] rounded-xl px-3 py-2.5 sm:block">
                  <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase text-[#457A4C]">
                    <span className="gloss-badge shrink-0 rounded-md px-1.5 py-0.5">
                      PART {activePart.index}
                    </span>
                    <span className="truncate text-[#64B37C]">{activePart.material}</span>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold uppercase leading-tight text-[#457A4C]">
                    {activePart.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium leading-snug text-[#457A4C]/85">
                    {activePart.functionDesc}
                  </p>
                </div>
              )}
            </div>

            {/* Clean Mobile Part Readout Below Canvas */}
            {activePart && (
              <div className="mt-3 rounded-xl border border-[#64B37C]/40 bg-gradient-to-br from-white to-[#EEF8E3] px-3 py-2.5 text-left shadow-[inset_0_1px_0_#FFFFFF] sm:hidden">
                <div className="flex items-center justify-between gap-2 font-mono text-[9px] font-bold uppercase text-[#457A4C]">
                  <span className="gloss-badge shrink-0 rounded px-1.5 py-0.5">
                    PART {activePart.index}
                  </span>
                  <span className="truncate text-[#64B37C]">{activePart.material}</span>
                </div>
                <p className="mt-1 font-display text-sm font-bold uppercase leading-tight text-[#457A4C]">
                  {activePart.name}
                </p>
                <p className="mt-0.5 text-[11px] font-medium leading-snug text-[#457A4C]/85">
                  {activePart.functionDesc}
                </p>
              </div>
            )}

            {/* Interactive Scrubbing Slider */}
            <div className="mt-3.5 flex flex-col gap-2.5 border-t border-[#64B37C]/20 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 items-center gap-3">
                <label
                  htmlFor="explode-range"
                  className="shrink-0 font-mono text-[11px] font-bold uppercase text-[#457A4C]"
                >
                  Explode ({explodeUi}%)
                </label>
                <input
                  id="explode-range"
                  type="range"
                  min={0}
                  max={100}
                  value={explodeUi}
                  onChange={(e) => updateExplodeSlider(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-[#457A4C]"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => updateExplodeSlider(0)}
                  className={`rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                    explodeUi === 0
                      ? 'gloss-badge border border-[#457A4C] text-white'
                      : 'border border-[#64B37C]/50 bg-gradient-to-b from-white to-[#EFF8E4] text-[#457A4C] shadow-[inset_0_1px_0_#FFFFFF] hover:border-[#457A4C]'
                  }`}
                >
                  Assembled
                </button>
                <button
                  type="button"
                  onClick={() => updateExplodeSlider(100)}
                  className={`rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                    explodeUi === 100
                      ? 'gloss-badge border border-[#457A4C] text-white'
                      : 'border border-[#64B37C]/50 bg-gradient-to-b from-white to-[#EFF8E4] text-[#457A4C] shadow-[inset_0_1px_0_#FFFFFF] hover:border-[#457A4C]'
                  }`}
                >
                  Exploded
                </button>
              </div>
            </div>
          </div>

          {/* Clickable 7-Part Callout Index */}
          <div className="lg:col-span-5">
            <div className="gloss-card overflow-hidden rounded-2xl">
              <div className="bg-gradient-to-r from-[#457A4C] via-[#64B37C] to-[#93D486] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                Bill of Materials // Built Part by Part
              </div>
              <ol className="divide-y divide-[#64B37C]/20">
                {heroValveParts.map((part) => {
                  const isActive = selectedPartId === part.id;
                  return (
                    <li key={part.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedPartId(part.id)}
                        className={`w-full px-4 py-2.5 text-left ${
                          isActive
                            ? 'bg-gradient-to-r from-[#DCEFC4]/85 via-[#EFF8E4] to-white'
                            : 'hover:bg-[#DCEFC4]/35'
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold ${
                              isActive
                                ? 'gloss-badge text-white'
                                : 'border border-[#64B37C]/35 bg-[#DCEFC4]/85 text-[#457A4C]'
                            }`}
                          >
                            PART {part.index}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-[#64B37C]">
                            {part.material}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold uppercase leading-tight tracking-wide text-[#457A4C]">
                          {part.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#457A4C]/80">
                          {part.functionDesc}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
