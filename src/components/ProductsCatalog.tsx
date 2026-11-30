import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Maximize2,
  MessageCircle,
  Plus,
  ShieldAlert,
  Sprout,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatCurrency, PRODUCT_CATEGORY_LABELS } from '../lib/i18n';
import { Language, Product, ProductCategory } from '../types';

interface ProductsCatalogProps {
  products: Product[];
  lang: Language;
  onAddToCart: (product: Product, packSize: string, qty: number) => void;
  selectedProductModal: Product | null;
  onOpenProductModal: (product: Product | null) => void;
  compactPreview?: boolean;
  onViewAll?: () => void;
}

export const ProductsCatalog: React.FC<ProductsCatalogProps> = ({
  products,
  lang,
  onAddToCart,
  selectedProductModal,
  onOpenProductModal,
  compactPreview = false,
  onViewAll,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [zoomedProduct, setZoomedProduct] = useState<Product | null>(null);

  const visibleProducts = useMemo(() => {
    const active = products.filter((p) => p.isActive);
    const filtered =
      activeCategory === 'all' ? active : active.filter((p) => p.category === activeCategory);
    return compactPreview ? filtered.slice(0, 6) : filtered;
  }, [products, activeCategory, compactPreview]);

  const categories: Array<'all' | ProductCategory> = [
    'all',
    'insecticide',
    'fungicide',
    'herbicide',
    'fertilizer',
    'micronutrient',
    'growth_regulator',
    'seeds',
    'irrigation',
  ];

  const handleAdd = (product: Product) => {
    const pack = selectedSizes[product.id] || product.packSizes[0] || product.unit;
    onAddToCart(product, pack, 1);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1400);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6"
      >
        <div>
          <p className="text-xs font-semibold text-[#B68D40] mb-1">
            {lang === 'ar' ? 'المتجر الزراعي المعتمد' : 'Certified Agro-Input Store'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0D281D]">
            {lang === 'ar'
              ? 'المنتجات الزراعية والمبيدات والأسمدة'
              : 'Agricultural Products, Crop Protection & Nutrition'}
          </h2>
        </div>

        {compactPreview && onViewAll && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={onViewAll}
            className="text-sm font-semibold text-[#0D281D] hover:text-[#B68D40] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
          >
            {lang === 'ar' ? 'عرض جميع المنتجات والمستلزمات' : 'View All Products'}
          </motion.button>
        )}
      </motion.div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-[#E2E8E4]">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat;
          const label =
            cat === 'all'
              ? lang === 'ar'
                ? 'جميع الأقسام'
                : 'All Categories'
              : lang === 'ar'
                ? PRODUCT_CATEGORY_LABELS[cat].ar
                : PRODUCT_CATEGORY_LABELS[cat].en;

          return (
            <motion.button
              key={cat}
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0D281D] text-[#F0D38E] shadow-md'
                  : 'bg-white text-[#4B5E54] border border-[#E2E8E4] hover:bg-[#EDF2EE] hover:text-[#0D281D]'
              }`}
            >
              {label}
            </motion.button>
          );
        })}
      </div>

      {/* Product Grid */}
      {visibleProducts.length === 0 ? (
        <div className="bg-white border border-[#E2E8E4] rounded-xl p-12 text-center text-[#5B6D63]">
          {lang === 'ar'
            ? 'لا توجد منتجات متاحة في هذا التصنيف حاليًا.'
            : 'No products currently available in this category.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProducts.map((product, index) => {
            const selectedPack =
              selectedSizes[product.id] || product.packSizes[0] || product.unit;
            const outOfStock = product.stockQty <= 0;
            const lowStock = product.stockQty > 0 && product.stockQty <= product.minStockAlert;
            const productWhatsapp = `https://wa.me/201102655375?text=${encodeURIComponent(
              `السلام عليكم يا باشمهندس إسلام، محتاج أستفسر أو أطلب منتج: ${product.nameAr} (${selectedPack})`
            )}`;

            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
                whileHover={{
                  y: -6,
                  boxShadow: '0 18px 36px -10px rgba(13, 40, 29, 0.18)',
                  borderColor: '#D9B66C',
                }}
                whileTap={{ scale: 0.985 }}
                className="group bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm transition-colors duration-300"
              >
                <div>
                  {/* صورة المنتج الحقيقية الكبيرة مع زر تكبير */}
                  <div className="relative w-full aspect-[4/3] bg-[#F4F6F4] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setZoomedProduct(product)}
                      className="block w-full h-full cursor-zoom-in"
                      title={lang === 'ar' ? 'اضغط لتكبير صورة المنتج' : 'Click to zoom image'}
                    >
                      {!brokenImages[product.id] && product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={lang === 'ar' ? product.nameAr : product.nameEn}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF3F0] to-[#E1EAE4] text-[#143D2B] p-4">
                          <Sprout className="w-12 h-12 mb-2 opacity-70" />
                          <span className="text-xs font-bold text-center">
                            {lang === 'ar' ? product.nameAr : product.nameEn}
                          </span>
                        </div>
                      )}
                    </button>

                    {/* أيقونة التكبير السريع */}
                    <button
                      type="button"
                      onClick={() => setZoomedProduct(product)}
                      className="absolute top-3 left-3 p-2 rounded-full bg-[#0D281D]/80 text-white hover:bg-[#D9B66C] hover:text-[#081A12] backdrop-blur-md transition-all shadow-md cursor-pointer"
                      aria-label="Zoom"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>

                    {/* شارة القسم على الصورة */}
                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-[#0D281D]/85 text-[#F0D38E] text-[11px] font-bold backdrop-blur-md">
                      {lang === 'ar'
                        ? PRODUCT_CATEGORY_LABELS[product.category].ar
                        : PRODUCT_CATEGORY_LABELS[product.category].en}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="text-xs font-medium text-[#5B6D63] mb-1.5">
                      {product.manufacturer}
                    </div>

                    <h3 className="text-base font-bold text-[#0D281D] leading-snug">
                      <button
                        type="button"
                        onClick={() => onOpenProductModal(product)}
                        className="text-start hover:text-[#B68D40] transition-colors cursor-pointer"
                      >
                        {lang === 'ar' ? product.nameAr : product.nameEn}
                      </button>
                    </h3>

                    {(product.activeIngredientAr || product.activeIngredientEn) && (
                      <p className="mt-1.5 text-xs text-[#4B5E54] line-clamp-1">
                        {lang === 'ar' ? product.activeIngredientAr : product.activeIngredientEn}
                      </p>
                    )}

                    {/* Pack Size Selector */}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <label className="text-xs font-medium text-[#5B6D63] shrink-0">
                        {lang === 'ar' ? 'العبوة المتاحة:' : 'Pack:'}
                      </label>
                      <select
                        value={selectedPack}
                        onChange={(e) =>
                          setSelectedSizes((prev) => ({ ...prev, [product.id]: e.target.value }))
                        }
                        className="text-xs font-bold text-[#0D281D] bg-[#F8F9F7] border border-[#D8E1DC] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0D281D]"
                      >
                        {product.packSizes.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Footer Price + Actions */}
                <div className="px-5 py-4 border-t border-[#EEF2EF] bg-[#FAFCFA] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold font-mono-tabular text-[#0D281D]">
                        {formatCurrency(product.price, lang)}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          outOfStock
                            ? 'text-red-700'
                            : lowStock
                              ? 'text-amber-700'
                              : 'text-[#1E6B47]'
                        }`}
                      >
                        {outOfStock
                          ? lang === 'ar'
                            ? 'نفذت الكمية مؤقتًا'
                            : 'Out of stock'
                          : lowStock
                            ? lang === 'ar'
                              ? `مخزون منخفض (${product.stockQty})`
                              : `Low stock (${product.stockQty})`
                            : lang === 'ar'
                              ? `متاح بالمخزن (${product.stockQty})`
                              : `In stock (${product.stockQty})`}
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => onOpenProductModal(product)}
                      className="px-3 py-1.5 text-xs font-bold text-[#0D281D] bg-white border border-[#D8E1DC] hover:border-[#0D281D] rounded-lg transition-colors cursor-pointer"
                    >
                      {lang === 'ar' ? 'النشرة الفنية' : 'Label'}
                    </motion.button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      disabled={outOfStock}
                      whileHover={{ scale: outOfStock ? 1 : 1.03 }}
                      whileTap={{ scale: outOfStock ? 1 : 0.95 }}
                      onClick={() => handleAdd(product)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold rounded-xl transition-colors ${
                        outOfStock
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : justAddedId === product.id
                            ? 'bg-[#B68D40] text-white cursor-pointer'
                            : 'bg-[#0D281D] hover:bg-[#143D2B] text-white cursor-pointer'
                      }`}
                    >
                      {justAddedId === product.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'تمت الإضافة' : 'Added'}</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{lang === 'ar' ? 'أضف للسلة' : 'Add'}</span>
                        </>
                      )}
                    </motion.button>

                    <motion.a
                      href={productWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold text-white bg-[#128C7E] hover:bg-[#075E54] rounded-xl transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'اطلب واتساب' : 'WhatsApp'}</span>
                    </motion.a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* نافذة تكبير صورة المنتج (Lightbox Zoom) */}
      <AnimatePresence>
        {zoomedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedProduct(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl cursor-default"
            >
              <button
                type="button"
                onClick={() => setZoomedProduct(null)}
                className="absolute top-3 left-3 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={zoomedProduct.imageUrl}
                alt={zoomedProduct.nameAr}
                className="w-full max-h-[75vh] object-contain bg-[#F4F6F4]"
              />
              <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-[#0D281D] text-base">
                    {lang === 'ar' ? zoomedProduct.nameAr : zoomedProduct.nameEn}
                  </h4>
                  <p className="text-xs text-[#5B6D63]">{zoomedProduct.manufacturer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const p = zoomedProduct;
                    setZoomedProduct(null);
                    onOpenProductModal(p);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-[#0D281D] text-[#F0D38E] rounded-lg cursor-pointer"
                >
                  {lang === 'ar' ? 'عرض النشرة الفنية' : 'View Label'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Official Label & Technical Compliance Modal */}
      {selectedProductModal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-[#D8E1DC] max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#EEF2EF] px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B6D63]">
                  {lang === 'ar'
                    ? PRODUCT_CATEGORY_LABELS[selectedProductModal.category].ar
                    : PRODUCT_CATEGORY_LABELS[selectedProductModal.category].en}{' '}
                  · {selectedProductModal.manufacturer}
                </p>
                <h3 className="text-lg font-bold text-[#0D281D]">
                  {lang === 'ar' ? selectedProductModal.nameAr : selectedProductModal.nameEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onOpenProductModal(null)}
                className="p-2 text-[#5B6D63] hover:text-[#0D281D] rounded-lg cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {/* صورة كبيرة واضحة داخل النشرة */}
              {selectedProductModal.imageUrl && (
                <div className="w-full h-56 rounded-xl overflow-hidden border border-[#E2E8E4] bg-[#F4F6F4]">
                  <img
                    src={selectedProductModal.imageUrl}
                    alt={selectedProductModal.nameAr}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8F9F7] border border-[#E2E8E4] rounded-xl p-4">
                <div>
                  <span className="text-xs text-[#5B6D63] block">
                    {lang === 'ar' ? 'المادة الفعالة والتركيز' : 'Active Ingredient'}
                  </span>
                  <span className="font-semibold text-[#0D281D]">
                    {lang === 'ar'
                      ? selectedProductModal.activeIngredientAr || '—'
                      : selectedProductModal.activeIngredientEn || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#5B6D63] block">
                    {lang === 'ar' ? 'رقم التسجيل الرسمي' : 'Official Registration No.'}
                  </span>
                  <span className="font-semibold font-mono-tabular text-[#0D281D]">
                    {selectedProductModal.registrationNumber || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#5B6D63] block">
                    {lang === 'ar' ? 'فترة ما قبل الحصاد (PHI)' : 'Pre-Harvest Interval (PHI)'}
                  </span>
                  <span className="font-semibold font-mono-tabular text-[#0D281D]">
                    {selectedProductModal.phiDays ?? 0}{' '}
                    {lang === 'ar' ? 'أيام' : 'days'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#5B6D63] block">
                    {lang === 'ar' ? 'التشغيلة والصلاحية' : 'Batch & Expiry'}
                  </span>
                  <span className="font-semibold font-mono-tabular text-[#0D281D]">
                    {selectedProductModal.batchNumber || '—'} · {selectedProductModal.expiryDate || '—'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'المحاصيل والآفات المستهدفة' : 'Target Crops & Pests'}
                </h4>
                <p className="text-[#4B5E54]">
                  <strong className="text-[#0D281D]">
                    {lang === 'ar' ? 'المحاصيل: ' : 'Crops: '}
                  </strong>
                  {(selectedProductModal.targetCrops || []).join('، ') || '—'}
                </p>
                <p className="text-[#4B5E54] mt-1">
                  <strong className="text-[#0D281D]">
                    {lang === 'ar' ? 'الآفات / الاستخدام: ' : 'Targets: '}
                  </strong>
                  {(selectedProductModal.targetPests || []).join('، ') || '—'}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#0D281D] mb-1">
                  {lang === 'ar' ? 'معدل الاستخدام المعتمد' : 'Recommended Application Rate'}
                </h4>
                <p className="text-[#3A4D43] leading-relaxed">
                  {lang === 'ar'
                    ? selectedProductModal.dosageAr || 'حسب توصية المهندس الزراعي.'
                    : selectedProductModal.dosageEn || 'As prescribed by agricultural engineer.'}
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-xs sm:text-sm">
                    {lang === 'ar'
                      ? 'تحذيرات السلامة والتداول وفق الملصق الرسمي'
                      : 'Official Label Safety & Regulatory Warnings'}
                  </h4>
                  <p className="text-xs sm:text-sm text-amber-900/90 mt-1 leading-relaxed">
                    {lang === 'ar'
                      ? selectedProductModal.safetyWarningAr
                      : selectedProductModal.safetyWarningEn}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEF2EF] flex items-center justify-between gap-4">
                <div>
                  <div className="text-lg font-bold font-mono-tabular text-[#0D281D]">
                    {formatCurrency(selectedProductModal.price, lang)}
                  </div>
                  {selectedProductModal.stockQty <= 0 && (
                    <div className="text-xs text-red-700 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'غير متوفر حاليًا' : 'Out of stock'}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={selectedProductModal.stockQty <= 0}
                  onClick={() => {
                    handleAdd(selectedProductModal);
                    onOpenProductModal(null);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] disabled:bg-gray-300 rounded-lg transition-colors cursor-pointer"
                >
                  {lang === 'ar' ? 'إضافة إلى سلة الطلبات' : 'Add to Order Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};