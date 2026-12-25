import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Factory, Layers } from 'lucide-react';
import { siteConfig } from '@/data/site';
import { products } from '@/data/products';
import { manufacturingStages, qualityMetrics, industriesServed } from '@/data/sections';
import { HeroStageShell } from '@/components/HeroStageShell';
import { QuoteForm } from '@/components/QuoteForm';
import { ScrollRevealBand } from '@/components/ScrollRevealBand';

export default function HomePage() {
  const heroProductSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: siteConfig.heroProductName,
    sku: 'AFV-800',
    category: 'Industrial Three-Piece Trunnion Ball Valves',
    material: 'ASTM A105 Carbon Steel / CF8M SS 316L / Glass-Filled PTFE',
    description:
      'Modular three-piece trunnion ball valve with 7 engineered sub-assemblies designed for industrial process isolation.',
    manufacturer: {
      '@type': 'Organization',
      name: siteConfig.companyName,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(heroProductSchema) }}
      />

      {/* 1. HERO SECTION (Luminous Mint-Emerald Satin Wash + White Specular Cards) */}
      <section className="studio-hero-bg relative overflow-hidden py-14 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="aurora-glow pointer-events-none -left-20 top-0 absolute h-[34rem] w-[34rem] rounded-full"
        />
        <div
          aria-hidden="true"
          className="aurora-glow-alt pointer-events-none -right-16 -top-12 absolute h-[28rem] w-[28rem] rounded-full"
        />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#457A4C]/35 bg-white px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#457A4C] shadow-[inset_0_1px_0_#FFFFFF,0_8px_20px_-6px_rgba(69,122,76,0.22)]">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#64B37C] ring-4 ring-[#DCEFC4]" aria-hidden="true" />
              BUILT PART BY PART // B2B FLUID CONTROL
            </p>
            <h1 className="mt-5 font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight text-[#457A4C] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] sm:text-6xl lg:text-7xl">
              Forged Metal.
              <span className="mt-1 block bg-gradient-to-r from-[#457A4C] via-[#64B37C] to-[#457A4C] bg-clip-text text-transparent">
                Zero Compromise.
              </span>
            </h1>
            <p className="mt-5 max-w-xl rounded-2xl border border-white/80 bg-white/75 p-4 text-base font-medium leading-relaxed text-[#457A4C] shadow-sm sm:text-lg">
              {siteConfig.companyName} engineers {siteConfig.makesSummary.toLowerCase()} Examine
              the{' '}
              <strong className="font-semibold text-[#457A4C] underline decoration-[#64B37C] decoration-2 underline-offset-4">
                {siteConfig.heroProductName}
              </strong>{' '}
              component by component before issuing your RFQ.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#quote-form"
                className="gloss-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em]"
              >
                <span>Request a Quote</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/products/"
                className="gloss-btn-secondary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em]"
              >
                <span>Explore Product Range</span>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#457A4C]/25 pt-6 font-mono text-xs sm:grid-cols-3">
              <div className="rounded-xl border border-white/90 bg-white/85 px-3 py-2.5 shadow-sm">
                <span className="block text-[10px] font-bold uppercase text-[#64B37C]">
                  Primary Buyers
                </span>
                <span className="mt-1 block font-bold text-[#457A4C]">
                  EPC &middot; OEM &middot; Distributors
                </span>
              </div>
              <div className="rounded-xl border border-white/90 bg-white/85 px-3 py-2.5 shadow-sm">
                <span className="block text-[10px] font-bold uppercase text-[#64B37C]">
                  Plant Capacity
                </span>
                <span className="mt-1 inline-block rounded-md bg-[#DCEFC4] px-2 py-0.5 font-semibold text-[#457A4C]">
                  {siteConfig.annualCapacity}
                </span>
              </div>
              <div className="col-span-2 rounded-xl border border-white/90 bg-white/85 px-3 py-2.5 shadow-sm sm:col-span-1">
                <span className="block text-[10px] font-bold uppercase text-[#64B37C]">
                  Established
                </span>
                <span className="mt-1 inline-block rounded-md bg-[#DCEFC4] px-2 py-0.5 font-semibold text-[#457A4C]">
                  {siteConfig.establishedYear}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="gloss-card overflow-hidden rounded-2xl">
              <div className="gloss-topbar" />
              <div className="p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-[#457A4C]">
                  <span>HERO MODEL // AFV-800</span>
                  <span className="gloss-badge rounded-full px-3 py-0.5">
                    7 MODULAR SUB-ASSEMBLIES
                  </span>
                </div>
                <div className="studio-cyclorama overflow-hidden rounded-xl border border-[#64B37C]/40">
                  <img
                    src={`${siteConfig.basePath}/images/valve-blueprint.svg`}
                    alt="Orthographic technical render of AFV-800 Three-Piece Trunnion Ball Valve"
                    className="h-auto w-full object-contain"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#457A4C]/90">
                  <span>AFV-800 Engineering Blueprint &bull; Live 3D studio below</span>
                  <a
                    href="#exploded-stage"
                    className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#64B37C] hover:text-[#457A4C]"
                  >
                    Inspect 7 Parts &darr;
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EXPLODED VIEW STAGE ("Built Part by Part") */}
      <HeroStageShell />

      {/* 3. PRODUCT RANGE */}
      <section id="products" className="studio-mint-band py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
                Section 02 // Manufactured Lineup
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
                Core Hardware Product Range
              </h2>
            </div>
            <Link
              href="/products/"
              className="gloss-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <span>Filter Full Catalog</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ScrollRevealBand className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((item) => (
              <article
                key={item.slug}
                data-reveal-card
                className="gloss-card flex flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div className="gloss-topbar" />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase">
                      <span className="gloss-badge rounded-md px-2.5 py-0.5">
                        {item.modelCode}
                      </span>
                      <span className="rounded-full border border-[#64B37C]/40 bg-white px-2.5 py-0.5 text-[#64B37C]">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide text-[#457A4C]">
                      {item.name}
                    </h3>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#64B37C]">
                      {item.bodyMaterial}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#457A4C]/90">
                      {item.shortSummary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#64B37C]/25 pt-4">
                    <Link
                      href={`/products/${item.slug}/`}
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-[#457A4C] hover:text-[#64B37C]"
                    >
                      <span>Spec Table</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <span className="rounded-md border border-[#64B37C]/35 bg-[#DCEFC4]/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#457A4C]">
                      EN 10204 3.1 MTC
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </ScrollRevealBand>
        </div>
      </section>

      {/* 4. MANUFACTURING PROCESS (Raw Material -> Dispatch) */}
      <section
        id="process"
        className="studio-pearl-band border-y border-[#64B37C]/45 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
                Section 03 // Shop-Floor Workflow
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
                Raw Material to Export Dispatch
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#64B37C]/40 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-[#457A4C] shadow-sm">
              <Factory className="h-4 w-4 text-[#64B37C]" aria-hidden="true" />
              <span>6-Stage Controlled Machining &amp; Pressure Validation</span>
            </p>
          </div>

          <ScrollRevealBand className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {manufacturingStages.map((stage) => (
              <div
                key={stage.step}
                data-reveal-card
                className="gloss-card flex flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div className="gloss-topbar" />
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <span className="gloss-badge inline-block rounded-md px-2.5 py-0.5 font-mono text-xs font-bold">
                      STAGE {stage.step}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold uppercase tracking-wide text-[#457A4C]">
                      {stage.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#457A4C]/90">{stage.summary}</p>
                  </div>
                  <p className="mt-4 border-t border-[#64B37C]/25 pt-3 font-mono text-[11px] font-semibold text-[#64B37C]">
                    {stage.controlSpec}
                  </p>
                </div>
              </div>
            ))}
          </ScrollRevealBand>
        </div>
      </section>

      {/* 5. QUALITY & CERTIFICATIONS */}
      <section id="quality" className="studio-mint-band py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
                Section 04 // Compliance &amp; Traceability
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
                Quality &amp; Certifications
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#64B37C]/40 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-[#457A4C] shadow-sm">
              <ShieldCheck className="h-4 w-4 text-[#64B37C]" aria-hidden="true" />
              <span>ISO 9001:2015 Audited &middot; EN 10204 3.1 Full Traceability</span>
            </p>
          </div>

          <ScrollRevealBand className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {qualityMetrics.map((q) => (
              <div
                key={q.code}
                data-reveal-card
                className="gloss-card overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div className="gloss-topbar" />
                <div className="p-5">
                  <span className="font-mono text-[11px] font-bold text-[#64B37C]">{q.code}</span>
                  <h3 className="mt-2 font-display text-xl font-bold uppercase text-[#457A4C]">
                    {q.title}
                  </h3>
                  <p className="mt-2 inline-block rounded-md border border-[#64B37C]/40 bg-[#DCEFC4] px-2.5 py-0.5 font-mono text-xs font-bold text-[#457A4C]">
                    {q.value}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#457A4C]/90">{q.notes}</p>
                </div>
              </div>
            ))}
          </ScrollRevealBand>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.trustedClients.map((clientName) => (
              <div
                key={clientName}
                className="flex h-16 items-center justify-center rounded-xl border border-[#64B37C]/45 bg-gradient-to-b from-white to-[#EEF8E3] px-4 text-center font-mono text-xs font-bold text-[#457A4C] shadow-sm"
              >
                {clientName}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INDUSTRIES SERVED */}
      <section
        id="industries"
        className="studio-pearl-band border-y border-[#64B37C]/45 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
                Section 05 // Buyer Sectors
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
                Industries Served
              </h2>
            </div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#64B37C]/40 bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-[#457A4C] shadow-sm">
              <Layers className="h-4 w-4 text-[#64B37C]" aria-hidden="true" />
              <span>Engineered for EPC contractors &amp; OEM equipment packages</span>
            </p>
          </div>

          <ScrollRevealBand className="grid gap-4 md:grid-cols-2">
            {industriesServed.map((ind) => (
              <div
                key={ind.code}
                data-reveal-card
                className="gloss-card overflow-hidden rounded-2xl hover:-translate-y-1"
              >
                <div className="gloss-topbar" />
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold text-[#457A4C]">
                    <span className="gloss-badge rounded-md px-2.5 py-0.5">{ind.code}</span>
                    <span className="text-[#64B37C]">{ind.components}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-bold uppercase text-[#457A4C]">
                    {ind.sector}
                  </h3>
                  <p className="mt-2 text-sm text-[#457A4C]/90">{ind.summary}</p>
                </div>
              </div>
            ))}
          </ScrollRevealBand>
        </div>
      </section>

      {/* 7. QUOTE FORM */}
      <section id="quote-form" className="studio-quote-band py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
              Section 06 // Procurement Desk
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
              Send Your Valve &amp; Manifold RFQ
            </h2>
            <p className="mt-4 text-sm font-medium leading-relaxed text-[#457A4C]/90">
              Specify line class, metallurgy, end connection standard, and batch quantities to
              receive mill test capability and ex-works pricing from our sales engineering desk.
            </p>

            <div className="gloss-card mt-6 overflow-hidden rounded-2xl font-mono text-xs font-semibold text-[#457A4C]">
              <div className="gloss-topbar" />
              <div className="space-y-3 p-5">
                <div>
                  <span className="block text-[10px] uppercase text-[#64B37C]">DIRECT SALES DESK</span>
                  <span className="mt-0.5 block">{siteConfig.contact.rfqEmail}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#64B37C]">PHONE / WHATSAPP</span>
                  <span className="mt-0.5 block">{siteConfig.contact.phoneDisplay}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#64B37C]">DISPATCH WINDOW</span>
                  <span className="mt-0.5 inline-block rounded-md border border-[#64B37C]/40 bg-[#DCEFC4] px-2 py-0.5">
                    {siteConfig.dispatchLeadTime}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <QuoteForm />
          </div>
        </div>
      </section>
    </>
  );
}
