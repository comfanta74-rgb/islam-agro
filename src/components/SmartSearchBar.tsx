import React, { useMemo, useState } from 'react';
import { Globe, Search, ShoppingBag, ShieldCheck, User, X } from 'lucide-react';
import { PRODUCT_CATEGORY_LABELS } from '../lib/i18n';
import { ActiveView, Article, Language, Product } from '../types';

interface SmartSearchBarProps {
  products: Product[];
  articles: Article[];
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectArticle: (article: Article) => void;
  onNavigate: (view: ActiveView) => void;
  isAdmin: boolean;
  userEmail?: string | null;
  onSignIn: () => void;
}

const AGRI_SERVICES = [
  {
    id: 'svc_diag',
    titleAr: 'تشخيص مشكلات المحاصيل والآفات',
    titleEn: 'Crop Disease & Pest Diagnostics',
    keywords: 'تشخيص امراض افات دودة بياض ندوة فيروس اصفرار',
  },
  {
    id: 'svc_fert',
    titleAr: 'إعداد برامج التسميد المتوازنة',
    titleEn: 'Precision Fertigation Programs',
    keywords: 'تسميد سماد عناصر صغرى حديد ري تنقيط برنامج',
  },
  {
    id: 'svc_pest',
    titleAr: 'برامج المكافحة المتكاملة IPM',
    titleEn: 'Integrated Pest Management (IPM)',
    keywords: 'مكافحة مبيدات حشرات فطريات حشائش رش وقاية',
  },
  {
    id: 'svc_greenhouse',
    titleAr: 'متابعة الصوب الزراعية والمزارع',
    titleEn: 'Greenhouse & Orchard Supervision',
    keywords: 'صوب زراعية متابعة اشراف مزرعة طماطم خيار موالح',
  },
];

