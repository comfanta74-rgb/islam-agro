import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActiveView, Language } from '../types';
import { LogoMark } from './LogoMark';

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  lang: Language;
  isAdmin: boolean;
  isLoggedIn: boolean;
  unreadNotifications: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  lang,
  isAdmin,
  isLoggedIn,
  unreadNotifications,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: ActiveView; ar: string; en: string }> = [
    { id: 'home', ar: 'الرئيسية', en: 'Home' },
    { id: 'products', ar: 'المنتجات', en: 'Products' },
    { id: 'services', ar: 'الاستشارات', en: 'Services' },
    { id: 'library', ar: 'المكتبة', en: 'Library' },
    ...(isAdmin
      ? [{ id: 'admin' as ActiveView, ar: 'لوحة التحكم', en: 'Admin' }]
      : [{ id: 'portal' as ActiveView, ar: 'حسابي', en: 'Portal' }]),
  ];

  const handleNav = (id: ActiveView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8E4] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element + emblem wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#143D2B] rounded-lg whitespace-nowrap shrink-0"
          aria-label="ISLAM Agricultural Engineer"
        >
          <LogoMark compact />
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#0D281D]' : 'text-[#4B5E54] hover:text-[#0D281D]'
                }`}
              >
                {lang === 'ar' ? item.ar : item.en}
                {item.id === 'portal' && unreadNotifications > 0 && (
                  <span className="ms-1.5 text-xs font-mono-tabular text-[#B68D40]">
                    ({unreadNotifications})
                  </span>
                )}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#B68D40]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA Action + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(isLoggedIn ? (isAdmin ? 'admin' : 'portal') : 'services')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoggedIn
              ? isAdmin
                ? lang === 'ar'
                  ? 'إدارة المنصة'
                  : 'Manage ERP'
                : lang === 'ar'
                  ? 'بوابة العميل'
                  : 'Client Portal'
              : lang === 'ar'
                ? 'طلب استشارة'
                : 'Request Consult'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2.5 text-[#0D281D] hover:bg-[#F1F5F2] rounded-lg cursor-pointer"
            aria-label={lang === 'ar' ? 'القائمة' : 'Menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8E4] bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeView === item.id
                  ? 'bg-[#EBF2EE] text-[#0D281D]'
                  : 'text-[#4B5E54] hover:bg-[#F8F9F7]'
              }`}
            >
              {lang === 'ar' ? item.ar : item.en}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('portal')}
              className="w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold text-[#4B5E54] hover:bg-[#F8F9F7] cursor-pointer"
            >
              {lang === 'ar' ? 'بوابة العميل' : 'Client Portal'}
            </button>
          )}
        </div>
      )}
    </header>
  );
};
