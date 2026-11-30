export type Language = 'ar' | 'en';

export type ActiveView =
  | 'home'
  | 'products'
  | 'services'
  | 'library'
  | 'portal'
  | 'admin';

export type ProductCategory =
  | 'insecticide'
  | 'fungicide'
  | 'herbicide'
  | 'fertilizer'
  | 'micronutrient'
  | 'growth_regulator'
  | 'seeds'
  | 'irrigation';

export interface SiteSettings {
  engineerNameAr: string;
  engineerNameEn: string;
  titleAr: string;
  titleEn: string;
  bioAr: string;
  bioEn: string;
  portraitUrl: string;
  whatsappNumber: string;
  phone?: string;
  email?: string;
  locationAr?: string;
  locationEn?: string;
  licenseNumber?: string;
  yearsExperience?: number;
  updatedAt?: unknown;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'manager' | 'agronomist';
  createdAt?: unknown;
}

export interface Product {
  id: string;
  nameAr: string;
  nameEn: string;
  category: ProductCategory;
  activeIngredientAr?: string;
  activeIngredientEn?: string;
  manufacturer: string;
  packSizes: string[];
  unit: string;
  price: number;
  stockQty: number;
  minStockAlert: number;
  batchNumber?: string;
  expiryDate?: string;
  registrationNumber?: string;
  targetCrops?: string[];
  targetPests?: string[];
  dosageAr?: string;
  dosageEn?: string;
  safetyWarningAr?: string;
  safetyWarningEn?: string;
  phiDays?: number;
  imageUrl?: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductCost {
  productId: string;
  costPrice: number;
  supplierId?: string;
  supplierName?: string;
  updatedAt?: unknown;
}

export interface Supplier {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  balance: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  farmLocation?: string;
  farmAreaFeddan?: number;
  primaryCrops?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  nameAr: string;
  nameEn: string;
  packSize: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cash_on_delivery' | 'bank_transfer' | 'credit_account';

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  notes?: string;
  invoiceId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SalesInvoice {
  id: string;
  invoiceNumber: string;
  orderId?: string;
  customerId?: string;
  customerName: string;
  items: Array<OrderItem & { unitCost?: number }>;
  subtotal: number;
  discount: number;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  paidAmount: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  issuedAt: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PurchaseItem {
  productId: string;
  nameAr: string;
  qty: number;
  unitCost: number;
  lineTotal: number;
  batchNumber?: string;
  expiryDate?: string;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplierName: string;
  items: PurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  notes?: string;
  purchaseDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ExpenseCategory = 'logistics' | 'warehouse' | 'marketing' | 'utilities' | 'salaries' | 'other';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  notes?: string;
  expenseDate: string;
  createdAt?: unknown;
}

export type MovementType = 'in_purchase' | 'out_sale' | 'adjustment' | 'return';

export interface InventoryMovement {
  id: string;
  productId: string;
  productNameAr: string;
  type: MovementType;
  quantityDelta: number;
  previousQty: number;
  newQty: number;
  batchNumber?: string;
  expiryDate?: string;
  referenceId?: string;
  notes?: string;
  createdBy: string;
  createdAt?: unknown;
}

export type ConsultationIssueCategory = 'pest' | 'disease' | 'fertilization' | 'irrigation' | 'soil' | 'general';
export type ConsultationStatus = 'new' | 'reviewing' | 'scheduled' | 'completed';

export interface Consultation {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  cropType: string;
  farmArea?: string;
  issueCategory: ConsultationIssueCategory;
  symptomsDescription: string;
  preferredDate?: string;
  status: ConsultationStatus;
  engineerNotes?: string;
  prescription?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  lastMessage: string;
  unreadByAdmin: number;
  unreadByCustomer: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: 'customer' | 'admin';
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export type ArticleCategory = 'crops' | 'pests' | 'diseases' | 'fertilization' | 'bulletins';

export interface Article {
  id: string;
  titleAr: string;
  titleEn: string;
  category: ArticleCategory;
  summaryAr: string;
  summaryEn: string;
  contentAr: string;
  contentEn: string;
  targetCrop?: string;
  recommendedProductIds?: string[];
  imageUrl?: string;
  readMinutes: number;
  publishedAt: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppNotification {
  id: string;
  userId: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  type: 'order' | 'consultation' | 'chat' | 'stock';
  referenceId?: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface CartItem {
  product: Product;
  packSize: string;
  qty: number;
}