export const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  products,
  articles,
  lang,
  onToggleLang,
  cartCount,
  onOpenCart,
  onSelectProduct,
  onSelectArticle,
  onNavigate,
  isAdmin,
  userEmail,
  onSignIn,
}) => {
  const [queryText, setQueryText] = useState('');
  const [focused, setFocused] = useState(false);

  const normalized = queryText.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) return { products: [], articles: [], services: [] };

    const matchedProducts = products
      .filter((p) => {
        const hay = [
          p.nameAr,
          p.nameEn,
          p.activeIngredientAr || '',
          p.activeIngredientEn || '',
          p.manufacturer,
          PRODUCT_CATEGORY_LABELS[p.category].ar,
          PRODUCT_CATEGORY_LABELS[p.category].en,
          ...(p.targetCrops || []),
          ...(p.targetPests || []),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(normalized);
      })
      .slice(0, 6);

    const matchedArticles = articles
      .filter((a) => {
        const hay = [a.titleAr, a.titleEn, a.summaryAr, a.summaryEn, a.targetCrop || '']
          .join(' ')
          .toLowerCase();
        return hay.includes(normalized);
      })
      .slice(0, 3);

    const matchedServices = AGRI_SERVICES.filter((s) =>
      `${s.titleAr} ${s.titleEn} ${s.keywords}`.toLowerCase().includes(normalized)
    ).slice(0, 3);

    return {
      products: matchedProducts,
      articles: matchedArticles,
      services: matchedServices,
    };
  }, [normalized, products, articles]);

  const hasResults =
    results.products.length > 0 || results.articles.length > 0 || results.services.length > 0;

  return (
    <div className="bg-[#0D281D] text-white border-b border-[#1D4836] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Smart Search Engine */}
        <div className="relative flex-1 max-w-3xl">
          <div className="flex items-center bg-[#143D2B] border border-[#255A42] focus-within:border-[#B68D40] rounded-lg px-3.5 py-2 transition-colors">
            <Search className="w-4 h-4 text-[#B68D40] shrink-0" />
            <input
              type="text"
              value={queryText}
              onFocus={() => setFocused(true)}
              onBlur={() => setTimeout(() => setFocused(false), 180)}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={
                lang === 'ar'
                  ? 'ابحث عن اسم المبيد، المادة الفعالة، الشركة، المحصول، الآفة، الأسمدة أو الخدمات...'
                  : 'Search pesticide, active ingredient, manufacturer, crop, pest, fertilizer, or service...'
              }
              className="w-full bg-transparent text-sm text-white placeholder-[#9CB5A8] px-3 focus:outline-none"
            />
            {queryText && (
              <button
                type="button"
                onClick={() => setQueryText('')}
                className="p-1 text-[#9CB5A8] hover:text-white cursor-pointer"
                aria-label={lang === 'ar' ? 'مسح البحث' : 'Clear search'}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Live Autocomplete Dropdown */}
          {focused && normalized.length > 0 && (
            <div className="absolute inset-x-0 top-full mt-1.5 bg-white text-[#111C17] rounded-xl border border-[#D8E1DC] shadow-xl z-50 max-h-[420px] overflow-y-auto divide-y divide-[#EEF2EF]">
              {!hasResults ? (
                <div className="p-5 text-sm text-[#5B6D63] text-center">
                  {lang === 'ar'
                    ? 'لا توجد نتائج مطابقة. جرّب البحث باسم المادة الفعالة أو المحصول (مثل: الطماطم، حديد، إيماميكتين).'
                    : 'No matching results. Try searching by active ingredient or crop.'}
                </div>
              ) : (
                <>
                  {results.products.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-[#5B6D63]">
                        {lang === 'ar' ? 'المنتجات والمبيدات والأسمدة' : 'Products & Inputs'}
                      </p>
                      {results.products.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onMouseDown={() => {
                            onSelectProduct(p);
                            setQueryText('');
                          }}
                          className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#F4F7F5] flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#0D281D] truncate">
                              {lang === 'ar' ? p.nameAr : p.nameEn}
                            </div>
                            <div className="text-xs text-[#5B6D63] truncate">
                              <span>{lang === 'ar' ? p.activeIngredientAr : p.activeIngredientEn}</span>
                              <span className="mx-1.5">·</span>
                              <span>{p.manufacturer}</span>
                              {p.targetCrops && p.targetCrops.length > 0 && (
                                <>
                                  <span className="mx-1.5">·</span>
                                  <span>{p.targetCrops.slice(0, 2).join('، ')}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-mono-tabular font-semibold text-[#0D281D] shrink-0">
                            {p.price} {lang === 'ar' ? 'ج.م' : 'EGP'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.services.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-[#5B6D63]">
                        {lang === 'ar' ? 'الخدمات الهندسية والاستشارات' : 'Agronomic Services'}
                      </p>
                      {results.services.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onMouseDown={() => {
                            onNavigate('services');
                            setQueryText('');
                          }}
                          className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#F4F7F5] text-sm font-medium text-[#0D281D] cursor-pointer"
                        >
                          {lang === 'ar' ? s.titleAr : s.titleEn}
                        </button>
                      ))}
                    </div>
                  )}

                  {results.articles.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold text-[#5B6D63]">
                        {lang === 'ar' ? 'المكتبة الزراعية' : 'Agricultural Library'}
                      </p>
                      {results.articles.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onMouseDown={() => {
                            onSelectArticle(a);
                            setQueryText('');
                          }}
                          className="w-full text-start px-2.5 py-2 rounded-lg hover:bg-[#F4F7F5] cursor-pointer"
                        >
                          <div className="text-sm font-medium text-[#0D281D]">
                            {lang === 'ar' ? a.titleAr : a.titleEn}
                          </div>
                          <div className="text-xs text-[#5B6D63] truncate">
                            {a.targetCrop || ''} · {a.publishedAt}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Utility Toolbar (Language, Account/Admin Switch, Cart) */}
        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#E2ECE6] hover:text-white bg-[#143D2B] border border-[#255A42] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#B68D40]" />
            <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>

          {userEmail ? (
            <button
              type="button"
              onClick={() => onNavigate(isAdmin ? 'admin' : 'portal')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#E2ECE6] hover:text-white bg-[#143D2B] border border-[#255A42] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAdmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#B68D40]" />
              ) : (
                <User className="w-3.5 h-3.5 text-[#B68D40]" />
              )}
              <span className="max-w-[120px] truncate">
                {isAdmin
                  ? lang === 'ar'
                    ? 'لوحة المهندس'
                    : 'Admin ERP'
                  : lang === 'ar'
                    ? 'حسابي'
                    : 'My Account'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#E2ECE6] hover:text-white bg-[#143D2B] border border-[#255A42] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-[#B68D40]" />
              <span>{lang === 'ar' ? 'دخول العملاء / الإدارة' : 'Sign In'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0D281D] bg-[#D9B66C] hover:bg-[#C6A052] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'سلة الطلبات' : 'Order Cart'}</span>
            <span className="font-mono-tabular">({cartCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
