import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Lock, MapPin, Menu, PhoneCall, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BrandCrest, MediaFrame } from './components/BrandCrest';
import { CompetitorEdgeSection } from './components/CompetitorEdgeSection';
import { EnquiryLedgerSection } from './components/EnquiryLedgerSection';
import { LocalTrustAndMapSection } from './components/LocalTrustAndMapSection';
import { OwnerConsoleModal } from './components/OwnerConsoleModal';
import { PortfolioSection } from './components/PortfolioSection';
import { PrintableInvoiceModal } from './components/PrintableInvoiceModal';
import { SalesConversionSection } from './components/SalesConversionSection';
import { NISSI_PROFILE, PORTFOLIO_WORKS, PortfolioWork } from './data/nissiData';
import { DEFAULT_PRICING_OVERRIDES } from './data/salesConfigData';
import {
  DisplayCurrency,
  EnquiryRecord,
  ServerPaymentRecord,
  StudioBankDetails,
  StudioPublicConfig,
  StudioPublicPayload,
  StudioTestimonial,
} from './types/studio';

const NAV_ITEMS = [
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#booking-tools', label: 'Budget & Cakes' },
  { href: '#location-proof', label: 'Location' },
  { href: '#competitors', label: 'Competitors' },
];

const INITIAL_STUDIO_CONFIG: StudioPublicConfig = {
  brandName: NISSI_PROFILE.brandName,
  registeredListing: NISSI_PROFILE.registeredListing,
  phoneDisplay: NISSI_PROFILE.phoneDisplay,
  whatsappNumber: '2347068426274',
  addressFull: NISSI_PROFILE.addressFull,
  customLogoDataUrl: '',
  instagramHandle: '',
  tiktokHandle: '',
  facebookHandle: '',
  pricingOverrides: { ...DEFAULT_PRICING_OVERRIDES },
};

