'use client';

import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { getOffsetDateString, formatDisplayDate } from '@/lib/utils/dates';
import { buildWhatsAppBookingUrl } from '@/data/property';

interface AvailabilityBarProps {
  compact?: boolean;
}

export function AvailabilityBar({ compact = false }: AvailabilityBarProps) {
  const [checkIn, setCheckIn] = useState(getOffsetDateString(0));
  const [checkOut, setCheckOut] = useState(getOffsetDateString(1));
  const [guestLabel, setGuestLabel] = useState('2 Devotees (Deluxe / Non-AC Room)');

  const handleWhatsAppBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkIn >= checkOut) {
      alert('Check-out date must be after check-in date.');
      return;
    }

    const msg =
      `🙏 Namaskar Appasaheb ji, I would like to book a room at *Aarunodya Residency Bhakt Niwas, Pandharpur*.\n\n` +
      `• *Check-In:* ${formatDisplayDate(checkIn)} (12:00 PM)\n` +
      `• *Check-Out:* ${formatDisplayDate(checkOut)} (11:00 AM)\n` +
      `• *Guests / Room:* ${guestLabel}\n\n` +
      `Please confirm availability and booking details.`;

    window.open(buildWhatsAppBookingUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <form
      onSubmit={handleWhatsAppBooking}
      className={`w-full bg-white/95 backdrop-blur-xl border border-black/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.08)] rounded-3xl p-3 sm:p-2 text-[#1d1d1f] ${
        compact ? 'max-w-3xl' : 'max-w-4xl'
      } mx-auto transition-all`}
    >
      <div className="grid grid-cols-2 sm:flex sm:flex-row items-center divide-y-0 sm:divide-x divide-black/[0.06] gap-2 sm:gap-0">
        {/* Check In */}
        <div className="col-span-1 sm:flex-1 px-3 sm:px-4 py-2 sm:py-1 bg-[#f5f5f7] sm:bg-transparent rounded-2xl sm:rounded-none text-left">
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#86868b] mb-0.5">
            Check-In
          </label>
          <input
            type="date"
            value={checkIn}
            min={getOffsetDateString(0)}
            onChange={(e) => {
              setCheckIn(e.target.value);
              if (e.target.value >= checkOut) {
                const d = new Date(e.target.value);
                d.setDate(d.getDate() + 1);
                setCheckOut(d.toISOString().split('T')[0]);
              }
            }}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1d1d1f] focus:outline-none cursor-pointer"
            required
          />
        </div>

        {/* Check Out */}
        <div className="col-span-1 sm:flex-1 px-3 sm:px-4 py-2 sm:py-1 bg-[#f5f5f7] sm:bg-transparent rounded-2xl sm:rounded-none text-left">
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#86868b] mb-0.5">
            Check-Out
          </label>
          <input
            type="date"
            value={checkOut}
            min={checkIn}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1d1d1f] focus:outline-none cursor-pointer"
            required
          />
        </div>

        {/* Guests */}
        <div className="col-span-2 sm:col-span-1 sm:w-52 px-3 sm:px-4 py-2 sm:py-1 bg-[#f5f5f7] sm:bg-transparent rounded-2xl sm:rounded-none text-left">
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#86868b] mb-0.5">
            Devotees / Stay Type
          </label>
          <select
            value={guestLabel}
            onChange={(e) => setGuestLabel(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1d1d1f] focus:outline-none cursor-pointer"
          >
            <option value="1 Devotee">1 Devotee</option>
            <option value="2 Devotees (Deluxe / Non-AC Room)">2 Devotees (Couple / Room)</option>
            <option value="3 Devotees (Deluxe / Non-AC + Extra Bed)">3 Devotees</option>
            <option value="4–6 Devotees (Family A/C Suite)">4–6 Devotees (Family Suite)</option>
            <option value="10–20 Devotees (3rd Floor Hall 402)">10–20 Devotees (Hall 402)</option>
          </select>
        </div>

        {/* Action Button */}
        <div className="col-span-2 sm:col-span-1 sm:w-auto p-1 sm:p-1.5">
          <button
            type="submit"
            className="w-full sm:w-auto h-12 sm:h-11 px-6 bg-[#25D366] hover:bg-[#1fb857] text-white rounded-full text-xs font-semibold tracking-tight flex items-center justify-center space-x-2 transition-all shadow-sm hover:shadow-[0_4px_12px_rgba(37,211,102,0.3)] active:scale-[0.98]"
          >
            <MessageCircle className="w-4 h-4 fill-white/15" />
            <span>Book on WhatsApp</span>
          </button>
        </div>
      </div>
    </form>
  );
}
