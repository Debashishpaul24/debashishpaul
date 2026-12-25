import type { Metadata } from 'next';
import { Barlow_Condensed, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MobileContactBar } from '@/components/MobileContactBar';
import { siteConfig } from '@/data/site';

const condensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-condensed',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.domainUrl),
  title: {
    default: `${siteConfig.companyName} | Industrial Ball Valves, Manifolds & Actuators`,
    template: `%s | ${siteConfig.companyName}`,
  },
  description: `${siteConfig.makesSummary} Request a technical quote for the ${siteConfig.heroProductName} and precision OEM fluid control hardware.`,
  keywords: [
    'three-piece trunnion ball valve',
    'forged manifold blocks',
    'pneumatic valve actuators',
    'SS 316L tube fittings',
    'industrial valve manufacturer',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.companyName,
    url: siteConfig.domainUrl,
    description: siteConfig.makesSummary,
    foundingDate: siteConfig.establishedYear,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'B2B Sales & RFQ Desk',
      telephone: siteConfig.contact.phoneDisplay,
      email: siteConfig.contact.rfqEmail,
    },
  };

  return (
    <html lang="en" className={`${condensed.variable} ${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen font-sans text-[#457A4C] antialiased selection:bg-[#93D486] selection:text-[#457A4C]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <MobileContactBar />
      </body>
    </html>
  );
}
