import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  PhoneCall,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatDisplayMoney, formatNaira } from '../data/salesConfigData';
import {
  DisplayCurrency,
  EnquiryRecord,
  ServerPaymentRecord,
  StudioBankDetails,
  StudioPublicConfig,
} from '../types/studio';

interface EnquiryLedgerSectionProps {
  studioConfig: StudioPublicConfig;
  currency: DisplayCurrency;
  selectedCourses: string[];
  onRemoveCourse: (courseName: string) => void;
  prefillNote: string;
  prefillGuestCount?: number;
  prefillDate?: string;
  prefillVenueZone?: string;
  estimatedBudgetNaira: number;
  depositAmountNaira: number;
  prefillSource: EnquiryRecord['source'];
  onEnquiryCreated: (record: EnquiryRecord) => void;
  onUpdateEnquiryPayment: (
    bookingRef: string,
    paymentRef: string,
    paymentStatus: 'pending' | 'verified' | 'failed'
  ) => void;
  onOpenInvoice: (record: EnquiryRecord, payment?: ServerPaymentRecord | null) => void;
  verifiedRedirectPayment: ServerPaymentRecord | null;
}

const EVENT_TYPES = [
  'Wedding Reception',
  'Traditional Engagement',
  'Surprise Hotel Room & Milestone Balloon Styling',
  'Outdoor / Terrace Circular Arch Ceremony',
  'Birthday / Milestone Celebration',
  'Corporate / Banquet Buffet Service',
  'Interior Room Styling',
  'Bespoke Cake Order Only',
];

const VENUE_ZONES = [
  'Dee Royal Hotel / Fesu Corridor, Iwo',
  'Iwo Township / Bowen University Area',
  'Osogbo / Iwo–Osogbo Highway',
  'Other Location in Osun / Oyo State',
];

