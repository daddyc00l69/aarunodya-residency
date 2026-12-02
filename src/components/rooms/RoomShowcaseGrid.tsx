'use client';

import React, { useState } from 'react';
import { MessageCircle, Images, X, ChevronLeft, ChevronRight, CheckCircle2, Phone } from 'lucide-react';
import { ROOM_CATEGORIES, RoomCategory, buildWhatsAppBookingUrl } from '@/data/property';

export function RoomShowcaseGrid() {
  const [activeRoom, setActiveRoom] = useState<RoomCategory | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const openModal = (room: RoomCategory, initialIndex = 0) => {
    setActiveRoom(room);
    setPhotoIndex(initialIndex);
  };

  const closeModal = () => {
    setActiveRoom(null);
    setPhotoIndex(0);
  };

  const nextPhoto = () => {
    if (!activeRoom) return;
    setPhotoIndex((prev) => (prev + 1) % activeRoom.images.length);
  };

  const prevPhoto = () => {
    if (!activeRoom) return;
    setPhotoIndex((prev) => (prev - 1 + activeRoom.images.length) % activeRoom.images.length);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {ROOM_CATEGORIES.map((room) => {
          const waMessage =
            `🙏 Namaskar Appasaheb ji, I would like to book *${room.name}* (${room.priceDisplay}/night) at Aarunodya Residency Bhakt Niwas, Pandharpur.\n\n` +
            `Please share availability for my stay dates.`;

          return (
            <div
              key={room.id}
              className="group bg-[#f5f5f7] rounded-3xl overflow-hidden border border-black/[0.04] hover:shadow-[0_16px_40px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between"
            >
              <div
                onClick={() => openModal(room, 0)}
                className="relative h-72 sm:h-80 overflow-hidden cursor-pointer"
              >
                <img
                  src={room.images[0]?.url}
                  alt={room.images[0]?.alt || room.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-[#1d1d1f] shadow-sm">
                  {room.features[0] || `${room.roomSizeSqFt} sq. ft.`}
                </div>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-[#1d1d1f] shadow-sm">
                  Up to {room.maxOccupancy} Devotees
                </div>
                <div className="absolute bottom-3 right-3 bg-black/65 backdrop-blur-md text-white px-3 py-1 rounded-full text-[11px] font-medium flex items-center space-x-1.5">
                  <Images className="w-3.5 h-3.5" />
                  <span>{room.images.length} Photos</span>
                </div>
              </div>

              <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-2xl font-semibold text-[#1d1d1f] tracking-tight">
                      {room.name}
                    </h3>
                    <div className="text-right shrink-0">
                      <span className="text-xl font-semibold text-[#1d1d1f] block">
                        {room.priceDisplay}
                      </span>
                      <span className="text-[11px] text-[#86868b]">/ night</span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#86868b] leading-relaxed">
                    {room.shortDescription}
                  </p>
                  <p className="text-[11px] text-[#1d1d1f]/70 font-medium">
                    {room.floorInfo}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {room.amenities.slice(0, 4).map((amenity, idx) => (
                      <span
                        key={idx}
                        className="bg-white text-[#1d1d1f] text-[11px] px-2.5 py-1 rounded-full border border-black/[0.06]"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.06] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => openModal(room, 0)}
                    className="text-xs text-[#0071e3] hover:underline font-medium flex items-center space-x-1.5 cursor-pointer"
                  >
                    <Images className="w-3.5 h-3.5" />
                    <span>View Photos &amp; Info</span>
                  </button>

                  <a
                    href={buildWhatsAppBookingUrl(waMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 bg-[#25D366] hover:bg-[#1fb857] text-white px-5 py-2.5 rounded-full text-xs font-semibold tracking-tight transition-all shadow-sm active:scale-[0.98]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Book on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Apple-Clean Room Details & Photo Gallery Modal */}
      {activeRoom && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-black/[0.08] my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Photo Carousel */}
            <div className="relative h-64 sm:h-96 bg-stone-900">
              <img
                src={activeRoom.images[photoIndex]?.url}
                alt={activeRoom.images[photoIndex]?.alt || activeRoom.name}
                className="w-full h-full object-cover"
              />

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close gallery"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {activeRoom.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevPhoto}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1d1d1f] flex items-center justify-center shadow-md transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextPhoto}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1d1d1f] flex items-center justify-center shadow-md transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="bg-black/65 backdrop-blur-md text-white text-[11px] px-3 py-1 rounded-full">
                  {activeRoom.images[photoIndex]?.alt}
                </span>
                <span className="bg-black/65 backdrop-blur-md text-white text-[11px] px-2.5 py-1 rounded-full font-mono">
                  {photoIndex + 1} / {activeRoom.images.length}
                </span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {activeRoom.images.length > 1 && (
              <div className="flex gap-2 px-5 pt-4 overflow-x-auto no-scrollbar">
                {activeRoom.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPhotoIndex(idx)}
                    className={`shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === photoIndex
                        ? 'border-[#0071e3] scale-105'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Room Details */}
            <div className="p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#1d1d1f]">
                    {activeRoom.name}
                  </h3>
                  <p className="text-xs text-[#86868b] mt-0.5">{activeRoom.floorInfo}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-semibold text-[#1d1d1f]">{activeRoom.priceDisplay}</span>
                  <span className="text-xs text-[#86868b]"> / night</span>
                  <span className="block text-[11px] text-[#86868b]">{activeRoom.extraGuestNote}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#86868b] leading-relaxed">
                {activeRoom.fullDescription}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {activeRoom.amenities.map((a, idx) => (
                  <div key={idx} className="flex items-center space-x-1.5 text-xs text-[#1d1d1f]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                <a
                  href="tel:8530000820"
                  className="inline-flex items-center space-x-1.5 bg-[#f5f5f7] hover:bg-stone-200 text-[#1d1d1f] px-4 py-2.5 rounded-full text-xs font-medium transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Call 8530000820</span>
                </a>

                <a
                  href={buildWhatsAppBookingUrl(
                    `🙏 Namaskar Appasaheb ji, I saw the photos of *${activeRoom.name}* (${activeRoom.priceDisplay}/night) and would like to book it.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-[#25D366] hover:bg-[#1fb857] text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-all active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Book {activeRoom.name} on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
