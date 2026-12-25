import type { MetadataRoute } from 'next';
import { products } from '@/data/products';
import { siteConfig } from '@/data/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.domainUrl.replace(/\/$/, '');
  const staticRoutes = ['/', '/products/', '/about/', '/contact/'].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
  const productRoutes = products.map((p) => ({
    url: `${base}/products/${p.slug}/`,
    lastModified: new Date(),
  }));
  return [...staticRoutes, ...productRoutes];
}