export const EnquiryLedgerSection: React.FC<EnquiryLedgerSectionProps> = ({
  studioConfig,
  currency,
  selectedCourses,
  onRemoveCourse,
  prefillNote,
  prefillGuestCount = 150,
  prefillDate = '',
  prefillVenueZone,
  estimatedBudgetNaira,
  depositAmountNaira,
  prefillSource,
  onEnquiryCreated,
  onUpdateEnquiryPayment,
  onOpenInvoice,
  verifiedRedirectPayment,
}) => {
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventDate, setEventDate] = useState(prefillDate);
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [guestCount, setGuestCount] = useState(prefillGuestCount);
  const [venueZone, setVenueZone] = useState(prefillVenueZone || VENUE_ZONES[0]);
  const [notes, setNotes] = useState('');
  const [includeDepositHold, setIncludeDepositHold] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<EnquiryRecord | null>(null);

  const [paystackConfigured, setPaystackConfigured] = useState<boolean>(false);
  const [bankDetails, setBankDetails] = useState<StudioBankDetails | null>(null);
  const [paymentLoading, setPaymentLoading] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string>('');
  const [activePayment, setActivePayment] = useState<ServerPaymentRecord | null>(null);

  useEffect(() => {
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setPaystackConfigured(Boolean(data.paystackConfigured));
          if (data.bankDetails) setBankDetails(data.bankDetails as StudioBankDetails);
        }
      })
      .catch(() => {
        // Ignore config check error; fallback remains available
      });
  }, []);

  useEffect(() => {
    if (verifiedRedirectPayment) {
      setActivePayment(verifiedRedirectPayment);
    }
  }, [verifiedRedirectPayment]);

  useEffect(() => {
    if (prefillDate) setEventDate(prefillDate);
  }, [prefillDate]);

  useEffect(() => {
    if (prefillVenueZone) setVenueZone(prefillVenueZone);
  }, [prefillVenueZone]);

  useEffect(() => {
    if (prefillGuestCount) setGuestCount(prefillGuestCount);
  }, [prefillGuestCount]);

  useEffect(() => {
    if (prefillNote) setNotes(prefillNote);
  }, [prefillNote]);

  const validateNigerianPhone = (value: string) => {
    const digits = value.replace(/[\s\-()]/g, '');
    return /^(\+?234|0)[789][01]\d{8}$/.test(digits);
  };

  const activeBudget = estimatedBudgetNaira > 0 ? estimatedBudgetNaira : 320000 + guestCount * 2400;
  const activeDeposit =
    depositAmountNaira > 0 ? depositAmountNaira : Math.round(activeBudget * 0.25);

  const whatsappHref = `https://wa.me/${studioConfig.whatsappNumber}`;
  const phoneHref = `tel:+${studioConfig.whatsappNumber}`;

  const renderDualPrice = (amountNaira: number) => {
    if (currency === 'NGN') return formatNaira(amountNaira);
    return `${formatNaira(amountNaira)} (~${formatDisplayMoney(amountNaira, currency)})`;
  };

  const whatsappMessage = useMemo(() => {
    const courseList =
      selectedCourses.length > 0 ? selectedCourses.join(', ') : 'General Event Consultation';
    const paySuffix = activePayment
      ? `\n- Payment Reference: ${activePayment.reference} (${activePayment.status.toUpperCase()} · ${formatNaira(
          activePayment.amountNaira
        )})`
      : '';
    const text = `Hello ${studioConfig.brandName} (Fesu, Iwo),\nI would like to make an event enquiry:\n- Name: ${
      clientName || 'Prospective Client'
    }\n- Phone: ${phone || 'Not provided'}\n- Event Type: ${eventType}\n- Date: ${
      eventDate || 'To be confirmed'
    }\n- Guests: ~${guestCount}\n- Venue Area: ${venueZone}\n- Services: ${courseList}\n- Estimated Budget: ${formatNaira(
      activeBudget
    )}${includeDepositHold ? ` (Date-Hold Deposit: ${formatNaira(activeDeposit)})` : ''}${paySuffix}\n- Notes: ${
      notes || 'Looking forward to discussing decor & cake options.'
    }`;
    return `${whatsappHref}?text=${encodeURIComponent(text)}`;
  }, [
    studioConfig.brandName,
    whatsappHref,
    clientName,
    phone,
    eventType,
    eventDate,
    guestCount,
    venueZone,
    selectedCourses,
    activeBudget,
    includeDepositHold,
    activeDeposit,
    notes,
    activePayment,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setPaymentError('');

    if (clientName.trim().length < 2) {
      setErrorMsg('Please enter your full name so our studio can address your enquiry.');
      return;
    }

    if (!validateNigerianPhone(phone)) {
      setErrorMsg('Please enter a valid Nigerian phone number (e.g. 0706 842 6274 or +234...).');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address or leave the email field blank.');
      return;
    }

    if (!eventDate) {
      setErrorMsg('Please choose your preferred celebration or delivery date.');
      return;
    }

    setSubmittingEnquiry(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          eventDate,
          eventType,
          guestCount,
          venueZone,
          selectedCourses,
          estimatedBudgetNaira: activeBudget,
          depositAmountNaira: activeDeposit,
          depositRequested: includeDepositHold,
          notes: notes.trim(),
          source: prefillSource,
        }),
      });

      const data = (await response.json()) as {
        enquiry?: EnquiryRecord;
        error?: string;
      };

      if (!response.ok || !data.enquiry) {
        setErrorMsg(data.error || 'Unable to log enquiry on studio server.');
        return;
      }

      onEnquiryCreated(data.enquiry);
      setSubmittedRecord(data.enquiry);
    } catch {
      setErrorMsg('Network error saving your enquiry. Please try again.');
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const handlePaystackCheckout = async () => {
    if (!submittedRecord) return;
    setPaymentError('');

    if (!submittedRecord.email) {
      setPaymentError(
        'Paystack requires an email address for your payment receipt. Click "Edit Enquiry Details" to add your email, or use Direct Bank Transfer below.'
      );
      return;
    }

    setPaymentLoading(true);
    try {
      const response = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: submittedRecord.id,
          clientName: submittedRecord.clientName,
          phone: submittedRecord.phone,
          email: submittedRecord.email,
          eventType: submittedRecord.eventType,
          eventDate: submittedRecord.eventDate,
          amountNaira: submittedRecord.depositAmountNaira,
        }),
      });

      const data = (await response.json()) as {
        authorizationUrl?: string;
        reference?: string;
        error?: string;
      };

      if (!response.ok || !data.authorizationUrl) {
        setPaymentError(data.error || 'Could not start Paystack checkout.');
        return;
      }

      if (data.reference) {
        onUpdateEnquiryPayment(submittedRecord.id, data.reference, 'pending');
      }

      window.location.assign(data.authorizationUrl);
    } catch {
      setPaymentError('Network error starting payment checkout. Please retry.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleBankTransferIntent = async () => {
    if (!submittedRecord) return;
    setPaymentError('');
    setPaymentLoading(true);

    try {
      const response = await fetch('/api/payments/bank-transfer-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingReference: submittedRecord.id,
          clientName: submittedRecord.clientName,
          phone: submittedRecord.phone,
          email: submittedRecord.email || '',
          eventType: submittedRecord.eventType,
          eventDate: submittedRecord.eventDate,
          amountNaira: submittedRecord.depositAmountNaira,
        }),
      });

      const data = (await response.json()) as {
        payment?: ServerPaymentRecord;
        error?: string;
      };

      if (!response.ok || !data.payment) {
        setPaymentError(data.error || 'Unable to log bank transfer reference.');
        return;
      }

      setActivePayment(data.payment);
      onUpdateEnquiryPayment(submittedRecord.id, data.payment.reference, 'pending');
    } catch {
      setPaymentError('Network error logging bank transfer intent.');
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <section id="enquiry" className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 lg:py-24">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-display text-base italic text-[#7D5D28]">
            Reservations, Deposit Payments &amp; Client Enquiry
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
            Reserve your celebration date &amp; pay your 25% deposit
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#575048]">
            Log your date and guest count, then settle your 25% date-hold deposit securely online
            via Paystack (Naira cards, OPay, USSD, transfer) or log a verified studio bank transfer
            reference.
          </p>

          {verifiedRedirectPayment && !submittedRecord && (
            <div className="mt-6 rounded-xl border border-[#141210]/15 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                    Paystack Return · {verifiedRedirectPayment.reference}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-[#141210]">
                    Payment Status:{' '}
                    {verifiedRedirectPayment.status === 'verified'
                      ? 'Verified & Confirmed'
                      : verifiedRedirectPayment.status === 'pending'
                        ? 'Pending Confirmation'
                        : 'Payment Not Completed'}
                  </h3>
                  <p className="mt-1 text-xs text-[#575048]">
                    Amount: {renderDualPrice(verifiedRedirectPayment.amountNaira)} ·{' '}
                    {verifiedRedirectPayment.eventType} ({verifiedRedirectPayment.eventDate})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#141210]/20 px-3 py-2 text-xs font-semibold hover:border-[#7D5D28]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print Receipt
                </button>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            {submittedRecord ? (
              <motion.div
                key="submitted"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 rounded-xl border border-[#141210]/15 bg-white p-6 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <CheckCircle2
                    className="mt-1 h-6 w-6 shrink-0 text-[#7D5D28]"
                    aria-hidden="true"
                  />
                  <div className="w-full">
                    <p className="font-mono text-xs font-medium text-[#7D5D28] tabular-nums">
                      Booking Logged on Studio Server · Ref {submittedRecord.id}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#141210]">
                      Thank you, {submittedRecord.clientName}. Complete or confirm your deposit.
                    </h3>

                    {submittedRecord.depositRequested && (
                      <div className="mt-5 space-y-4 rounded-xl border border-[#141210]/12 bg-[#F9F8F5] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#141210]">
                            <CreditCard className="h-4 w-4 text-[#7D5D28]" aria-hidden="true" />
                            25% Date-Hold Deposit Due
                          </span>
                          <span className="font-mono text-lg font-semibold text-[#141210] tabular-nums">
                            {renderDualPrice(submittedRecord.depositAmountNaira)}
                          </span>
                        </div>

                        {paymentError && (
                          <div
                            role="alert"
                            className="rounded-lg border border-[#5C1D24]/30 bg-[#5C1D24]/5 px-3.5 py-2.5 text-xs text-[#5C1D24]"
                          >
                            {paymentError}
                          </div>
                        )}

                        {activePayment ? (
                          <div className="rounded-lg border border-[#7D5D28]/40 bg-white p-4">
                            <div className="flex items-center justify-between gap-3">
                              <p className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                                Payment Ref: {activePayment.reference}
                              </p>
                              <span className="text-xs font-semibold uppercase text-[#141210]">
                                {activePayment.status}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#575048]">
                              {activePayment.channel === 'bank_transfer'
                                ? `Transfer logged with ${studioConfig.brandName} studio desk. Send your transfer receipt via WhatsApp below so our planner confirms your date immediately.`
                                : activePayment.gatewayMessage || 'Paystack transaction recorded.'}
                            </p>
                            {activePayment.channel === 'bank_transfer' && bankDetails && (
                              <div className="mt-3 rounded border border-[#141210]/10 bg-[#F9F8F5] p-3 text-xs">
                                {bankDetails.accountNumber ? (
                                  <>
                                    <p className="font-semibold text-[#141210]">
                                      {bankDetails.bankName} · {bankDetails.accountName}
                                    </p>
                                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#7D5D28] tabular-nums">
                                      {bankDetails.accountNumber}
                                    </p>
                                  </>
                                ) : (
                                  <p className="text-[#575048]">{bankDetails.instructions}</p>
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <button
                              type="button"
                              disabled={paymentLoading}
                              onClick={handlePaystackCheckout}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#141210] px-4 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24] disabled:opacity-60"
                            >
                              {paymentLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              ) : (
                                <CreditCard
                                  className="h-4 w-4 text-[#C8A46B]"
                                  aria-hidden="true"
                                />
                              )}
                              {paystackConfigured
                                ? `Pay ${formatNaira(submittedRecord.depositAmountNaira)} via Paystack`
                                : 'Pay Online via Paystack'}
                            </button>

                            <button
                              type="button"
                              disabled={paymentLoading}
                              onClick={handleBankTransferIntent}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#141210]/20 bg-white px-4 py-3 text-xs font-semibold text-[#141210] transition-colors hover:border-[#7D5D28] disabled:opacity-60"
                            >
                              <Building2 className="h-4 w-4 text-[#7D5D28]" aria-hidden="true" />
                              Pay via Studio Bank Transfer
                            </button>
                          </div>
                        )}

                        <p className="flex items-center gap-1.5 text-[11px] text-[#575048]">
                          <ShieldCheck
                            className="h-3.5 w-3.5 shrink-0 text-[#7D5D28]"
                            aria-hidden="true"
                          />
                          Server-verified NGN payment reference ·{' '}
                          {paystackConfigured
                            ? 'Paystack Live/Test Checkout Active'
                            : 'Direct Bank Transfer Active (Add PAYSTACK_SECRET_KEY for instant card checkout)'}
                        </p>
                      </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenInvoice(submittedRecord, activePayment)}
                        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#7D5D28] px-5 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#664A1E]"
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        Printable Invoice / Receipt
                      </button>
                      <a
                        href={whatsappMessage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#141210] px-5 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#2C2723]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                        Send Brief on WhatsApp
                      </a>
                      <a
                        href={phoneHref}
                        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#141210]/20 px-4 py-2.5 text-xs font-semibold text-[#141210] transition-colors hover:border-[#7D5D28]"
                      >
                        <PhoneCall className="h-4 w-4" aria-hidden="true" />
                        Call {studioConfig.phoneDisplay}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedRecord(null);
                          setActivePayment(null);
                          setPaymentError('');
                        }}
                        className="min-h-[40px] whitespace-nowrap px-3 py-2 text-xs font-medium text-[#575048] underline underline-offset-4 hover:text-[#141210]"
                      >
                        Edit Details
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                onSubmit={handleSubmit}
                noValidate
                className="mt-8 space-y-5 rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8"
              >
                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#5C1D24]/30 bg-[#5C1D24]/5 px-4 py-3 text-xs font-medium text-[#5C1D24]"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      Full Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Adebayo Oluwaseun"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#7D5D28] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0803 123 4567"
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 font-mono text-sm text-[#141210] placeholder:font-sans placeholder:text-[#141210]/40 focus:border-[#7D5D28] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="event-date"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="event-date"
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 font-mono text-sm text-[#141210] focus:border-[#7D5D28] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="event-type"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      Celebration Type
                    </label>
                    <select
                      id="event-type"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#7D5D28] focus:outline-none"
                    >
                      {EVENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="venue-zone"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      Venue Corridor
                    </label>
                    <select
                      id="venue-zone"
                      value={venueZone}
                      onChange={(e) => setVenueZone(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#7D5D28] focus:outline-none"
                    >
                      {VENUE_ZONES.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="guest-count"
                        className="block text-xs font-semibold text-[#141210]"
                      >
                        Expected Guests
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                        {guestCount} guests
                      </span>
                    </div>
                    <input
                      id="guest-count"
                      type="range"
                      min={20}
                      max={600}
                      step={10}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="studio-range mt-4 w-full"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="client-email"
                    className="block text-xs font-semibold text-[#141210]"
                  >
                    Email Address (Required for Paystack Receipt)
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#7D5D28] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="event-notes"
                    className="block text-xs font-semibold text-[#141210]"
                  >
                    Colour Palette, Cake Flavours &amp; Venue Notes
                  </label>
                  <textarea
                    id="event-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe your venue hall, preferred colours, or cake tier ideas..."
                    className="mt-1.5 w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] placeholder:text-[#141210]/40 focus:border-[#7D5D28] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#141210]/12 bg-[#F9F8F5] p-4">
                  <input
                    type="checkbox"
                    checked={includeDepositHold}
                    onChange={(e) => setIncludeDepositHold(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#141210]"
                  />
                  <span className="text-xs leading-relaxed text-[#575048]">
                    <strong className="block text-[#141210]">
                      Enable 25% Date-Hold Deposit Payment ({renderDualPrice(activeDeposit)})
                    </strong>
                    Pay securely online via Paystack (Card / Bank Transfer / USSD) or log a direct
                    studio bank transfer after submitting.
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#141210]/10 pt-5">
                  <p className="font-mono text-xs text-[#575048] tabular-nums">
                    Est. Scope: {renderDualPrice(activeBudget)}
                  </p>
                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#141210] px-6 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors duration-150 hover:bg-[#5C1D24] disabled:opacity-60"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                    {submittingEnquiry
                      ? 'Saving Booking...'
                      : includeDepositHold
                        ? 'Proceed to Deposit Payment'
                        : 'Confirm Date Enquiry'}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="rounded-xl border border-[#141210]/12 bg-[#141210] p-6 text-[#F9F8F5] sm:p-8 lg:sticky lg:top-24 lg:col-span-5">
          <p className="text-xs font-medium tracking-[0.16em] text-[#C8A46B] uppercase">
            Reservation Folio
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold">
            {studioConfig.brandName} Studio Desk
          </h3>
          <p className="mt-1 text-xs text-[#F9F8F5]/70">
            Listed as {studioConfig.registeredListing}
          </p>

          <div className="mt-6 space-y-4 border-y border-[#F9F8F5]/12 py-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A46B]" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#F9F8F5]">Studio Location</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#F9F8F5]/75">
                  {studioConfig.addressFull}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A46B]" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#F9F8F5]">Direct Telephone &amp; WhatsApp</p>
                <a
                  href={phoneHref}
                  className="mt-0.5 inline-block font-mono text-sm font-medium text-[#C8A46B] tabular-nums hover:underline"
                >
                  {studioConfig.phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wide text-[#F9F8F5]/70 uppercase">
                Selected Menu Courses
              </p>
              <span className="font-mono text-xs text-[#C8A46B] tabular-nums">
                {selectedCourses.length}
              </span>
            </div>

            {selectedCourses.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#F9F8F5]/60">
                No specific courses added yet. Add courses from the Service Menu or Budget Estimator
                above.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#F9F8F5]/10">
                {selectedCourses.map((course) => (
                  <li
                    key={course}
                    className="flex items-center justify-between gap-3 py-2.5 text-xs text-[#F9F8F5]/90"
                  >
                    <span>{course}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveCourse(course)}
                      aria-label={`Remove ${course}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#F9F8F5]/60 hover:bg-[#F9F8F5]/10 hover:text-[#F9F8F5]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 rounded-lg border border-[#F9F8F5]/12 bg-[#1D1A18] p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#F9F8F5]/75">Estimated Scope</span>
              <span className="text-right font-mono font-semibold text-[#F9F8F5] tabular-nums">
                {renderDualPrice(activeBudget)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[#C8A46B]">
              <span>25% Date-Hold Deposit</span>
              <span className="text-right font-mono font-semibold tabular-nums">
                {renderDualPrice(activeDeposit)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={whatsappMessage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8A46B] px-5 py-3 text-xs font-semibold text-[#141210] transition-colors duration-150 hover:bg-[#D6B57E]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Message Studio on WhatsApp
            </a>
            <a
              href={phoneHref}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#F9F8F5]/20 px-5 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors duration-150 hover:bg-[#F9F8F5]/10"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              Call {studioConfig.phoneDisplay}
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
};
