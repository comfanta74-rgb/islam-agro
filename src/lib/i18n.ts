import {
  ArticleCategory,
  ConsultationIssueCategory,
  ConsultationStatus,
  ExpenseCategory,
  Language,
  OrderStatus,
  ProductCategory,
} from '../types';

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, { ar: string; en: string }> = {
  insecticide: { ar: 'المبيدات الحشرية', en: 'Insecticides' },
  fungicide: { ar: 'المبيدات الفطرية', en: 'Fungicides' },
  herbicide: { ar: 'مبيدات الحشائش', en: 'Herbicides' },
  fertilizer: { ar: 'الأسمدة بأنواعها', en: 'Fertilizers' },
  micronutrient: { ar: 'المغذيات والعناصر الصغرى', en: 'Micronutrients' },
  growth_regulator: { ar: 'منظمات النمو', en: 'Growth Regulators' },
  seeds: { ar: 'البذور والتقاوي', en: 'Seeds & Hybrids' },
  irrigation: { ar: 'مستلزمات الري والزراعة', en: 'Irrigation & Gear' },
};

export const ARTICLE_CATEGORY_LABELS: Record<ArticleCategory, { ar: string; en: string }> = {
  crops: { ar: 'معلومات المحاصيل', en: 'Crop Guides' },
  pests: { ar: 'الآفات الحشرية', en: 'Insect Pests' },
  diseases: { ar: 'الأمراض النباتية', en: 'Plant Diseases' },
  fertilization: { ar: 'برامج التسميد', en: 'Fertigation Programs' },
  bulletins: { ar: 'النشرات الفنية المعتمدة', en: 'Technical Bulletins' },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, { ar: string; en: string; tone: string }> = {
  pending: { ar: 'قيد المراجعة', en: 'Pending Review', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  confirmed: { ar: 'مؤكد وتم الخصم من المخزون', en: 'Confirmed & Invoiced', tone: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  shipped: { ar: 'قيد الشحن للمزرعة', en: 'In Transit', tone: 'text-sky-800 bg-sky-50 border-sky-200' },
  delivered: { ar: 'تم التسليم', en: 'Delivered', tone: 'text-[#0D281D] bg-[#E8EFEA] border-[#C6D8CD]' },
  cancelled: { ar: 'ملغي', en: 'Cancelled', tone: 'text-red-700 bg-red-50 border-red-200' },
};

export const CONSULTATION_CATEGORY_LABELS: Record<ConsultationIssueCategory, { ar: string; en: string }> = {
  pest: { ar: 'مكافحة آفات وحشرات', en: 'Pest Control' },
  disease: { ar: 'تشخيص أمراض فطرية أو فيروسية', en: 'Disease Diagnosis' },
  fertilization: { ar: 'إعداد برنامج تسميد', en: 'Fertilization Program' },
  irrigation: { ar: 'تخطيط وصيانة شبكات الري', en: 'Irrigation Engineering' },
  soil: { ar: 'تحليل ومعالجة التربة والملوحة', en: 'Soil & Salinity' },
  general: { ar: 'استشارة زراعية شاملة', en: 'General Agronomy' },
};

export const CONSULTATION_STATUS_LABELS: Record<ConsultationStatus, { ar: string; en: string; tone: string }> = {
  new: { ar: 'طلب جديد', en: 'New', tone: 'text-amber-700 bg-amber-50 border-amber-200' },
  reviewing: { ar: 'قيد التشخيص', en: 'Reviewing', tone: 'text-sky-800 bg-sky-50 border-sky-200' },
  scheduled: { ar: 'موعد محدد', en: 'Scheduled', tone: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  completed: { ar: 'مكتملة بتوصية فنية', en: 'Completed', tone: 'text-[#0D281D] bg-[#E8EFEA] border-[#C6D8CD]' },
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, { ar: string; en: string }> = {
  logistics: { ar: 'شحن ونقل ميداني', en: 'Logistics & Delivery' },
  warehouse: { ar: 'إيجار وتجهيز المخزن', en: 'Warehouse' },
  marketing: { ar: 'تسويق وعينات', en: 'Marketing' },
  utilities: { ar: 'كهرباء ومرافق', en: 'Utilities' },
  salaries: { ar: 'رواتب ومساعدين', en: 'Salaries' },
  other: { ar: 'مصروفات أخرى', en: 'Other' },
};

export function formatCurrency(amount: number, lang: Language): string {
  const num = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export function isExpiringSoon(expiryDate?: string): boolean {
  if (!expiryDate) return false;
  const exp = new Date(expiryDate).getTime();
  if (Number.isNaN(exp)) return false;
  const now = Date.now();
  const ninetyDays = 90 * 24 * 60 * 60 * 1000;
  return exp - now <= ninetyDays;
}

export function isExpired(expiryDate?: string): boolean {
  if (!expiryDate) return false;
  const exp = new Date(expiryDate).getTime();
  if (Number.isNaN(exp)) return false;
  return exp < Date.now();
}
