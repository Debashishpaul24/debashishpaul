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
    default: `${siteConfig.companyName} | 3D Industrial Manufacturing Website Template`,
    template: `%s | ${siteConfig.companyName} Website Template`,
  },
  description: `3D industrial manufacturing & valve configurator website template by Debashish Paul featuring interactive WebGL ball valves, manifolds, actuators & B2B RFQ workflows.`,
  keywords: [
    '3D manufacturing website template',
    'industrial website template Next.js',
    'WebGL CAD product showcase template',
    'three-piece trunnion ball valve',
    'forged manifold blocks',
    'industrial valve manufacturer template',
    'Debashish Paul website templates',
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
    siteName: `${siteConfig.companyName} | 3D Manufacturing Website Template — ${siteConfig.showcaseCredit}`,
    title: `${siteConfig.companyName} | 3D Industrial Manufacturing Website Template`,
    description: `Customizable 3D WebGL industrial manufacturing website template by Debashish Paul with exploded CAD view & B2B RFQ portal.`,
    images: [
      {
        url: 'https://www.debashishpaul.in/assets/apex-forge-showcase.jpg',
        width: 1200,
        height: 740,
        alt: `${siteConfig.companyName} Interactive 3D Valve Website Template`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@debashishpaul24',
    creator: '@debashishpaul24',
    title: `${siteConfig.companyName} | 3D Manufacturing Website Template`,
    description: `Interactive 3D industrial product showcase & B2B RFQ website template built part by part by Debashish Paul.`,
    images: ['https://www.debashishpaul.in/assets/apex-forge-showcase.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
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
      },
      {
        '@type': 'WebSite',
        name: `${siteConfig.companyName} — 3D Industrial Manufacturing Website Template`,
        url: `${siteConfig.domainUrl}/`,
        genre: 'Website Template',
        keywords: '3D Manufacturing Website Template, WebGL Product Showcase Template',
        creator: {
          '@type': 'Person',
          name: 'Debashish Paul',
          url: siteConfig.showcasePortfolioUrl,
        },
      },
    ],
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
