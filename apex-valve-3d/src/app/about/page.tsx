import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/data/site';

export const metadata: Metadata = {
  title: 'About Manufacturing Plant',
  description: `Manufacturing infrastructure, metallurgy capabilities, and export quality discipline of ${siteConfig.companyName}.`,
  alternates: {
    canonical: `${siteConfig.domainUrl}/about/`,
  },
};

export default function AboutPage() {
  const facilityStats = [
    { label: 'Year Established', value: siteConfig.establishedYear },
    { label: 'Shop-Floor Footprint', value: siteConfig.facilityArea },
    { label: 'Annual Output Capacity', value: siteConfig.annualCapacity },
    { label: 'Plant Location', value: siteConfig.headquarters },
  ];

  return (
    <section className="studio-mint-band py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
          COMPANY PROFILE // INFRASTRUCTURE
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-6xl">
          About {siteConfig.companyName}
        </h1>
        <p className="mt-4 max-w-3xl text-base font-medium leading-relaxed text-[#457A4C]/85">
          {siteConfig.companyName} specializes in {siteConfig.makesSummary.toLowerCase()} Built for{' '}
          {siteConfig.targetBuyers.join(', ').toLowerCase()}, every assembly is structured for
          full metallurgical traceability and modular inline serviceability.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facilityStats.map((stat) => (
            <div
              key={stat.label}
              className="gloss-card overflow-hidden rounded-2xl"
            >
              <div className="gloss-topbar" />
              <div className="p-5">
              <span className="font-mono text-[11px] font-bold uppercase text-[#64B37C]">
                {stat.label}
              </span>
              <p className="mt-2 inline-block rounded-md border border-[#64B37C]/40 bg-[#DCEFC4] px-2.5 py-0.5 font-mono text-xs font-bold text-[#457A4C]">
                {stat.value}
              </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="gloss-card overflow-hidden rounded-2xl">
            <div className="gloss-topbar" />
            <div className="p-6">
            <h2 className="font-display text-2xl font-bold uppercase text-[#457A4C]">
              Machining &amp; Testing Discipline
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#457A4C]/90">
              All forged bodies and stems follow strict inspection hold points prior to final
              coating and laser heat-code marking. Automated 5-axis CNC metrology and 620-bar
              hydrostatic bench logging ensure full EN 10204 3.1 traceability per valve tag.
            </p>
            </div>
          </div>
          <div className="gloss-card overflow-hidden rounded-2xl">
            <div className="gloss-topbar" />
            <div className="p-6">
            <h2 className="font-display text-2xl font-bold uppercase text-[#457A4C]">
              Ready for Technical Evaluation
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#457A4C]/90">
              Need general arrangement drawings, bill-of-materials metallurgy confirmation, or sample
              pricing for evaluation lots? Connect directly with the RFQ desk.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/contact/"
                className="gloss-btn-primary rounded-xl px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
              >
                Open RFQ Desk
              </Link>
              <Link
                href="/products/"
                className="gloss-btn-secondary rounded-xl px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
              >
                View Catalog
              </Link>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
