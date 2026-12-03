import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FloatingContactPill } from "@/components/common/FloatingContactPill";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://aarunodya-residency.devtushar.uk";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#1d1d1f",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Aarunodya Residency Bhakt Niwas, Pandharpur | Rooms Near Vitthal Mandir",
    template: "%s | Aarunodya Residency Pandharpur",
  },
  description:
    "Stay at Aarunodya Residency Bhakt Niwas, Nath Chowk, Pandharpur — 5 mins walk to Shri Vitthal-Rukmini Mandir. Deluxe A/C (₹1,800), Non-A/C (₹1,200), Family Suite (₹2,800) & Group Hall #402 (₹5,500) with lift & 24/7 hot water. Book on WhatsApp: 8530000820.",
  keywords: [
    "Aarunodya Residency",
    "Aarunodya Residency Pandharpur",
    "Bhakt Niwas Pandharpur",
    "Pandharpur lodge near Vitthal Mandir",
    "rooms near Vitthal Rukmini Temple Pandharpur",
    "hotels in Pandharpur near temple",
    "Pandharpur room booking WhatsApp",
    "AC rooms in Pandharpur",
    "Group Hall Pandharpur Dindi",
    "Nath Chowk Pandharpur Bhakt Niwas",
    "Appasaheb Malve Pandharpur",
    "Wari stay Pandharpur",
  ],
  authors: [{ name: "Aarunodya Residency Bhakt Niwas" }],
  creator: "Aarunodya Residency Bhakt Niwas",
  publisher: "Aarunodya Residency Bhakt Niwas",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Aarunodya Residency Bhakt Niwas",
    title: "Aarunodya Residency Bhakt Niwas, Pandharpur | Near Shri Vitthal Mandir",
    description:
      "Clean Deluxe A/C, Comfort Non-A/C, Family Suites & 3rd Floor Group Hall (#402) at Nath Chowk, Pandharpur — 5 mins walk to Vitthal Mandir. Elevator, 24/7 hot water. Instant WhatsApp booking.",
    images: [
      {
        url: "/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png",
        width: 1200,
        height: 630,
        alt: "Aarunodya Residency Bhakt Niwas Deluxe A/C Room in Pandharpur",
      },
      {
        url: "/images/property/aarunodya-building-facade-exterior.png",
        width: 1200,
        height: 630,
        alt: "Aarunodya Residency Building Exterior at Nath Chowk Pandharpur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aarunodya Residency Bhakt Niwas | Pandharpur",
    description:
      "Deluxe A/C, Non-A/C & Group Hall 5 mins walk from Shri Vitthal-Rukmini Mandir. Direct WhatsApp booking: 8530000820.",
    images: ["/images/rooms/deluxe-ac/deluxe-ac-room-king-bed-balcony.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Aarunodya Residency",
  },
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg",
  },
  verification: {
    google: "FHiqyK8GH25nnYzvv6uMI697n8qxBJwH6OATvw-i3SM",
  },
  other: {
    "geo.region": "IN-MH",
    "geo.placename": "Pandharpur, Maharashtra",
    "geo.position": "17.6792;75.3315",
    ICBM: "17.6792, 75.3315",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col pb-16 md:pb-0">
        {children}
        <FloatingContactPill />
        <MobileTabBar />
      </body>
    </html>
  );
}
