import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Box,
  Camera,
  Check,
  Download,
  FileText,
  MessageSquare,
  Plus,
  Printer,
  Send,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import { db, generateId, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  confirmOrderAndCreateInvoice,
  deleteAdminUser,
  deleteArticle,
  ensureSeedDataAsAdmin,
  recordDirectSaleInvoice,
  recordSupplierPurchase,
  removeProduct,
  saveAdminUser,
  saveArticle,
  saveExpense,
  saveProductAndCost,
  saveSiteSettings,
  saveSupplier,
  sendChatMessage,
  updateConsultationResponse,
  updateOrderStatus,
} from '../lib/firestoreService';
import {
  ARTICLE_CATEGORY_LABELS,
  CONSULTATION_CATEGORY_LABELS,
  CONSULTATION_STATUS_LABELS,
  EXPENSE_CATEGORY_LABELS,
  formatCurrency,
  isExpired,
  isExpiringSoon,
  ORDER_STATUS_LABELS,
  PRODUCT_CATEGORY_LABELS,
} from '../lib/i18n';
import {
  AdminUser,
  Article,
  ArticleCategory,
  ChatMessage,
  Consultation,
  ConsultationStatus,
  Conversation,
  CustomerProfile,
  Expense,
  ExpenseCategory,
  InventoryMovement,
  Language,
  Order,
  Product,
  ProductCategory,
  ProductCost,
  Purchase,
  SalesInvoice,
  SiteSettings,
  Supplier,
} from '../types';
import { InvoiceModal } from './InvoiceModal';

interface AdminDashboardProps {
  lang: Language;
  isAdmin: boolean;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  settings: SiteSettings;
  products: Product[];
  articles: Article[];
  onSignIn: () => void;
}

