import Link from 'next/link';
import { siteConfig } from '@/data/site';

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-[#64B37C]/50 bg-gradient-to-b from-white via-[#F5FBF0] to-[#DCEFC4] pb-24 pt-12 shadow-[inset_0_2px_0_#FFFFFF] md:pb-12">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-bold uppercase tracking-wide text-[#457A4C]">
            {siteConfig.companyName}
          </p>
          <p className="mt-2 max-w-md text-sm font-medium text-[#457A4C]/85">
            {siteConfig.makesSummary}
          </p>
          <p className="mt-3 font-mono text-xs font-semibold text-[#457A4C]">
            PLANT: {siteConfig.headquarters}
          </p>
        </div>

        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#64B37C]">
            Navigation
          </p>
          <ul className="mt-3 space-y-2 text-sm font-medium text-[#457A4C]">
            <li>
              <Link href="/" className="hover:text-[#64B37C]">
                Home &amp; Exploded CAD
              </Link>
            </li>
            <li>
              <Link href="/products/" className="hover:text-[#64B37C]">
                Product Catalog
              </Link>
            </li>
            <li>
              <Link href="/about/" className="hover:text-[#64B37C]">
                About &amp; Plant Info
              </Link>
            </li>
            <li>
              <Link href="/contact/" className="hover:text-[#64B37C]">
                Contact &amp; RFQ Desk
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#64B37C]">
            Export &amp; RFQ Desk
          </p>
          <ul className="mt-3 space-y-2 font-mono text-xs font-semibold text-[#457A4C]">
            <li>TEL: {siteConfig.contact.phoneDisplay}</li>
            <li>EMAIL: {siteConfig.contact.rfqEmail}</li>
            <li>HOURS: {siteConfig.contact.exportDeskHours}</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-3 border-t border-[#64B37C]/30 px-4 pt-6 font-mono text-[11px] font-semibold text-[#457A4C]/90 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span>
          &copy; 2026 {siteConfig.companyName} &bull; Engineered &quot;{siteConfig.brandTagline}&quot;
        </span>
        <a
          href={siteConfig.showcasePortfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gloss-badge inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
        >
          {siteConfig.showcaseCredit} &rarr;
        </a>
      </div>
    </footer>
  );
}
