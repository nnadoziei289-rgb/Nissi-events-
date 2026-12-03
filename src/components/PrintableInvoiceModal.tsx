import React, { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatDisplayMoney, formatNaira } from '../data/salesConfigData';
import {
  DisplayCurrency,
  EnquiryRecord,
  ServerPaymentRecord,
  StudioBankDetails,
  StudioPublicConfig,
} from '../types/studio';
import { BrandCrest } from './BrandCrest';

interface PrintableInvoiceModalProps {
  enquiry: EnquiryRecord | null;
  payment?: ServerPaymentRecord | null;
  config: StudioPublicConfig;
  bankDetails?: StudioBankDetails | null;
  currency: DisplayCurrency;
  onClose: () => void;
}

export const PrintableInvoiceModal: React.FC<PrintableInvoiceModalProps> = ({
  enquiry,
  payment,
  config,
  bankDetails,
  currency,
  onClose,
}) => {
  useEffect(() => {
    if (!enquiry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enquiry, onClose]);

  const handlePrint = () => {
    document.body.classList.add('printing-invoice');
    window.print();
    window.setTimeout(() => {
      document.body.classList.remove('printing-invoice');
    }, 300);
  };

  if (!enquiry) return null;

  const isPaidVerified = payment?.status === 'verified' || enquiry.paymentStatus === 'verified';
  const depositPaidNaira = isPaidVerified ? enquiry.depositAmountNaira : 0;
  const remainingBalanceNaira = Math.max(0, enquiry.estimatedBudgetNaira - depositPaidNaira);
  const issueDate = new Date(enquiry.createdAt).toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const liveOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://nissievents.ng';

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Printable Invoice ${enquiry.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="print-invoice-sheet relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#141210]/15 bg-white p-6 text-[#141210] shadow-2xl sm:p-10"
        >
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#141210]/10 pb-4">
            <p className="font-mono text-xs font-medium text-[#7D5D28]">
              Client Quote &amp; Deposit Receipt · {enquiry.id}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#141210] px-4 py-2 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24]"
              >
                <Printer className="h-3.5 w-3.5 text-[#C8A46B]" aria-hidden="true" />
                Print / Save as PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close invoice"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#141210]/15 text-[#141210] hover:border-[#7D5D28]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 border-b border-[#141210]/15 pb-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <BrandCrest
                className="h-14 w-14 shrink-0"
                tone="dark"
                customLogoUrl={config.customLogoDataUrl}
                brandName={config.brandName}
              />
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#141210]">
                  {config.brandName}
                </h2>
                <p className="text-xs font-medium text-[#7D5D28]">{config.registeredListing}</p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#575048]">
                  {config.addressFull}
                </p>
                <p className="mt-1 font-mono text-xs font-semibold text-[#141210] tabular-nums">
                  {config.phoneDisplay}
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#575048] uppercase">
                Official Booking Folio
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-[#141210] tabular-nums">
                {enquiry.id}
              </p>
              <p className="mt-0.5 text-xs text-[#575048]">Issued: {issueDate}</p>
              <p className="mt-1 text-xs font-semibold text-[#7D5D28]">
                Status: {isPaidVerified ? 'Deposit Verified' : enquiry.status}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-b border-[#141210]/12 pb-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                Prepared For
              </p>
              <p className="mt-1.5 text-base font-semibold text-[#141210]">{enquiry.clientName}</p>
              <p className="mt-0.5 font-mono text-xs text-[#575048] tabular-nums">
                {enquiry.phone}
              </p>
              {enquiry.email && <p className="mt-0.5 text-xs text-[#575048]">{enquiry.email}</p>}
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                Celebration Details
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#141210]">{enquiry.eventType}</p>
              <p className="mt-0.5 text-xs text-[#575048]">
                Date: <span className="font-mono font-medium tabular-nums">{enquiry.eventDate}</span>{' '}
                · ~{enquiry.guestCount} guests
              </p>
              <p className="mt-0.5 text-xs text-[#575048]">Corridor: {enquiry.venueZone}</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
              Included Services &amp; Scope
            </p>
            <ul className="mt-3 divide-y divide-[#141210]/8 border-y border-[#141210]/10">
              {(enquiry.selectedCourses.length > 0
                ? enquiry.selectedCourses
                : ['Bespoke Studio Event & Patisserie Consultation']
              ).map((course, idx) => (
                <li key={course} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    <span className="mr-2 font-mono text-xs text-[#7D5D28] tabular-nums">
                      0{idx + 1}.
                    </span>
                    {course}
                  </span>
                  <span className="text-xs text-[#575048]">Included</span>
                </li>
              ))}
            </ul>
            {enquiry.notes && (
              <p className="mt-3 text-xs leading-relaxed text-[#575048]">
                <strong className="text-[#141210]">Client Brief:</strong> {enquiry.notes}
              </p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 rounded-xl border border-[#141210]/12 bg-[#F9F8F5] p-5 sm:grid-cols-12">
            <div className="space-y-2.5 text-xs sm:col-span-8">
              <div className="flex items-center justify-between">
                <span className="text-[#575048]">Total Estimated Celebration Scope</span>
                <span className="font-mono text-sm font-semibold text-[#141210] tabular-nums">
                  {formatNaira(enquiry.estimatedBudgetNaira)}
                  {currency !== 'NGN' && (
                    <span className="ml-1.5 text-[#7D5D28]">
                      (~{formatDisplayMoney(enquiry.estimatedBudgetNaira, currency)})
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#575048]">25% Date-Hold Deposit Requirement</span>
                <span className="font-mono font-semibold text-[#141210] tabular-nums">
                  {formatNaira(enquiry.depositAmountNaira)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#575048]">Verified Payment Settled</span>
                <span className="font-mono font-semibold text-[#166534] tabular-nums">
                  -{formatNaira(depositPaidNaira)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#141210]/12 pt-2.5 text-sm font-semibold">
                <span>Balance Due Prior to Setup</span>
                <span className="font-mono text-base text-[#141210] tabular-nums">
                  {formatNaira(remainingBalanceNaira)}
                </span>
              </div>
              {(payment?.reference || enquiry.paymentReference) && (
                <p className="pt-1 font-mono text-[11px] text-[#7D5D28] tabular-nums">
                  Payment Ref: {payment?.reference || enquiry.paymentReference} (
                  {(payment?.status || enquiry.paymentStatus || 'pending').toUpperCase()})
                </p>
              )}
              {bankDetails?.accountNumber && (
                <p className="pt-1 text-[11px] text-[#575048]">
                  Studio Bank Transfer: {bankDetails.bankName} · {bankDetails.accountName} ·{' '}
                  <span className="font-mono font-semibold text-[#141210] tabular-nums">
                    {bankDetails.accountNumber}
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-col items-center justify-center border-t border-[#141210]/10 pt-4 text-center sm:col-span-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <QRCodeSVG
                value={liveOrigin}
                size={84}
                bgColor="#F9F8F5"
                fgColor="#141210"
                level="M"
              />
              <p className="mt-2 text-[10px] text-[#575048]">Scan to open {config.brandName} hub</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
