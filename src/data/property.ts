export interface RoomImage {
  url: string;
  alt: string;
}

export interface RoomCategory {
  id: string;
  name: string;
  slug: string;
  priceDisplay: string;
  extraGuestNote: string;
  shortDescription: string;
  fullDescription: string;
  maxOccupancy: number;
  bedConfig: string;
  roomSizeSqFt: number;
  floorInfo: string;
  amenities: string[];
  features: string[];
  images: RoomImage[];
}

export const WHATSAPP_NUMBER = '918530000820';

export function buildWhatsAppBookingUrl(customMessage?: string): string {
  const defaultMsg =
    '🙏 Namaskar Appasaheb ji, I am inquiring about room availability and booking at Aarunodya Residency Bhakt Niwas, Pandharpur.';
  const text = encodeURIComponent(customMessage || defaultMsg);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export const PROPERTY_INFO = {
  name: 'Aarunodya Residency',
  fullName: 'Aarunodya Residency Bhakt Niwas',
  locationShort: 'Nath Chowk, Pandharpur',
  address: '1563 Ghongade Galli, Nath Chowk, Pandharpur, Maharashtra - 413304',
  hostName: 'Appasaheb Malve',
  phones: ['8530000820', '9822298822', '9172464746'],
  checkInTime: '12:00 PM',
  checkOutTime: '11:00 AM',
  mapsUrl: 'https://maps.google.com/?q=1563+Ghongade+Galli+Nath+Chowk+Pandharpur+Maharashtra+413304',
};

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'rt-deluxe-ac',
    name: 'Deluxe A/C Room',
    slug: 'deluxe-ac-room',
    priceDisplay: '₹1,800',
    extraGuestNote: 'Extra mattress ₹300/night',
    shortDescription:
      'Modern air-conditioned room with king/queen bed, private western bathroom, and 24/7 hot water.',
    fullDescription:
      'Perfect for pilgrims and couples seeking a restful, cool stay after Darshan. Features high-efficiency split AC, comfortable spring mattress, LED TV, private attached western bathroom with instant geyser, and daily housekeeping.',
    maxOccupancy: 3,
    bedConfig: '1 King Bed + Extra Mattress on request',
    roomSizeSqFt: 220,
    floorInfo: 'Available on Ground (101–102), 1st (201–203) & 2nd Floor (301–303)',
    amenities: [
      'Split Air Conditioner',
      '24-Hour Hot Water Geyser',
      'LED TV with Channels',
      'Attached Western Toilet',
      'Clean Linens & Towels',
      'Free High-Speed Wi-Fi',
    ],
    features: ['220 sq. ft.', 'Split AC', 'King Bed', 'Attached Geyser'],
    images: [
      {
        url: '/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png',
        alt: 'Deluxe AC Room King Bed with Balcony Access',
      },
      {
        url: '/images/rooms/deluxe-ac/deluxe-ac-room-interior-door-view.png',
        alt: 'Deluxe AC Room Interior with Split AC & Teak Wood Doors',
      },
      {
        url: '/images/rooms/deluxe-ac/corridor-room-202-deluxe-entrance.png',
        alt: 'Room 202 Deluxe AC Corridor & Entrance Balcony',
      },
      {
        url: '/images/rooms/deluxe-ac/bathroom-attached-western-shower.png',
        alt: 'Deluxe AC Attached Bathroom with Western Toilet & Hot Shower',
      },
      {
        url: '/images/rooms/deluxe-ac/view-mandir-shikhara-daytime-window.png',
        alt: 'Window View of Shri Vitthal Mandir Shikhara',
      },
    ],
  },
  {
    id: 'rt-comfort-non-ac',
    name: 'Comfort Non-A/C Room',
    slug: 'comfort-non-ac-room',
    priceDisplay: '₹1,200',
    extraGuestNote: 'Extra mattress ₹250/night',
    shortDescription:
      'Well-ventilated comfortable room with ceiling fan, clean attached bathroom, and 24/7 hot water.',
    fullDescription:
      'Affordable, clean, and peaceful accommodation designed for devotees. Equipped with a high-speed ceiling fan, comfortable bed, clean cotton linens, attached bathroom with hot water, and quiet ventilation.',
    maxOccupancy: 3,
    bedConfig: '1 Queen / Twin Double Beds',
    roomSizeSqFt: 190,
    floorInfo: 'Available on Ground (103–104), 1st (204–205) & 2nd Floor (304–305)',
    amenities: [
      'High-Speed Ceiling Fan',
      '24-Hour Hot Water Supply',
      'Attached Bathroom',
      'Clean Linens & Pillows',
      'Power Backup for Lights & Fans',
      'Free Wi-Fi',
    ],
    features: ['190 sq. ft.', 'Natural Ventilation', 'Clean Linens', 'Affordable'],
    images: [
      {
        url: '/images/rooms/comfort-non-ac/comfort-room-twin-double-beds.png',
        alt: 'Comfort Non-AC Room with Comfortable Beds and High Speed Ceiling Fan',
      },
      {
        url: '/images/rooms/comfort-non-ac/deluxe-ac-room-interior-door-view.png',
        alt: 'Comfort Non-AC Room Clean Interior',
      },
      {
        url: '/images/rooms/comfort-non-ac/bathroom-attached-western-shower.png',
        alt: 'Attached Bathroom with Western Toilet & 24/7 Hot Water',
      },
    ],
  },
  {
    id: 'rt-family-ac-suite',
    name: 'Family 4-Bed A/C Suite',
    slug: 'family-4-bed-ac-suite',
    priceDisplay: '₹2,800',
    extraGuestNote: 'Extra mattress ₹300/night',
    shortDescription:
      'Spacious family suite with multiple beds, powerful split AC, and large attached bathroom.',
    fullDescription:
      'Designed specially for families traveling together for Pandharpur Wari and Darshan. Offers spacious multiple beds, wardrobe, split AC, cove lighting, and a large attached bathroom with 24/7 hot water.',
    maxOccupancy: 6,
    bedConfig: '2–3 Double Beds for Family Groups',
    roomSizeSqFt: 360,
    floorInfo: 'Available on 1st Floor (Room 206), 2nd Floor (Room 306) & 3rd Floor (Room 401)',
    amenities: [
      'Split Air Conditioner',
      'Multi-Bed Family Layout',
      'Spacious Wardrobe & Seating',
      'Instant Hot Water Geyser',
      'Smart TV & Free Wi-Fi',
      'Packaged Drinking Water',
    ],
    features: ['360 sq. ft.', 'Family Suite', 'Multi-Bed', 'Split AC'],
    images: [
      {
        url: '/images/rooms/family-suite/family-suite-multi-bed-overview.png',
        alt: 'Family 4-Bed AC Suite Multi-Bed Overview for Devotee Families',
      },
      {
        url: '/images/rooms/family-suite/family-suite-3bed-spacious-view.png',
        alt: 'Spacious Multi-Bed Layout with Powerful Split AC',
      },
      {
        url: '/images/rooms/family-suite/family-suite-botanical-art-beds.png',
        alt: 'Family Suite Premium Bedding and Decor',
      },
      {
        url: '/images/rooms/family-suite/family-suite-cove-lighting-ac.png',
        alt: 'False Ceiling Cove Lighting and Cooling in Family Suite',
      },
      {
        url: '/images/rooms/family-suite/family-suite-entrance-bathroom-door.png',
        alt: 'Family Suite Entrance and Attached Bathroom Door',
      },
      {
        url: '/images/rooms/family-suite/bathroom-attached-western-shower.png',
        alt: 'Spacious Attached Bathroom with Western Commode & Hot Shower',
      },
    ],
  },
  {
    id: 'rt-bhakt-niwas-hall-402',
    name: '3rd Floor Bhakt Niwas Hall (Room 402)',
    slug: 'bhakt-niwas-hall-room-402',
    priceDisplay: '₹5,500',
    extraGuestNote: 'Up to 15–20 Devotees / Dindi Mandal',
    shortDescription:
      'Spacious 3rd-floor private hall (Room 402) for bhajan mandals, dindi groups, and large pilgrim families.',
    fullDescription:
      'A dedicated, massive 3rd-floor hall (Room 402) accommodating 15–20 devotees with comfortable bedding/mattresses, multiple clean washrooms, ceiling fans, storage space, and direct terrace access with temple town views.',
    maxOccupancy: 20,
    bedConfig: 'Group Hall with 10–15 Mattresses & Bedding',
    roomSizeSqFt: 850,
    floorInfo: '3rd Floor Private Group Hall (Room 402) with Lift Access',
    amenities: [
      'Entire 3rd Floor Private Hall',
      'Multiple Attached Washrooms',
      '24/7 Hot Water Facility',
      'High-Speed Ceiling Fans',
      'Direct Terrace Access',
      'Packaged Drinking Water Provided',
    ],
    features: ['850 sq. ft.', 'Private Hall', 'Up to 20 Devotees', 'Lift Access'],
    images: [
      {
        url: '/images/rooms/hall-402/hall-402-bhakt-niwas-group-hall.png',
        alt: 'Spacious 3rd Floor Bhakt Niwas Group Hall (Room 402) for 15-20 Devotees',
      },
      {
        url: '/images/rooms/hall-402/view-terrace-balcony-panoramic.png',
        alt: 'Direct Terrace Access with Panoramic Pandharpur Town View',
      },
      {
        url: '/images/rooms/hall-402/bathroom-attached-western-shower.png',
        alt: 'Multiple Attached Washrooms & Baths for Hall Devotees',
      },
    ],
  },
];
