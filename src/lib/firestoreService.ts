import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_PRODUCTS,
} from '../data/seedData';
import {
  AdminUser,
  Article,
  CartItem,
  Consultation,
  CustomerProfile,
  Expense,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCost,
  Purchase,
  SalesInvoice,
  SiteSettings,
  Supplier,
} from '../types';
import {
  auth,
  db,
  generateId,
  handleFirestoreError,
  OperationType,
} from './firebase';

export async function ensureSeedDataAsAdmin(): Promise<void> {
  try {
    const settingsRef = doc(db, 'site_settings', 'main');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      await setDoc(settingsRef, {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
    }

    const productsSnap = await getDocs(collection(db, 'products'));
    if (productsSnap.empty) {
      const batch = writeBatch(db);
      for (const item of INITIAL_PRODUCTS) {
        const ref = doc(db, 'products', item.id);
        batch.set(ref, {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const costRef = doc(db, 'product_costs', item.id);
        batch.set(costRef, {
          productId: item.id,
          costPrice: Math.round(item.price * 0.72),
          supplierName: item.manufacturer,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    const articlesSnap = await getDocs(collection(db, 'articles'));
    if (articlesSnap.empty) {
      const batch = writeBatch(db);
      for (const art of INITIAL_ARTICLES) {
        const ref = doc(db, 'articles', art.id);
        batch.set(ref, {
          ...art,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_initial_data');
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'site_settings/main';
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      engineerNameAr: settings.engineerNameAr.slice(0, 100),
      engineerNameEn: settings.engineerNameEn.slice(0, 100),
      titleAr: settings.titleAr.slice(0, 120),
      titleEn: settings.titleEn.slice(0, 120),
      bioAr: settings.bioAr.slice(0, 1000),
      bioEn: settings.bioEn.slice(0, 1000),
      portraitUrl: settings.portraitUrl.slice(0, 600000),
      whatsappNumber: settings.whatsappNumber.slice(0, 30),
      phone: (settings.phone || '').slice(0, 30),
      email: (settings.email || '').slice(0, 120),
      locationAr: (settings.locationAr || '').slice(0, 200),
      locationEn: (settings.locationEn || '').slice(0, 200),
      licenseNumber: (settings.licenseNumber || '').slice(0, 80),
      yearsExperience: Number(settings.yearsExperience || 0),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertCustomerProfile(profile: Omit<CustomerProfile, 'createdAt' | 'updatedAt'>): Promise<void> {
  const path = `customers/${profile.uid}`;
  try {
    const ref = doc(db, 'customers', profile.uid);
    const snap = await getDoc(ref);
    const payload: Record<string, unknown> = {
      uid: profile.uid,
      name: profile.name.slice(0, 140),
      email: profile.email.slice(0, 150),
      phone: (profile.phone || '').slice(0, 30),
      farmLocation: (profile.farmLocation || '').slice(0, 200),
      farmAreaFeddan: Number(profile.farmAreaFeddan || 0),
      primaryCrops: (profile.primaryCrops || '').slice(0, 240),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createCustomerOrder(params: {
  customerId: string;
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  cart: CartItem[];
}): Promise<Order> {
  const orderId = generateId('ord');
  const orderNumber = `ORD-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
  const items = params.cart.map((c) => ({
    productId: c.product.id,
    nameAr: c.product.nameAr,
    nameEn: c.product.nameEn,
    packSize: c.packSize,
    qty: c.qty,
    unitPrice: c.product.price,
    lineTotal: Number((c.qty * c.product.price).toFixed(2)),
  }));
  const subtotal = Number(items.reduce((acc, item) => acc + item.lineTotal, 0).toFixed(2));
  const orderPayload: Order = {
    id: orderId,
    orderNumber,
    customerId: params.customerId,
    customerName: params.customerName.slice(0, 140),
    customerPhone: params.customerPhone.slice(0, 30),
    shippingAddress: params.shippingAddress.slice(0, 300),
    items,
    subtotal,
    discount: 0,
    totalAmount: subtotal,
    status: 'pending',
    paymentMethod: params.paymentMethod,
    notes: (params.notes || '').slice(0, 500),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), {
      ...orderPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return orderPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function cancelPendingOrder(orderId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function confirmOrderAndCreateInvoice(
  order: Order,
  productCostsMap: Record<string, ProductCost>
): Promise<SalesInvoice> {
  const invoiceId = generateId('inv');
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
  const adminUid = auth.currentUser?.uid || 'admin';

  try {
    let createdInvoice: SalesInvoice | null = null;

    await runTransaction(db, async (transaction) => {
      const orderRef = doc(db, 'orders', order.id);
      const orderSnap = await transaction.get(orderRef);
      if (!orderSnap.exists()) {
        throw new Error('Order not found');
      }

      const productSnapshots = await Promise.all(
        order.items.map((item) => transaction.get(doc(db, 'products', item.productId)))
      );

      let totalCost = 0;
      const invoiceItems = order.items.map((item, idx) => {
        const prodSnap = productSnapshots[idx];
        const unitCost = productCostsMap[item.productId]?.costPrice ?? Math.round(item.unitPrice * 0.72);
        totalCost += unitCost * item.qty;

        if (prodSnap.exists()) {
          const currentQty = Number(prodSnap.data().stockQty || 0);
          const nextQty = Math.max(0, currentQty - item.qty);
          transaction.update(prodSnap.ref, {
            stockQty: nextQty,
            updatedAt: serverTimestamp(),
          });

          const movId = generateId('mov');
          transaction.set(doc(db, 'inventory_movements', movId), {
            id: movId,
            productId: item.productId,
            productNameAr: item.nameAr,
            type: 'out_sale',
            quantityDelta: -item.qty,
            previousQty: currentQty,
            newQty: nextQty,
            batchNumber: String(prodSnap.data().batchNumber || ''),
            expiryDate: String(prodSnap.data().expiryDate || ''),
            referenceId: invoiceNumber,
            notes: `صرف فاتورة طلب ${order.orderNumber}`,
            createdBy: adminUid,
            createdAt: serverTimestamp(),
          });
        }

        return { ...item, unitCost };
      });

      const netProfit = Number((order.totalAmount - totalCost).toFixed(2));
      const invoiceData: SalesInvoice = {
        id: invoiceId,
        invoiceNumber,
        orderId: order.id,
        customerId: order.customerId,
        customerName: order.customerName,
        items: invoiceItems,
        subtotal: order.subtotal,
        discount: order.discount,
        totalRevenue: order.totalAmount,
        totalCost: Number(totalCost.toFixed(2)),
        netProfit,
        paidAmount: order.paymentMethod === 'credit_account' ? 0 : order.totalAmount,
        paymentStatus: order.paymentMethod === 'credit_account' ? 'unpaid' : 'paid',
        issuedAt: new Date().toISOString().slice(0, 10),
      };

      transaction.set(doc(db, 'sales_invoices', invoiceId), {
        ...invoiceData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      transaction.update(orderRef, {
        status: 'confirmed',
        invoiceId,
        updatedAt: serverTimestamp(),
      });

      const notifId = generateId('ntf');
      transaction.set(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: order.customerId,
        titleAr: `تم تأكيد طلبك ${order.orderNumber}`,
        titleEn: `Order ${order.orderNumber} Confirmed`,
        bodyAr: `تم اعتماد الطلب وإصدار الفاتورة رقم ${invoiceNumber} وجاري تجهيز الشحنة.`,
        bodyEn: `Your order has been confirmed and invoice ${invoiceNumber} was issued.`,
        type: 'order',
        referenceId: order.id,
        isRead: false,
        createdAt: serverTimestamp(),
      });

      createdInvoice = invoiceData;
    });

    if (!createdInvoice) {
      throw new Error('Failed to issue invoice');
    }
    return createdInvoice;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${order.id}`);
  }
}

export async function updateOrderStatus(order: Order, nextStatus: OrderStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', order.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    const notifId = generateId('ntf');
    const labels: Record<OrderStatus, { ar: string; en: string }> = {
      pending: { ar: 'قيد المراجعة', en: 'Pending' },
      confirmed: { ar: 'مؤكد', en: 'Confirmed' },
      shipped: { ar: 'قيد الشحن للمزرعة', en: 'Shipped' },
      delivered: { ar: 'تم التسليم بنجاح', en: 'Delivered' },
      cancelled: { ar: 'ملغي', en: 'Cancelled' },
    };
    await setDoc(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: order.customerId,
      titleAr: `تحديث حالة الطلب ${order.orderNumber}`,
      titleEn: `Order ${order.orderNumber} Update`,
      bodyAr: `حالة طلبك الآن: ${labels[nextStatus].ar}`,
      bodyEn: `Your order status is now: ${labels[nextStatus].en}`,
      type: 'order',
      referenceId: order.id,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

export async function saveProductAndCost(
  product: Omit<Product, 'createdAt' | 'updatedAt'>,
  costPrice: number,
  supplierName?: string,
  isNew = false
): Promise<void> {
  try {
    const prodRef = doc(db, 'products', product.id);
    const cleanProduct: Record<string, unknown> = {
      id: product.id,
      nameAr: product.nameAr.slice(0, 160),
      nameEn: product.nameEn.slice(0, 160),
      category: product.category,
      activeIngredientAr: (product.activeIngredientAr || '').slice(0, 200),
      activeIngredientEn: (product.activeIngredientEn || '').slice(0, 200),
      manufacturer: product.manufacturer.slice(0, 120),
      packSizes: product.packSizes.slice(0, 10),
      unit: product.unit.slice(0, 40),
      price: Number(product.price),
      stockQty: Number(product.stockQty),
      minStockAlert: Number(product.minStockAlert),
      batchNumber: (product.batchNumber || '').slice(0, 60),
      expiryDate: (product.expiryDate || '').slice(0, 30),
      registrationNumber: (product.registrationNumber || '').slice(0, 80),
      targetCrops: (product.targetCrops || []).slice(0, 15),
      targetPests: (product.targetPests || []).slice(0, 15),
      dosageAr: (product.dosageAr || '').slice(0, 500),
      dosageEn: (product.dosageEn || '').slice(0, 500),
      safetyWarningAr: (product.safetyWarningAr || '').slice(0, 600),
      safetyWarningEn: (product.safetyWarningEn || '').slice(0, 600),
      phiDays: Number(product.phiDays || 0),
      imageUrl: (product.imageUrl || '').slice(0, 600000),
      isActive: Boolean(product.isActive),
      updatedAt: serverTimestamp(),
    };

    if (isNew) {
      await setDoc(prodRef, { ...cleanProduct, createdAt: serverTimestamp() });
      const movId = generateId('mov');
      await setDoc(doc(db, 'inventory_movements', movId), {
        id: movId,
        productId: product.id,
        productNameAr: product.nameAr.slice(0, 160),
        type: 'adjustment',
        quantityDelta: Number(product.stockQty),
        previousQty: 0,
        newQty: Number(product.stockQty),
        batchNumber: (product.batchNumber || '').slice(0, 60),
        expiryDate: (product.expiryDate || '').slice(0, 30),
        notes: 'رصيد افتتاحي عند إضافة الصنف',
        createdBy: auth.currentUser?.uid || 'admin',
        createdAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(prodRef);
      const prevQty = existingSnap.exists() ? Number(existingSnap.data().stockQty || 0) : 0;
      await updateDoc(prodRef, cleanProduct);
      if (prevQty !== Number(product.stockQty)) {
        const movId = generateId('mov');
        await setDoc(doc(db, 'inventory_movements', movId), {
          id: movId,
          productId: product.id,
          productNameAr: product.nameAr.slice(0, 160),
          type: 'adjustment',
          quantityDelta: Number(product.stockQty) - prevQty,
          previousQty: prevQty,
          newQty: Number(product.stockQty),
          batchNumber: (product.batchNumber || '').slice(0, 60),
          expiryDate: (product.expiryDate || '').slice(0, 30),
          notes: 'تسوية كمية المخزون من لوحة التحكم',
          createdBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
        });
      }
    }

    await setDoc(doc(db, 'product_costs', product.id), {
      productId: product.id,
      costPrice: Number(costPrice),
      supplierName: (supplierName || product.manufacturer).slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function recordSupplierPurchase(purchase: Omit<Purchase, 'createdAt' | 'updatedAt'>): Promise<void> {
  const adminUid = auth.currentUser?.uid || 'admin';
  try {
    await runTransaction(db, async (transaction) => {
      const prodSnapshots = await Promise.all(
        purchase.items.map((item) => transaction.get(doc(db, 'products', item.productId)))
      );

      for (let i = 0; i < purchase.items.length; i++) {
        const item = purchase.items[i];
        const prodSnap = prodSnapshots[i];
        if (prodSnap.exists()) {
          const prevQty = Number(prodSnap.data().stockQty || 0);
          const nextQty = prevQty + item.qty;
          const updates: Record<string, unknown> = {
            stockQty: nextQty,
            updatedAt: serverTimestamp(),
          };
          if (item.batchNumber) updates.batchNumber = item.batchNumber.slice(0, 60);
          if (item.expiryDate) updates.expiryDate = item.expiryDate.slice(0, 30);

          transaction.update(prodSnap.ref, updates);

          transaction.set(doc(db, 'product_costs', item.productId), {
            productId: item.productId,
            costPrice: item.unitCost,
            supplierId: purchase.supplierId,
            supplierName: purchase.supplierName.slice(0, 160),
            updatedAt: serverTimestamp(),
          });

          const movId = generateId('mov');
          transaction.set(doc(db, 'inventory_movements', movId), {
            id: movId,
            productId: item.productId,
            productNameAr: item.nameAr.slice(0, 160),
            type: 'in_purchase',
            quantityDelta: item.qty,
            previousQty: prevQty,
            newQty: nextQty,
            batchNumber: (item.batchNumber || '').slice(0, 60),
            expiryDate: (item.expiryDate || '').slice(0, 30),
            referenceId: purchase.purchaseNumber,
            notes: `توريد مشتريات من ${purchase.supplierName}`,
            createdBy: adminUid,
            createdAt: serverTimestamp(),
          });
        }
      }

      transaction.set(doc(db, 'purchases', purchase.id), {
        ...purchase,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `purchases/${purchase.id}`);
  }
}

export async function recordDirectSaleInvoice(params: {
  customerName: string;
  items: Array<{ product: Product; qty: number; packSize: string; unitPrice: number }>;
  discount: number;
  paidAmount: number;
  productCostsMap: Record<string, ProductCost>;
}): Promise<SalesInvoice> {
  const invoiceId = generateId('inv');
  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
  const adminUid = auth.currentUser?.uid || 'admin';

  try {
    let createdInvoice: SalesInvoice | null = null;
    await runTransaction(db, async (transaction) => {
      const prodSnapshots = await Promise.all(
        params.items.map((item) => transaction.get(doc(db, 'products', item.product.id)))
      );

      let subtotal = 0;
      let totalCost = 0;
      const lineItems = params.items.map((item, idx) => {
        const lineTotal = Number((item.qty * item.unitPrice).toFixed(2));
        subtotal += lineTotal;
        const unitCost = params.productCostsMap[item.product.id]?.costPrice ?? Math.round(item.unitPrice * 0.72);
        totalCost += unitCost * item.qty;

        const prodSnap = prodSnapshots[idx];
        if (prodSnap.exists()) {
          const prevQty = Number(prodSnap.data().stockQty || 0);
          const nextQty = Math.max(0, prevQty - item.qty);
          transaction.update(prodSnap.ref, {
            stockQty: nextQty,
            updatedAt: serverTimestamp(),
          });
          const movId = generateId('mov');
          transaction.set(doc(db, 'inventory_movements', movId), {
            id: movId,
            productId: item.product.id,
            productNameAr: item.product.nameAr.slice(0, 160),
            type: 'out_sale',
            quantityDelta: -item.qty,
            previousQty: prevQty,
            newQty: nextQty,
            batchNumber: String(prodSnap.data().batchNumber || ''),
            expiryDate: String(prodSnap.data().expiryDate || ''),
            referenceId: invoiceNumber,
            notes: `بيع مباشر للعميل ${params.customerName}`,
            createdBy: adminUid,
            createdAt: serverTimestamp(),
          });
        }

        return {
          productId: item.product.id,
          nameAr: item.product.nameAr,
          nameEn: item.product.nameEn,
          packSize: item.packSize,
          qty: item.qty,
          unitPrice: item.unitPrice,
          unitCost,
          lineTotal,
        };
      });

      const totalRevenue = Math.max(0, Number((subtotal - params.discount).toFixed(2)));
      const netProfit = Number((totalRevenue - totalCost).toFixed(2));
      const paymentStatus =
        params.paidAmount >= totalRevenue ? 'paid' : params.paidAmount > 0 ? 'partial' : 'unpaid';

      const invoiceData: SalesInvoice = {
        id: invoiceId,
        invoiceNumber,
        customerName: params.customerName.slice(0, 140),
        items: lineItems,
        subtotal: Number(subtotal.toFixed(2)),
        discount: Number(params.discount),
        totalRevenue,
        totalCost: Number(totalCost.toFixed(2)),
        netProfit,
        paidAmount: Number(params.paidAmount),
        paymentStatus,
        issuedAt: new Date().toISOString().slice(0, 10),
      };

      transaction.set(doc(db, 'sales_invoices', invoiceId), {
        ...invoiceData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      createdInvoice = invoiceData;
    });

    if (!createdInvoice) throw new Error('Failed to create direct invoice');
    return createdInvoice;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `sales_invoices/${invoiceId}`);
  }
}

export async function saveSupplier(supplier: Omit<Supplier, 'createdAt' | 'updatedAt'>, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'suppliers', supplier.id);
    const data = {
      ...supplier,
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(ref, { ...data, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, data);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `suppliers/${supplier.id}`);
  }
}

export async function saveExpense(expense: Omit<Expense, 'createdAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'expenses', expense.id), {
      ...expense,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `expenses/${expense.id}`);
  }
}

export async function submitConsultation(consultation: Omit<Consultation, 'createdAt' | 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'consultations', consultation.id), {
      ...consultation,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `consultations/${consultation.id}`);
  }
}

export async function updateConsultationResponse(
  consultation: Consultation,
  updates: Pick<Consultation, 'status' | 'engineerNotes' | 'prescription'>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'consultations', consultation.id), {
      status: updates.status,
      engineerNotes: (updates.engineerNotes || '').slice(0, 1500),
      prescription: (updates.prescription || '').slice(0, 1500),
      updatedAt: serverTimestamp(),
    });
    const notifId = generateId('ntf');
    await setDoc(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: consultation.customerId,
      titleAr: `رد المهندس إسلام على استشارة ${consultation.cropType}`,
      titleEn: `Engineer ISLAM replied on ${consultation.cropType}`,
      bodyAr: updates.prescription
        ? `تمت إضافة التوصية الفنية: ${updates.prescription.slice(0, 100)}...`
        : 'تم تحديث حالة الاستشارة الزراعية الخاصة بك.',
      bodyEn: 'Your agronomic consultation has been updated.',
      type: 'consultation',
      referenceId: consultation.id,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `consultations/${consultation.id}`);
  }
}

export async function sendChatMessage(params: {
  conversationId: string;
  customerId: string;
  customerName: string;
  senderId: string;
  senderRole: 'customer' | 'admin';
  senderName: string;
  text: string;
}): Promise<void> {
  const convRef = doc(db, 'conversations', params.conversationId);
  const msgId = generateId('msg');
  const msgRef = doc(db, 'conversations', params.conversationId, 'messages', msgId);

  try {
    const convSnap = await getDoc(convRef);
    const cleanText = params.text.trim().slice(0, 2000);
    if (!cleanText) return;

    if (!convSnap.exists()) {
      await setDoc(convRef, {
        id: params.conversationId,
        customerId: params.customerId,
        customerName: params.customerName.slice(0, 140),
        lastMessage: cleanText.slice(0, 500),
        unreadByAdmin: params.senderRole === 'customer' ? 1 : 0,
        unreadByCustomer: params.senderRole === 'admin' ? 1 : 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const prev = convSnap.data();
      await updateDoc(convRef, {
        lastMessage: cleanText.slice(0, 500),
        unreadByAdmin: params.senderRole === 'customer' ? Number(prev.unreadByAdmin || 0) + 1 : 0,
        unreadByCustomer: params.senderRole === 'admin' ? Number(prev.unreadByCustomer || 0) + 1 : 0,
        updatedAt: serverTimestamp(),
      });
    }

    await setDoc(msgRef, {
      id: msgId,
      conversationId: params.conversationId,
      senderId: params.senderId,
      senderRole: params.senderRole,
      senderName: params.senderName.slice(0, 140),
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${params.conversationId}/messages`);
  }
}

export async function saveArticle(article: Omit<Article, 'createdAt' | 'updatedAt'>, isNew: boolean): Promise<void> {
  try {
    const ref = doc(db, 'articles', article.id);
    const payload = {
      ...article,
      updatedAt: serverTimestamp(),
    };
    if (isNew) {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${article.id}`);
  }
}

export async function deleteArticle(articleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function saveAdminUser(adminUser: Omit<AdminUser, 'createdAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'admins', adminUser.uid), {
      ...adminUser,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${adminUser.uid}`);
  }
}

export async function deleteAdminUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

export async function fetchCustomerOwnOrders(uid: string): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), where('customerId', '==', uid), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}
