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

// صور افتراضية عالية الجودة لكل قسم في حال تعطل رابط الصورة المخزن في قاعدة البيانات
const CATEGORY_FALLBACK_IMAGES: Record<ProductCategory, string> = {
  insecticide:
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=85',
  fungicide:
    'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=900&q=85',
  herbicide:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=85',
  fertilizer:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=85',
  micronutrient:
    'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=900&q=85',
  growth_regulator:
    'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=85',
  seeds:
    'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=85',
  irrigation:
    'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=900&q=85',
};

const resolveProductImage = (product: Product): string => {
  const url = (product.imageUrl || '').trim();
  // إذا كان الرابط يبدأ بـ http أو data: أو مسار صحيح من public نستخدمه، وإلا نعرض صورة القسم المعتمدة
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:image/')) {
    return url;
  }
  return CATEGORY_FALLBACK_IMAGES[product.category] || CATEGORY_FALLBACK_IMAGES.fertilizer;
};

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
            const displayImage = brokenImages[product.id]
              ? CATEGORY_FALLBACK_IMAGES[product.category]
              : resolveProductImage(product);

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
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt={lang === 'ar' ? product.nameAr : product.nameEn}
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (!brokenImages[product.id]) {
                              setBrokenImages((prev) => ({ ...prev, [product.id]: true }));
                            }
                          }}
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
