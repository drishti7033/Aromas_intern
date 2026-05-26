import { MetadataRoute } from 'next';
import { brand } from '@/config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/vendor/'],
    },
    sitemap: `${brand.siteUrl}/sitemap.xml`,
  };
}
