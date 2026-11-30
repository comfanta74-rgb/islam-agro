import React, { useMemo, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { ARTICLE_CATEGORY_LABELS, formatCurrency } from '../lib/i18n';
import { Article, ArticleCategory, Language, Product } from '../types';

interface LibrarySectionProps {
  articles: Article[];
  products: Product[];
  lang: Language;
  selectedArticleModal: Article | null;
  onOpenArticleModal: (article: Article | null) => void;
  onSelectProduct: (product: Product) => void;
  compactPreview?: boolean;
  onViewAll?: () => void;
}

export const LibrarySection: React.FC<LibrarySectionProps> = ({
  articles,
  products,
  lang,
  selectedArticleModal,
  onOpenArticleModal,
  onSelectProduct,
  compactPreview = false,
  onViewAll,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ArticleCategory>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const visibleArticles = useMemo(() => {
    const filtered =
      activeCategory === 'all'
        ? articles
        : articles.filter((a) => a.category === activeCategory);
    return compactPreview ? filtered.slice(0, 3) : filtered;
  }, [articles, activeCategory, compactPreview]);

  const categories: Array<'all' | ArticleCategory> = [
    'all',
    'crops',
    'pests',
    'diseases',
    'fertilization',
    'bulletins',
  ];

  const linkedProducts = useMemo(() => {
    if (!selectedArticleModal?.recommendedProductIds) return [];
    return products.filter((p) =>
      selectedArticleModal.recommendedProductIds?.includes(p.id)
    );
  }, [selectedArticleModal, products]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#B68D40] mb-1">
            {lang === 'ar' ? 'المعرفة والإرشاد الزراعي' : 'Agronomic Knowledge Hub'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0D281D]">
            {lang === 'ar'
              ? 'المكتبة الزراعية والنشرات الفنية المعتمدة'
              : 'Agricultural Library & Official Technical Bulletins'}
          </h2>
        </div>

        {compactPreview && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-sm font-semibold text-[#0D281D] hover:text-[#B68D40] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            {lang === 'ar' ? 'تصفح كامل المكتبة الزراعية' : 'Explore Full Library'}
          </button>
        )}
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-[#E2E8E4]">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat;
          const label =
            cat === 'all'
              ? lang === 'ar'
                ? 'جميع الموضوعات'
                : 'All Topics'
              : lang === 'ar'
                ? ARTICLE_CATEGORY_LABELS[cat].ar
                : ARTICLE_CATEGORY_LABELS[cat].en;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0D281D] text-white'
                  : 'text-[#4B5E54] hover:bg-[#EDF2EE] hover:text-[#0D281D]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {visibleArticles.map((article) => (
          <article
            key={article.id}
            className="bg-white border border-[#E2E8E4] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div>
              <button
                type="button"
                onClick={() => onOpenArticleModal(article)}
                className="block w-full aspect-[4/3] bg-[#EEF3F0] overflow-hidden cursor-pointer"
              >
                {!brokenImages[article.id] && article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt={lang === 'ar' ? article.titleAr : article.titleEn}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [article.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#143D2B] p-4">
                    <BookOpen className="w-8 h-8 mb-2 opacity-70" />
                  </div>
                )}
              </button>

              <div className="p-5">
                <div className="text-xs text-[#5B6D63] flex flex-wrap items-center gap-1.5 mb-2">
                  <span>
                    {lang === 'ar'
                      ? ARTICLE_CATEGORY_LABELS[article.category].ar
                      : ARTICLE_CATEGORY_LABELS[article.category].en}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {article.readMinutes} {lang === 'ar' ? 'دقائق قراءة' : 'min read'}
                  </span>
                  {article.targetCrop && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{article.targetCrop}</span>
                    </>
                  )}
                </div>

                <h3 className="text-base font-bold text-[#0D281D] leading-snug">
                  <button
                    type="button"
                    onClick={() => onOpenArticleModal(article)}
                    className="text-start hover:text-[#B68D40] transition-colors cursor-pointer"
                  >
                    {lang === 'ar' ? article.titleAr : article.titleEn}
                  </button>
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-[#4B5E54] leading-relaxed line-clamp-3">
                  {lang === 'ar' ? article.summaryAr : article.summaryEn}
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#EEF2EF] flex items-center justify-between">
              <span className="text-xs font-mono-tabular text-[#5B6D63]">
                {article.publishedAt}
              </span>
              <button
                type="button"
                onClick={() => onOpenArticleModal(article)}
                className="text-xs font-semibold text-[#0D281D] hover:text-[#B68D40] cursor-pointer"
              >
                {lang === 'ar' ? 'قراءة الدليل الفني' : 'Read Technical Guide'}
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reader Modal */}
      {selectedArticleModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#D8E1DC] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#EEF2EF] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B6D63]">
                  {lang === 'ar'
                    ? ARTICLE_CATEGORY_LABELS[selectedArticleModal.category].ar
                    : ARTICLE_CATEGORY_LABELS[selectedArticleModal.category].en}{' '}
                  · {selectedArticleModal.publishedAt}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-[#0D281D]">
                  {lang === 'ar' ? selectedArticleModal.titleAr : selectedArticleModal.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenArticleModal(null)}
                className="p-2 text-[#5B6D63] hover:text-[#0D281D] rounded-lg cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-sm sm:text-base text-[#27372F] leading-loose whitespace-pre-line">
                {lang === 'ar' ? selectedArticleModal.contentAr : selectedArticleModal.contentEn}
              </div>

              {linkedProducts.length > 0 && (
                <div className="pt-5 border-t border-[#EEF2EF]">
                  <h4 className="text-sm font-bold text-[#0D281D] mb-3">
                    {lang === 'ar'
                      ? 'المنتجات والمستلزمات الموصى بها في هذا البرنامج'
                      : 'Recommended Products for This Program'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {linkedProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          onOpenArticleModal(null);
                          onSelectProduct(prod);
                        }}
                        className="text-start p-3.5 bg-[#F8F9F7] hover:bg-[#EDF2EE] border border-[#E2E8E4] rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#0D281D] truncate">
                            {lang === 'ar' ? prod.nameAr : prod.nameEn}
                          </div>
                          <div className="text-xs text-[#5B6D63] truncate">
                            {prod.manufacturer}
                          </div>
                        </div>
                        <span className="text-xs font-mono-tabular font-bold text-[#0D281D] shrink-0">
                          {formatCurrency(prod.price, lang)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
