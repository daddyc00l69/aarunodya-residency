import type { MetadataRoute } from 'next';

const BASE_URL = 'https://aarunodya-residency.devtushar.uk';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
      images: [
        `${BASE_URL}/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png`,
        `${BASE_URL}/images/property/aarunodya-building-facade-exterior.png`,
        `${BASE_URL}/images/property/amenity-elevator-lift-interior-logo.png`,
        `${BASE_URL}/images/rooms/comfort-non-ac/comfort-room-twin-double-beds.png`,
        `${BASE_URL}/images/rooms/family-suite/family-suite-multi-bed-overview.png`,
        `${BASE_URL}/images/rooms/hall-402/hall-402-bhakt-niwas-group-hall.png`,
        `${BASE_URL}/images/views/view-pandharpur-mandir-night-illuminated.png`,
      ],
    },
  ];
}
