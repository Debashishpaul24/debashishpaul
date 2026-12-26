import type { Metadata } from 'next';
import { Phone, MessageSquare, Mail } from 'lucide-react';
import { siteConfig } from '@/data/site';
import { QuoteForm } from '@/components/QuoteForm';

export const metadata: Metadata = {
  title: 'Contact & B2B Quote Desk',
  description: `Submit valve, manifold, and actuator RFQ specifications directly to ${siteConfig.companyName}.`,
  alternates: {
    canonical: `${siteConfig.domainUrl}/contact/`,
  },
};

export default function ContactPage() {
  return (
    <section className="studio-quote-band py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#64B37C]">
            DIRECT SALES &amp; EXPORT DESK
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-tight text-[#457A4C] sm:text-5xl">
            Request Technical &amp; Bulk Quotes
          </h1>
          <p className="mt-4 text-sm font-medium leading-relaxed text-[#457A4C]/85">
            Serving {siteConfig.targetBuyers.join(', ')}. Share valve sizing, metallurgy codes, and
            destination requirements for a structured quotation.
          </p>

          <div className="mt-6 space-y-3">
            <a
              href={siteConfig.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gloss-card flex items-center gap-3 rounded-2xl p-4 hover:-translate-y-0.5"
            >
              <span className="gloss-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-[#64B37C]">
                  WhatsApp Sales Line
                </span>
                <span className="font-mono text-xs font-bold text-[#457A4C]">
                  {siteConfig.contact.phoneDisplay}
                </span>
              </div>
            </a>

            <a
              href={siteConfig.contact.phoneHref}
              className="gloss-card flex items-center gap-3 rounded-2xl p-4 hover:-translate-y-0.5"
            >
              <span className="gloss-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-[#64B37C]">
                  Direct Plant Desk Phone
                </span>
                <span className="font-mono text-xs font-bold text-[#457A4C]">
                  {siteConfig.contact.phoneDisplay}
                </span>
              </div>
            </a>

            <div className="gloss-card flex items-center gap-3 rounded-2xl p-4">
              <span className="gloss-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block font-mono text-[10px] font-bold uppercase text-[#64B37C]">
                  Commercial RFQ Email
                </span>
                <span className="font-mono text-xs font-bold text-[#457A4C]">
                  {siteConfig.contact.rfqEmail}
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
  );
}
