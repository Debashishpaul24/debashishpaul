import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { products, getProductBySlug } from '@/data/products';
import { siteConfig } from '@/data/site';

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getProductBySlug(slug);
  if (!item) return { title: 'Product Not Found' };
  return {
    title: `${item.modelCode} ${item.name}`,
    description: `${item.shortSummary} Metallurgy: ${item.bodyMaterial}.`,
    alternates: {
      canonical: `${siteConfig.domainUrl}/products/${slug}/`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.modelCode} ${product.name}`,
    sku: product.modelCode,
    category: product.category,
    material: product.bodyMaterial,
    description: product.shortSummary,
    manufacturer: {
      '@type': 'Organization',
      name: siteConfig.companyName,
    },
  };

  return (
    <section className="studio-mint-band py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/products/"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#64B37C] hover:text-[#457A4C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Product Catalog</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase">
              <span className="gloss-badge rounded-md px-2.5 py-0.5">
                {product.modelCode}
              </span>
              <span className="text-[#64B37C]">{product.category}</span>
            </div>
            <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 font-mono text-xs font-semibold text-[#64B37C]">
              PRIMARY ALLOY: {product.bodyMaterial}
            </p>
            <p className="mt-4 text-base font-medium leading-relaxed text-[#457A4C]/85">
              {product.shortSummary}
            </p>

            <div className="gloss-card mt-6 overflow-hidden rounded-2xl">
              <div className="gloss-topbar" />
              <div className="p-6">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#64B37C]">
                Engineering Highlights
              </h2>
              <ul className="mt-3 space-y-2.5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm font-medium text-[#457A4C]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#64B37C]"
                      aria-hidden="true"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/?product=${encodeURIComponent(product.slug)}#quote-form`}
                className="gloss-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider"
              >
                <span>Request Quote for {product.modelCode}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact/"
                className="gloss-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider"
              >
                <span>Contact Engineering Desk</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="gloss-card overflow-hidden rounded-2xl">
              <div className="bg-gradient-to-r from-[#457A4C] via-[#64B37C] to-[#93D486] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                Technical Specification Table // {product.modelCode}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#64B37C]/25 bg-[#F8FBF4] font-mono text-[11px] font-bold uppercase text-[#64B37C]">
                      <th className="px-5 py-3">Parameter</th>
                      <th className="px-5 py-3">Engineering Value / Standard</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#64B37C]/20">
                    {product.specTable.map((row, idx) => (
                      <tr key={row.parameter}>
                        <td className="px-5 py-3.5 font-semibold text-[#457A4C]">
                          {row.parameter}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#457A4C]">
                          {idx < 2 ? (
                            <span className="inline-block rounded-md border border-[#64B37C]/35 bg-[#DCEFC4] px-2.5 py-0.5">
                              {row.value}
                            </span>
                          ) : (
                            row.value
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
