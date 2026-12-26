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
    '3D WebGL CAD valve configurator',
  ],
  authors: [{ name: 'Debashish Paul', url: siteConfig.showcasePortfolioUrl }],
  alternates: {
    canonical: `${siteConfig.domainUrl}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: `${siteConfig.domainUrl}/`,
    siteName: `${siteConfig.companyName} | ${siteConfig.showcaseCredit}`,
    title: `${siteConfig.companyName} | Industrial Ball Valves, Manifolds & Actuators`,
    description: `${siteConfig.makesSummary} Interactive 3D CAD exploded inspection & B2B RFQ desk.`,
    images: [
      {
        url: 'https://www.debashishpaul.in/assets/apex-forge-showcase.jpg',
        width: 1200,
        height: 740,
        alt: `${siteConfig.companyName} Interactive 3D Valve Studio Showcase`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@debashishpaul24',
    creator: '@debashishpaul24',
    title: `${siteConfig.companyName} | 3D Industrial Valve Studio`,
    description: `${siteConfig.makesSummary} Built part by part with interactive 3D exploded view & RFQ desk.`,
    images: ['https://www.debashishpaul.in/assets/apex-forge-showcase.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.companyName,
    url: `${siteConfig.domainUrl}/`,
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
      <head>
        {/* Google Analytics (gtag.js) */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-RQEHBYXQBG" />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-RQEHBYXQBG');`,
          }}
        />
        {/* Google AdSense Verification */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7262942360995761"
          crossOrigin="anonymous"
        />
      </head>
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
