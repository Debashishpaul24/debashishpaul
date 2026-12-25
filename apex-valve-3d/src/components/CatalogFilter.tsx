'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { productCategories, products, type ProductCategory } from '@/data/products';

export function CatalogFilter() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = products.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      item.name.toLowerCase().includes(q) ||
      item.modelCode.toLowerCase().includes(q) ||
      item.bodyMaterial.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border-b border-[#64B37C]/25 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {productCategories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider ${
                  active
                    ? 'gloss-badge border border-[#457A4C]'
                    : 'gloss-btn-secondary'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64B37C]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search by model code, name, or alloy"
            placeholder="Filter model or alloy..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-lg border border-[#64B37C]/35 bg-white/90 py-2 pl-9 pr-3 text-sm font-medium text-[#457A4C] placeholder:text-[#457A4C]/50 focus:border-[#457A4C] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#64B37C]/30 bg-white/85 p-10 text-center">
          <p className="font-mono text-sm font-semibold text-[#457A4C]">
            No catalog models matched your filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.slug}
              className="gloss-card flex flex-col justify-between overflow-hidden rounded-2xl hover:-translate-y-1"
            >
              <div className="gloss-topbar" />
              <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
                  <span className="gloss-badge rounded-md px-2 py-0.5">
                    {item.modelCode}
                  </span>
                  <span className="rounded-full border border-[#64B37C]/40 bg-white px-2.5 py-0.5 text-[#457A4C]">
                    {item.category}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide text-[#457A4C]">
                  {item.name}
                </h2>
                <p className="mt-1 font-mono text-xs font-semibold text-[#64B37C]">
                  {item.bodyMaterial}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#457A4C]/90">{item.shortSummary}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#64B37C]/25 pt-4">
                <Link
                  href={`/products/${item.slug}/`}
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#457A4C] hover:text-[#64B37C]"
                >
                  <span>Specifications</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={`/?product=${encodeURIComponent(item.slug)}#quote-form`}
                  className="font-mono text-xs font-bold uppercase tracking-wider text-[#64B37C] hover:text-[#457A4C]"
                >
                  Quote &rarr;
                </Link>
              </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
