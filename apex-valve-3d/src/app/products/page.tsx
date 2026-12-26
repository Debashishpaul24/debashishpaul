import type { Metadata } from 'next';
import { siteConfig } from '@/data/site';
import { CatalogFilter } from '@/components/CatalogFilter';

export const metadata: Metadata = {
  title: 'Products & Industrial Catalog',
  description: `Filterable B2B catalog of trunnion ball valves, forged manifolds, pneumatic actuators, and SS 316L fittings from ${siteConfig.companyName}.`,
  alternates: {
    canonical: `${siteConfig.domainUrl}/products/`,
  },
};

export default function ProductsPage() {
  return (
    <section className="studio-mint-band py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
            CATALOG // TECHNICAL RANGE
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-6xl">
            Industrial Fluid Control Range
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-medium text-[#457A4C]/85">
            Filter manufactured components by assembly family or alloy grade. Open any SKU for full
            modular breakdown and technical specification table.
          </p>
        </div>

        <CatalogFilter />
      </div>
    </section>
  );
}
