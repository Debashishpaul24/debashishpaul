import { Phone, MessageSquare } from 'lucide-react';
import { siteConfig } from '@/data/site';

export function MobileContactBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-[#64B37C]/50 bg-white shadow-[0_-8px_24px_rgba(69,122,76,0.16)] md:hidden"
      role="region"
      aria-label="Quick mobile sales contact"
    >
      <a
        href={siteConfig.contact.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 border-r border-[#64B37C]/30 bg-gradient-to-b from-white to-[#EEF8E2] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-[#457A4C]"
      >
        <MessageSquare className="h-4 w-4 text-[#64B37C]" aria-hidden="true" />
        <span>WhatsApp RFQ</span>
      </a>
      <a
        href={siteConfig.contact.phoneHref}
        className="flex items-center justify-center gap-2 bg-gradient-to-b from-[#93D486] via-[#64B37C] to-[#457A4C] py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
      >
        <Phone className="h-4 w-4 text-white" aria-hidden="true" />
        <span>Call Desk</span>
      </a>
    </div>
  );
}