type AdminTab =
  | 'overview'
  | 'inventory'
  | 'orders'
  | 'purchases'
  | 'consultations'
  | 'library'
  | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  lang,
  isAdmin,
  userId,
  userEmail,
  userName,
  settings,
  products,
  articles,
  onSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productCosts, setProductCosts] = useState<Record<string, ProductCost>>({});
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [invoices, setInvoices] = useState<SalesInvoice[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);
  const [adminReplyText, setAdminReplyText] = useState('');

  // Modals / Forms state
  const [previewInvoice, setPreviewInvoice] = useState<SalesInvoice | null>(null);
  const [toast, setToast] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pNameAr, setPNameAr] = useState('');
  const [pNameEn, setPNameEn] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('insecticide');
  const [pActiveAr, setPActiveAr] = useState('');
  const [pActiveEn, setPActiveEn] = useState('');
  const [pManufacturer, setPManufacturer] = useState('');
  const [pPackSizes, setPPackSizes] = useState('1 لتر');
  const [pUnit, setPUnit] = useState('عبوة');
  const [pPrice, setPPrice] = useState('0');
  const [pCostPrice, setPCostPrice] = useState('0');
  const [pStockQty, setPStockQty] = useState('0');
  const [pMinAlert, setPMinAlert] = useState('5');
  const [pBatch, setPBatch] = useState('');
  const [pExpiry, setPExpiry] = useState('');
  const [pRegNo, setPRegNo] = useState('');
  const [pPhi, setPPhi] = useState('7');
  const [pCrops, setPCrops] = useState('');
  const [pPests, setPPests] = useState('');
  const [pDosageAr, setPDosageAr] = useState('');
  const [pWarningAr, setPWarningAr] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');

  // Direct POS Sale State
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posProductId, setPosProductId] = useState('');
  const [posQty, setPosQty] = useState('1');
  const [posDiscount, setPosDiscount] = useState('0');
  const [posPaidAmount, setPosPaidAmount] = useState('');
  const [posItems, setPosItems] = useState<
    Array<{ product: Product; qty: number; packSize: string; unitPrice: number }>
  >([]);

  // Supplier & Purchase Form State
  const [supName, setSupName] = useState('');
  const [supCompany, setSupCompany] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [purSupplierId, setPurSupplierId] = useState('');
  const [purProductId, setPurProductId] = useState('');
  const [purQty, setPurQty] = useState('10');
  const [purUnitCost, setPurUnitCost] = useState('100');
  const [purBatch, setPurBatch] = useState('');
  const [purExpiry, setPurExpiry] = useState('');
  const [purPaid, setPurPaid] = useState('');

  // Expense Form State
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('logistics');
  const [expAmount, setExpAmount] = useState('');

  // Consultation Reply State
  const [consultReplies, setConsultReplies] = useState<
    Record<string, { status: ConsultationStatus; prescription: string }>
  >({});

  // Article Form State
  const [artTitleAr, setArtTitleAr] = useState('');
  const [artTitleEn, setArtTitleEn] = useState('');
  const [artCat, setArtCat] = useState<ArticleCategory>('crops');
  const [artCrop, setArtCrop] = useState('');
  const [artSummaryAr, setArtSummaryAr] = useState('');
  const [artContentAr, setArtContentAr] = useState('');

  // Site Settings Form State
  const [editSettings, setEditSettings] = useState<SiteSettings>(settings);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    setEditSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    if (!isAdmin) return;

    const unsubs = [
      onSnapshot(
        collection(db, 'product_costs'),
        (snap) => {
          const map: Record<string, ProductCost> = {};
          snap.docs.forEach((d) => {
            const data = d.data() as ProductCost;
            map[data.productId] = data;
          });
          setProductCosts(map);
        },
        (e) => handleFirestoreError(e, OperationType.LIST, 'product_costs')
      ),
      onSnapshot(
        query(collection(db, 'suppliers'), orderBy('createdAt', 'desc')),
        (snap) => setSuppliers(snap.docs.map((d) => d.data() as Supplier)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'suppliers')
      ),
      onSnapshot(
        collection(db, 'customers'),
        (snap) => setCustomers(snap.docs.map((d) => d.data() as CustomerProfile)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'customers')
      ),
      onSnapshot(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
        (snap) => setOrders(snap.docs.map((d) => d.data() as Order)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'orders')
      ),
      onSnapshot(
        query(collection(db, 'sales_invoices'), orderBy('createdAt', 'desc')),
        (snap) => setInvoices(snap.docs.map((d) => d.data() as SalesInvoice)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'sales_invoices')
      ),
      onSnapshot(
        query(collection(db, 'purchases'), orderBy('createdAt', 'desc')),
        (snap) => setPurchases(snap.docs.map((d) => d.data() as Purchase)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'purchases')
      ),
      onSnapshot(
        query(collection(db, 'expenses'), orderBy('createdAt', 'desc')),
        (snap) => setExpenses(snap.docs.map((d) => d.data() as Expense)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'expenses')
      ),
      onSnapshot(
        query(collection(db, 'inventory_movements'), orderBy('createdAt', 'desc')),
        (snap) => setMovements(snap.docs.map((d) => d.data() as InventoryMovement)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'inventory_movements')
      ),
      onSnapshot(
        query(collection(db, 'consultations'), orderBy('createdAt', 'desc')),
        (snap) => setConsultations(snap.docs.map((d) => d.data() as Consultation)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'consultations')
      ),
      onSnapshot(
        query(collection(db, 'conversations'), orderBy('updatedAt', 'desc')),
        (snap) => setConversations(snap.docs.map((d) => d.data() as Conversation)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'conversations')
      ),
      onSnapshot(
        collection(db, 'admins'),
        (snap) => setAdminUsers(snap.docs.map((d) => d.data() as AdminUser)),
        (e) => handleFirestoreError(e, OperationType.LIST, 'admins')
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || !activeConversationId) return;
    const q = query(
      collection(db, 'conversations', activeConversationId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => setActiveMessages(snap.docs.map((d) => d.data() as ChatMessage)),
      (e) => handleFirestoreError(e, OperationType.LIST, `conversations/${activeConversationId}/messages`)
    );
    return () => unsub();
  }, [isAdmin, activeConversationId]);

  // Financial & Inventory KPIs
  const metrics = useMemo(() => {
    const totalSales = invoices.reduce((sum, inv) => sum + inv.totalRevenue, 0);
    const grossProfit = invoices.reduce((sum, inv) => sum + inv.netProfit, 0);
    const totalPurchases = purchases.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalExpenses = expenses.reduce((sum, ex) => sum + ex.amount, 0);
    const netBusinessProfit = grossProfit - totalExpenses;
    const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
    const lowStockProducts = products.filter((p) => p.stockQty <= p.minStockAlert);
    const expiringProducts = products.filter((p) => isExpiringSoon(p.expiryDate));
    const newConsultsCount = consultations.filter((c) => c.status === 'new').length;

    // Group last 6 months or dates for chart
    const monthlyMap: Record<string, { sales: number; purchases: number; expenses: number }> = {};
    invoices.forEach((inv) => {
      const m = (inv.issuedAt || '').slice(0, 7) || '2026-11';
      if (!monthlyMap[m]) monthlyMap[m] = { sales: 0, purchases: 0, expenses: 0 };
      monthlyMap[m].sales += inv.totalRevenue;
    });
    purchases.forEach((pur) => {
      const m = (pur.purchaseDate || '').slice(0, 7) || '2026-11';
      if (!monthlyMap[m]) monthlyMap[m] = { sales: 0, purchases: 0, expenses: 0 };
      monthlyMap[m].purchases += pur.totalAmount;
    });
    expenses.forEach((ex) => {
      const m = (ex.expenseDate || '').slice(0, 7) || '2026-11';
      if (!monthlyMap[m]) monthlyMap[m] = { sales: 0, purchases: 0, expenses: 0 };
      monthlyMap[m].expenses += ex.amount;
    });
    const chartSeries = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);

    return {
      totalSales,
      grossProfit,
      totalPurchases,
      totalExpenses,
      netBusinessProfit,
      pendingOrdersCount,
      lowStockProducts,
      expiringProducts,
      newConsultsCount,
      chartSeries,
    };
  }, [invoices, purchases, expenses, orders, products, consultations]);

  if (!isAdmin) {
    return (
      <section className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 sm:p-12 space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#EBF2EE] flex items-center justify-center text-[#0D281D]">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-[#0D281D]">
            {lang === 'ar' ? 'منطقة محمية — إدارة المهندس إسلام' : 'Protected Admin Console'}
          </h2>
          <p className="text-sm text-[#4B5E54] leading-relaxed">
            {lang === 'ar'
              ? 'لوحة التحكم وبيانات المبيعات والمشتريات والأرباح محمية ولا يدخل إليها إلا مالك المنصة والمستخدمون المصرح لهم فقط.'
              : 'Sales, purchases, margins, and client records are strictly protected and restricted to authorized administrators.'}
          </p>
          {!userId ? (
            <button
              type="button"
              onClick={onSignIn}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
            >
              {lang === 'ar' ? 'تسجيل دخول المالك عبر Google' : 'Admin Sign In'}
            </button>
          ) : (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {lang === 'ar'
                ? `الحساب الحالي (${userEmail}) غير مدرج ضمن قائمة صلاحيات الإدارة.`
                : `Account (${userEmail}) does not have admin privileges.`}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Handlers
  const openEditProduct = (prod?: Product) => {
    if (prod) {
      setEditingProductId(prod.id);
      setPNameAr(prod.nameAr);
      setPNameEn(prod.nameEn);
      setPCategory(prod.category);
      setPActiveAr(prod.activeIngredientAr || '');
      setPActiveEn(prod.activeIngredientEn || '');
      setPManufacturer(prod.manufacturer);
      setPPackSizes(prod.packSizes.join(', '));
      setPUnit(prod.unit);
      setPPrice(String(prod.price));
      setPCostPrice(String(productCosts[prod.id]?.costPrice ?? Math.round(prod.price * 0.72)));
      setPStockQty(String(prod.stockQty));
      setPMinAlert(String(prod.minStockAlert));
      setPBatch(prod.batchNumber || '');
      setPExpiry(prod.expiryDate || '');
      setPRegNo(prod.registrationNumber || '');
      setPPhi(String(prod.phiDays ?? 0));
      setPCrops((prod.targetCrops || []).join('، '));
      setPPests((prod.targetPests || []).join('، '));
      setPDosageAr(prod.dosageAr || '');
      setPWarningAr(prod.safetyWarningAr || '');
      setPImageUrl(prod.imageUrl || '/src/assets/images/product_bio_stimulant_1794660311078.jpg');
    } else {
      setEditingProductId(null);
      setPNameAr('');
      setPNameEn('');
      setPCategory('insecticide');
      setPActiveAr('');
      setPActiveEn('');
      setPManufacturer('');
      setPPackSizes('1 لتر');
      setPUnit('عبوة');
      setPPrice('0');
      setPCostPrice('0');
      setPStockQty('0');
      setPMinAlert('5');
      setPBatch('');
      setPExpiry('');
      setPRegNo('');
      setPPhi('7');
      setPCrops('');
      setPPests('');
      setPDosageAr('');
      setPWarningAr('');
      setPImageUrl('/src/assets/images/product_bio_stimulant_1794660311078.jpg');
    }
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingProductId || generateId('prod');
    const packArr = pPackSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await saveProductAndCost(
      {
        id,
        nameAr: pNameAr.trim(),
        nameEn: pNameEn.trim() || pNameAr.trim(),
        category: pCategory,
        activeIngredientAr: pActiveAr.trim(),
        activeIngredientEn: pActiveEn.trim(),
        manufacturer: pManufacturer.trim(),
        packSizes: packArr.length > 0 ? packArr : [pUnit],
        unit: pUnit.trim() || 'عبوة',
        price: Number(pPrice || 0),
        stockQty: Number(pStockQty || 0),
        minStockAlert: Number(pMinAlert || 5),
        batchNumber: pBatch.trim(),
        expiryDate: pExpiry.trim(),
        registrationNumber: pRegNo.trim(),
        phiDays: Number(pPhi || 0),
        targetCrops: pCrops
          .split(/[،,]/)
          .map((s) => s.trim())
          .filter(Boolean),
        targetPests: pPests
          .split(/[،,]/)
          .map((s) => s.trim())
          .filter(Boolean),
        dosageAr: pDosageAr.trim(),
        dosageEn: pDosageAr.trim(),
        safetyWarningAr: pWarningAr.trim(),
        safetyWarningEn: pWarningAr.trim(),
        imageUrl: pImageUrl.trim(),
        isActive: true,
      },
      Number(pCostPrice || 0),
      pManufacturer.trim(),
      !editingProductId
    );
    setShowProductForm(false);
    showToast(lang === 'ar' ? 'تم حفظ الصنف وتحديث المخزون بنجاح' : 'Product saved');
  };

  const handleConfirmOrder = async (order: Order) => {
    setBusyId(order.id);
    try {
      const inv = await confirmOrderAndCreateInvoice(order, productCosts);
      setPreviewInvoice(inv);
      showToast(
        lang === 'ar'
          ? `تم تأكيد الطلب وإصدار الفاتورة ${inv.invoiceNumber} وخصم المخزون`
          : `Invoice ${inv.invoiceNumber} issued`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAddPosItem = () => {
    const prod = products.find((p) => p.id === posProductId);
    if (!prod) return;
    const qty = Math.max(1, Number(posQty || 1));
    setPosItems((prev) => [
      ...prev,
      {
        product: prod,
        qty,
        packSize: prod.packSizes[0] || prod.unit,
        unitPrice: prod.price,
      },
    ]);
  };

  const handleCreatePosInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posItems.length === 0 || !posCustomerName.trim()) return;
    const subtotal = posItems.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const discount = Number(posDiscount || 0);
    const total = Math.max(0, subtotal - discount);
    const paid = posPaidAmount ? Number(posPaidAmount) : total;

    const inv = await recordDirectSaleInvoice({
      customerName: posCustomerName.trim(),
      items: posItems,
      discount,
      paidAmount: paid,
      productCostsMap: productCosts,
    });
    setPosItems([]);
    setPosCustomerName('');
    setPosDiscount('0');
    setPosPaidAmount('');
    setPreviewInvoice(inv);
    showToast(lang === 'ar' ? `تم إصدار الفاتورة ${inv.invoiceNumber}` : `Invoice ${inv.invoiceNumber} created`);
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim() || !supPhone.trim()) return;
    await saveSupplier(
      {
        id: generateId('sup'),
        name: supName.trim(),
        company: supCompany.trim(),
        phone: supPhone.trim(),
        balance: 0,
      },
      true
    );
    setSupName('');
    setSupCompany('');
    setSupPhone('');
    showToast(lang === 'ar' ? 'تمت إضافة المورد' : 'Supplier added');
  };

  const handleRecordPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find((s) => s.id === purSupplierId);
    const prod = products.find((p) => p.id === purProductId);
    if (!supplier || !prod) return;
    const qty = Math.max(1, Number(purQty || 1));
    const unitCost = Math.max(0, Number(purUnitCost || 0));
    const totalAmount = qty * unitCost;
    const paidAmount = purPaid ? Number(purPaid) : totalAmount;

    await recordSupplierPurchase({
      id: generateId('pur'),
      purchaseNumber: `PUR-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      items: [
        {
          productId: prod.id,
          nameAr: prod.nameAr,
          qty,
          unitCost,
          lineTotal: totalAmount,
          batchNumber: purBatch.trim() || prod.batchNumber,
          expiryDate: purExpiry.trim() || prod.expiryDate,
        },
      ],
      totalAmount,
      paidAmount,
      paymentStatus: paidAmount >= totalAmount ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
      purchaseDate: new Date().toISOString().slice(0, 10),
    });
    setPurBatch('');
    setPurExpiry('');
    setPurPaid('');
    showToast(lang === 'ar' ? 'تم تسجيل فاتورة المشتريات وإضافة الكمية للمخزون' : 'Purchase recorded');
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount) return;
    await saveExpense({
      id: generateId('exp'),
      title: expTitle.trim(),
      category: expCat,
      amount: Number(expAmount),
      expenseDate: new Date().toISOString().slice(0, 10),
    });
    setExpTitle('');
    setExpAmount('');
    showToast(lang === 'ar' ? 'تم تسجيل المصروف' : 'Expense saved');
  };

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitleAr.trim() || !artSummaryAr.trim() || !artContentAr.trim()) return;
    await saveArticle(
      {
        id: generateId('art'),
        titleAr: artTitleAr.trim(),
        titleEn: artTitleEn.trim() || artTitleAr.trim(),
        category: artCat,
        summaryAr: artSummaryAr.trim(),
        summaryEn: artSummaryAr.trim(),
        contentAr: artContentAr.trim(),
        contentEn: artContentAr.trim(),
        targetCrop: artCrop.trim(),
        imageUrl: '/src/assets/images/library_field_agronomy_1794660312804.jpg',
        readMinutes: 5,
        publishedAt: new Date().toISOString().slice(0, 10),
      },
      true
    );
    setArtTitleAr('');
    setArtTitleEn('');
    setArtSummaryAr('');
    setArtContentAr('');
    setArtCrop('');
    showToast(lang === 'ar' ? 'تم نشر المقال في المكتبة الزراعية' : 'Article published');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSiteSettings(editSettings);
    showToast(lang === 'ar' ? 'تم حفظ إعدادات الهوية والملف الشخصي' : 'Profile settings saved');
  };

  const handleUploadAdminPortrait = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setEditSettings((prev) => ({
            ...prev,
            portraitUrl: canvas.toDataURL('image/jpeg', 0.86),
          }));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExportCsv = () => {
    const headers = ['InvoiceNumber', 'Customer', 'Date', 'Revenue', 'Cost', 'NetProfit', 'Status'];
    const rows = invoices.map((i) => [
      i.invoiceNumber,
      `"${i.customerName}"`,
      i.issuedAt,
      i.totalRevenue,
      i.totalCost,
      i.netProfit,
      i.paymentStatus,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `islam-agro-financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{ id: AdminTab; ar: string; en: string; icon: React.ReactNode }> = [
    { id: 'overview', ar: 'التقارير والأرباح', en: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'inventory', ar: 'المنتجات والمخزون', en: 'Inventory', icon: <Box className="w-4 h-4" /> },
    { id: 'orders', ar: 'المبيعات والفواتير', en: 'Sales & Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'purchases', ar: 'المشتريات والموردين', en: 'Purchases', icon: <Truck className="w-4 h-4" /> },
    { id: 'consultations', ar: 'الاستشارات والرسائل', en: 'Consultations & Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'library', ar: 'المكتبة الزراعية', en: 'Library CMS', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', ar: 'الهوية والصلاحيات', en: 'Profile & Access', icon: <Settings className="w-4 h-4" /> },
  ];

  const maxChartVal = Math.max(
    1,
    ...metrics.chartSeries.flatMap(([, v]) => [v.sales, v.purchases + v.expenses])
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-[#0D281D] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-semibold text-[#D9B66C]">
            {lang === 'ar' ? 'لوحة تحكم المهندس الزراعي' : 'Engineer Management Console'}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
            {lang === 'ar' ? 'إدارة المبيعات والمشتريات والمخزون والعملاء' : 'ERP Operations & Agronomy Console'}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={async () => {
              await ensureSeedDataAsAdmin();
              showToast(lang === 'ar' ? 'تمت مزامنة البيانات الأساسية في Firestore' : 'Database seeded');
            }}
            className="px-3.5 py-2 text-xs font-semibold bg-[#143D2B] hover:bg-[#1C523B] border border-[#2F6D50] rounded-lg cursor-pointer"
          >
            {lang === 'ar' ? 'مزامنة البيانات الأساسية' : 'Sync Base Data'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0D281D] bg-[#D9B66C] hover:bg-[#C6A052] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'تصدير تقرير مالي CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2 no-print">
          <Check className="w-4 h-4 text-emerald-700" />
          <span>{toast}</span>
        </div>
      )}

      {/* Workspace Split: Sidebar + Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-white border border-[#E2E8E4] rounded-2xl p-3 space-y-1 no-print">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#0D281D] text-white'
                  : 'text-[#3A4D43] hover:bg-[#F1F5F2]'
              }`}
            >
              {t.icon}
              <span>{lang === 'ar' ? t.ar : t.en}</span>
            </button>
          ))}
        </aside>

        {/* Main Tab Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: OVERVIEW & FINANCIAL REPORTS */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 8 KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'إجمالي المبيعات' : 'Total Sales'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-[#0D281D] mt-1">
                    {formatCurrency(metrics.totalSales, lang)}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'إجمالي المشتريات' : 'Total Purchases'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-[#0D281D] mt-1">
                    {formatCurrency(metrics.totalPurchases, lang)}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'صافي الأرباح (بعد المصروفات)' : 'Net Profit'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-emerald-800 mt-1">
                    {formatCurrency(metrics.netBusinessProfit, lang)}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'المصروفات التشغيلية' : 'Expenses'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-amber-800 mt-1">
                    {formatCurrency(metrics.totalExpenses, lang)}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'العملاء المسجلون' : 'Clients'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-[#0D281D] mt-1">
                    {customers.length}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'الطلبات الجديدة' : 'Pending Orders'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-[#0D281D] mt-1">
                    {metrics.pendingOrdersCount}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'الأصناف المتاحة' : 'Active SKUs'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-[#0D281D] mt-1">
                    {products.length}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8E4] rounded-xl p-4">
                  <div className="text-xs text-[#5B6D63]">{lang === 'ar' ? 'تنبيهات المخزون والصلاحية' : 'Stock Alerts'}</div>
                  <div className="text-xl font-bold font-mono-tabular text-red-700 mt-1">
                    {metrics.lowStockProducts.length + metrics.expiringProducts.length}
                  </div>
                </div>
              </div>

              {/* Monthly Financial SVG Bar Chart */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="text-base font-bold text-[#0D281D]">
                    {lang === 'ar'
                      ? 'التقارير الشهرية: المبيعات مقابل المشتريات والمصروفات'
                      : 'Monthly Report: Sales vs. Purchases & Expenses'}
                  </h3>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#0D281D]">
                      <span className="w-3 h-3 bg-[#0D281D] rounded-xs inline-block" />
                      {lang === 'ar' ? 'المبيعات' : 'Sales'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#5B6D63]">
                      <span className="w-3 h-3 bg-[#B68D40] rounded-xs inline-block" />
                      {lang === 'ar' ? 'المشتريات والمصروفات' : 'Purchases & Expenses'}
                    </span>
                  </div>
                </div>

                {metrics.chartSeries.length === 0 ? (
                  <p className="text-sm text-[#5B6D63] py-6 text-center">
                    {lang === 'ar'
                      ? 'ستظهر الرسوم البيانية فور تسجيل أول فاتورة مبيعات أو مشتريات.'
                      : 'Charts populate automatically once sales or purchases are recorded.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 items-end h-48 pt-4 border-b border-[#E2E8E4]">
                    {metrics.chartSeries.map(([month, vals]) => {
                      const salesH = Math.round((vals.sales / maxChartVal) * 140);
                      const costH = Math.round(((vals.purchases + vals.expenses) / maxChartVal) * 140);
                      return (
                        <div key={month} className="flex flex-col items-center gap-2">
                          <div className="flex items-end gap-1.5 h-36">
                            <div
                              style={{ height: `${Math.max(4, salesH)}px` }}
                              className="w-5 bg-[#0D281D] rounded-t"
                              title={`Sales: ${vals.sales}`}
                            />
                            <div
                              style={{ height: `${Math.max(4, costH)}px` }}
                              className="w-5 bg-[#B68D40] rounded-t"
                              title={`Costs: ${vals.purchases + vals.expenses}`}
                            />
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[#5B6D63]">
                            {month}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Stock & Expiry Alerts Table */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0D281D] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>
                    {lang === 'ar'
                      ? 'تنبيهات انخفاض المخزون وقرب انتهاء الصلاحية'
                      : 'Low Stock & Expiry Alerts'}
                  </span>
                </h3>
                {metrics.lowStockProducts.length === 0 && metrics.expiringProducts.length === 0 ? (
                  <p className="text-sm text-[#4B5E54]">
                    {lang === 'ar'
                      ? 'جميع الأصناف في المخزن ضمن الحد الآمن وصلاحيتها سارية.'
                      : 'All inventory batches are above minimum thresholds and valid.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-[#E2E8E4] text-xs text-[#5B6D63]">
                          <th className="py-2 text-start">{lang === 'ar' ? 'الصنف' : 'Product'}</th>
                          <th className="py-2 text-start">{lang === 'ar' ? 'التشغيلة' : 'Batch'}</th>
                          <th className="py-2 text-start">{lang === 'ar' ? 'الصلاحية' : 'Expiry'}</th>
                          <th className="py-2 text-end">{lang === 'ar' ? 'المتاح / الحد' : 'Qty / Min'}</th>
                          <th className="py-2 text-start ps-4">{lang === 'ar' ? 'التنبيه' : 'Status'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EF]">
                        {Array.from(
                          new Set([...metrics.lowStockProducts, ...metrics.expiringProducts])
                        ).map((p) => {
                          const expired = isExpired(p.expiryDate);
                          const soon = isExpiringSoon(p.expiryDate);
                          const low = p.stockQty <= p.minStockAlert;
                          return (
                            <tr key={p.id}>
                              <td className="py-2.5 font-semibold text-[#0D281D]">{p.nameAr}</td>
                              <td className="py-2.5 font-mono-tabular text-xs">{p.batchNumber || '—'}</td>
                              <td className="py-2.5 font-mono-tabular text-xs">{p.expiryDate || '—'}</td>
                              <td className="py-2.5 text-end font-mono-tabular">
                                {p.stockQty} / {p.minStockAlert}
                              </td>
                              <td className="py-2.5 ps-4 text-xs font-semibold">
                                {expired ? (
                                  <span className="text-red-700">منتهي الصلاحية</span>
                                ) : soon ? (
                                  <span className="text-amber-700">قريب الانتهاء</span>
                                ) : low ? (
                                  <span className="text-amber-700">مخزون منخفض</span>
                                ) : null}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: INVENTORY & PRODUCTS */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'إدارة المنتجات والمخزون والتشغيلات' : 'Products & Stock Control'}
                </h3>
                <button
                  type="button"
                  onClick={() => openEditProduct()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'إضافة منتج جديد' : 'Add Product'}</span>
                </button>
              </div>

              {showProductForm && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-white border border-[#D8E1DC] rounded-2xl p-6 space-y-4"
                >
                  <h4 className="font-bold text-[#0D281D]">
                    {editingProductId
                      ? lang === 'ar'
                        ? 'تعديل بيانات المنتج والمخزون'
                        : 'Edit Product'
                      : lang === 'ar'
                        ? 'إضافة منتج زراعي جديد'
                        : 'New Product'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    <div>
                      <label className="block text-xs font-semibold mb-1">اسم المنتج (عربي)</label>
                      <input required value={pNameAr} onChange={(e) => setPNameAr(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Product Name (EN)</label>
                      <input value={pNameEn} onChange={(e) => setPNameEn(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">القسم</label>
                      <select value={pCategory} onChange={(e) => setPCategory(e.target.value as ProductCategory)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white">
                        {(Object.keys(PRODUCT_CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
                          <option key={cat} value={cat}>{PRODUCT_CATEGORY_LABELS[cat].ar}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">المادة الفعالة (عربي)</label>
                      <input value={pActiveAr} onChange={(e) => setPActiveAr(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Active Ingredient (EN)</label>
                      <input value={pActiveEn} onChange={(e) => setPActiveEn(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">الشركة المنتجة</label>
                      <input required value={pManufacturer} onChange={(e) => setPManufacturer(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">الأحجام المتاحة (مفصولة بفاصلة)</label>
                      <input required value={pPackSizes} onChange={(e) => setPPackSizes(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">سعر البيع</label>
                      <input type="number" min="0" required value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">سعر التكلفة (خاص بالإدارة)</label>
                      <input type="number" min="0" required value={pCostPrice} onChange={(e) => setPCostPrice(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">الكمية المتاحة</label>
                      <input type="number" min="0" required value={pStockQty} onChange={(e) => setPStockQty(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">تنبيه الحد الأدنى</label>
                      <input type="number" min="0" required value={pMinAlert} onChange={(e) => setPMinAlert(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">رقم التشغيلة (Batch)</label>
                      <input value={pBatch} onChange={(e) => setPBatch(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">تاريخ الصلاحية</label>
                      <input type="date" value={pExpiry} onChange={(e) => setPExpiry(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">رقم التسجيل بوزارة الزراعة</label>
                      <input value={pRegNo} onChange={(e) => setPRegNo(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">فترة الأمان (PHI بالأيام)</label>
                      <input type="number" min="0" value={pPhi} onChange={(e) => setPPhi(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="block text-xs font-semibold mb-1">المحاصيل المستهدفة</label>
                      <input value={pCrops} onChange={(e) => setPCrops(e.target.value)} placeholder="الطماطم، البطاطس، العنب" className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">الآفات / الأمراض</label>
                      <input value={pPests} onChange={(e) => setPPests(e.target.value)} placeholder="البياض الدقيقي، توتا أبسولوتا" className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">معدل الاستخدام المعتمد</label>
                      <textarea rows={2} value={pDosageAr} onChange={(e) => setPDosageAr(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">تحذيرات الملصق الرسمي</label>
                      <textarea rows={2} value={pWarningAr} onChange={(e) => setPWarningAr(e.target.value)} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                      {lang === 'ar' ? 'حفظ المنتج' : 'Save Product'}
                    </button>
                    <button type="button" onClick={() => setShowProductForm(false)} className="px-4 py-2.5 text-sm font-semibold text-[#5B6D63] border border-[#D8E1DC] rounded-lg cursor-pointer">
                      {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </form>
              )}

              {/* Products Table */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F8F9F7] border-b border-[#E2E8E4] text-xs text-[#5B6D63]">
                      <tr>
                        <th className="py-3 px-4 text-start">{lang === 'ar' ? 'المنتج' : 'Product'}</th>
                        <th className="py-3 px-4 text-start">{lang === 'ar' ? 'التشغيلة / الصلاحية' : 'Batch / Exp'}</th>
                        <th className="py-3 px-4 text-end">{lang === 'ar' ? 'التكلفة' : 'Cost'}</th>
                        <th className="py-3 px-4 text-end">{lang === 'ar' ? 'البيع' : 'Price'}</th>
                        <th className="py-3 px-4 text-end">{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
                        <th className="py-3 px-4 text-end">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2EF]">
                      {products.map((p) => {
                        const cost = productCosts[p.id]?.costPrice ?? 0;
                        const low = p.stockQty <= p.minStockAlert;
                        return (
                          <tr key={p.id} className="hover:bg-[#FAFBF9]">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#0D281D]">{p.nameAr}</div>
                              <div className="text-xs text-[#5B6D63]">
                                {PRODUCT_CATEGORY_LABELS[p.category].ar} · {p.manufacturer}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-xs text-[#4B5E54]">
                              {p.batchNumber || '—'} · {p.expiryDate || '—'}
                            </td>
                            <td className="py-3 px-4 text-end font-mono-tabular text-xs text-[#5B6D63]">
                              {formatCurrency(cost, lang)}
                            </td>
                            <td className="py-3 px-4 text-end font-mono-tabular font-semibold text-[#0D281D]">
                              {formatCurrency(p.price, lang)}
                            </td>
                            <td className={`py-3 px-4 text-end font-mono-tabular font-bold ${low ? 'text-red-700' : 'text-[#0D281D]'}`}>
                              {p.stockQty}
                            </td>
                            <td className="py-3 px-4 text-end space-x-2 space-x-reverse whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                className="text-xs font-semibold text-[#0D281D] hover:text-[#B68D40] cursor-pointer"
                              >
                                {lang === 'ar' ? 'تعديل' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await removeProduct(p.id);
                                  showToast(lang === 'ar' ? 'تم حذف الصنف' : 'Deleted');
                                }}
                                className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                              >
                                {lang === 'ar' ? 'حذف' : 'Delete'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Inventory Movements Ledger */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-3">
                <h4 className="font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'سجل حركة دخول وخروج المخزون' : 'Stock Movement Audit Ledger'}
                </h4>
                {movements.length === 0 ? (
                  <p className="text-xs text-[#5B6D63]">
                    {lang === 'ar' ? 'لا توجد حركات مسجلة بعد.' : 'No movements logged yet.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-[#E2E8E4] text-[#5B6D63]">
                          <th className="py-2 text-start">الصنف</th>
                          <th className="py-2 text-start">النوع</th>
                          <th className="py-2 text-end">التغير</th>
                          <th className="py-2 text-end">الرصيد الجديد</th>
                          <th className="py-2 text-start ps-3">المرجع / ملاحظات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EF]">
                        {movements.slice(0, 20).map((m) => (
                          <tr key={m.id}>
                            <td className="py-2 font-semibold text-[#0D281D]">{m.productNameAr}</td>
                            <td className="py-2">
                              {m.type === 'in_purchase'
                                ? 'دخول مشتريات'
                                : m.type === 'out_sale'
                                  ? 'خروج مبيعات'
                                  : m.type === 'adjustment'
                                    ? 'تسوية جردية'
                                    : 'مرتجع'}
                            </td>
                            <td className={`py-2 text-end font-mono-tabular font-bold ${m.quantityDelta >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                              {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                            </td>
                            <td className="py-2 text-end font-mono-tabular">{m.newQty}</td>
                            <td className="py-2 ps-3 text-[#5B6D63]">
                              {m.referenceId ? `${m.referenceId} · ` : ''}
                              {m.notes || ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SALES, ORDERS & INVOICES */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Direct POS / Walk-in Invoice Creator */}
              <form
                onSubmit={handleCreatePosInvoice}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#B68D40]" />
                  <span>{lang === 'ar' ? 'إصدار فاتورة بيع مباشر (وخصم فوري من المخزون)' : 'Direct Sales Invoice Builder'}</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                  <input
                    required
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    placeholder={lang === 'ar' ? 'اسم العميل / المزرعة' : 'Customer Name'}
                    className="border border-[#D8E1DC] rounded-lg px-3 py-2"
                  />
                  <select
                    value={posProductId}
                    onChange={(e) => setPosProductId(e.target.value)}
                    className="border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white"
                  >
                    <option value="">{lang === 'ar' ? 'اختر الصنف...' : 'Select Product...'}</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nameAr} ({p.stockQty})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={posQty}
                    onChange={(e) => setPosQty(e.target.value)}
                    placeholder="الكمية"
                    className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular"
                  />
                  <button
                    type="button"
                    onClick={handleAddPosItem}
                    className="px-4 py-2 text-xs font-semibold bg-[#EDF2EE] hover:bg-[#DCE7E0] text-[#0D281D] rounded-lg cursor-pointer"
                  >
                    + {lang === 'ar' ? 'إضافة صنف للفاتورة' : 'Add Line'}
                  </button>
                </div>

                {posItems.length > 0 && (
                  <div className="bg-[#F8F9F7] border border-[#E2E8E4] rounded-xl p-4 space-y-3 text-sm">
                    {posItems.map((it, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span>{it.product.nameAr} × {it.qty}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tabular font-semibold">
                            {formatCurrency(it.qty * it.unitPrice, lang)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPosItems((prev) => prev.filter((_, idx) => idx !== i))}
                            className="text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8E4]">
                      <input
                        type="number"
                        min="0"
                        value={posDiscount}
                        onChange={(e) => setPosDiscount(e.target.value)}
                        placeholder="الخصم (ج.م)"
                        className="bg-white border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={posPaidAmount}
                        onChange={(e) => setPosPaidAmount(e.target.value)}
                        placeholder="المبلغ المدفوع (اتركه فارغًا للدفع الكامل)"
                        className="bg-white border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular text-xs"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
                      >
                        {lang === 'ar' ? 'اعتماد وطباعة الفاتورة' : 'Issue Invoice'}
                      </button>
                    </div>
                  </div>
                )}
              </form>

              {/* Incoming Customer Orders */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'طلبات العملاء الواردة' : 'Customer Purchase Orders'}
                </h3>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#5B6D63]">لا توجد طلبات واردة حاليًا.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.map((ord) => {
                      const st = ORDER_STATUS_LABELS[ord.status];
                      return (
                        <div key={ord.id} className="border border-[#E2E8E4] rounded-xl p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-mono-tabular font-bold text-[#0D281D]">
                                {ord.orderNumber}
                              </span>
                              <span className="mx-2 text-[#9EB0A6]">·</span>
                              <span className="font-semibold text-sm">{ord.customerName}</span>
                              <span className="mx-2 text-[#9EB0A6]">·</span>
                              <span className="font-mono-tabular text-xs text-[#5B6D63]">{ord.customerPhone}</span>
                            </div>
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${st.tone}`}>
                              {lang === 'ar' ? st.ar : st.en}
                            </span>
                          </div>
                          <div className="text-xs text-[#4B5E54]">
                            {ord.items.map((i) => `${i.nameAr} (${i.qty})`).join(' · ')} —{' '}
                            <strong className="font-mono-tabular text-[#0D281D]">
                              {formatCurrency(ord.totalAmount, lang)}
                            </strong>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {ord.status === 'pending' && (
                              <button
                                type="button"
                                disabled={busyId === ord.id}
                                onClick={() => handleConfirmOrder(ord)}
                                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
                              >
                                {busyId === ord.id
                                  ? 'جاري التنفيذ...'
                                  : 'اعتماد وإصدار فاتورة وخصم المخزون'}
                              </button>
                            )}
                            {ord.status === 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(ord, 'shipped')}
                                className="px-3 py-1.5 text-xs font-semibold text-[#0D281D] bg-[#EDF2EE] rounded-lg cursor-pointer"
                              >
                                تحويل إلى قيد الشحن
                              </button>
                            )}
                            {ord.status === 'shipped' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(ord, 'delivered')}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg cursor-pointer"
                              >
                                تأكيد التسليم للعميل
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Issued Sales Invoices */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'سجل فواتير المبيعات والأرباح' : 'Issued Sales Invoices'}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8E4] text-xs text-[#5B6D63]">
                        <th className="py-2 text-start">رقم الفاتورة</th>
                        <th className="py-2 text-start">العميل</th>
                        <th className="py-2 text-start">التاريخ</th>
                        <th className="py-2 text-end">الإجمالي</th>
                        <th className="py-2 text-end">الربح الصافي</th>
                        <th className="py-2 text-end">طباعة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2EF]">
                      {invoices.map((inv) => (
                        <tr key={inv.id}>
                          <td className="py-2.5 font-mono-tabular font-semibold text-[#0D281D]">
                            {inv.invoiceNumber}
                          </td>
                          <td className="py-2.5">{inv.customerName}</td>
                          <td className="py-2.5 font-mono-tabular text-xs text-[#5B6D63]">{inv.issuedAt}</td>
                          <td className="py-2.5 text-end font-mono-tabular font-semibold">
                            {formatCurrency(inv.totalRevenue, lang)}
                          </td>
                          <td className="py-2.5 text-end font-mono-tabular font-semibold text-emerald-700">
                            {formatCurrency(inv.netProfit, lang)}
                          </td>
                          <td className="py-2.5 text-end">
                            <button
                              type="button"
                              onClick={() => setPreviewInvoice(inv)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D281D] hover:text-[#B68D40] cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>معاينة</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PURCHASES, SUPPLIERS & EXPENSES */}
          {activeTab === 'purchases' && (
            <div className="space-y-6">
              {/* Suppliers */}
              <form
                onSubmit={handleAddSupplier}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'تسجيل مورد جديد' : 'Add Supplier'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                  <input required value={supName} onChange={(e) => setSupName(e.target.value)} placeholder="اسم المورد" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  <input value={supCompany} onChange={(e) => setSupCompany(e.target.value)} placeholder="الشركة" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  <input required value={supPhone} onChange={(e) => setSupPhone(e.target.value)} placeholder="رقم الهاتف" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                    حفظ المورد
                  </button>
                </div>
              </form>

              {/* Record Purchase */}
              <form
                onSubmit={handleRecordPurchase}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'تسجيل فاتورة مشتريات وتوريد للمخزون' : 'Record Supplier Purchase'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  <select required value={purSupplierId} onChange={(e) => setPurSupplierId(e.target.value)} className="border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white">
                    <option value="">اختر المورد...</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} {s.company ? `(${s.company})` : ''}</option>
                    ))}
                  </select>
                  <select required value={purProductId} onChange={(e) => setPurProductId(e.target.value)} className="border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white">
                    <option value="">اختر الصنف المورّد...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.nameAr}</option>
                    ))}
                  </select>
                  <input type="number" min="1" required value={purQty} onChange={(e) => setPurQty(e.target.value)} placeholder="الكمية الواردة" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  <input type="number" min="0" required value={purUnitCost} onChange={(e) => setPurUnitCost(e.target.value)} placeholder="تكلفة الوحدة" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  <input value={purBatch} onChange={(e) => setPurBatch(e.target.value)} placeholder="رقم التشغيلة الجديدة" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  <input type="date" value={purExpiry} onChange={(e) => setPurExpiry(e.target.value)} className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                </div>
                <div className="flex items-center gap-3">
                  <input type="number" min="0" value={purPaid} onChange={(e) => setPurPaid(e.target.value)} placeholder="المدفوع للمورد (اتركه فارغًا للدفع الكامل)" className="border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm font-mono-tabular flex-1 max-w-xs" />
                  <button type="submit" className="px-5 py-2 text-sm font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                    تسجيل التوريد وإضافة للمخزون
                  </button>
                </div>
              </form>

              {/* Expenses */}
              <form
                onSubmit={handleAddExpense}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'تسجيل المصروفات التشغيلية' : 'Operating Expenses'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                  <input required value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="بند المصروف (مثال: نقل شحنة)" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  <select value={expCat} onChange={(e) => setExpCat(e.target.value as ExpenseCategory)} className="border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white">
                    {(Object.keys(EXPENSE_CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => (
                      <option key={cat} value={cat}>{EXPENSE_CATEGORY_LABELS[cat].ar}</option>
                    ))}
                  </select>
                  <input type="number" min="0" required value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="المبلغ" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                    حفظ المصروف
                  </button>
                </div>
                {expenses.length > 0 && (
                  <div className="pt-3 border-t border-[#EEF2EF] divide-y divide-[#EEF2EF] text-sm">
                    {expenses.slice(0, 8).map((ex) => (
                      <div key={ex.id} className="py-2 flex items-center justify-between">
                        <span>{ex.title} · <span className="text-xs text-[#5B6D63]">{EXPENSE_CATEGORY_LABELS[ex.category].ar}</span></span>
                        <span className="font-mono-tabular font-semibold">{formatCurrency(ex.amount, lang)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* TAB 5: CONSULTATIONS & DIRECT CHAT */}
          {activeTab === 'consultations' && (
            <div className="space-y-6">
              {/* Consultations */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'طلبات الاستشارات الزراعية' : 'Agronomic Consultations'}
                </h3>
                {consultations.length === 0 ? (
                  <p className="text-sm text-[#5B6D63]">لا توجد استشارات واردة حاليًا.</p>
                ) : (
                  <div className="space-y-4">
                    {consultations.map((con) => {
                      const draft = consultReplies[con.id] || {
                        status: con.status,
                        prescription: con.prescription || '',
                      };
                      const st = CONSULTATION_STATUS_LABELS[con.status];
                      return (
                        <div key={con.id} className="border border-[#E2E8E4] rounded-xl p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-[#0D281D]">{con.customerName}</span>
                              <span className="mx-2 text-[#9EB0A6]">·</span>
                              <span className="text-sm font-semibold">{con.cropType}</span>
                              <span className="mx-2 text-[#9EB0A6]">·</span>
                              <span className="text-xs text-[#5B6D63]">
                                {CONSULTATION_CATEGORY_LABELS[con.issueCategory].ar} · {con.customerPhone}
                              </span>
                            </div>
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${st.tone}`}>
                              {st.ar}
                            </span>
                          </div>
                          <p className="text-sm text-[#3A4D43] bg-[#F8F9F7] p-3 rounded-lg">
                            {con.symptomsDescription}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setConsultReplies((prev) => ({
                                  ...prev,
                                  [con.id]: { ...draft, status: e.target.value as ConsultationStatus },
                                }))
                              }
                              className="border border-[#D8E1DC] rounded-lg px-3 py-2 text-xs bg-white"
                            >
                              <option value="new">طلب جديد</option>
                              <option value="reviewing">قيد التشخيص</option>
                              <option value="scheduled">موعد محدد</option>
                              <option value="completed">مكتملة بتوصية فنية</option>
                            </select>
                            <input
                              value={draft.prescription}
                              onChange={(e) =>
                                setConsultReplies((prev) => ({
                                  ...prev,
                                  [con.id]: { ...draft, prescription: e.target.value },
                                }))
                              }
                              placeholder="اكتب التوصية الفنية / برنامج الرش أو التسميد..."
                              className="sm:col-span-2 border border-[#D8E1DC] rounded-lg px-3 py-2 text-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateConsultationResponse(con, {
                                status: draft.status,
                                prescription: draft.prescription,
                                engineerNotes: '',
                              });
                              showToast('تم إرسال الرد الفني وإشعار العميل');
                            }}
                            className="px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer"
                          >
                            حفظ التوصية وإشعار العميل
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Client Direct Chat Inbox */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[440px]">
                <div className="md:col-span-4 border-e border-[#E2E8E4] overflow-y-auto divide-y divide-[#EEF2EF]">
                  <div className="p-3.5 bg-[#F8F9F7] font-bold text-xs text-[#0D281D]">
                    محادثات العملاء ({conversations.length})
                  </div>
                  {conversations.map((conv) => (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setActiveConversationId(conv.id)}
                      className={`w-full text-start p-3.5 hover:bg-[#F4F7F5] cursor-pointer ${
                        activeConversationId === conv.id ? 'bg-[#EBF2EE]' : ''
                      }`}
                    >
                      <div className="text-sm font-bold text-[#0D281D]">{conv.customerName}</div>
                      <div className="text-xs text-[#5B6D63] truncate">{conv.lastMessage}</div>
                    </button>
                  ))}
                </div>

                <div className="md:col-span-8 flex flex-col">
                  {!activeConversationId ? (
                    <div className="flex-1 flex items-center justify-center text-sm text-[#5B6D63]">
                      اختر محادثة من القائمة للرد على العميل
                    </div>
                  ) : (
                    <>
                      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F8F9F7]">
                        {activeMessages.map((m) => (
                          <div key={m.id} className={`flex ${m.senderRole === 'admin' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] rounded-xl px-3.5 py-2 text-sm ${m.senderRole === 'admin' ? 'bg-[#0D281D] text-white' : 'bg-white border border-[#D8E1DC]'}`}>
                              {m.text}
                            </div>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!adminReplyText.trim() || !userId) return;
                          const conv = conversations.find((c) => c.id === activeConversationId);
                          await sendChatMessage({
                            conversationId: activeConversationId,
                            customerId: conv?.customerId || activeConversationId,
                            customerName: conv?.customerName || 'عميل',
                            senderId: userId,
                            senderRole: 'admin',
                            senderName: 'م. إسلام',
                            text: adminReplyText,
                          });
                          setAdminReplyText('');
                        }}
                        className="p-3 border-t border-[#E2E8E4] flex gap-2"
                      >
                        <input
                          value={adminReplyText}
                          onChange={(e) => setAdminReplyText(e.target.value)}
                          placeholder="اكتب ردك للعميل..."
                          className="flex-1 border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm"
                        />
                        <button type="submit" className="px-4 py-2 bg-[#0D281D] text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                          <Send className="w-3.5 h-3.5" />
                          <span>إرسال</span>
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: AGRICULTURAL LIBRARY CMS */}
          {activeTab === 'library' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddArticle}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'نشر مقال أو نشرة فنية جديدة' : 'Publish Library Guide'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <input required value={artTitleAr} onChange={(e) => setArtTitleAr(e.target.value)} placeholder="عنوان المقال بالعربية" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  <input value={artTitleEn} onChange={(e) => setArtTitleEn(e.target.value)} placeholder="English Title (Optional)" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  <select value={artCat} onChange={(e) => setArtCat(e.target.value as ArticleCategory)} className="border border-[#D8E1DC] rounded-lg px-3 py-2 bg-white">
                    {(Object.keys(ARTICLE_CATEGORY_LABELS) as ArticleCategory[]).map((cat) => (
                      <option key={cat} value={cat}>{ARTICLE_CATEGORY_LABELS[cat].ar}</option>
                    ))}
                  </select>
                  <input value={artCrop} onChange={(e) => setArtCrop(e.target.value)} placeholder="المحصول المستهدف" className="border border-[#D8E1DC] rounded-lg px-3 py-2" />
                </div>
                <input required value={artSummaryAr} onChange={(e) => setArtSummaryAr(e.target.value)} placeholder="ملخص قصير للمقال" className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm" />
                <textarea required rows={4} value={artContentAr} onChange={(e) => setArtContentAr(e.target.value)} placeholder="المحتوى الفني والجرعات المعتمدة..." className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm" />
                <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                  نشر في المكتبة الزراعية
                </button>
              </form>

              <div className="bg-white border border-[#E2E8E4] rounded-2xl divide-y divide-[#EEF2EF]">
                {articles.map((art) => (
                  <div key={art.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-bold text-sm text-[#0D281D]">{art.titleAr}</div>
                      <div className="text-xs text-[#5B6D63]">
                        {ARTICLE_CATEGORY_LABELS[art.category].ar} · {art.publishedAt}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteArticle(art.id);
                        showToast('تم حذف المقال');
                      }}
                      className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: PROFILE IDENTITY & RBAC */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'تحديث الهوية الشخصية وصورة المهندس' : 'Engineer Identity & Portrait'}
                </h3>
                <div className="flex flex-wrap items-center gap-5 pb-4 border-b border-[#EEF2EF]">
                  <img
                    src={editSettings.portraitUrl}
                    alt="Engineer ISLAM"
                    className="w-24 h-28 object-cover object-top rounded-xl border border-[#D8E1DC]"
                  />
                  <div className="space-y-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0D281D] text-white rounded-lg cursor-pointer">
                      <Camera className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'رفع صورتك الشخصية الأصلية' : 'Upload Original Portrait'}</span>
                      <input type="file" accept="image/*" onChange={handleUploadAdminPortrait} className="sr-only" />
                    </label>
                    <p className="text-xs text-[#5B6D63]">
                      {lang === 'ar'
                        ? 'تُعرض الصورة في منتصف الصفحة الرئيسية بجودة عالية مع الحفاظ الكامل على ملامحها.'
                        : 'Displayed prominently at the center of the homepage exactly as uploaded.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-semibold mb-1">اللقب المهني (عربي)</label>
                    <input value={editSettings.titleAr} onChange={(e) => setEditSettings({ ...editSettings, titleAr: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Professional Title (EN)</label>
                    <input value={editSettings.titleEn} onChange={(e) => setEditSettings({ ...editSettings, titleEn: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">رقم الواتساب (بالصيغة الدولية)</label>
                    <input value={editSettings.whatsappNumber} onChange={(e) => setEditSettings({ ...editSettings, whatsappNumber: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">رقم الترخيص النقابي</label>
                    <input value={editSettings.licenseNumber || ''} onChange={(e) => setEditSettings({ ...editSettings, licenseNumber: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular" />
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <label className="block text-xs font-semibold mb-1">التعريف الاحترافي (عربي)</label>
                    <textarea rows={3} value={editSettings.bioAr} onChange={(e) => setEditSettings({ ...editSettings, bioAr: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Professional Bio (EN)</label>
                    <textarea rows={3} value={editSettings.bioEn} onChange={(e) => setEditSettings({ ...editSettings, bioEn: e.target.value })} className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2" />
                  </div>
                </div>

                <button type="submit" className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer">
                  حفظ التعديلات
                </button>
              </form>

              {/* Admin Users & RBAC */}
              <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-[#0D281D] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#B68D40]" />
                  <span>{lang === 'ar' ? 'إدارة المستخدمين وصلاحيات الوصول' : 'Admin Access Control'}</span>
                </h3>
                <p className="text-xs text-[#5B6D63]">
                  المالك الأساسي المفعل تلقائيًا: <span className="font-mono-tabular font-semibold">comfanta74@gmail.com</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                  <input value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} placeholder="User UID" className="border border-[#D8E1DC] rounded-lg px-3 py-2 font-mono-tabular text-xs" />
                  <input value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="Email" className="border border-[#D8E1DC] rounded-lg px-3 py-2 text-xs" />
                  <input value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="الاسم" className="border border-[#D8E1DC] rounded-lg px-3 py-2 text-xs" />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
                      await saveAdminUser({
                        uid: newAdminUid.trim(),
                        email: newAdminEmail.trim(),
                        name: newAdminName.trim() || newAdminEmail.trim(),
                        role: 'manager',
                      });
                      setNewAdminUid('');
                      setNewAdminEmail('');
                      setNewAdminName('');
                      showToast('تمت إضافة صلاحية المشرف');
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] rounded-lg cursor-pointer"
                  >
                    منح صلاحية إدارة
                  </button>
                </div>

                {adminUsers.length > 0 && (
                  <div className="divide-y divide-[#EEF2EF] text-sm pt-2">
                    {adminUsers.map((adm) => (
                      <div key={adm.uid} className="py-2 flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-[#0D281D]">{adm.name}</span>
                          <span className="mx-2 text-xs text-[#5B6D63] font-mono-tabular">{adm.email}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteAdminUser(adm.uid)}
                          className="text-xs font-semibold text-red-700 cursor-pointer"
                        >
                          إلغاء الصلاحية
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Printable Invoice Modal */}
      <InvoiceModal
        invoice={previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        lang={lang}
        settings={settings}
      />
    </section>
  );
};
