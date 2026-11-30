import React, { useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { createCustomerOrder } from '../lib/firestoreService';
import { formatCurrency } from '../lib/i18n';
import { CartItem, CustomerProfile, Language, Order, PaymentMethod } from '../types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (productId: string, packSize: string, delta: number) => void;
  onRemoveItem: (productId: string, packSize: string) => void;
  onClearCart: () => void;
  lang: Language;
  userId: string | null;
  userName: string | null;
  customerProfile: CustomerProfile | null;
  onRequireSignIn: () => void;
  onOrderCreated: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  lang,
  userId,
  userName,
  customerProfile,
  onRequireSignIn,
  onOrderCreated,
}) => {
  const [customerName, setCustomerName] = useState(
    customerProfile?.name || userName || ''
  );
  const [customerPhone, setCustomerPhone] = useState(customerProfile?.phone || '');
  const [shippingAddress, setShippingAddress] = useState(
    customerProfile?.farmLocation || ''
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_on_delivery');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!userId) {
      onRequireSignIn();
      return;
    }
    const finalName = customerName.trim() || customerProfile?.name || userName || '';
    const finalPhone = customerPhone.trim() || customerProfile?.phone || '';
    const finalAddress = shippingAddress.trim() || customerProfile?.farmLocation || '';

    if (!finalName || finalPhone.length < 5 || finalAddress.length < 2) {
      setErrorMsg(
        lang === 'ar'
          ? 'يرجى إدخال الاسم ورقم الهاتف وعنوان المزرعة أو التوصيل.'
          : 'Please enter name, phone number, and delivery address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const order = await createCustomerOrder({
        customerId: userId,
        customerName: finalName,
        customerPhone: finalPhone,
        shippingAddress: finalAddress,
        paymentMethod,
        notes,
        cart,
      });
      setConfirmedOrder(order);
      onClearCart();
      onOrderCreated(order);
    } catch {
      setErrorMsg(
        lang === 'ar'
          ? 'تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.'
          : 'Failed to submit order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 no-print">
      <div className="w-full max-w-md bg-white h-full flex flex-col border-s border-[#D8E1DC] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#EEF2EF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0D281D]" />
            <h3 className="text-base font-bold text-[#0D281D]">
              {lang === 'ar' ? 'سلة طلبات المستلزمات الزراعية' : 'Order Cart'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="p-2 text-[#5B6D63] hover:text-[#0D281D] rounded-lg cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                <div>
                  <h4 className="font-bold text-base">
                    {lang === 'ar' ? 'تم استلام طلب الشراء بنجاح' : 'Order Received'}
                  </h4>
                  <p className="text-xs font-mono-tabular text-emerald-800">
                    {confirmedOrder.orderNumber}
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900/90 leading-relaxed">
                {lang === 'ar'
                  ? 'سيقوم المهندس إسلام بمراجعة الطلب واعتماده وإصدار الفاتورة الرسمية مع خصم الكميات من المخزون.'
                  : 'Engineer ISLAM will review and confirm your order, issuing your invoice and dispatching shipment.'}
              </p>
              <div className="pt-2 border-t border-emerald-200 flex items-center justify-between text-sm font-bold text-emerald-950">
                <span>{lang === 'ar' ? 'إجمالي الطلب:' : 'Total:'}</span>
                <span className="font-mono-tabular">
                  {formatCurrency(confirmedOrder.totalAmount, lang)}
                </span>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-3 text-[#5B6D63]">
              <ShoppingBag className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-sm font-medium">
                {lang === 'ar'
                  ? 'سلة الطلبات فارغة حاليًا. أضف المبيدات أو الأسمدة المطلوبة للمزرعة.'
                  : 'Your order cart is currently empty.'}
              </p>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="divide-y divide-[#EEF2EF]">
                {cart.map((item) => (
                  <div
                    key={`${item.product.id}_${item.packSize}`}
                    className="py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0D281D]">
                        {lang === 'ar' ? item.product.nameAr : item.product.nameEn}
                      </div>
                      <div className="text-xs text-[#5B6D63]">
                        {item.packSize} · {formatCurrency(item.product.price, lang)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.packSize, -1)}
                        className="w-7 h-7 flex items-center justify-center border border-[#D8E1DC] rounded-md text-[#0D281D] hover:bg-[#F4F7F5] cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-mono-tabular font-bold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.product.id, item.packSize, 1)}
                        className="w-7 h-7 flex items-center justify-center border border-[#D8E1DC] rounded-md text-[#0D281D] hover:bg-[#F4F7F5] cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id, item.packSize)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                        aria-label="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form id="cart-checkout-form" onSubmit={handleCheckout} className="space-y-3.5 pt-4 border-t border-[#E2E8E4]">
                <h4 className="text-sm font-bold text-[#0D281D]">
                  {lang === 'ar' ? 'بيانات التوصيل والدفع' : 'Delivery & Payment Details'}
                </h4>

                {errorMsg && (
                  <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                    {lang === 'ar' ? 'اسم العميل / المزرعة' : 'Customer / Farm Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={customerProfile?.name || userName || ''}
                    className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0D281D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                    {lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={customerProfile?.phone || '010xxxxxxxx'}
                    className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm font-mono-tabular focus:outline-none focus:border-[#0D281D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                    {lang === 'ar' ? 'عنوان المزرعة أو الاستلام' : 'Farm / Delivery Address'}
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder={customerProfile?.farmLocation || (lang === 'ar' ? 'المحافظة - المركز - القرية' : 'Governorate / Farm Road')}
                    className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0D281D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                    {lang === 'ar' ? 'طريقة السداد' : 'Payment Method'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#0D281D]"
                  >
                    <option value="cash_on_delivery">
                      {lang === 'ar' ? 'الدفع عند الاستلام (COD)' : 'Cash on Delivery'}
                    </option>
                    <option value="bank_transfer">
                      {lang === 'ar' ? 'تحويل بنكي / إنستا باي' : 'Bank Transfer'}
                    </option>
                    <option value="credit_account">
                      {lang === 'ar' ? 'على الحساب الآجل (للمزارع المتعاقدة)' : 'Contract Credit Account'}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                    {lang === 'ar' ? 'ملاحظات إضافية (اختياري)' : 'Notes (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#0D281D]"
                  />
                </div>
              </form>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && !confirmedOrder && (
          <div className="p-6 border-t border-[#EEF2EF] bg-[#F8F9F7] space-y-3">
            <div className="flex items-center justify-between text-sm font-bold text-[#0D281D]">
              <span>{lang === 'ar' ? 'الإجمالي المستحق:' : 'Subtotal:'}</span>
              <span className="text-lg font-mono-tabular">
                {formatCurrency(subtotal, lang)}
              </span>
            </div>

            <button
              type="submit"
              form="cart-checkout-form"
              disabled={submitting}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {!userId
                ? lang === 'ar'
                  ? 'سجّل الدخول لإرسال طلب الشراء'
                  : 'Sign In to Submit Order'
                : submitting
                  ? lang === 'ar'
                    ? 'جاري تسجيل الطلب...'
                    : 'Placing Order...'
                  : lang === 'ar'
                    ? 'تأكيد وإرسال طلب الشراء'
                    : 'Submit Purchase Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
