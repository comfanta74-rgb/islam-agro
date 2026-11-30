import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { generateId } from '../lib/firebase';
import { submitConsultation } from '../lib/firestoreService';
import { CONSULTATION_CATEGORY_LABELS } from '../lib/i18n';
import { ConsultationIssueCategory, Language, SiteSettings } from '../types';

interface ServicesSectionProps {
  lang: Language;
  settings: SiteSettings;
  userId: string | null;
  userName: string | null;
  onRequireSignIn: () => void;
  onOpenChat: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  lang,
  settings,
  userId,
  userName,
  onRequireSignIn,
  onOpenChat,
}) => {
  const [customerName, setCustomerName] = useState(userName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cropType, setCropType] = useState('');
  const [farmArea, setFarmArea] = useState('');
  const [issueCategory, setIssueCategory] = useState<ConsultationIssueCategory>('pest');
  const [symptomsDescription, setSymptomsDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const services = [
    {
      num: '01.',
      titleAr: 'تشخيص مشكلات المحاصيل والآفات',
      titleEn: 'Crop Problem & Pest Diagnostics',
      descAr:
        'فحص الأعراض المرضية والحشرية والفيروسية والتمييز الدقيق بين نقص العناصر والإصابات الفطرية لتحديد التدخل العلاجي الصحيح.',
      descEn:
        'Field symptom differential diagnosis separating nutrient deficiencies from fungal, viral, or insect pressure.',
    },
    {
      num: '02.',
      titleAr: 'برامج التسميد الدقيقة والري',
      titleEn: 'Precision Fertigation Programs',
      descAr:
        'تصميم جداول تسميد أسبوعية متوافقة مع تحليل التربة والمياه ومراحل النمو الفسيولوجية للمحصول لرفع جودة الثمار.',
      descEn:
        'Weekly fertigation plans calibrated to soil/water EC, pH, and phenological crop stages.',
    },
    {
      num: '03.',
      titleAr: 'إرشادات مكافحة الآفات المتكاملة',
      titleEn: 'Integrated Pest Management (IPM)',
      descAr:
        'خطط تدوير المواد الفعالة لمنع ظهور السلالات المقاومة مع الالتزام الصارم بفترات الأمان قبل الحصاد (PHI).',
      descEn:
        'Active-ingredient rotation schedules preventing resistance while preserving export residue compliance.',
    },
    {
      num: '04.',
      titleAr: 'برامج المتابعة الدورية للمزارع والصوب',
      titleEn: 'Scheduled Farm & Greenhouse Supervision',
      descAr:
        'إشراف هندسي مستمر طوال الموسم الزراعي من التشتيل والزراعة وحتى الحصاد والتخزين مع تقارير حالة موثقة.',
      descEn:
        'End-to-end seasonal agronomy supervision from nursery establishment through harvest.',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!userId) {
      onRequireSignIn();
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !cropType.trim() || symptomsDescription.trim().length < 5) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى استيفاء الاسم ورقم الهاتف والمحصول ووصف المشكلة (5 أحرف على الأقل).'
          : 'Please complete name, phone, crop type, and symptom description (at least 5 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitConsultation({
        id: generateId('con'),
        customerId: userId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        cropType: cropType.trim(),
        farmArea: farmArea.trim(),
        issueCategory,
        symptomsDescription: symptomsDescription.trim(),
        preferredDate: preferredDate || undefined,
        status: 'new',
      });
      setSubmittedSuccess(true);
      setSymptomsDescription('');
      setCropType('');
    } catch {
      setErrorMsg(
        lang === 'ar'
          ? 'تعذر إرسال طلب الاستشارة. تأكد من اتصالك وحاول مجددًا.'
          : 'Unable to submit consultation. Please verify your connection.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`;

  return (
    <section className="bg-white border-y border-[#E2E8E4] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Editorial Numbered Services Column */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#B68D40] mb-1">
              {lang === 'ar' ? 'الخدمات الهندسية الزراعية' : 'Agronomic Engineering Services'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D281D] text-balance">
              {lang === 'ar'
                ? 'استشارات ميدانية وحلول علمية لحماية وزيادة الإنتاجية'
                : 'Field Advisory & Science-Backed Crop Protection'}
            </h2>
          </div>

          <div className="divide-y divide-[#EEF2EF] border-t border-[#EEF2EF]">
            {services.map((svc) => (
              <div key={svc.num} className="py-5">
                <h3 className="text-base sm:text-lg font-bold text-[#0D281D]">
                  <span className="font-mono-tabular text-[#B68D40] me-2">{svc.num}</span>
                  {lang === 'ar' ? svc.titleAr : svc.titleEn}
                </h3>
                <p className="mt-1.5 text-sm text-[#4B5E54] leading-relaxed">
                  {lang === 'ar' ? svc.descAr : svc.descEn}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenChat}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'محادثة مباشرة مع المهندس إسلام' : 'Live Chat with Engineer ISLAM'}
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0D281D] border border-[#D8E1DC] hover:border-[#0D281D] rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#143D2B]" />
              <span>{lang === 'ar' ? 'تواصل واتساب مباشر' : 'WhatsApp Direct'}</span>
            </a>
          </div>
        </div>

        {/* Consultation Request Form */}
        <div className="lg:col-span-6 bg-[#F8F9F7] border border-[#E2E8E4] rounded-2xl p-6 sm:p-8">
          <h3 className="text-xl font-bold text-[#0D281D]">
            {lang === 'ar' ? 'نموذج طلب استشارة زراعية' : 'Request an Agronomic Consultation'}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#5B6D63]">
            {lang === 'ar'
              ? 'أرسل تفاصيل المحصول والأعراض ليقوم المهندس إسلام بإعداد التوصية الفنية وبرنامج العلاج.'
              : 'Submit crop details and symptoms for Engineer ISLAM to prepare a tailored treatment protocol.'}
          </p>

          {submittedSuccess && (
            <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
              <div className="text-sm">
                <p className="font-bold">
                  {lang === 'ar'
                    ? 'تم تسجيل طلب الاستشارة بنجاح في قاعدة البيانات'
                    : 'Consultation request saved successfully'}
                </p>
                <p className="text-xs mt-1">
                  {lang === 'ar'
                    ? 'يمكنك متابعة حالة الاستشارة والتوصية المكتوبة من قسم "حسابي".'
                    : 'Track status and written prescriptions anytime from your Client Portal.'}
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 text-xs sm:text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'الاسم بالكامل' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={lang === 'ar' ? 'م. أحمد / الحاج محمود' : 'Your full name'}
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'}
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="010xxxxxxxx"
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm font-mono-tabular focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'نوع المحصول' : 'Crop Type'}
                </label>
                <input
                  type="text"
                  required
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  placeholder={lang === 'ar' ? 'طماطم صوب / موالح / بطاطس...' : 'Greenhouse tomato, citrus...'}
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'المساحة المنزرعة (اختياري)' : 'Farm Area (Optional)'}
                </label>
                <input
                  type="text"
                  value={farmArea}
                  onChange={(e) => setFarmArea(e.target.value)}
                  placeholder={lang === 'ar' ? 'مثال: 15 فدان أو 8 صوب' : 'e.g. 15 Feddan'}
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'مجال الاستشارة' : 'Consultation Topic'}
                </label>
                <select
                  value={issueCategory}
                  onChange={(e) => setIssueCategory(e.target.value as ConsultationIssueCategory)}
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                >
                  {(Object.keys(CONSULTATION_CATEGORY_LABELS) as ConsultationIssueCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {lang === 'ar'
                          ? CONSULTATION_CATEGORY_LABELS[cat].ar
                          : CONSULTATION_CATEGORY_LABELS[cat].en}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'الموعد المفضل للتواصل' : 'Preferred Date'}
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm font-mono-tabular focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                {lang === 'ar'
                  ? 'وصف المشكلة والأعراض الظاهرة على النبات'
                  : 'Symptoms & Field Notes'}
              </label>
              <textarea
                rows={4}
                required
                value={symptomsDescription}
                onChange={(e) => setSymptomsDescription(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'صف الأعراض بدقة (اصفرار الأوراق الحديثة، أنفاق، بقع دقيقية، برنامج التسميد الحالي...)'
                    : 'Describe leaf/fruit symptoms, current irrigation & fertilizer schedule...'
                }
                className="w-full bg-white border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {!userId
                ? lang === 'ar'
                  ? 'تسجيل الدخول وإرسال الاستشارة'
                  : 'Sign In & Submit Request'
                : submitting
                  ? lang === 'ar'
                    ? 'جاري إرسال الطلب...'
                    : 'Submitting...'
                  : lang === 'ar'
                    ? 'إرسال طلب الاستشارة الآن'
                    : 'Submit Consultation Request'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
