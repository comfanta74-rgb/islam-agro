import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { ActiveView, Language, SiteSettings } from '../types';
import { LogoMark } from './LogoMark';

interface FooterProps {
  lang: Language;
  settings: SiteSettings;
  onNavigate: (view: ActiveView) => void;
}

export const Footer: React.FC<FooterProps> = ({ lang, settings, onNavigate }) => {
  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`;

  return (
    <footer className="bg-[#0D281D] text-[#D8E3DC] border-t border-[#1D4836] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <LogoMark light />
          <p className="text-xs sm:text-sm text-[#B7C9BF] leading-relaxed max-w-sm">
            {lang === 'ar'
              ? 'المنصة الرسمية للمهندس الزراعي إسلام — مستلزمات زراعية مسجلة رسميًا، استشارات ميدانية دقيقة، وبرامج تسميد ومكافحة متكاملة.'
              : 'Official platform of ISLAM Agricultural Engineer — certified agro-inputs, field diagnostics, and integrated crop protection.'}
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider">
            {lang === 'ar' ? 'أقسام المنصة' : 'Platform Sections'}
          </h4>
          <div className="flex flex-col items-start gap-1.5 text-xs sm:text-sm text-[#C7D6CE]">
            <button type="button" onClick={() => onNavigate('home')} className="hover:text-white cursor-pointer">
              {lang === 'ar' ? 'الصفحة الرئيسية' : 'Home'}
            </button>
            <button type="button" onClick={() => onNavigate('products')} className="hover:text-white cursor-pointer">
              {lang === 'ar' ? 'المنتجات والمبيدات والأسمدة' : 'Agricultural Products'}
            </button>
            <button type="button" onClick={() => onNavigate('services')} className="hover:text-white cursor-pointer">
              {lang === 'ar' ? 'الاستشارات والخدمات الهندسية' : 'Agronomic Services'}
            </button>
            <button type="button" onClick={() => onNavigate('library')} className="hover:text-white cursor-pointer">
              {lang === 'ar' ? 'المكتبة الزراعية والنشرات المعتمدة' : 'Agricultural Library'}
            </button>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm">
          <h4 className="font-bold text-white text-xs uppercase tracking-wider">
            {lang === 'ar' ? 'التواصل والالتزام التنظيمي' : 'Contact & Compliance'}
          </h4>
          <p className="text-[#C7D6CE]">
            {lang === 'ar' ? settings.locationAr : settings.locationEn}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            {settings.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-1.5 text-[#D9B66C] hover:text-white font-mono-tabular"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{settings.phone}</span>
              </a>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#D9B66C] hover:text-white"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'واتساب مباشر' : 'WhatsApp'}</span>
            </a>
          </div>
          <p className="text-[11px] text-[#9EB5A9] pt-2 leading-relaxed">
            {lang === 'ar'
              ? 'جميع المبيدات والأسمدة المعروضة تخضع لاشتراطات التسجيل المحلي وتداول المستلزمات الزراعية وفترة الأمان (PHI).'
              : 'All listed crop protection inputs adhere to local registration and Pre-Harvest Interval (PHI) regulations.'}
          </p>
        </div>
      </div>

      <div className="border-t border-[#1D4836] py-4 text-center text-xs text-[#9EB5A9]">
        © {new Date().getFullYear()} ISLAM · Agricultural Engineer.{' '}
        {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
      </div>
    </footer>
  );
};
