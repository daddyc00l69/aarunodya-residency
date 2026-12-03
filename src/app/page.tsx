import React from 'react';
import { Phone, MessageCircle, MapPin } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AvailabilityBar } from '@/components/booking/AvailabilityBar';
import { RoomShowcaseGrid } from '@/components/rooms/RoomShowcaseGrid';
import { DarshanGuide } from '@/components/pilgrimage/DarshanGuide';
import { DevoteeReviews } from '@/components/common/DevoteeReviews';
import { buildWhatsAppBookingUrl, PROPERTY_INFO, ROOM_CATEGORIES } from '@/data/property';
import { getReviewsAndStats } from '@/lib/reviews-db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const BASE_URL = 'https://aarunodya-residency.devtushar.uk';

export default async function HomePage() {
  const heroWhatsAppUrl = buildWhatsAppBookingUrl(
    '🙏 Namaskar Appasaheb ji, I would like to inquire and book a room at Aarunodya Residency Bhakt Niwas, Pandharpur.'
  );

  let initialReviewsData;
  try {
    initialReviewsData = await getReviewsAndStats();
  } catch (err) {
    console.error('Failed to load initial reviews from DB:', err);
    initialReviewsData = {
      averageRating: 5.0,
      totalCount: 0,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      reviews: [],
    };
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: PROPERTY_INFO.fullName,
    alternateName: 'Aarunodya Residency Pandharpur',
    description:
      'Bhakt Niwas in Pandharpur located at Nath Chowk, 5 minutes walk to Shri Vitthal-Rukmini Mandir. Offering Deluxe A/C rooms, Comfort Non-A/C rooms, Family 4-Bed A/C Suites, and 3rd Floor Group Hall #402 with elevator lift and 24/7 hot water.',
    url: BASE_URL,
    telephone: '+91-8530000820',
    priceRange: '₹1,200 - ₹5,500',
    checkinTime: '12:00',
    checkoutTime: '11:00',
    numberOfRooms: 18,
    image: [
      `${BASE_URL}/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png`,
      `${BASE_URL}/images/property/aarunodya-building-facade-exterior.png`,
      `${BASE_URL}/images/rooms/family-suite/family-suite-multi-bed-overview.png`,
      `${BASE_URL}/images/rooms/hall-402/hall-402-bhakt-niwas-group-hall.png`,
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1563 Ghongade Galli, Nath Chowk',
      addressLocality: 'Pandharpur',
      addressRegion: 'Maharashtra',
      postalCode: '413304',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 17.6792,
      longitude: 75.3315,
    },
    amenityFeature: [
      { '@type': 'LocationFeatureSpecification', name: '24/7 Hot Water', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Elevator / Lift', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Split Air Conditioning', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Free Wi-Fi', value: true },
      { '@type': 'LocationFeatureSpecification', name: 'Attached Western Bathroom', value: true },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Room & Hall Tariffs',
      itemListElement: ROOM_CATEGORIES.map((room) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'HotelRoom',
          name: room.name,
          description: room.shortDescription,
        },
        priceCurrency: 'INR',
        price: room.priceDisplay.replace(/[^\d]/g, ''),
      })),
    },
    ...(initialReviewsData.totalCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: initialReviewsData.averageRating.toFixed(1),
            reviewCount: initialReviewsData.totalCount,
            bestRating: '5',
            worstRating: '1',
          },
          review: initialReviewsData.reviews.slice(0, 6).map((rev) => ({
            '@type': 'Review',
            author: {
              '@type': 'Person',
              name: rev.name,
            },
            datePublished: rev.createdAt.split('T')[0],
            reviewBody: rev.review,
            reviewRating: {
              '@type': 'Rating',
              ratingValue: String(rev.rating),
              bestRating: '5',
              worstRating: '1',
            },
          })),
        }
      : {}),
  };

  return (
    <div id="top" className="min-h-screen bg-white text-[#1d1d1f] flex flex-col font-sans selection:bg-[#0071e3] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <Navbar />

      {/* HERO SECTION - APPLE CLEAN */}
      <section className="relative pt-24 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-6 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#f5f5f7] border border-black/[0.06] text-xs font-semibold text-[#1d1d1f]">
            <span>🙏 जय हरी विठ्ठल</span>
            <span className="text-[#86868b]">• Nath Chowk, Pandharpur</span>
          </div>

          <h1 className="text-4xl sm:text-7xl lg:text-8xl font-semibold tracking-tight text-[#1d1d1f] leading-[1.08]">
            Aarunodya Residency.
          </h1>

          <p className="text-base sm:text-2xl text-[#86868b] font-normal max-w-2xl mx-auto leading-relaxed">
            Bhakt Niwas in Pandharpur. Deluxe A/C &amp; Non-A/C rooms, and a spacious 3rd-floor group hall.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 bg-[#25D366] hover:bg-[#1fb857] text-white px-6 py-2.5 rounded-full font-semibold transition-all shadow-sm active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book on WhatsApp</span>
            </a>
            <a
              href="tel:8530000820"
              className="inline-flex items-center space-x-2 text-[#1d1d1f] bg-[#f5f5f7] hover:bg-stone-200 px-5 py-2.5 rounded-full font-medium transition-colors active:scale-95"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Call: 8530000820</span>
            </a>
          </div>

          <p className="text-xs text-[#86868b] pt-1">
            Managed by: <strong>Appasaheb Malve</strong> •{' '}
            <a href="tel:8530000820" className="hover:text-[#0071e3] transition-colors">8530000820</a> /{' '}
            <a href="tel:9822298822" className="hover:text-[#0071e3] transition-colors">9822298822</a> /{' '}
            <a href="tel:9172464746" className="hover:text-[#0071e3] transition-colors">9172464746</a>
          </p>
        </div>

        {/* Hero Image Container */}
        <div className="max-w-5xl mx-auto mt-8 sm:mt-10 rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.08)] border border-black/[0.06] relative h-[260px] sm:h-[480px]">
          <img
            src="/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png"
            alt="Aarunodya Residency Bhakt Niwas Deluxe AC Room"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white text-left">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold opacity-90">1563 Ghongade Galli, Nath Chowk</span>
              <span className="block text-xl font-semibold">Walking distance to Shri Vitthal-Rukmini Mandir</span>
            </div>
            <div className="text-xs opacity-90 hidden sm:block font-medium">
              18 Total Units • Lift Access
            </div>
          </div>
        </div>

        {/* Floating Quick WhatsApp Booking Bar */}
        <div className="relative -mt-8 max-w-4xl mx-auto z-20 px-2">
          <AvailabilityBar />
        </div>
      </section>

      {/* FLOOR-BY-FLOOR REAL INVENTORY BREAKDOWN (APPLE BENTO) */}
      <section id="floors" className="py-20 bg-[#f5f5f7] border-y border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <p className="text-xs font-semibold text-[#86868b] uppercase tracking-wider">
              Building Layout
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
              18 Rooms &amp; Halls across 4 Floors.
            </h2>
            <p className="text-sm text-[#86868b]">
              Ground floor convenience for senior devotees to the expansive 3rd-floor group hall.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Ground Floor */}
            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#86868b]">Ground Floor</span>
                <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-semibold">4 Rooms</span>
              </div>
              <h3 className="text-xl font-semibold text-[#1d1d1f]">Rooms 101 – 104</h3>
              <p className="text-xs text-[#86868b] leading-relaxed">
                Rooms 101, 102, 103, 104. Ideal for senior citizens and easy ramp access without climbing.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[11px] text-[#1d1d1f]">
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">101 AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">102 AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">103 Non-AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">104 Non-AC</span>
              </div>
            </div>

            {/* 1st Floor */}
            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#86868b]">1st Floor</span>
                <span className="text-xs bg-blue-50 text-[#0071e3] px-2.5 py-0.5 rounded-full font-semibold">6 Rooms</span>
              </div>
              <h3 className="text-xl font-semibold text-[#1d1d1f]">Rooms 201 – 206</h3>
              <p className="text-xs text-[#86868b] leading-relaxed">
                Rooms 201, 202, 203, 204, 205, 206. Deluxe A/C, Non-A/C, and large family suites.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[11px] text-[#1d1d1f]">
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">201-203 AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">204-205 Non-AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">206 Family</span>
              </div>
            </div>

            {/* 2nd Floor */}
            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#86868b]">2nd Floor</span>
                <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-0.5 rounded-full font-semibold">6 Rooms</span>
              </div>
              <h3 className="text-xl font-semibold text-[#1d1d1f]">Rooms 301 – 306</h3>
              <p className="text-xs text-[#86868b] leading-relaxed">
                Rooms 301, 302, 303, 304, 305, 306. Quiet upper-level rooms with lift access.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[11px] text-[#1d1d1f]">
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">301-303 AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">304-305 Non-AC</span>
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">306 Family</span>
              </div>
            </div>

            {/* 3rd Floor */}
            <div className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#86868b]">3rd Floor</span>
                <span className="text-xs bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full font-semibold">1 Room + 1 Hall</span>
              </div>
              <h3 className="text-xl font-semibold text-[#1d1d1f]">Room 401 &amp; Hall 402</h3>
              <p className="text-xs text-[#86868b] leading-relaxed">
                Room 401 plus Room 402: 1 massive group hall for up to 15–20 devotees with multiple baths.
              </p>
              <div className="pt-2 flex flex-wrap gap-1.5 text-[11px] text-[#1d1d1f]">
                <span className="bg-[#f5f5f7] px-2 py-0.5 rounded-md font-mono">401 Suite</span>
                <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-mono font-semibold">402 Large Hall</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROOM CATEGORIES & RATES (WITH PHOTO MODAL + WHATSAPP BOOKING) */}
      <section id="suites" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-2">
            <p className="text-xs font-semibold text-[#86868b] uppercase tracking-wider">
              Accommodations &amp; Tariff
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
              Comfortable devotee stays.
            </h2>
            <p className="text-base text-[#86868b]">
              Every room features clean western attached bathrooms, 24-hour hot water, and lift service. Tap any room to view all photos or book instantly on WhatsApp.
            </p>
          </div>

          <RoomShowcaseGrid />
        </div>
      </section>

      {/* REAL PROPERTY GALLERY (PHOTO PROOF) */}
      <section id="gallery" className="py-20 bg-white border-t border-black/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <p className="text-xs font-semibold text-[#86868b] uppercase tracking-wider">
              Premises &amp; Facilities
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#1d1d1f]">
              Modern, Clean &amp; Devotional.
            </h2>
            <p className="text-sm text-[#86868b]">
              Take a visual tour of our newly built lodge, elevator access, clean washrooms, and spacious corridors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/property/aarunodya-building-facade-exterior.png"
                  alt="Aarunodya Residency Exterior Facade"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">Building Facade &amp; Entrance</h4>
                <p className="text-xs text-[#86868b]">Conveniently located at 1563 Ghongade Galli, Nath Chowk.</p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/property/amenity-elevator-lift-interior-logo.png"
                  alt="Benchmark Elevator with Arunodya Logo"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">Modern High-Speed Elevator</h4>
                <p className="text-xs text-[#86868b]">Serving Ground, 1st, 2nd, and 3rd floors for senior devotees.</p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/rooms/hall-402/hall-402-bhakt-niwas-group-hall.png"
                  alt="Room 402 Large Group Hall"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">3rd Floor Bhakt Niwas Hall</h4>
                <p className="text-xs text-[#86868b]">Accommodates 15 to 20 devotees for family bhajans &amp; yatra groups.</p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/rooms/deluxe-ac/bathroom-attached-western-shower.png"
                  alt="Clean Attached Bathroom with Western Toilet"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">Attached Western Bathrooms</h4>
                <p className="text-xs text-[#86868b]">Equipped with 24/7 hot water shower, health faucet, and clean tiles.</p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/property/corridor-first-floor-ac-units.png"
                  alt="Well-Ventilated Corridors"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">Spacious, Airy Corridors</h4>
                <p className="text-xs text-[#86868b]">Wide corridors with natural breeze and premium wooden-style flooring.</p>
              </div>
            </div>

            <div className="rounded-3xl overflow-hidden border border-black/[0.06] bg-[#f5f5f7] flex flex-col shadow-sm">
              <div className="h-60 overflow-hidden">
                <img
                  src="/images/views/view-terrace-balcony-panoramic.png"
                  alt="Open Terrace and Balcony View"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 space-y-1">
                <h4 className="font-semibold text-sm text-[#1d1d1f]">Open Terrace Town Views</h4>
                <p className="text-xs text-[#86868b]">Stainless steel &amp; glass railings overlooking Pandharpur holy town.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEVOTEE AMENITIES */}
      <section id="amenities" className="py-20 bg-[#f5f5f7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f]">
              Devotee Facilities
            </h2>
            <p className="text-sm text-[#86868b]">
              Everything you need for a restful, devotional pilgrimage in Pandharpur.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { title: '24/7 Hot Water', desc: 'Solar & instant geyser water in all rooms' },
              { title: 'Elevator / Lift', desc: 'Easy access to 1st, 2nd, and 3rd floors' },
              { title: 'Drinking Water Bottles', desc: 'Complimentary sealed water bottles provided' },
              { title: 'Near Temple', desc: '5-minute walking distance to Vitthal Mandir' },
              { title: 'Free High-Speed Wi-Fi', desc: 'Reliable Wi-Fi coverage on every floor' },
              { title: 'Check-In / Out', desc: '12:00 PM Check-In • 11:00 AM Check-Out' },
              { title: '24/7 Reception & CCTV', desc: 'Safe & peaceful stay for families & seniors' },
              { title: 'Parking Assistance', desc: 'Safe parking guidance near Nath Chowk' },
            ].map((f, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-black/[0.06] space-y-1">
                <span className="block font-semibold text-sm text-[#1d1d1f]">{f.title}</span>
                <span className="text-xs text-[#86868b]">{f.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PANDHARPUR PILGRIMAGE & DARSHAN GUIDE */}
      <DarshanGuide />

      {/* DEVOTEE REVIEWS & TESTIMONIALS */}
      <DevoteeReviews initialData={initialReviewsData} />

      {/* CONTACT & LOCATION CARD */}
      <section id="contact" className="py-20 bg-white border-t border-black/[0.06]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1d1d1f]">
            Direct Bookings &amp; Inquiries
          </h2>
          <p className="text-sm text-[#86868b] leading-relaxed">
            For instant room booking, group bookings, dindi mandals, or tariffs, message or call host <strong>{PROPERTY_INFO.hostName}</strong> directly.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#1fb857] text-white px-6 py-3 rounded-full text-xs font-semibold tracking-tight flex items-center space-x-2 transition-all active:scale-95 shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book Now on WhatsApp</span>
            </a>
            <a
              href="tel:8530000820"
              className="bg-[#1d1d1f] hover:bg-[#333336] text-white px-5 py-3 rounded-full text-xs font-medium tracking-tight flex items-center space-x-2 transition-all active:scale-95 shadow-sm"
            >
              <Phone className="w-4 h-4 text-emerald-400" />
              <span>Call 8530000820</span>
            </a>
            <a
              href="tel:9822298822"
              className="bg-[#0071e3] hover:bg-[#0077ed] text-white px-5 py-3 rounded-full text-xs font-medium tracking-tight flex items-center space-x-2 transition-all active:scale-95 shadow-sm"
            >
              <Phone className="w-4 h-4 text-white" />
              <span>Call 9822298822</span>
            </a>
            <a
              href="tel:9172464746"
              className="bg-[#f5f5f7] hover:bg-stone-200 text-[#1d1d1f] px-5 py-3 rounded-full text-xs font-medium tracking-tight flex items-center space-x-2 transition-all border border-black/[0.06] active:scale-95"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>Call 9172464746</span>
            </a>
          </div>

          <div className="pt-2 flex flex-col items-center space-y-2">
            <p className="text-xs text-[#86868b]">
              📍 {PROPERTY_INFO.address}
            </p>
            <a
              href={PROPERTY_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-[#0071e3] hover:underline"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Open Location in Google Maps</span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
