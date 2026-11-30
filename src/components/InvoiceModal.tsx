import React from 'react';
import { Printer, X } from 'lucide-react';
import { formatCurrency } from '../lib/i18n';
import { Language, SalesInvoice, SiteSettings } from '../types';
import { LogoMark } from './LogoMark';

interface InvoiceModalProps {
  invoice: SalesInvoice | null;
  onClose: () => void;
  lang: Language;
  settings: SiteSettings;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  invoice,
  onClose,
  lang,
  settings,
}) => {
  if (!invoice) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-[#D8E1DC] max-w-3xl w-full max-h-[92vh] overflow-y-auto">
        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-[#EEF2EF] flex items-center justify-between no-print">
          <h3 className="text-sm font-bold text-[#0D281D]">
            {lang === 'ar' ? 'معاينة وطباعة الفاتورة' : 'Invoice Preview'}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D281D] hover:bg-[#143D2B] rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'ar' ? 'طباعة / حفظ PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#5B6D63] hover:text-[#0D281D] rounded-lg cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[#E2E8E4] pb-6">
            <div className="space-y-1.5">
              <LogoMark />
              <p className="text-xs text-[#4B5E54]">
                {lang === 'ar' ? settings.titleAr : settings.titleEn} ·{' '}
                {settings.licenseNumber || 'REG-AG-4821'}
              </p>
              <p className="text-xs text-[#5B6D63] font-mono-tabular">
                {settings.phone || ''}
              </p>
            </div>

            <div className="text-end space-y-1">
              <div className="text-xs font-semibold text-[#B68D40]">
                {lang === 'ar' ? 'فاتورة مبيعات ضريبية / زراعية' : 'OFFICIAL SALES INVOICE'}
              </div>
              <div className="text-xl font-bold font-mono-tabular text-[#0D281D]">
                {invoice.invoiceNumber}
              </div>
              <div className="text-xs text-[#5B6D63] font-mono-tabular">
                {lang === 'ar' ? 'تاريخ الإصدار: ' : 'Issued: '}
                {invoice.issuedAt}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-[#F8F9F7] border border-[#E2E8E4] rounded-xl p-4 text-sm">
            <div>
              <span className="text-xs text-[#5B6D63] block">
                {lang === 'ar' ? 'العميل / المزرعة:' : 'Customer:'}
              </span>
              <span className="font-bold text-[#0D281D]">{invoice.customerName}</span>
            </div>
            <div>
              <span className="text-xs text-[#5B6D63] block">
                {lang === 'ar' ? 'حالة السداد:' : 'Payment Status:'}
              </span>
              <span className="font-bold text-[#0D281D]">
                {invoice.paymentStatus === 'paid'
                  ? lang === 'ar'
                    ? 'مسددة بالكامل'
                    : 'Paid'
                  : invoice.paymentStatus === 'partial'
                    ? lang === 'ar'
                      ? 'سداد جزئي'
                      : 'Partial'
                    : lang === 'ar'
                      ? 'آجل / غير مسددة'
                      : 'Unpaid'}
              </span>
            </div>
          </div>

          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#D8E1DC] text-xs text-[#5B6D63]">
                <th className="py-2.5 text-start font-semibold">
                  {lang === 'ar' ? 'الصنف' : 'Item'}
                </th>
                <th className="py-2.5 text-start font-semibold">
                  {lang === 'ar' ? 'العبوة' : 'Pack'}
                </th>
                <th className="py-2.5 text-end font-semibold">
                  {lang === 'ar' ? 'الكمية' : 'Qty'}
                </th>
                <th className="py-2.5 text-end font-semibold">
                  {lang === 'ar' ? 'سعر الوحدة' : 'Unit Price'}
                </th>
                <th className="py-2.5 text-end font-semibold">
                  {lang === 'ar' ? 'الإجمالي' : 'Total'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EF]">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-semibold text-[#0D281D]">
                    {lang === 'ar' ? item.nameAr : item.nameEn}
                  </td>
                  <td className="py-3 text-[#4B5E54]">{item.packSize}</td>
                  <td className="py-3 text-end font-mono-tabular">{item.qty}</td>
                  <td className="py-3 text-end font-mono-tabular">
                    {formatCurrency(item.unitPrice, lang)}
                  </td>
                  <td className="py-3 text-end font-mono-tabular font-semibold text-[#0D281D]">
                    {formatCurrency(item.lineTotal, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#D8E1DC] pt-4 flex flex-col items-end space-y-1.5 text-sm">
            <div className="flex items-center justify-between w-full max-w-xs">
              <span className="text-[#5B6D63]">{lang === 'ar' ? 'المجموع الفرعي:' : 'Subtotal:'}</span>
              <span className="font-mono-tabular">{formatCurrency(invoice.subtotal, lang)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex items-center justify-between w-full max-w-xs">
                <span className="text-[#5B6D63]">{lang === 'ar' ? 'الخصم:' : 'Discount:'}</span>
                <span className="font-mono-tabular text-red-700">
                  -{formatCurrency(invoice.discount, lang)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between w-full max-w-xs text-base font-bold text-[#0D281D] pt-2 border-t border-[#EEF2EF]">
              <span>{lang === 'ar' ? 'صافي الفاتورة:' : 'Total Due:'}</span>
              <span className="font-mono-tabular">{formatCurrency(invoice.totalRevenue, lang)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
