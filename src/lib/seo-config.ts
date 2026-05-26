/**
 * SEO config — all values derive from the central brand config.
 * Import brand values via @/config instead of hardcoding them here.
 */

import { brand } from '@/config';

export const SEO_CONFIG = {
  defaultTitle: brand.seo.title,
  defaultDescription: brand.seo.description,
  siteUrl: brand.siteUrl,
  campus: brand.campus,
  campusLocation: brand.campusLocation,
  phone: brand.phone,
  categories: brand.seo.categories,
  keywords: brand.seo.keywords,
};

export const getRestaurantSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: brand.name,
  alternateName: `${brand.name} ${brand.campus}`,
  image: `${brand.siteUrl}/logo.png`,
  '@id': brand.siteUrl,
  url: brand.siteUrl,
  telephone: brand.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: brand.address.street,
    addressLocality: brand.address.city,
    postalCode: brand.address.pin,
    addressRegion: brand.address.state,
    addressCountry: 'India',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: brand.geo.latitude,
    longitude: brand.geo.longitude,
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '11:00',
      closes: '23:59',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '03:30',
    },
  ],
  servesCuisine: brand.seo.cuisine,
  priceRange: '₹',
  menu: `${brand.siteUrl}/categories`,
  acceptsReservations: 'false',
  hasMenu: {
    '@type': 'Menu',
    name: `${brand.name} Menu`,
    hasMenuSection: brand.seo.categories.map((category) => ({
      '@type': 'MenuSection',
      name: category,
      description: `Delicious ${category} options from ${brand.name}`,
    })),
  },
});
