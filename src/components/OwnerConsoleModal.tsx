import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Printer,
  QrCode,
  Settings,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PortfolioWork } from '../data/nissiData';
import { formatNaira } from '../data/salesConfigData';
import {
  EnquiryRecord,
  OwnerReadinessStatus,
  PricingOverrides,
  ServerPaymentRecord,
  StudioBankDetails,
  StudioPublicConfig,
  StudioTestimonial,
  TastingBookingRecord,
} from '../types/studio';
import { BrandCrest } from './BrandCrest';

interface OwnerConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  studioConfig: StudioPublicConfig;
  onStudioConfigUpdated: (cfg: StudioPublicConfig) => void;
  customWorks: PortfolioWork[];
  onCustomWorkAdded: (work: PortfolioWork) => void;
  onCustomWorkRemoved: (id: string) => void;
  testimonials: StudioTestimonial[];
  onTestimonialAdded: (item: StudioTestimonial) => void;
  onTestimonialRemoved: (id: string) => void;
  onEnquiryStatusUpdated?: () => void;
  onOpenInvoice: (enquiry: EnquiryRecord, payment?: ServerPaymentRecord | null) => void;
}

type ConsoleTab = 'pipeline' | 'payments' | 'uploads' | 'settings' | 'qr';

export const OwnerConsoleModal: React.FC<OwnerConsoleModalProps> = ({
  isOpen,
  onClose,
  studioConfig,
  onStudioConfigUpdated,
  customWorks,
  onCustomWorkAdded,
  onCustomWorkRemoved,
  testimonials,
  onTestimonialAdded,
  onTestimonialRemoved,
  onEnquiryStatusUpdated,
  onOpenInvoice,
}) => {
  // Auth token kept strictly in JS/React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{
    configuredViaEnv: boolean;
    claimed: boolean;
  } | null>(null);
  const [passcode, setPasscode] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ConsoleTab>('pipeline');
  const [copiedId, setCopiedId] = useState<string>('');

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [tastingBookings, setTastingBookings] = useState<TastingBookingRecord[]>([]);
  const [serverPayments, setServerPayments] = useState<ServerPaymentRecord[]>([]);
  const [bankDetails, setBankDetails] = useState<StudioBankDetails>({
    bankName: '',
    accountName: 'Nissi Events (Nissi Cakes & Decor)',
    accountNumber: '',
    instructions: '',
  });
  const [readiness, setReadiness] = useState<OwnerReadinessStatus | null>(null);
  const [bankSaveMsg, setBankSaveMsg] = useState<string>('');

  // Upload & Review states
  const [uploadTitle, setUploadTitle] = useState<string>('');
  const [uploadCategory, setUploadCategory] =
    useState<PortfolioWork['category']>('Event Decor');
  const [uploadSetting, setUploadSetting] = useState<string>('Weekend Celebration · Fesu, Iwo');
  const [uploadSummary, setUploadSummary] = useState<string>('');
  const [uploadPreview, setUploadPreview] = useState<string>('');
  const [uploadMsg, setUploadMsg] = useState<string>('');
  const [uploadErr, setUploadErr] = useState<string>('');
  const [uploadingWork, setUploadingWork] = useState<boolean>(false);

  const [reviewClient, setReviewClient] = useState<string>('');
  const [reviewEvent, setReviewEvent] = useState<string>('Wedding Reception');
  const [reviewLocation, setReviewLocation] = useState<string>('Fesu, Iwo');
  const [reviewQuote, setReviewQuote] = useState<string>('');
  const [reviewErr, setReviewErr] = useState<string>('');
  const [savingReview, setSavingReview] = useState<boolean>(false);

  // Studio Brand & Pricing settings draft
  const [configDraft, setConfigDraft] = useState<StudioPublicConfig>(studioConfig);
  const [configSaveMsg, setConfigSaveMsg] = useState<string>('');
  const [configSaveErr, setConfigSaveErr] = useState<string>('');
  const [savingConfig, setSavingConfig] = useState<boolean>(false);

  const qrContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setConfigDraft(studioConfig);
  }, [studioConfig]);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/owner/auth-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setAuthStatus(data);
      })
      .catch(() => {
        setAuthError('Unable to reach server authentication status.');
      });
  }, [isOpen]);

  const fetchOwnerWorkspace = useCallback(async (token: string) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [enqRes, payRes, readyRes] = await Promise.all([
        fetch('/api/owner/enquiries', { headers }),
        fetch('/api/owner/payments', { headers }),
        fetch('/api/owner/readiness', { headers }),
      ]);

      if (enqRes.status === 401 || payRes.status === 401 || readyRes.status === 401) {
        setAuthToken('');
        return;
      }

      if (enqRes.ok) {
        const enqData = (await enqRes.json()) as {
          enquiries?: EnquiryRecord[];
          tastingBookings?: TastingBookingRecord[];
        };
        if (Array.isArray(enqData.enquiries)) setEnquiries(enqData.enquiries);
        if (Array.isArray(enqData.tastingBookings)) setTastingBookings(enqData.tastingBookings);
      }

      if (payRes.ok) {
        const payData = (await payRes.json()) as {
          payments?: ServerPaymentRecord[];
          bankDetails?: StudioBankDetails;
        };
        if (Array.isArray(payData.payments)) setServerPayments(payData.payments);
        if (payData.bankDetails) setBankDetails(payData.bankDetails);
      }

      if (readyRes.ok) {
        const readyData = (await readyRes.json()) as OwnerReadinessStatus;
        setReadiness(readyData);
      }
    } catch {
      // Ignore transient network failures while modal is open
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !authToken) return;
    fetchOwnerWorkspace(authToken);
  }, [isOpen, authToken, fetchOwnerWorkspace]);

  const metrics = useMemo(() => {
    const totalPipeline = enquiries.reduce((sum, e) => sum + e.estimatedBudgetNaira, 0);
    const verifiedServerTotal = serverPayments
      .filter((p) => p.status === 'verified')
      .reduce((sum, p) => sum + p.amountNaira, 0);
    return {
      leadCount: enquiries.length + tastingBookings.length,
      totalPipeline,
      verifiedServerTotal,
      paymentCount: serverPayments.length,
    };
  }, [enquiries, tastingBookings.length, serverPayments]);

  const liveSiteUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://nissievents.ng';

  const needsFirstRunSetup =
    authStatus !== null && !authStatus.configuredViaEnv && !authStatus.claimed;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const endpoint = needsFirstRunSetup ? '/api/owner/setup' : '/api/owner/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await response.json()) as { token?: string; error?: string };
      if (!response.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAuthToken(data.token);
      setPasscode('');
    } catch {
      setAuthError('Network error authenticating with studio server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateEnquiryStatus = async (
    id: string,
    status: EnquiryRecord['status']
  ) => {
    if (!authToken) return;
    const response = await fetch(`/api/owner/enquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      const data = (await response.json()) as { enquiry: EnquiryRecord };
      setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry : e)));
      onEnquiryStatusUpdated?.();
    }
  };

  const handleUpdateTastingStatus = async (
    id: string,
    status: TastingBookingRecord['status']
  ) => {
    if (!authToken) return;
    const response = await fetch(`/api/owner/tasting-bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      const data = (await response.json()) as { booking: TastingBookingRecord };
      setTastingBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    }
  };

  const handleVerifyPaymentStatus = async (
    reference: string,
    status: ServerPaymentRecord['status']
  ) => {
    if (!authToken) return;
    const response = await fetch(`/api/owner/payments/${encodeURIComponent(reference)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      const data = (await response.json()) as { payment: ServerPaymentRecord };
      setServerPayments((prev) =>
        prev.map((p) => (p.reference === reference ? data.payment : p))
      );
      await fetchOwnerWorkspace(authToken);
      onEnquiryStatusUpdated?.();
    }
  };

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankSaveMsg('');
    if (!authToken) return;

    const response = await fetch('/api/owner/bank-details', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(bankDetails),
    });

    const data = (await response.json()) as { bankDetails?: StudioBankDetails; error?: string };
    if (!response.ok) {
      setBankSaveMsg(data.error || 'Could not save bank details.');
      return;
    }
    if (data.bankDetails) setBankDetails(data.bankDetails);
    setBankSaveMsg('Studio bank transfer details updated.');
    await fetchOwnerWorkspace(authToken);
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string) => void,
    onError: (msg: string) => void,
    maxBytes: number
  ) => {
    onError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onError('Please upload a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > maxBytes) {
      onError(`Image file must be under ${(maxBytes / (1024 * 1024)).toFixed(1)} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishWork = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadMsg('');
    setUploadErr('');
    if (!authToken) return;

    if (!uploadPreview || !uploadTitle.trim()) {
      setUploadErr('Please choose a PNG/JPG/WebP photo file and enter a project title.');
      return;
    }

    setUploadingWork(true);
    try {
      const response = await fetch('/api/owner/works', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title: uploadTitle.trim(),
          category: uploadCategory,
          setting: uploadSetting.trim(),
          summary: uploadSummary.trim(),
          image: uploadPreview,
        }),
      });
      const data = (await response.json()) as { work?: PortfolioWork; error?: string };
      if (!response.ok || !data.work) {
        setUploadErr(data.error || 'Unable to publish photo to server.');
        return;
      }

      onCustomWorkAdded(data.work);
      setUploadTitle('');
      setUploadSummary('');
      setUploadPreview('');
      setUploadMsg('Published to studio server and live portfolio.');
    } catch {
      setUploadErr('Network error uploading photo.');
    } finally {
      setUploadingWork(false);
    }
  };

  const handleDeleteWork = async (id: string) => {
    if (!authToken) return;
    const response = await fetch(`/api/owner/works/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (response.ok) {
      onCustomWorkRemoved(id);
    }
  };

  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewErr('');
    if (!authToken) return;
    if (!reviewClient.trim() || reviewQuote.trim().length < 8) {
      setReviewErr('Please enter both client name and feedback quote.');
      return;
    }

    setSavingReview(true);
    try {
      const response = await fetch('/api/owner/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          clientName: reviewClient.trim(),
          eventLabel: reviewEvent.trim(),
          location: reviewLocation.trim(),
          quote: reviewQuote.trim(),
        }),
      });
      const data = (await response.json()) as {
        testimonial?: StudioTestimonial;
        error?: string;
      };
      if (!response.ok || !data.testimonial) {
        setReviewErr(data.error || 'Could not save review.');
        return;
      }
      onTestimonialAdded(data.testimonial);
      setReviewClient('');
      setReviewQuote('');
    } catch {
      setReviewErr('Network error publishing review.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!authToken) return;
    const response = await fetch(`/api/owner/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (response.ok) {
      onTestimonialRemoved(id);
    }
  };

  const handleSaveStudioConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    setConfigSaveMsg('');
    setConfigSaveErr('');
    setSavingConfig(true);

    try {
      const response = await fetch('/api/owner/studio-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(configDraft),
      });
      const data = (await response.json()) as {
        config?: StudioPublicConfig;
        error?: string;
      };
      if (!response.ok || !data.config) {
        setConfigSaveErr(data.error || 'Could not save studio settings.');
        return;
      }
      onStudioConfigUpdated(data.config);
      setConfigSaveMsg('Brand details, social handles, logo, and pricing saved to server.');
    } catch {
      setConfigSaveErr('Network error saving studio settings.');
    } finally {
      setSavingConfig(false);
    }
  };

  const updatePriceField = (key: keyof PricingOverrides, raw: string) => {
    const val = Number(raw);
    setConfigDraft((prev) => ({
      ...prev,
      pricingOverrides: {
        ...prev.pricingOverrides,
        [key]: Number.isFinite(val) ? val : prev.pricingOverrides[key],
      },
    }));
  };

  const buildQuoteText = (lead: EnquiryRecord) =>
    `Hello ${lead.clientName},\nThank you for contacting ${studioConfig.brandName} (${studioConfig.addressFull} — ${studioConfig.phoneDisplay}).\n\nOfficial Quote Summary (${lead.id}):\n- Event: ${lead.eventType} (${lead.guestCount} guests)\n- Date: ${lead.eventDate}\n- Venue: ${lead.venueZone}\n- Services: ${lead.selectedCourses.join(', ') || 'Custom Package'}\n- Estimated Total: ${formatNaira(lead.estimatedBudgetNaira)}\n- Date-Hold Deposit (25%): ${formatNaira(lead.depositAmountNaira)}\n\nReply here to confirm your consultation or settle your date-hold deposit.`;

  const handleCopyQuote = async (lead: EnquiryRecord) => {
    try {
      await navigator.clipboard.writeText(buildQuoteText(lead));
      setCopiedId(lead.id);
      window.setTimeout(() => setCopiedId(''), 2000);
    } catch {
      setCopiedId('');
    }
  };

  const handleDownloadQrSvg = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nissi-events-studio-qr.svg';
    link.click();
    URL.revokeObjectURL(url);
  };

  const whatsappBase = `https://wa.me/${studioConfig.whatsappNumber}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${studioConfig.brandName} Studio Owner Console`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-[#141210]/15 bg-[#F9F8F5] text-[#141210] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#141210]/10 bg-[#141210] px-5 py-4 text-[#F9F8F5] sm:px-6">
              <div>
                <p className="text-[11px] font-medium tracking-[0.16em] text-[#C8A46B] uppercase">
                  Studio Owner Console · {studioConfig.phoneDisplay}
                </p>
                <h2 className="font-display text-xl font-semibold sm:text-2xl">
                  {studioConfig.brandName} Operations, Pricing &amp; Handover Desk
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close owner console"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F9F8F5]/10 text-[#F9F8F5] transition-colors hover:bg-[#C8A46B] hover:text-[#141210]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {!authToken ? (
              <form onSubmit={handleAuthSubmit} className="mx-auto max-w-md px-6 py-14 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#141210] text-[#C8A46B]">
                  <Lock className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold">
                  {needsFirstRunSetup ? 'Set Studio Owner Passcode' : 'Owner Access Verification'}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#575048]">
                  {needsFirstRunSetup
                    ? 'First-run setup: create a studio passcode (min. 6 characters). It is hashed on the server and unlocks client enquiries, pricing controls, payments, and portfolio uploads.'
                    : 'Enter your server-verified studio passcode to manage client enquiries, tasting requests, Paystack/bank deposits, brand pricing, and portfolio uploads.'}
                </p>
                {authError && (
                  <p className="mt-3 text-xs font-medium text-[#5C1D24]">{authError}</p>
                )}
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={needsFirstRunSetup ? 'Create 6+ char passcode' : 'Enter studio passcode'}
                  aria-label="Studio Passcode"
                  className="mt-5 min-h-[44px] w-full rounded-lg border border-[#141210]/20 bg-white px-4 py-2.5 text-center font-mono text-sm tracking-widest focus:border-[#7D5D28] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#141210] px-5 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24] disabled:opacity-60"
                >
                  <Unlock className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                  {needsFirstRunSetup ? 'Claim & Unlock Studio Console' : 'Unlock Owner Console'}
                </button>
              </form>
            ) : (
              <div className="p-5 sm:p-8">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  <div className="rounded-xl border border-[#141210]/10 bg-white p-4">
                    <p className="text-xs text-[#575048]">Enquiries &amp; Tastings</p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                      {metrics.leadCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#141210]/10 bg-white p-4">
                    <p className="text-xs text-[#575048]">Pipeline Value</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#141210] tabular-nums sm:text-2xl">
                      {formatNaira(metrics.totalPipeline)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#141210]/10 bg-white p-4">
                    <p className="text-xs text-[#575048]">Verified Payments</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-[#7D5D28] tabular-nums sm:text-2xl">
                      {formatNaira(metrics.verifiedServerTotal)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#141210]/10 bg-white p-4">
                    <p className="text-xs text-[#575048]">Payment Transactions</p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                      {metrics.paymentCount}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-1 rounded-lg bg-[#EFECE5] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('pipeline')}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'pipeline'
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                    Leads &amp; Tastings
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('payments')}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'payments'
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                    Payments &amp; Bank
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('uploads')}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'uploads'
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Photos &amp; Reviews
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'settings'
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    Brand, Pricing &amp; Handover
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('qr')}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'qr'
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                    Studio QR &amp; Flyer
                  </button>
                </div>

                {activeTab === 'pipeline' && (
                  <div className="mt-6 space-y-6">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#141210]">
                        Event &amp; Cake Booking Enquiries
                      </h3>
                      {enquiries.length === 0 ? (
                        <div className="mt-3 rounded-xl border border-[#141210]/10 bg-white p-8 text-center">
                          <p className="font-display text-xl font-semibold">
                            No client enquiries saved on server yet
                          </p>
                          <p className="mt-2 text-xs text-[#575048]">
                            Enquiries submitted from the Budget Estimator, Cake Configurator, or
                            Enquiry Ledger are saved securely on the studio server and appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-3 space-y-4">
                          {enquiries.map((lead) => {
                            const linkedPayment =
                              serverPayments.find((p) => p.bookingReference === lead.id) ?? null;
                            return (
                              <div
                                key={lead.id}
                                className="rounded-xl border border-[#141210]/12 bg-white p-5"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                  <div>
                                    <p className="font-mono text-xs text-[#7D5D28] tabular-nums">
                                      {lead.id} · {lead.source} · {lead.eventDate}
                                    </p>
                                    <h4 className="mt-1 font-display text-xl font-semibold">
                                      {lead.clientName} — {lead.eventType}
                                    </h4>
                                    <p className="mt-0.5 text-xs text-[#575048]">
                                      {lead.phone} · {lead.guestCount} guests · {lead.venueZone}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-sm font-semibold text-[#141210] tabular-nums">
                                      {formatNaira(lead.estimatedBudgetNaira)}
                                    </span>
                                    <select
                                      aria-label={`Status for ${lead.clientName}`}
                                      value={lead.status}
                                      onChange={(e) =>
                                        handleUpdateEnquiryStatus(
                                          lead.id,
                                          e.target.value as EnquiryRecord['status']
                                        )
                                      }
                                      className="min-h-[40px] rounded-lg border border-[#141210]/20 bg-[#F9F8F5] px-2.5 py-1.5 text-xs font-medium"
                                    >
                                      <option value="New Lead">New Lead</option>
                                      <option value="Quote Sent">Quote Sent</option>
                                      <option value="Deposit Held">Deposit Held</option>
                                      <option value="Confirmed">Confirmed</option>
                                    </select>
                                  </div>
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[#141210]/8 pt-3">
                                  <button
                                    type="button"
                                    onClick={() => onOpenInvoice(lead, linkedPayment)}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#7D5D28] px-3 py-1.5 text-xs font-semibold text-[#F9F8F5] hover:bg-[#664A1E]"
                                  >
                                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                    Invoice / PDF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyQuote(lead)}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#141210]/20 px-3 py-1.5 text-xs font-semibold hover:border-[#7D5D28]"
                                  >
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    {copiedId === lead.id ? 'Quote Copied' : 'Copy WhatsApp Quote'}
                                  </button>
                                  <a
                                    href={`${whatsappBase}?text=${encodeURIComponent(
                                      buildQuoteText(lead)
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#141210] px-3 py-1.5 text-xs font-semibold text-[#F9F8F5] hover:bg-[#5C1D24]"
                                  >
                                    <MessageCircle
                                      className="h-3.5 w-3.5 text-[#C8A46B]"
                                      aria-hidden="true"
                                    />
                                    Send Quote on WhatsApp
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#141210]/10 pt-6">
                      <h3 className="font-display text-2xl font-semibold text-[#141210]">
                        Cake Tasting Boxes &amp; Walk-In Studio Visits
                      </h3>
                      {tastingBookings.length === 0 ? (
                        <p className="mt-2 text-xs text-[#575048]">
                          No tasting box orders or walk-in studio inspection bookings yet.
                        </p>
                      ) : (
                        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                          {tastingBookings.map((tb) => (
                            <div
                              key={tb.id}
                              className="rounded-xl border border-[#141210]/12 bg-white p-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="font-mono text-xs text-[#7D5D28] tabular-nums">
                                    {tb.id} ·{' '}
                                    {tb.bookingType === 'tasting-box'
                                      ? `6-Flavour Tasting Box (${formatNaira(tb.feeNaira)})`
                                      : 'Walk-In Studio Inspection'}
                                  </p>
                                  <p className="mt-1 text-sm font-semibold text-[#141210]">
                                    {tb.clientName} ·{' '}
                                    <span className="font-mono text-xs">{tb.phone}</span>
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#575048]">
                                    {tb.preferredDate} ({tb.preferredSlot}) · {tb.deliveryZone}
                                  </p>
                                  {tb.flavourNotes && (
                                    <p className="mt-1 text-xs text-[#575048]">
                                      Notes: {tb.flavourNotes}
                                    </p>
                                  )}
                                </div>
                                <select
                                  aria-label={`Tasting status for ${tb.clientName}`}
                                  value={tb.status}
                                  onChange={(e) =>
                                    handleUpdateTastingStatus(
                                      tb.id,
                                      e.target.value as TastingBookingRecord['status']
                                    )
                                  }
                                  className="min-h-[38px] rounded-lg border border-[#141210]/20 bg-[#F9F8F5] px-2.5 py-1 text-xs font-medium"
                                >
                                  <option value="Requested">Requested</option>
                                  <option value="Scheduled">Scheduled</option>
                                  <option value="Completed">Completed</option>
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'payments' && (
                  <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      <h3 className="font-display text-2xl font-semibold">
                        Incoming Deposit Transactions
                      </h3>
                      {serverPayments.length === 0 ? (
                        <div className="rounded-xl border border-[#141210]/10 bg-white p-6 text-xs text-[#575048]">
                          No Paystack or bank transfer deposit intents have been logged yet.
                        </div>
                      ) : (
                        serverPayments.map((pay) => (
                          <div
                            key={pay.reference}
                            className="rounded-xl border border-[#141210]/12 bg-white p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <p className="font-mono text-xs text-[#7D5D28] tabular-nums">
                                  {pay.reference} ·{' '}
                                  {pay.channel === 'paystack' ? 'Paystack' : 'Bank Transfer'}
                                </p>
                                <p className="mt-1 text-sm font-semibold text-[#141210]">
                                  {pay.clientName} — {pay.eventType}
                                </p>
                                <p className="text-xs text-[#575048]">
                                  {pay.phone} · Date: {pay.eventDate}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-mono text-sm font-semibold tabular-nums">
                                  {formatNaira(pay.amountNaira)}
                                </p>
                                <select
                                  aria-label={`Payment status for ${pay.reference}`}
                                  value={pay.status}
                                  onChange={(e) =>
                                    handleVerifyPaymentStatus(
                                      pay.reference,
                                      e.target.value as ServerPaymentRecord['status']
                                    )
                                  }
                                  className="mt-1.5 min-h-[38px] rounded border border-[#141210]/20 bg-[#F9F8F5] px-2 py-1 text-xs font-medium"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="verified">Verified</option>
                                  <option value="failed">Failed</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={handleSaveBankDetails}
                      className="space-y-4 rounded-xl border border-[#141210]/12 bg-white p-6 lg:col-span-5"
                    >
                      <h3 className="font-display text-2xl font-semibold">
                        Studio Bank Transfer Account
                      </h3>
                      <p className="text-xs text-[#575048]">
                        Configure the verified Nigerian bank account displayed when clients choose
                        Direct Bank Transfer and printed on client invoices.
                      </p>
                      {bankSaveMsg && (
                        <p className="text-xs font-medium text-[#7D5D28]">{bankSaveMsg}</p>
                      )}
                      <div>
                        <label htmlFor="bank-name" className="block text-xs font-semibold">
                          Bank Name
                        </label>
                        <input
                          id="bank-name"
                          type="text"
                          value={bankDetails.bankName}
                          onChange={(e) =>
                            setBankDetails({ ...bankDetails, bankName: e.target.value })
                          }
                          placeholder="e.g. Zenith Bank / GTBank"
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="acct-name" className="block text-xs font-semibold">
                          Account Name
                        </label>
                        <input
                          id="acct-name"
                          type="text"
                          value={bankDetails.accountName}
                          onChange={(e) =>
                            setBankDetails({ ...bankDetails, accountName: e.target.value })
                          }
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="acct-num" className="block text-xs font-semibold">
                          10-Digit NUBAN Account Number
                        </label>
                        <input
                          id="acct-num"
                          type="text"
                          maxLength={10}
                          value={bankDetails.accountNumber}
                          onChange={(e) =>
                            setBankDetails({ ...bankDetails, accountNumber: e.target.value })
                          }
                          placeholder="0123456789"
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 font-mono text-xs tabular-nums"
                        />
                      </div>
                      <button
                        type="submit"
                        className="min-h-[44px] w-full rounded-lg bg-[#141210] px-4 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24]"
                      >
                        Save Studio Bank Account
                      </button>
                    </form>
                  </div>
                )}

                {activeTab === 'uploads' && (
                  <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
                    <form
                      onSubmit={handlePublishWork}
                      className="space-y-4 rounded-xl border border-[#141210]/12 bg-white p-6"
                    >
                      <h3 className="font-display text-2xl font-semibold">
                        Publish New Weekend Photo
                      </h3>
                      <p className="text-xs text-[#575048]">
                        Upload PNG, JPG, or WebP installation photos (max 3 MB) straight to the
                        server-persisted public portfolio grid.
                      </p>
                      {uploadErr && (
                        <p className="text-xs font-medium text-[#5C1D24]">{uploadErr}</p>
                      )}
                      {uploadMsg && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D5D28]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {uploadMsg}
                        </p>
                      )}
                      <div>
                        <label htmlFor="upload-photo" className="block text-xs font-semibold">
                          Choose Image File (PNG / JPG / WebP)
                        </label>
                        <input
                          id="upload-photo"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) =>
                            handleFileChange(
                              e,
                              setUploadPreview,
                              setUploadErr,
                              3 * 1024 * 1024
                            )
                          }
                          className="mt-1.5 block w-full text-xs file:mr-3 file:min-h-[40px] file:rounded-lg file:border-0 file:bg-[#141210] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#F9F8F5]"
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="upload-title" className="block text-xs font-semibold">
                            Setup Title
                          </label>
                          <input
                            id="upload-title"
                            type="text"
                            value={uploadTitle}
                            onChange={(e) => setUploadTitle(e.target.value)}
                            placeholder="e.g. Emerald Gold Bridal Reception"
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="upload-cat" className="block text-xs font-semibold">
                            Category
                          </label>
                          <select
                            id="upload-cat"
                            value={uploadCategory}
                            onChange={(e) =>
                              setUploadCategory(e.target.value as PortfolioWork['category'])
                            }
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          >
                            <option value="Event Decor">Event Decor</option>
                            <option value="Bespoke Cakes">Bespoke Cakes</option>
                            <option value="Interior Styling">Interior Styling</option>
                            <option value="Table Service">Table Service</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="upload-setting" className="block text-xs font-semibold">
                          Venue &amp; Guest Scope
                        </label>
                        <input
                          id="upload-setting"
                          type="text"
                          value={uploadSetting}
                          onChange={(e) => setUploadSetting(e.target.value)}
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="upload-summary" className="block text-xs font-semibold">
                          Description
                        </label>
                        <textarea
                          id="upload-summary"
                          rows={2}
                          value={uploadSummary}
                          onChange={(e) => setUploadSummary(e.target.value)}
                          placeholder="Brief details of florals, cake flavours, or hall layout..."
                          className="mt-1 w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={uploadingWork}
                        className="min-h-[44px] w-full rounded-lg bg-[#141210] px-4 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24] disabled:opacity-60"
                      >
                        {uploadingWork ? 'Uploading Photo...' : 'Publish to Live Portfolio'}
                      </button>

                      {customWorks.length > 0 && (
                        <div className="border-t border-[#141210]/10 pt-3">
                          <p className="text-xs font-semibold">
                            Server-Saved Studio Uploads ({customWorks.length})
                          </p>
                          <ul className="mt-2 space-y-2">
                            {customWorks.map((w) => (
                              <li
                                key={w.id}
                                className="flex items-center justify-between text-xs text-[#141210]/80"
                              >
                                <span>{w.title}</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWork(w.id)}
                                  className="inline-flex min-h-[36px] items-center gap-1 text-[#5C1D24] hover:underline"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Remove
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </form>

                    <form
                      onSubmit={handlePublishReview}
                      className="space-y-4 rounded-xl border border-[#141210]/12 bg-white p-6"
                    >
                      <h3 className="font-display text-2xl font-semibold">
                        Log Verified Client Review
                      </h3>
                      <p className="text-xs text-[#575048]">
                        Add real host quotes from WhatsApp or post-event follow-ups to display
                        publicly in the Client Proof section.
                      </p>
                      {reviewErr && (
                        <p className="text-xs font-medium text-[#5C1D24]">{reviewErr}</p>
                      )}
                      <div>
                        <label htmlFor="rev-name" className="block text-xs font-semibold">
                          Client Name
                        </label>
                        <input
                          id="rev-name"
                          type="text"
                          value={reviewClient}
                          onChange={(e) => setReviewClient(e.target.value)}
                          placeholder="e.g. Mrs. Oladipo"
                          className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="rev-event" className="block text-xs font-semibold">
                            Event
                          </label>
                          <input
                            id="rev-event"
                            type="text"
                            value={reviewEvent}
                            onChange={(e) => setReviewEvent(e.target.value)}
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="rev-loc" className="block text-xs font-semibold">
                            Location
                          </label>
                          <input
                            id="rev-loc"
                            type="text"
                            value={reviewLocation}
                            onChange={(e) => setReviewLocation(e.target.value)}
                            className="mt-1 min-h-[42px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label htmlFor="rev-quote" className="block text-xs font-semibold">
                          Client Feedback Quote
                        </label>
                        <textarea
                          id="rev-quote"
                          rows={3}
                          value={reviewQuote}
                          onChange={(e) => setReviewQuote(e.target.value)}
                          placeholder="Paste client feedback verbatim..."
                          className="mt-1 w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={savingReview}
                        className="min-h-[44px] w-full rounded-lg bg-[#7D5D28] px-4 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#664A1E] disabled:opacity-60"
                      >
                        {savingReview
                          ? 'Saving Review...'
                          : `Publish Client Review (${testimonials.length})`}
                      </button>

                      {testimonials.length > 0 && (
                        <div className="border-t border-[#141210]/10 pt-3">
                          <p className="text-xs font-semibold">Published Reviews</p>
                          <ul className="mt-2 space-y-2">
                            {testimonials.map((t) => (
                              <li
                                key={t.id}
                                className="flex items-center justify-between gap-2 text-xs text-[#141210]/80"
                              >
                                <span className="truncate">
                                  {t.clientName} ({t.eventLabel})
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(t.id)}
                                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-[#5C1D24] hover:underline"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Remove
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </form>
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <form
                      onSubmit={handleSaveStudioConfig}
                      className="space-y-6 rounded-xl border border-[#141210]/12 bg-white p-6 lg:col-span-7"
                    >
                      <div>
                        <h3 className="font-display text-2xl font-semibold">
                          Brand Identity, Custom Logo &amp; Pricing Editor
                        </h3>
                        <p className="mt-1 text-xs text-[#575048]">
                          Update your studio contact lines, social profiles, official logo mark, or
                          Naira package pricing without touching code.
                        </p>
                      </div>

                      {configSaveErr && (
                        <p className="text-xs font-medium text-[#5C1D24]">{configSaveErr}</p>
                      )}
                      {configSaveMsg && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D5D28]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {configSaveMsg}
                        </p>
                      )}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cfg-brand" className="block text-xs font-semibold">
                            Brand Display Name
                          </label>
                          <input
                            id="cfg-brand"
                            type="text"
                            value={configDraft.brandName}
                            onChange={(e) =>
                              setConfigDraft({ ...configDraft, brandName: e.target.value })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="cfg-reg" className="block text-xs font-semibold">
                            Registered Directory Listing
                          </label>
                          <input
                            id="cfg-reg"
                            type="text"
                            value={configDraft.registeredListing}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                registeredListing: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="cfg-phone" className="block text-xs font-semibold">
                            Studio Telephone Display
                          </label>
                          <input
                            id="cfg-phone"
                            type="tel"
                            value={configDraft.phoneDisplay}
                            onChange={(e) =>
                              setConfigDraft({ ...configDraft, phoneDisplay: e.target.value })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="cfg-wa" className="block text-xs font-semibold">
                            WhatsApp Digits (234...)
                          </label>
                          <input
                            id="cfg-wa"
                            type="text"
                            value={configDraft.whatsappNumber}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                whatsappNumber: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="cfg-addr" className="block text-xs font-semibold">
                          Full Street &amp; Landmark Address
                        </label>
                        <input
                          id="cfg-addr"
                          type="text"
                          value={configDraft.addressFull}
                          onChange={(e) =>
                            setConfigDraft({ ...configDraft, addressFull: e.target.value })
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div>
                          <label htmlFor="cfg-ig" className="block text-xs font-semibold">
                            Instagram Handle
                          </label>
                          <input
                            id="cfg-ig"
                            type="text"
                            placeholder="nissievents"
                            value={configDraft.instagramHandle}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                instagramHandle: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="cfg-tt" className="block text-xs font-semibold">
                            TikTok Handle
                          </label>
                          <input
                            id="cfg-tt"
                            type="text"
                            placeholder="nissievents"
                            value={configDraft.tiktokHandle}
                            onChange={(e) =>
                              setConfigDraft({ ...configDraft, tiktokHandle: e.target.value })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="cfg-fb" className="block text-xs font-semibold">
                            Facebook Page / Slug
                          </label>
                          <input
                            id="cfg-fb"
                            type="text"
                            placeholder="nissicakesanddecor"
                            value={configDraft.facebookHandle}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                facebookHandle: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#141210]/12 bg-[#F9F8F5] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <BrandCrest
                              className="h-12 w-12 shrink-0"
                              tone="dark"
                              customLogoUrl={configDraft.customLogoDataUrl}
                              brandName={configDraft.brandName}
                            />
                            <div>
                              <p className="text-xs font-semibold text-[#141210]">
                                Studio Crest / Existing Business Logo
                              </p>
                              <p className="text-[11px] text-[#575048]">
                                Upload PNG, JPG, or WebP (max 1.5 MB) to replace the monogram crest.
                              </p>
                            </div>
                          </div>
                          {configDraft.customLogoDataUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfigDraft({ ...configDraft, customLogoDataUrl: '' })
                              }
                              className="min-h-[36px] text-xs font-semibold text-[#5C1D24] underline underline-offset-4"
                            >
                              Revert to N Crest
                            </button>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          aria-label="Upload studio logo"
                          onChange={(e) =>
                            handleFileChange(
                              e,
                              (url) => setConfigDraft({ ...configDraft, customLogoDataUrl: url }),
                              setConfigSaveErr,
                              1_500_000
                            )
                          }
                          className="mt-3 block w-full text-xs file:mr-3 file:min-h-[36px] file:rounded-lg file:border-0 file:bg-[#141210] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#F9F8F5]"
                        />
                      </div>

                      <div className="border-t border-[#141210]/10 pt-4">
                        <p className="text-xs font-semibold text-[#141210]">
                          Live Naira Base Pricing Controls
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div>
                            <label htmlFor="p-intimate" className="block text-[11px] text-[#575048]">
                              Intimate Setup (₦)
                            </label>
                            <input
                              id="p-intimate"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.intimateSetupNaira}
                              onChange={(e) => updatePriceField('intimateSetupNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-classic" className="block text-[11px] text-[#575048]">
                              Classic Hall (₦)
                            </label>
                            <input
                              id="p-classic"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.classicSetupNaira}
                              onChange={(e) => updatePriceField('classicSetupNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-suite" className="block text-[11px] text-[#575048]">
                              House Suite (₦)
                            </label>
                            <input
                              id="p-suite"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.suiteSetupNaira}
                              onChange={(e) => updatePriceField('suiteSetupNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-tasting" className="block text-[11px] text-[#575048]">
                              Tasting Box (₦)
                            </label>
                            <input
                              id="p-tasting"
                              type="number"
                              step={1000}
                              value={configDraft.pricingOverrides.tastingBoxNaira}
                              onChange={(e) => updatePriceField('tastingBoxNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-c1" className="block text-[11px] text-[#575048]">
                              1-Tier Cake (₦)
                            </label>
                            <input
                              id="p-c1"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.tier1CakeNaira}
                              onChange={(e) => updatePriceField('tier1CakeNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-c2" className="block text-[11px] text-[#575048]">
                              2-Tier Cake (₦)
                            </label>
                            <input
                              id="p-c2"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.tier2CakeNaira}
                              onChange={(e) => updatePriceField('tier2CakeNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-c3" className="block text-[11px] text-[#575048]">
                              3-Tier Cake (₦)
                            </label>
                            <input
                              id="p-c3"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.tier3CakeNaira}
                              onChange={(e) => updatePriceField('tier3CakeNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-2.5 font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label htmlFor="p-c4" className="block text-[11px] text-[#575048]">
                              4-Tier Cake (₦)
                            </label>
                            <input
                              id="p-c4"
                              type="number"
                              step={5000}
                              value={configDraft.pricingOverrides.tier4CakeNaira}
                              onChange={(e) => updatePriceField('tier4CakeNaira', e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded border border-[#141210]/18 bg-[#F9F8F5] px-3 py-2 font-mono text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingConfig}
                        className="min-h-[44px] w-full rounded-lg bg-[#141210] px-5 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24] disabled:opacity-60"
                      >
                        {savingConfig ? 'Saving Studio Settings...' : 'Save Brand & Pricing Settings'}
                      </button>
                    </form>

                    <div className="space-y-4 rounded-xl border border-[#141210]/12 bg-[#141210] p-6 text-[#F9F8F5] lg:col-span-5">
                      <div>
                        <p className="text-xs font-medium tracking-[0.14em] text-[#C8A46B] uppercase">
                          Commercial Handover Checklist
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold">
                          Production &amp; Sale Readiness
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#F9F8F5]/75">
                          Live verification of client-facing integrations prior to handing the site
                          to the studio owner.
                        </p>
                      </div>

                      {readiness && (
                        <ul className="divide-y divide-[#F9F8F5]/12 text-xs">
                          <li className="flex items-center justify-between gap-3 py-3">
                            <span>Paystack Checkout Key</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                readiness.paystackConfigured ? 'text-[#C8A46B]' : 'text-[#F9F8F5]/70'
                              }`}
                            >
                              {readiness.paystackConfigured ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {readiness.paystackConfigured ? 'Active' : 'Add PAYSTACK_SECRET_KEY'}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-3 py-3">
                            <span>Studio Bank Account (NUBAN)</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                readiness.bankTransferConfigured
                                  ? 'text-[#C8A46B]'
                                  : 'text-[#F9F8F5]/70'
                              }`}
                            >
                              {readiness.bankTransferConfigured ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {readiness.bankTransferConfigured ? 'Saved' : 'Set in Payments Tab'}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-3 py-3">
                            <span>Owner Console Protection</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#C8A46B]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              {readiness.ownerPasscodeViaEnv
                                ? 'Env Protected'
                                : readiness.ownerPasscodeClaimed
                                  ? 'Passcode Claimed'
                                  : 'Ready to Claim'}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-3 py-3">
                            <span>Interactive Google Maps</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                readiness.mapsKeyPresent ? 'text-[#C8A46B]' : 'text-[#F9F8F5]/70'
                              }`}
                            >
                              {readiness.mapsKeyPresent ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {readiness.mapsKeyPresent ? 'Configured' : 'Set Maps API Key'}
                            </span>
                          </li>
                          <li className="flex items-center justify-between gap-3 py-3">
                            <span>Canonical Domain (APP_URL)</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                readiness.appUrlConfigured ? 'text-[#C8A46B]' : 'text-[#F9F8F5]/70'
                              }`}
                            >
                              {readiness.appUrlConfigured ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              {readiness.appUrlConfigured ? 'Configured' : 'Set Production URL'}
                            </span>
                          </li>
                        </ul>
                      )}

                      <div className="rounded-lg border border-[#F9F8F5]/15 bg-[#1D1A18] p-4 text-xs leading-relaxed text-[#F9F8F5]/80">
                        <p className="font-semibold text-[#C8A46B]">Owner Handover Steps</p>
                        <ol className="mt-2 list-decimal space-y-1.5 pl-4">
                          <li>
                            Save the studio&apos;s NUBAN bank account in the Payments tab for
                            zero-fee direct bank transfers.
                          </li>
                          <li>
                            Add live <span className="font-mono">PAYSTACK_SECRET_KEY</span> in
                            hosting environment secrets for instant Nigerian card/OPay deposits.
                          </li>
                          <li>
                            Print the QR flyer card for cake boxes and update portfolio photos weekly.
                          </li>
                        </ol>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'qr' && (
                  <div className="mt-6 grid grid-cols-1 items-center gap-8 rounded-xl border border-[#141210]/12 bg-white p-6 sm:p-8 lg:grid-cols-12">
                    <div className="flex flex-col items-center justify-center rounded-xl border border-[#141210]/15 bg-[#141210] p-8 text-center text-[#F9F8F5] lg:col-span-5">
                      <p className="text-[11px] tracking-[0.2em] text-[#C8A46B] uppercase">
                        {studioConfig.brandName} · Fesu, Iwo
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-semibold">
                        Scan for Portfolio &amp; Booking
                      </h3>
                      <div ref={qrContainerRef} className="mt-5 rounded-xl bg-white p-4">
                        <QRCodeSVG
                          value={liveSiteUrl}
                          size={168}
                          bgColor="#FFFFFF"
                          fgColor="#141210"
                          level="M"
                        />
                      </div>
                      <p className="mt-4 font-mono text-xs text-[#C8A46B] tabular-nums">
                        {studioConfig.phoneDisplay}
                      </p>
                      <p className="mt-1 text-[11px] text-[#F9F8F5]/70">
                        {studioConfig.addressFull}
                      </p>
                    </div>

                    <div className="space-y-4 lg:col-span-7">
                      <h3 className="font-display text-2xl font-semibold">
                        Cake-Box Stickers &amp; Banquet Table Cards
                      </h3>
                      <p className="text-sm leading-relaxed text-[#575048]">
                        Every wedding guest at Dee Royal Hotel and every birthday cake recipient in
                        Iwo becomes a referral source when this QR code sits on cake boxes, printed
                        dining menus, and studio banners.
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleDownloadQrSvg}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#141210] px-5 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24]"
                        >
                          <Download className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                          Download QR SVG
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#141210]/20 px-5 py-2.5 text-xs font-semibold text-[#141210] transition-colors hover:border-[#7D5D28]"
                        >
                          <Printer className="h-4 w-4" aria-hidden="true" />
                          Print Flyer Card
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
