import React, { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  Bell,
  Check,
  LogOut,
  MessageCircle,
  Package,
  Printer,
  Send,
  Sprout,
  User,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  cancelPendingOrder,
  markNotificationRead,
  sendChatMessage,
  upsertCustomerProfile,
} from '../lib/firestoreService';
import {
  CONSULTATION_CATEGORY_LABELS,
  CONSULTATION_STATUS_LABELS,
  formatCurrency,
  ORDER_STATUS_LABELS,
} from '../lib/i18n';
import {
  AppNotification,
  ChatMessage,
  Consultation,
  CustomerProfile,
  Language,
  Order,
  SiteSettings,
} from '../types';

interface ClientPortalProps {
  lang: Language;
  settings: SiteSettings;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  customerProfile: CustomerProfile | null;
  onSignIn: () => void;
  onSignOut: () => void;
  initialTab?: 'orders' | 'consultations' | 'chat' | 'profile';
}

export const ClientPortal: React.FC<ClientPortalProps> = ({
  lang,
  settings,
  userId,
  userName,
  userEmail,
  customerProfile,
  onSignIn,
  onSignOut,
  initialTab = 'orders',
}) => {
  const [tab, setTab] = useState<'orders' | 'consultations' | 'chat' | 'profile'>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Profile form state
  const [name, setName] = useState(customerProfile?.name || userName || '');
  const [phone, setPhone] = useState(customerProfile?.phone || '');
  const [farmLocation, setFarmLocation] = useState(customerProfile?.farmLocation || '');
  const [farmAreaFeddan, setFarmAreaFeddan] = useState(
    String(customerProfile?.farmAreaFeddan || '')
  );
  const [primaryCrops, setPrimaryCrops] = useState(customerProfile?.primaryCrops || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (customerProfile) {
      setName(customerProfile.name || userName || '');
      setPhone(customerProfile.phone || '');
      setFarmLocation(customerProfile.farmLocation || '');
      setFarmAreaFeddan(String(customerProfile.farmAreaFeddan || ''));
      setPrimaryCrops(customerProfile.primaryCrops || '');
    }
  }, [customerProfile, userName]);

  useEffect(() => {
    if (!userId) return;

    const ordersQ = query(
      collection(db, 'orders'),
      where('customerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => setOrders(snap.docs.map((d) => d.data() as Order)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const consultQ = query(
      collection(db, 'consultations'),
      where('customerId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubConsult = onSnapshot(
      consultQ,
      (snap) => setConsultations(snap.docs.map((d) => d.data() as Consultation)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'consultations')
    );

    const notifQ = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsubNotif = onSnapshot(
      notifQ,
      (snap) => setNotifications(snap.docs.map((d) => d.data() as AppNotification)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const msgQ = query(
      collection(db, 'conversations', userId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubMsgs = onSnapshot(
      msgQ,
      (snap) => setMessages(snap.docs.map((d) => d.data() as ChatMessage)),
      (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${userId}/messages`)
    );

    return () => {
      unsubOrders();
      unsubConsult();
      unsubNotif();
      unsubMsgs();
    };
  }, [userId]);

  if (!userId) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 sm:p-12 space-y-5">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#EBF2EE] flex items-center justify-center text-[#0D281D]">
            <User className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-[#0D281D]">
            {lang === 'ar'
              ? 'بوابة العميل والمزرعة الخاصة'
              : 'Private Client & Farm Portal'}
          </h2>
          <p className="text-sm text-[#4B5E54] max-w-lg mx-auto leading-relaxed">
            {lang === 'ar'
              ? 'سجّل الدخول بحسابك لمتابعة طلبات الشراء، حالة الاستشارات الزراعية، إشعارات التحديثات، والمحادثة المباشرة مع المهندس إسلام.'
              : 'Sign in to track your orders, read agronomic prescriptions, receive status notifications, and message Engineer ISLAM directly.'}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-6 py-3 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg transition-colors cursor-pointer"
          >
            {lang === 'ar' ? 'تسجيل الدخول عبر Google' : 'Sign In with Google'}
          </button>
        </div>
      </section>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !userEmail) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await upsertCustomerProfile({
        uid: userId,
        name: name.trim() || userName || 'عميل المنصة',
        email: userEmail,
        phone: phone.trim(),
        farmLocation: farmLocation.trim(),
        farmAreaFeddan: Number(farmAreaFeddan || 0),
        primaryCrops: primaryCrops.trim(),
      });
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || !userId) return;
    setSendingChat(true);
    try {
      await sendChatMessage({
        conversationId: userId,
        customerId: userId,
        customerName: name || userName || userEmail || 'عميل',
        senderId: userId,
        senderRole: 'customer',
        senderName: name || userName || 'عميل',
        text: chatText,
      });
      setChatText('');
    } finally {
      setSendingChat(false);
    }
  };

  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Portal Header */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B68D40]">
            {lang === 'ar' ? 'حساب العميل المعتمد' : 'Verified Client Account'}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0D281D] mt-0.5">
            {name || userName || userEmail}
          </h2>
          <p className="text-xs text-[#5B6D63] mt-0.5 font-mono-tabular">{userEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0D281D] border border-[#D8E1DC] hover:border-[#0D281D] rounded-lg"
          >
            <MessageCircle className="w-4 h-4 text-[#143D2B]" />
            <span>{lang === 'ar' ? 'واتساب مباشر' : 'WhatsApp'}</span>
          </a>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* Unread Notifications Banner */}
      {notifications.length > 0 && (
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0D281D] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#B68D40]" />
              <span>{lang === 'ar' ? 'إشعارات تحديث الطلبات والاستشارات' : 'Status Notifications'}</span>
            </h3>
          </div>
          <div className="divide-y divide-[#EEF2EF]">
            {notifications.slice(0, 5).map((ntf) => (
              <div
                key={ntf.id}
                className={`py-2.5 flex items-center justify-between gap-4 ${
                  ntf.isRead ? 'opacity-65' : ''
                }`}
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-[#0D281D]">
                    {lang === 'ar' ? ntf.titleAr : ntf.titleEn}
                  </div>
                  <div className="text-xs text-[#4B5E54]">
                    {lang === 'ar' ? ntf.bodyAr : ntf.bodyEn}
                  </div>
                </div>
                {!ntf.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(ntf.id)}
                    className="text-xs font-semibold text-[#0D281D] hover:text-[#B68D40] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lang === 'ar' ? 'تحديد كمقروء' : 'Mark read'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Portal Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E8E4] overflow-x-auto pb-2">
        {(
          [
            { id: 'orders', ar: `طلباتي (${orders.length})`, en: `Orders (${orders.length})` },
            {
              id: 'consultations',
              ar: `استشاراتي (${consultations.length})`,
              en: `Consultations (${consultations.length})`,
            },
            { id: 'chat', ar: 'محادثة المهندس إسلام', en: 'Direct Chat' },
            { id: 'profile', ar: 'بيانات المزرعة والحساب', en: 'Farm Profile' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-[#0D281D] text-white'
                : 'text-[#4B5E54] hover:bg-[#EDF2EE]'
            }`}
          >
            {lang === 'ar' ? t.ar : t.en}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-[#E2E8E4] rounded-xl p-10 text-center text-sm text-[#5B6D63]">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
              {lang === 'ar'
                ? 'لم تقم بإرسال أي طلبات شراء حتى الآن.'
                : 'You have not submitted any purchase orders yet.'}
            </div>
          ) : (
            orders.map((order) => {
              const statusMeta = ORDER_STATUS_LABELS[order.status];
              return (
                <div
                  key={order.id}
                  className="bg-white border border-[#E2E8E4] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EEF2EF]">
                    <div>
                      <span className="font-mono-tabular font-bold text-[#0D281D]">
                        {order.orderNumber}
                      </span>
                      <span className="mx-2 text-[#9EB0A6]">·</span>
                      <span className="text-xs text-[#5B6D63]">{order.shippingAddress}</span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${statusMeta.tone}`}
                    >
                      {lang === 'ar' ? statusMeta.ar : statusMeta.en}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[#3A4D43]">
                        <span>
                          {lang === 'ar' ? item.nameAr : item.nameEn} ({item.packSize}) ×{' '}
                          <strong className="font-mono-tabular">{item.qty}</strong>
                        </span>
                        <span className="font-mono-tabular font-semibold">
                          {formatCurrency(item.lineTotal, lang)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#EEF2EF] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm font-bold text-[#0D281D]">
                      {lang === 'ar' ? 'الإجمالي: ' : 'Total: '}
                      <span className="font-mono-tabular">
                        {formatCurrency(order.totalAmount, lang)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0D281D] border border-[#D8E1DC] rounded-lg hover:border-[#0D281D] cursor-pointer no-print"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'طباعة إيصال' : 'Print Receipt'}</span>
                      </button>
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => cancelPendingOrder(order.id)}
                          className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer no-print"
                        >
                          {lang === 'ar' ? 'إلغاء الطلب' : 'Cancel Order'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'consultations' && (
        <div className="space-y-4">
          {consultations.length === 0 ? (
            <div className="bg-white border border-[#E2E8E4] rounded-xl p-10 text-center text-sm text-[#5B6D63]">
              <Sprout className="w-8 h-8 mx-auto mb-2 opacity-40" />
              {lang === 'ar'
                ? 'لا توجد استشارات زراعية مسجلة باسمك بعد.'
                : 'No consultations recorded yet.'}
            </div>
          ) : (
            consultations.map((con) => {
              const st = CONSULTATION_STATUS_LABELS[con.status];
              return (
                <div
                  key={con.id}
                  className="bg-white border border-[#E2E8E4] rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-[#0D281D]">
                        {con.cropType} ·{' '}
                        {lang === 'ar'
                          ? CONSULTATION_CATEGORY_LABELS[con.issueCategory].ar
                          : CONSULTATION_CATEGORY_LABELS[con.issueCategory].en}
                      </h4>
                      {con.farmArea && (
                        <p className="text-xs text-[#5B6D63]">{con.farmArea}</p>
                      )}
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${st.tone}`}>
                      {lang === 'ar' ? st.ar : st.en}
                    </span>
                  </div>

                  <p className="text-sm text-[#3A4D43] bg-[#F8F9F7] border border-[#EEF2EF] rounded-lg p-3">
                    {con.symptomsDescription}
                  </p>

                  {con.prescription && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-1">
                      <div className="text-xs font-bold text-emerald-900">
                        {lang === 'ar'
                          ? 'التوصية الفنية والروشتة الزراعية من المهندس إسلام:'
                          : 'Agronomic Prescription by Engineer ISLAM:'}
                      </div>
                      <p className="text-sm text-emerald-950 whitespace-pre-line">
                        {con.prescription}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'chat' && (
        <div className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden flex flex-col h-[500px]">
          <div className="px-5 py-3.5 bg-[#0D281D] text-white flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">
                {lang === 'ar'
                  ? 'محادثة مباشرة مع المهندس الزراعي إسلام'
                  : 'Direct Chat with Engineer ISLAM'}
              </h3>
              <p className="text-xs text-[#C7D6CE]">
                {lang === 'ar'
                  ? 'اسأل عن الجرعات أو مواعيد الرش أو متابعة طلبك'
                  : 'Ask about dosages, spray schedules, or your order'}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F8F9F7]">
            {messages.length === 0 ? (
              <div className="text-center text-xs sm:text-sm text-[#5B6D63] py-12">
                {lang === 'ar'
                  ? 'ابدأ المحادثة الآن بإرسال استفسارك للمهندس إسلام.'
                  : 'Start the conversation by sending a message to Engineer ISLAM.'}
              </div>
            ) : (
              messages.map((msg) => {
                const isMine = msg.senderRole === 'customer';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm ${
                        isMine
                          ? 'bg-[#0D281D] text-white'
                          : 'bg-white border border-[#D8E1DC] text-[#111C17]'
                      }`}
                    >
                      <div
                        className={`text-[11px] font-semibold mb-1 ${
                          isMine ? 'text-[#D9B66C]' : 'text-[#5B6D63]'
                        }`}
                      >
                        {msg.senderName}
                      </div>
                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form
            onSubmit={handleSendChat}
            className="p-3 bg-white border-t border-[#E2E8E4] flex items-center gap-2.5"
          >
            <input
              type="text"
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder={
                lang === 'ar' ? 'اكتب رسالتك للمهندس إسلام...' : 'Write a message...'
              }
              className="flex-1 bg-[#F8F9F7] border border-[#D8E1DC] focus:border-[#0D281D] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={sendingChat || !chatText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] disabled:opacity-50 rounded-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إرسال' : 'Send'}</span>
            </button>
          </form>
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E2E8E4] rounded-2xl p-6 max-w-2xl space-y-4"
        >
          <h3 className="text-lg font-bold text-[#0D281D]">
            {lang === 'ar' ? 'بيانات العميل والمزرعة' : 'Client & Farm Profile'}
          </h3>

          {profileSaved && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs font-semibold text-emerald-900 flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تم حفظ بيانات المزرعة بنجاح' : 'Profile saved'}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                {lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                {lang === 'ar' ? 'رقم الهاتف' : 'Phone'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                {lang === 'ar' ? 'موقع المزرعة' : 'Farm Location'}
              </label>
              <input
                type="text"
                value={farmLocation}
                onChange={(e) => setFarmLocation(e.target.value)}
                className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0D281D] mb-1">
                {lang === 'ar' ? 'المساحة (بالفدان)' : 'Area (Feddan)'}
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={farmAreaFeddan}
                onChange={(e) => setFarmAreaFeddan(e.target.value)}
                className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0D281D] mb-1">
              {lang === 'ar' ? 'المحاصيل الرئيسية' : 'Primary Crops'}
            </label>
            <input
              type="text"
              value={primaryCrops}
              onChange={(e) => setPrimaryCrops(e.target.value)}
              placeholder={lang === 'ar' ? 'طماطم، بطاطس، موالح...' : 'Tomato, citrus, potato...'}
              className="w-full border border-[#D8E1DC] rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
          >
            {savingProfile
              ? lang === 'ar'
                ? 'جاري الحفظ...'
                : 'Saving...'
              : lang === 'ar'
                ? 'حفظ البيانات'
                : 'Save Profile'}
          </button>
        </form>
      )}
    </section>
  );
};
