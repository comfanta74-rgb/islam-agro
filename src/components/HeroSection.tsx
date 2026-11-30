import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { ActiveView, Language, SiteSettings } from '../types';

interface HeroSectionProps {
  settings: SiteSettings;
  lang: Language;
  isAdmin: boolean;
  onNavigate: (view: ActiveView) => void;
  onDirectContact: () => void;
  onUploadPortrait?: (dataUrl: string) => Promise<void>;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  lang,
  onNavigate,
  onDirectContact,
}) => {
  // تثبيت الصورة الشخصية نهائياً من مجلد public
  const [portraitSrc, setPortraitSrc] = useState<string>('/islam.jpg');
  const [videoFailed, setVideoFailed] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio('/welcome.mp3');
    audio.preload = 'auto';
    audioRef.current = audio;

    let initialTimer: ReturnType<typeof setTimeout>;
    let loopTimer: ReturnType<typeof setTimeout>;
    let hasStarted = false;

    const removeInteractionListeners = () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('scroll', handleFirstInteraction);
    };

    const startAudio = () => {
      audio
        .play()
        .then(() => {
          hasStarted = true;
          removeInteractionListeners();
        })
        .catch(() => {
          // في حال منع المتصفح التشغيل التلقائي، سيعمل فور أول لمسة أو تمرير
        });
    };

    const handleFirstInteraction = () => {
      if (!hasStarted) {
        startAudio();
      }
    };

    const handleAudioEnded = () => {
      // الانتظار دقيقة كاملة (60,000 مللي ثانية) ثم إعادة التشغيل تلقائياً
      loopTimer = setTimeout(() => {
        audio.currentTime = 0;
        startAudio();
      }, 60000);
    };

    audio.addEventListener('ended', handleAudioEnded);

    // محاولة التشغيل التلقائي فور اكتمال تحميل الصفحة
    initialTimer = setTimeout(startAudio, 500);

    // مستمعات احتياطية للتشغيل الفوري عند أول لمسة أو تمرير في المتصفح
    window.addEventListener('pointerdown', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    window.addEventListener('scroll', handleFirstInteraction);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(loopTimer);
      audio.pause();
      audio.removeEventListener('ended', handleAudioEnded);
      removeInteractionListeners();
    };
  }, []);

  const myWhatsapp = '201102655375';
  const defaultMsg = encodeURIComponent(
    'السلام عليكم يا باشمهندس إسلام، كنت محتاج استشارة زراعية بخصوص...'
  );
  const whatsappHref = `https://wa.me/${myWhatsapp}?text=${defaultMsg}`;
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="relative min-h-[88vh] flex flex-col justify-between bg-[#06140E] text-white overflow-hidden">
      <style>{`
        @keyframes goldPulse {
          0%, 100% { box-shadow: 0 0 22px rgba(217, 182, 108, 0.4), inset 0 0 15px rgba(217, 182, 108, 0.15); }
          50% { box-shadow: 0 0 48px rgba(217, 182, 108, 0.8), inset 0 0 25px rgba(217, 182, 108, 0.35); }
        }
        @keyframes floatingBadge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .gold-frame-glow { animation: goldPulse 3.5s ease-in-out infinite; }
        .float-badge { animation: floatingBadge 3s ease-in-out infinite; }
      `}</style>

      {/* فيديو الخلفية الزراعي الجذاب */}
      {!videoFailed ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=85"
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-80 scale-[1.02]"
        >
          <source src="/bg-farm.mp4" type="video/mp4" />
        </video>
      ) : (
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=85"
          alt="خلفية المنصة الزراعية"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
      )}

      {/* طبقة تظليل سينمائية لوضوح الصورة والنصوص */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#04100B]/70 via-[#081F15]/55 to-[#05120C]/95"
        aria-hidden="true"
      />

      {/* المحتوى الرئيسي */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 text-center flex flex-col items-center my-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="float-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0D281D]/85 border border-[#D9B66C]/50 backdrop-blur-md mb-6 shadow-lg"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D9B66C]" />
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F0D38E]">
            {lang === 'ar'
              ? `${settings.locationAr || 'جمهورية مصر العربية'} · ترخيص ممارسة ${settings.licenseNumber || 'REG-AG-4821'}`
              : `${settings.locationEn || 'Egypt'} · License ${settings.licenseNumber || 'REG-AG-4821'}`}
          </p>
        </motion.div>

        {/* برواز الصورة الشخصية الثابتة (بدون أي أزرار تعديل) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          className="relative mb-7 flex flex-col items-center cursor-pointer"
        >
          <div className="w-56 h-72 sm:w-64 sm:h-80 rounded-2xl overflow-hidden border-[3px] border-[#D9B66C] bg-[#143D2B] gold-frame-glow">
            <img
              src={portraitSrc}
              alt="المهندس الزراعي إسلام وحيد"
              onError={() => {
                if (portraitSrc === '/islam.jpg') setPortraitSrc('./islam.jpg');
              }}
              className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
            />
          </div>

          <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0D281D]/90 border border-[#D9B66C]/40 text-[11px] font-semibold text-[#F0D38E] backdrop-blur-md">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D9B66C]" />
            <span>
              {lang === 'ar'
                ? 'مكتبة الباشمهندس إسلام وحيد الزراعية'
                : 'Eng. Islam Wahid Agricultural Library'}
            </span>
          </div>
        </motion.div>

        {/* الاسم والوصف */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <h1 className="font-display-serif text-4xl sm:text-6xl font-bold tracking-wider text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
            ISLAM
          </h1>
          <p className="mt-2 text-base sm:text-xl font-bold tracking-wide text-[#F0D38E] drop-shadow">
            Agricultural Engineer
            {lang === 'ar' ? ` · ${settings.titleAr || 'مهندس زراعي استشاري'}` : ''}
          </p>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-white/95 drop-shadow">
            {lang === 'ar' ? settings.bioAr : settings.bioEn}
          </p>
        </motion.div>

        {/* أزرار التفاعل (شغالة بالماوس واللمس) */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDirectContact}
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-[#081A12] bg-[#D9B66C] hover:bg-[#F0D38E] rounded-xl shadow-lg shadow-[#D9B66C]/30 transition-colors cursor-pointer"
          >
            <span>{lang === 'ar' ? 'تواصل مباشر وطلب استشارة' : 'Direct Contact & Consultation'}</span>
            <ArrowIcon className="w-4 h-4" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -3 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('products')}
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold text-white bg-[#0D281D]/90 hover:bg-[#143D2B] border border-[#D9B66C]/60 rounded-xl backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>{lang === 'ar' ? 'استعراض المنتجات والخدمات' : 'Browse Products & Services'}</span>
          </motion.button>

          <motion.a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.04, y: -3 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#128C7E]/95 hover:bg-[#075E54] border border-[#25D366] rounded-xl backdrop-blur-md shadow-lg"
          >
            <MessageCircle className="w-4 h-4 text-white" />
            <span>{lang === 'ar' ? 'واتساب مباشر' : 'WhatsApp'}</span>
          </motion.a>
        </motion.div>
      </div>

      {/* شريط الإحصائيات التفاعلي */}
      <div className="relative z-10 border-t border-[#D9B66C]/25 bg-[#06140E]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              val: `+${settings.yearsExperience || 12} ${lang === 'ar' ? 'سنة' : 'Years'}`,
              descAr: 'خبرة ميدانية في إدارة المزارع والصوب المحمية',
              descEn: 'Field agronomy & protected greenhouse leadership',
            },
            {
              val: `100% ${lang === 'ar' ? 'مسجلة' : 'Registered'}`,
              descAr: 'مبيدات وأسمدة معتمدة برقم تسجيل وفترة أمان (PHI)',
              descEn: 'Officially registered agro-inputs with PHI labeling',
            },
            {
              val: `IPM ${lang === 'ar' ? 'متكاملة' : 'Protocols'}`,
              descAr: 'برامج مكافحة وتسميد دقيقة حسب تحليل التربة والمحصول',
              descEn: 'Crop-specific fertigation & integrated pest programs',
            },
            {
              val: `${lang === 'ar' ? 'تتبع لحظي' : 'Live Sync'}`,
              descAr: 'ربط فوري بين الطلبات والمخزون والتوصيات الهندسية',
              descEn: 'Real-time order tracking, stock batches & direct chat',
            },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className="space-y-1 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-default"
            >
              <div className="text-xl font-bold font-mono-tabular text-[#D9B66C]">{stat.val}</div>
              <div className="text-xs sm:text-sm text-[#DCE6E0]">
                {lang === 'ar' ? stat.descAr : stat.descEn}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
