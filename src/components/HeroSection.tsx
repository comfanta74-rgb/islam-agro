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

          <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0D281D]/90 border border-[#D9B66C]/40
