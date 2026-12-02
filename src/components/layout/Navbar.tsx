'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Phone, MessageCircle } from 'lucide-react';
import { buildWhatsAppBookingUrl } from '@/data/property';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappUrl = buildWhatsAppBookingUrl();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-xl border-b border-black/[0.08] shadow-[0_1px_3px_rgba(0,0,0,0.02)] py-3'
          : 'bg-white/75 backdrop-blur-md border-b border-black/[0.04] py-3.5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-9">
          {/* Brand Logo - Apple Clean */}
          <Link href="/#top" className="flex items-center space-x-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#1d1d1f] flex items-center justify-center text-amber-300 font-serif font-bold text-sm shadow-sm group-hover:scale-105 transition-transform">
              आ
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-[#1d1d1f] block leading-none">
                Aarunodya Residency
              </span>
              <span className="text-[10px] text-[#86868b] tracking-wide uppercase font-medium">
                Bhakt Niwas • Pandharpur
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-7 text-[13px] text-[#1d1d1f]/80">
            <a href="#floors" className="hover:text-[#0071e3] transition-colors">
              Floor Layout (18 Units)
            </a>
            <a href="#suites" className="hover:text-[#0071e3] transition-colors">
              Rooms &amp; Rates
            </a>
            <a href="#gallery" className="hover:text-[#0071e3] transition-colors">
              Photos
            </a>
            <a href="#darshan" className="hover:text-[#0071e3] transition-colors">
              Mandir Guide
            </a>
            <a href="#contact" className="hover:text-[#0071e3] transition-colors">
              Contact
            </a>
          </nav>

          {/* Right Action & Phone */}
          <div className="hidden md:flex items-center space-x-3">
            <a
              href="tel:8530000820"
              className="text-xs text-[#86868b] hover:text-[#1d1d1f] transition-colors flex items-center space-x-1"
            >
              <Phone className="w-3 h-3 text-emerald-600" />
              <span>8530000820</span>
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 bg-[#25D366] hover:bg-[#1fb857] text-white px-4 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all shadow-sm active:scale-[0.98]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Book on WhatsApp</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-[#25D366]"
              title="Book on WhatsApp"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <a
              href="tel:8530000820"
              className="p-1.5 text-emerald-600"
              title="Call Reception"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 text-[#1d1d1f]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-2xl border-b border-black/[0.08] px-6 py-6 space-y-4">
          <a
            href="#suites"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#1d1d1f] hover:text-[#0071e3]"
          >
            Rooms &amp; Rates
          </a>
          <a
            href="#floors"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#1d1d1f] hover:text-[#0071e3]"
          >
            Floor Layout (18 Units)
          </a>
          <a
            href="#gallery"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#1d1d1f] hover:text-[#0071e3]"
          >
            Premises &amp; Photos
          </a>
          <a
            href="#darshan"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#1d1d1f] hover:text-[#0071e3]"
          >
            Mandir Darshan Guide
          </a>
          <a
            href="#amenities"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#1d1d1f] hover:text-[#0071e3]"
          >
            Devotee Facilities
          </a>

          <div className="pt-4 border-t border-black/[0.08] flex flex-col space-y-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center bg-[#25D366] hover:bg-[#1fb857] text-white py-2.5 rounded-full text-xs font-semibold flex items-center justify-center space-x-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Book Room on WhatsApp</span>
            </a>
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] uppercase tracking-wider text-[#86868b] font-semibold text-center block">
                Direct Host Call (Appasaheb Malve)
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <a
                  href="tel:8530000820"
                  className="text-xs text-emerald-700 bg-emerald-50 py-2 rounded-xl font-medium hover:bg-emerald-100 transition-colors"
                >
                  8530000820
                </a>
                <a
                  href="tel:9822298822"
                  className="text-xs text-emerald-700 bg-emerald-50 py-2 rounded-xl font-medium hover:bg-emerald-100 transition-colors"
                >
                  9822298822
                </a>
                <a
                  href="tel:9172464746"
                  className="text-xs text-emerald-700 bg-emerald-50 py-2 rounded-xl font-medium hover:bg-emerald-100 transition-colors"
                >
                  9172464746
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
