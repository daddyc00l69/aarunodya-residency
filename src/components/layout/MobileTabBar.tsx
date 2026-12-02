'use client';

import React from 'react';
import { Home, Bed, Sparkles, MessageCircle, PhoneCall } from 'lucide-react';
import { buildWhatsAppBookingUrl } from '@/data/property';

export function MobileTabBar() {
  const whatsappUrl = buildWhatsAppBookingUrl();

  const tabs = [
    {
      name: 'Home',
      href: '#top',
      icon: Home,
      isExternal: false,
      accent: 'text-[#0071e3]',
    },
    {
      name: 'Rooms',
      href: '#suites',
      icon: Bed,
      isExternal: false,
      accent: 'text-[#86868b]',
    },
    {
      name: 'Darshan',
      href: '#darshan',
      icon: Sparkles,
      isExternal: false,
      accent: 'text-[#86868b]',
    },
    {
      name: 'WhatsApp',
      href: whatsappUrl,
      icon: MessageCircle,
      isExternal: true,
      accent: 'text-[#25D366]',
    },
    {
      name: 'Call Host',
      href: 'tel:8530000820',
      icon: PhoneCall,
      isExternal: true,
      accent: 'text-emerald-600',
    },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/85 backdrop-blur-2xl border-t border-black/[0.08] shadow-[0_-4px_20px_rgba(0,0,0,0.04)] print:hidden pb-[calc(env(safe-area-inset-bottom,0px)+6px)] pt-1.5 transition-all"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="max-w-md mx-auto px-3 grid grid-cols-5 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          if (tab.isExternal) {
            const isWa = tab.name === 'WhatsApp';
            return (
              <a
                key={tab.name}
                href={tab.href}
                target={isWa ? '_blank' : undefined}
                rel={isWa ? 'noopener noreferrer' : undefined}
                className="flex flex-col items-center justify-center py-1 text-center transition-all active:scale-95 group"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[#1d1d1f] group-active:bg-stone-100 transition-colors">
                  <Icon className={`w-5 h-5 ${tab.accent}`} />
                </div>
                <span className={`text-[10px] font-medium tracking-tight mt-0.5 ${isWa ? 'text-emerald-700 font-semibold' : 'text-[#86868b]'}`}>
                  {tab.name}
                </span>
              </a>
            );
          }

          return (
            <a
              key={tab.name}
              href={tab.href}
              className="flex flex-col items-center justify-center py-1 text-center transition-all active:scale-95"
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-[#86868b] hover:text-[#1d1d1f] transition-colors">
                <Icon className={`w-5 h-5 ${tab.accent}`} />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 text-[#86868b] font-medium">
                {tab.name}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
