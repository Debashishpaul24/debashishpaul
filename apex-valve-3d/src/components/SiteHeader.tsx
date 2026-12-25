'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/site';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/products/', label: 'Products' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#64B37C]/45 bg-gradient-to-b from-white via-[#F9FDF4] to-[#EBF7DC] shadow-[0_8px_28px_-10px_rgba(69,122,76,0.2)]">
      <div className="border-b border-[#457A4C]/25 bg-gradient-to-r from-[#457A4C] via-[#64B37C] to-[#457A4C] px-4 py-1 text-center">
        <a
          href={siteConfig.showcasePortfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white hover:text-[#DCEFC4] sm:text-[11px]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#DCEFC4]" aria-hidden="true" />
          <span>{siteConfig.showcaseCredit}</span>
        </a>
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 text-left"
          onClick={() => setOpen(false)}
        >
          <span
            aria-hidden="true"
            className="gloss-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#457A4C]/50"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
              <circle cx="12" cy="12" r="7" stroke="#FFFFFF" strokeWidth="2" />
              <line x1="12" y1="2" x2="12" y2="8" stroke="#FFFFFF" strokeWidth="2.2" />
              <line x1="7" y1="5" x2="17" y2="5" stroke="#DCEFC4" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-wider text-[#457A4C] sm:text-xl">
              {siteConfig.brandWordmark}
            </span>
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#64B37C]">
              VALVE &amp; FLUID SYSTEMS
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname?.startsWith(item.href.replace(/\/$/, ''));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative font-mono text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                  active ? 'text-[#457A4C]' : 'text-[#457A4C]/65 hover:text-[#457A4C]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-[#457A4C] via-[#64B37C] to-[#93D486]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#quote-form"
            className="gloss-btn-primary hidden items-center gap-1.5 rounded-xl px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider sm:inline-flex"
          >
            <span>Request a Quote</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            className="gloss-btn-secondary inline-flex h-10 w-10 items-center justify-center rounded-xl md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[#64B37C]/25 bg-white/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#64B37C]/25 bg-[#F8FBF4] px-3.5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#457A4C] hover:bg-[#DCEFC4]/60"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#quote-form"
              onClick={() => setOpen(false)}
              className="gloss-btn-primary mt-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <span>Request a Quote</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
