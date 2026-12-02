import React from 'react';
import { buildWhatsAppBookingUrl } from '@/data/property';

export function Footer() {
  return (
    <footer className="bg-[#f5f5f7] text-[#86868b] border-t border-black/[0.08] text-[12px] pt-12 pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Footnote / Shrine Info */}
        <div className="pb-6 border-b border-black/[0.08] space-y-2 text-[11px] leading-relaxed">
          <p>
            Shri Vitthal-Rukmini Darshan Pilgrims Stay • Aarunodya Residency Bhakt Niwas provides 18 dedicated units including Ground Floor (101–104), 1st Floor (201–206), 2nd Floor (301–306), and 3rd Floor (401 room + 402 large group hall).
          </p>
          <p>
            Conveniently located at Nath Chowk, Pandharpur. Free 24-hour hot water, split A/C, packaged drinking water bottles, and elevator lift access.
          </p>
        </div>

        {/* Directory Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="text-[12px] font-semibold text-[#1d1d1f] mb-3">Room Categories</h4>
            <ul className="space-y-2">
              <li>
                <a href="#suites" className="hover:text-[#1d1d1f] transition-colors">
                  Deluxe A/C Rooms (₹1,800)
                </a>
              </li>
              <li>
                <a href="#suites" className="hover:text-[#1d1d1f] transition-colors">
                  Comfort Non-A/C Rooms (₹1,200)
                </a>
              </li>
              <li>
                <a href="#suites" className="hover:text-[#1d1d1f] transition-colors">
                  Family 4-Bed A/C Suite (₹2,800)
                </a>
              </li>
              <li>
                <a href="#suites" className="hover:text-[#1d1d1f] transition-colors">
                  3rd Floor Group Hall #402 (₹5,500)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold text-[#1d1d1f] mb-3">Floor Layout (18 Units)</h4>
            <ul className="space-y-2 text-[#86868b]">
              <li>Ground Floor: Rooms 101, 102, 103, 104</li>
              <li>1st Floor: Rooms 201, 202, 203, 204, 205, 206</li>
              <li>2nd Floor: Rooms 301, 302, 303, 304, 305, 306</li>
              <li>3rd Floor: Room 401 &amp; Large Hall 402</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold text-[#1d1d1f] mb-3">Devotee Information</h4>
            <ul className="space-y-2">
              <li>
                <a href="#darshan" className="hover:text-[#1d1d1f] transition-colors">
                  Mandir Aarti &amp; Darshan Guide
                </a>
              </li>
              <li>
                <a href="#gallery" className="hover:text-[#1d1d1f] transition-colors">
                  Building &amp; Room Photos
                </a>
              </li>
              <li>
                <span className="text-[#1d1d1f]">Check-in: 12:00 PM</span>
              </li>
              <li>
                <span className="text-[#1d1d1f]">Check-out: 11:00 AM</span>
              </li>
              <li>
                <a
                  href={buildWhatsAppBookingUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-medium hover:underline"
                >
                  Book via WhatsApp &gt;
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold text-[#1d1d1f] mb-3">Direct Contact &amp; Address</h4>
            <p className="leading-relaxed text-[#1d1d1f]">
              <strong>Appasaheb Malve</strong>
            </p>
            <p className="mt-1">
              1563 Ghongade Galli, Nath Chowk, Pandharpur, Maharashtra - 413304
            </p>
            <div className="mt-2 space-y-1 font-mono text-xs">
              <p><a href="tel:8530000820" className="text-[#1d1d1f] hover:text-[#0071e3] transition-colors">📞 8530000820</a></p>
              <p><a href="tel:9822298822" className="text-[#1d1d1f] hover:text-[#0071e3] transition-colors">📞 9822298822</a></p>
              <p><a href="tel:9172464746" className="text-[#1d1d1f] hover:text-[#0071e3] transition-colors">📞 9172464746</a></p>
            </div>
          </div>
        </div>

        {/* Legal & Copyright */}
        <div className="pt-6 border-t border-black/[0.08] flex flex-col md:flex-row items-center justify-between text-[11px] text-[#86868b] gap-3">
          <p>
            © 2026 Aarunodya Residency Bhakt Niwas, Pandharpur. All rights reserved.
          </p>
          <div className="flex items-center space-x-6">
            <span>Lord Vitthal Devotee Stay</span>
            <span>Direct WhatsApp Booking</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