export default function App() {
  const [selectedCourses, setSelectedCourses] = useState<string[]>([
    'The Nissi House Suite (Decor + Cake + Coordination)',
  ]);
  const [lightboxWork, setLightboxWork] = useState<PortfolioWork | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [prefillNote, setPrefillNote] = useState<string>('');
  const [prefillGuestCount, setPrefillGuestCount] = useState<number>(150);
  const [prefillDate, setPrefillDate] = useState<string>('');
  const [prefillVenueZone, setPrefillVenueZone] = useState<string | undefined>(undefined);
  const [estimatedBudgetNaira, setEstimatedBudgetNaira] = useState<number>(0);
  const [depositAmountNaira, setDepositAmountNaira] = useState<number>(0);
  const [prefillSource, setPrefillSource] = useState<EnquiryRecord['source']>('Direct Enquiry');

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [ownerConsoleOpen, setOwnerConsoleOpen] = useState<boolean>(false);
  const [verifiedRedirectPayment, setVerifiedRedirectPayment] =
    useState<ServerPaymentRecord | null>(null);

  const [studioConfig, setStudioConfig] = useState<StudioPublicConfig>(INITIAL_STUDIO_CONFIG);
  const [customWorks, setCustomWorks] = useState<PortfolioWork[]>([]);
  const [testimonials, setTestimonials] = useState<StudioTestimonial[]>([]);
  const [bookedDates, setBookedDates] = useState<string[]>([]);
  const [bankDetails, setBankDetails] = useState<StudioBankDetails | null>(null);

  const [currency, setCurrency] = useState<DisplayCurrency>('NGN');
  const [invoiceTarget, setInvoiceTarget] = useState<{
    enquiry: EnquiryRecord;
    payment?: ServerPaymentRecord | null;
  } | null>(null);

  const refreshPublicStudio = useCallback(async () => {
    try {
      const response = await fetch('/api/studio/public');
      if (!response.ok) return;
      const data = (await response.json()) as StudioPublicPayload;
      if (data.config) setStudioConfig(data.config);
      if (Array.isArray(data.customWorks)) setCustomWorks(data.customWorks);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      if (Array.isArray(data.bookedDates)) setBookedDates(data.bookedDates);
    } catch {
      // Keep graceful defaults if server is temporarily restarting
    }
  }, []);

  useEffect(() => {
    refreshPublicStudio();
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { bankDetails?: StudioBankDetails } | null) => {
        if (data?.bankDetails) setBankDetails(data.bankDetails);
      })
      .catch(() => {
        // Ignore transient config errors
      });
  }, [refreshPublicStudio]);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('payment_ref') || params.get('reference') || params.get('trxref');
    if (!ref || !/^[A-Za-z0-9_-]{4,64}$/.test(ref)) return;

    fetch(`/api/payments/verify/${encodeURIComponent(ref)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { payment?: ServerPaymentRecord } | null) => {
        if (data?.payment) {
          setVerifiedRedirectPayment(data.payment);
          refreshPublicStudio();
          const el = document.getElementById('enquiry');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      })
      .catch(() => {
        // Ignore transient verify failure
      })
      .finally(() => {
        window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
      });
  }, [refreshPublicStudio]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (invoiceTarget) {
          setInvoiceTarget(null);
        } else {
          setLightboxWork(null);
          setOwnerConsoleOpen(false);
          setMobileMenuOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoiceTarget]);

  useEffect(() => {
    if (lightboxWork || ownerConsoleOpen || invoiceTarget) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [lightboxWork, ownerConsoleOpen, invoiceTarget]);

  const handleToggleCourse = (courseName: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseName) ? prev.filter((item) => item !== courseName) : [...prev, courseName]
    );
  };

  const handleEnquireWithWork = (work: PortfolioWork) => {
    setPrefillNote(
      `Interested in a setup similar to "${work.title}" (${work.category} · ${work.setting}).`
    );
    setPrefillSource('Portfolio');
    setLightboxWork(null);
    const el = document.getElementById('enquiry');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleApplyBudgetToEnquiry = (payload: {
    courses: string[];
    guestCount: number;
    estimatedBudgetNaira: number;
    depositAmountNaira: number;
    note: string;
    source: 'Budget Estimator' | 'Cake Configurator' | 'Availability Calendar';
    eventDate?: string;
    venueZone?: string;
  }) => {
    setSelectedCourses(payload.courses);
    setPrefillGuestCount(payload.guestCount);
    setEstimatedBudgetNaira(payload.estimatedBudgetNaira);
    setDepositAmountNaira(payload.depositAmountNaira);
    setPrefillNote(payload.note);
    setPrefillSource(payload.source);
    if (payload.eventDate) setPrefillDate(payload.eventDate);
    if (payload.venueZone) setPrefillVenueZone(payload.venueZone);

    const el = document.getElementById('enquiry');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquiryCreated = (record: EnquiryRecord) => {
    if (record.status === 'Deposit Held' || record.status === 'Confirmed') {
      setBookedDates((prev) =>
        prev.includes(record.eventDate) ? prev : [...prev, record.eventDate]
      );
    }
  };

  const handleUpdateEnquiryPayment = (
    _bookingRef: string,
    _paymentRef: string,
    paymentStatus: 'pending' | 'verified' | 'failed'
  ) => {
    if (paymentStatus === 'verified' || paymentStatus === 'pending') {
      refreshPublicStudio();
    }
  };

  const handleOpenInvoice = (enquiry: EnquiryRecord, payment?: ServerPaymentRecord | null) => {
    setInvoiceTarget({ enquiry, payment: payment ?? null });
  };

  const phoneHref = `tel:+${studioConfig.whatsappNumber}`;
  const heroWork = PORTFOLIO_WORKS[0];
  const ribbonItems = [
    'Event Planning',
    'Interior Venue Styling',
    'Bespoke Wedding Cakes',
    'Fesu, Iwo · Osun State',
  ];

  const socialLinks = [
    studioConfig.instagramHandle
      ? {
          label: `Instagram (@${studioConfig.instagramHandle})`,
          href: `https://instagram.com/${encodeURIComponent(studioConfig.instagramHandle)}`,
        }
      : null,
    studioConfig.tiktokHandle
      ? {
          label: `TikTok (@${studioConfig.tiktokHandle})`,
          href: `https://tiktok.com/@${encodeURIComponent(studioConfig.tiktokHandle)}`,
        }
      : null,
    studioConfig.facebookHandle
      ? {
          label: `Facebook`,
          href: `https://facebook.com/${encodeURIComponent(studioConfig.facebookHandle)}`,
        }
      : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F9F8F5] text-[#141210]">
        {mapsQuotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 md:text-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-950 underline hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <header className="sticky top-0 z-40 border-b border-[#141210]/10 bg-[#F9F8F5]">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-6 md:gap-8">
            <a
              href="#top"
              className="font-display text-2xl font-semibold tracking-tight text-[#141210] whitespace-nowrap shrink-0"
            >
              {studioConfig.brandName}
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-7 text-sm font-medium text-[#141210]/75 md:flex"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap shrink-0 py-2 transition-colors duration-150 hover:text-[#141210] hover:underline hover:underline-offset-4"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href="#enquiry"
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#141210] px-4 py-2 text-xs font-semibold text-[#F9F8F5] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#5C1D24]"
              >
                Reserve Date
              </a>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#141210]/15 text-[#141210] transition-colors hover:border-[#7D5D28] md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-nav-drawer"
                aria-label="Mobile navigation"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="border-t border-[#141210]/10 bg-[#F9F8F5] px-5 py-4 md:hidden"
              >
                <div className="flex flex-col divide-y divide-[#141210]/8">
                  {NAV_ITEMS.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center justify-between text-sm font-medium text-[#141210]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#7D5D28]" aria-hidden="true" />
                    </a>
                  ))}
                  <a
                    href="#menu"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between text-sm font-medium text-[#141210]"
                  >
                    <span>House Service Menu</span>
                    <ArrowUpRight className="h-4 w-4 text-[#7D5D28]" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setOwnerConsoleOpen(true);
                    }}
                    className="flex min-h-[44px] items-center justify-between text-left text-sm font-semibold text-[#5C1D24]"
                  >
                    <span>Studio Owner Console</span>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <main id="top">
          <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-14 sm:px-6 lg:pt-16 lg:pb-20">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between lg:col-span-6"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <BrandCrest
                      className="h-12 w-12 shrink-0 sm:h-14 sm:w-14"
                      tone="dark"
                      customLogoUrl={studioConfig.customLogoDataUrl}
                      brandName={studioConfig.brandName}
                    />
                    <p className="text-xs font-medium text-[#575048]">
                      Fesu · Iwo, Osun State
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      {studioConfig.registeredListing}
                    </p>
                  </div>

                  <h1 className="mt-6 font-display text-[clamp(2.35rem,4.3vw,3.95rem)] leading-[1.03] font-semibold tracking-tight text-[#141210] [text-wrap:balance] sm:mt-7">
                    Fine hospitality styling, event decor &amp; bespoke cakes
                  </h1>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#575048]">
                    Situated beside Dee Royal Hotel along Km 3 Iwo–Osogbo Road,{' '}
                    {studioConfig.brandName} designs candlelit receptions, residential interior
                    celebrations, and multi-tier wedding cakes crafted under one studio roof.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <a
                      href="#booking-tools"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#141210] px-6 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors duration-150 hover:bg-[#5C1D24]"
                    >
                      Estimate Event Budget
                      <ArrowDownRight className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                    </a>
                    <a
                      href="#portfolio"
                      className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap px-2 py-2 text-xs font-semibold text-[#141210] underline decoration-[#141210]/30 underline-offset-4 transition-colors duration-150 hover:text-[#7D5D28] hover:decoration-[#7D5D28]"
                    >
                      Explore Portfolio &amp; Reel
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#141210]/10 pt-5 text-xs text-[#575048]">
                  <div>
                    Direct Booking Line:{' '}
                    <a
                      href={phoneHref}
                      className="font-mono font-semibold text-[#141210] tabular-nums hover:text-[#7D5D28]"
                    >
                      {studioConfig.phoneDisplay}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOwnerConsoleOpen(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#5C1D24] underline decoration-[#5C1D24]/30 underline-offset-4 hover:text-[#7D5D28]"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Studio Owner Console
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <div className="relative h-full min-h-[340px] overflow-hidden rounded-xl border border-[#141210]/10 bg-[#141210] sm:min-h-[400px] lg:min-h-[500px]">
                  <MediaFrame
                    src={heroWork.image}
                    alt={`Candlelit banquet dining hall styled by ${studioConfig.brandName}`}
                    fallbackTitle={`${studioConfig.brandName} Banquet Styling`}
                    imgClassName="lg:h-full"
                    priority
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 text-[#F9F8F5] sm:right-6 sm:bottom-6 sm:left-6">
                    <div>
                      <p className="text-xs font-medium text-[#C8A46B]">
                        Signature Dining &amp; Reception Aesthetic
                      </p>
                      <p className="mt-1 font-display text-2xl font-semibold sm:text-[1.75rem]">
                        Candlelit Banquet Choreography
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLightboxWork(heroWork)}
                      className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border border-[#F9F8F5]/35 bg-[#141210]/90 px-3.5 py-2 text-xs font-medium text-[#F9F8F5] transition-colors duration-150 hover:bg-[#C8A46B] hover:text-[#141210]"
                    >
                      Inspect Room
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[#141210]/12 bg-[#141210]/12 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-white p-5">
                <p className="text-xs font-medium text-[#7D5D28]">Studio Landmark</p>
                <p className="mt-1.5 text-sm font-semibold text-[#141210]">
                  Beside Dee Royal Hotel
                </p>
                <p className="mt-0.5 text-xs text-[#575048]">Fesu, Iwo · Postal 232102</p>
              </div>
              <div className="bg-white p-5">
                <p className="text-xs font-medium text-[#7D5D28]">House Disciplines</p>
                <p className="mt-1.5 text-sm font-semibold text-[#141210]">
                  Planning · Decor · Cakes
                </p>
                <p className="mt-0.5 text-xs text-[#575048]">Interior &amp; Banquet Styling</p>
              </div>
              <div className="bg-white p-5">
                <p className="text-xs font-medium text-[#7D5D28]">Direct Telephone</p>
                <a
                  href={phoneHref}
                  className="mt-1.5 inline-block font-mono text-sm font-semibold text-[#141210] tabular-nums hover:text-[#7D5D28]"
                >
                  {studioConfig.phoneDisplay}
                </a>
                <p className="mt-0.5 text-xs text-[#575048]">Calls &amp; WhatsApp Desk</p>
              </div>
              <div className="bg-white p-5">
                <p className="text-xs font-medium text-[#7D5D28]">Coverage Corridor</p>
                <p className="mt-1.5 text-sm font-semibold text-[#141210]">
                  Iwo · Osogbo · Osun
                </p>
                <p className="mt-0.5 text-xs text-[#575048]">Km 3 Iwo–Osogbo Highway</p>
              </div>
            </div>
          </section>

          <div
            aria-label={`${studioConfig.brandName} service disciplines`}
            className="overflow-hidden border-y border-[#141210]/10 bg-[#EFECE5] py-3.5"
          >
            <div className="animate-ribbon flex w-max items-center gap-8 whitespace-nowrap text-xs font-medium tracking-[0.14em] text-[#575048] uppercase">
              {[...ribbonItems, ...ribbonItems, ...ribbonItems, ...ribbonItems].map((label, i) => (
                <React.Fragment key={`${label}-${i}`}>
                  <span>{label}</span>
                  <span aria-hidden="true" className="text-[#7D5D28]">
                    ·
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <PortfolioSection
            customWorks={customWorks}
            selectedCourses={selectedCourses}
            onToggleCourse={handleToggleCourse}
            onOpenLightbox={setLightboxWork}
            onEnquireWithWork={handleEnquireWithWork}
          />

          <SalesConversionSection
            bookedDates={bookedDates}
            studioConfig={studioConfig}
            currency={currency}
            onChangeCurrency={setCurrency}
            onApplyBudgetToEnquiry={handleApplyBudgetToEnquiry}
          />

          <LocalTrustAndMapSection
            testimonials={testimonials}
            studioConfig={studioConfig}
            onOpenOwnerConsole={() => setOwnerConsoleOpen(true)}
          />

          <CompetitorEdgeSection />

          <EnquiryLedgerSection
            studioConfig={studioConfig}
            currency={currency}
            selectedCourses={selectedCourses}
            onRemoveCourse={handleToggleCourse}
            prefillNote={prefillNote}
            prefillGuestCount={prefillGuestCount}
            prefillDate={prefillDate}
            prefillVenueZone={prefillVenueZone}
            estimatedBudgetNaira={estimatedBudgetNaira}
            depositAmountNaira={depositAmountNaira}
            prefillSource={prefillSource}
            onEnquiryCreated={handleEnquiryCreated}
            onUpdateEnquiryPayment={handleUpdateEnquiryPayment}
            onOpenInvoice={handleOpenInvoice}
            verifiedRedirectPayment={verifiedRedirectPayment}
          />
        </main>

        <footer className="border-t border-[#141210]/12 bg-[#141210] py-14 text-[#F9F8F5]">
          <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-10 px-5 sm:px-6 md:flex-row md:items-end">
            <div className="max-w-md">
              <div className="flex items-center gap-3.5">
                <BrandCrest
                  className="h-11 w-11 shrink-0"
                  tone="light"
                  customLogoUrl={studioConfig.customLogoDataUrl}
                  brandName={studioConfig.brandName}
                />
                <div>
                  <p className="font-display text-2xl font-semibold text-[#F9F8F5]">
                    {studioConfig.brandName}
                  </p>
                  <p className="text-xs text-[#C8A46B]">
                    {studioConfig.registeredListing} · Fesu, Iwo
                  </p>
                </div>
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#F9F8F5]/75">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A46B]" aria-hidden="true" />
                <span>{studioConfig.addressFull}</span>
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-[#F9F8F5]/75">
                <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#C8A46B]" aria-hidden="true" />
                <a
                  href={phoneHref}
                  className="font-mono font-medium text-[#F9F8F5] tabular-nums hover:text-[#C8A46B]"
                >
                  {studioConfig.phoneDisplay}
                </a>
              </p>
              {socialLinks.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#C8A46B]">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[#F9F8F5]"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 md:items-end">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#F9F8F5]/80">
                <a href="#portfolio" className="py-1 hover:text-[#C8A46B]">
                  Portfolio
                </a>
                <a href="#booking-tools" className="py-1 hover:text-[#C8A46B]">
                  Budget &amp; Cakes
                </a>
                <a href="#location-proof" className="py-1 hover:text-[#C8A46B]">
                  Location
                </a>
                <a href="#competitors" className="py-1 hover:text-[#C8A46B]">
                  Competitors
                </a>
                <a href="#enquiry" className="py-1 hover:text-[#C8A46B]">
                  Enquiry
                </a>
                <button
                  type="button"
                  onClick={() => setOwnerConsoleOpen(true)}
                  className="py-1 text-[#C8A46B] underline underline-offset-4 hover:text-[#F9F8F5]"
                >
                  Owner Console
                </button>
              </div>
              <p className="text-xs text-[#F9F8F5]/55">
                Directory Records: {NISSI_PROFILE.verifiedDirectories.join(' · ')}
              </p>
            </div>
          </div>
        </footer>

        <AnimatePresence>
          {lightboxWork && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={lightboxWork.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
              onClick={() => setLightboxWork(null)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-y-auto rounded-xl border border-[#F9F8F5]/15 bg-[#141210] text-[#F9F8F5] lg:grid-cols-12 lg:overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setLightboxWork(null)}
                  aria-label="Close lightbox"
                  className="absolute top-3 right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-[#F9F8F5] transition-colors hover:bg-[#C8A46B] hover:text-[#141210]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>

                <div className="aspect-[4/3] bg-[#1D1A18] lg:col-span-7 lg:aspect-auto lg:min-h-[480px]">
                  <MediaFrame
                    src={lightboxWork.image}
                    alt={lightboxWork.title}
                    fallbackTitle={lightboxWork.title}
                  />
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <p className="text-xs font-medium text-[#C8A46B]">
                      {lightboxWork.category}
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      {lightboxWork.location}
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-semibold text-[#F9F8F5]">
                      {lightboxWork.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#F9F8F5]/65">{lightboxWork.setting}</p>
                    <p className="mt-4 text-sm leading-relaxed text-[#F9F8F5]/85">
                      {lightboxWork.summary}
                    </p>

                    <div className="mt-6 border-t border-[#F9F8F5]/12 pt-5">
                      <p className="text-xs font-semibold tracking-wide text-[#F9F8F5]/70 uppercase">
                        Included Craft &amp; Deliverables
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-[#F9F8F5]/85">
                        {lightboxWork.deliverables.map((item, idx) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="font-mono text-xs text-[#C8A46B] tabular-nums">
                              0{idx + 1}.
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 border-t border-[#F9F8F5]/12 pt-5">
                    <button
                      type="button"
                      onClick={() => handleEnquireWithWork(lightboxWork)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8A46B] px-5 py-3 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#D6B57E]"
                    >
                      Enquire About Similar Setup
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <a
                      href={phoneHref}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#F9F8F5]/20 px-5 py-2.5 text-xs font-medium text-[#F9F8F5] transition-colors hover:bg-[#F9F8F5]/10"
                    >
                      Call {studioConfig.phoneDisplay}
                    </a>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <OwnerConsoleModal
          isOpen={ownerConsoleOpen}
          onClose={() => setOwnerConsoleOpen(false)}
          studioConfig={studioConfig}
          onStudioConfigUpdated={(cfg) => {
            setStudioConfig(cfg);
            refreshPublicStudio();
          }}
          customWorks={customWorks}
          onCustomWorkAdded={(work) => setCustomWorks((prev) => [work, ...prev])}
          onCustomWorkRemoved={(id) =>
            setCustomWorks((prev) => prev.filter((item) => item.id !== id))
          }
          testimonials={testimonials}
          onTestimonialAdded={(item) => setTestimonials((prev) => [item, ...prev])}
          onTestimonialRemoved={(id) =>
            setTestimonials((prev) => prev.filter((item) => item.id !== id))
          }
          onEnquiryStatusUpdated={refreshPublicStudio}
          onOpenInvoice={handleOpenInvoice}
        />

        <PrintableInvoiceModal
          enquiry={invoiceTarget?.enquiry ?? null}
          payment={invoiceTarget?.payment ?? null}
          config={studioConfig}
          bankDetails={bankDetails}
          currency={currency}
          onClose={() => setInvoiceTarget(null)}
        />
      </div>
    </MotionConfig>
  );
}
