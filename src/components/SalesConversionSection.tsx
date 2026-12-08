import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Cake,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  Coffee,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CAKE_FINISHES,
  CAKE_FLAVOURS,
  CAKE_TIER_OPTIONS,
  CURRENCY_RATES,
  DELIVERY_CORRIDORS,
  EVENT_PACKAGE_TIERS,
  PEAK_SEASON_AVAILABILITY,
  TASTING_VISIT_SLOTS,
  formatDisplayMoney,
  formatNaira,
} from '../data/salesConfigData';
import {
  DisplayCurrency,
  StudioPublicConfig,
  TastingBookingRecord,
} from '../types/studio';

interface SalesConversionSectionProps {
  bookedDates: string[];
  studioConfig: StudioPublicConfig;
  currency: DisplayCurrency;
  onChangeCurrency: (currency: DisplayCurrency) => void;
  onApplyBudgetToEnquiry: (payload: {
    courses: string[];
    guestCount: number;
    estimatedBudgetNaira: number;
    depositAmountNaira: number;
    note: string;
    source: 'Budget Estimator' | 'Cake Configurator' | 'Availability Calendar';
    eventDate?: string;
    venueZone?: string;
  }) => void;
}

type ConversionTab = 'estimator' | 'cake' | 'calendar' | 'tasting';

const TABS: Array<{
  id: ConversionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'estimator', label: 'Budget Estimator', icon: Calculator },
  { id: 'cake', label: 'Cake Configurator', icon: Cake },
  { id: 'calendar', label: 'Availability', icon: CalendarDays },
  { id: 'tasting', label: 'Tasting & Visit', icon: Coffee },
];

export const SalesConversionSection: React.FC<SalesConversionSectionProps> = ({
  bookedDates,
  studioConfig,
  currency,
  onChangeCurrency,
  onApplyBudgetToEnquiry,
}) => {
  const [activeTab, setActiveTab] = useState<ConversionTab>('estimator');

  const packageTiers = useMemo(
    () =>
      EVENT_PACKAGE_TIERS.map((tier) => ({
        ...tier,
        baseSetupNaira:
          studioConfig.pricingOverrides[tier.overrideKey] ?? tier.baseSetupNaira,
      })),
    [studioConfig.pricingOverrides]
  );

  const cakeTiers = useMemo(
    () =>
      CAKE_TIER_OPTIONS.map((tier) => ({
        ...tier,
        basePriceNaira:
          studioConfig.pricingOverrides[tier.overrideKey] ?? tier.basePriceNaira,
      })),
    [studioConfig.pricingOverrides]
  );

  const [selectedTierId, setSelectedTierId] = useState<string>(EVENT_PACKAGE_TIERS[2].id);
  const [guestCount, setGuestCount] = useState<number>(180);
  const [corridor, setCorridor] = useState<'iwo' | 'osogbo'>('iwo');
  const [addonFreshFlorals, setAddonFreshFlorals] = useState<boolean>(true);
  const [addonPrintedMenus, setAddonPrintedMenus] = useState<boolean>(true);
  const [addonThreeTierCake, setAddonThreeTierCake] = useState<boolean>(false);
  const [addonRoomSurprise, setAddonRoomSurprise] = useState<boolean>(false);

  const [cakeTierId, setCakeTierId] = useState<string>(CAKE_TIER_OPTIONS[2].id);
  const [cakeFlavourId, setCakeFlavourId] = useState<string>(CAKE_FLAVOURS[1].id);
  const [cakeFinishId, setCakeFinishId] = useState<string>(CAKE_FINISHES[0].id);
  const [cakeDeliveryId, setCakeDeliveryId] = useState<string>(DELIVERY_CORRIDORS[1].id);

  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(0);

  // Tasting Box / Studio Visit scheduler state
  const [tastingType, setTastingType] = useState<'tasting-box' | 'walk-in-visit'>('tasting-box');
  const [tastingName, setTastingName] = useState<string>('');
  const [tastingPhone, setTastingPhone] = useState<string>('');
  const [tastingEmail, setTastingEmail] = useState<string>('');
  const [tastingDate, setTastingDate] = useState<string>('');
  const [tastingSlot, setTastingSlot] = useState<string>(TASTING_VISIT_SLOTS[1]);
  const [tastingZone, setTastingZone] = useState<string>(DELIVERY_CORRIDORS[0].name);
  const [tastingNotes, setTastingNotes] = useState<string>('');
  const [tastingError, setTastingError] = useState<string>('');
  const [tastingSubmitting, setTastingSubmitting] = useState<boolean>(false);
  const [tastingConfirmation, setTastingConfirmation] = useState<TastingBookingRecord | null>(null);

  const selectedTier = packageTiers.find((t) => t.id === selectedTierId) ?? packageTiers[0];

  const estimatorMetrics = useMemo(() => {
    const rawTotal =
      selectedTier.baseSetupNaira +
      guestCount * selectedTier.perGuestNaira +
      (corridor === 'osogbo' ? 45000 : 0) +
      (addonFreshFlorals ? 85000 : 0) +
      (addonPrintedMenus ? 45000 : 0) +
      (addonThreeTierCake ? studioConfig.pricingOverrides.tier3CakeNaira : 0) +
      (addonRoomSurprise ? 75000 : 0);

    const savings = Math.round(rawTotal * (selectedTier.bundleDiscountPct / 100));
    const finalTotal = rawTotal - savings;
    const deposit25 = Math.round(finalTotal * 0.25);

    return { rawTotal, savings, finalTotal, deposit25 };
  }, [
    selectedTier,
    guestCount,
    corridor,
    addonFreshFlorals,
    addonPrintedMenus,
    addonThreeTierCake,
    addonRoomSurprise,
    studioConfig.pricingOverrides.tier3CakeNaira,
  ]);

  const cakeTier = cakeTiers.find((t) => t.id === cakeTierId) ?? cakeTiers[0];
  const cakeFlavour = CAKE_FLAVOURS.find((f) => f.id === cakeFlavourId) ?? CAKE_FLAVOURS[0];
  const cakeFinish = CAKE_FINISHES.find((f) => f.id === cakeFinishId) ?? CAKE_FINISHES[0];
  const cakeDelivery =
    DELIVERY_CORRIDORS.find((d) => d.id === cakeDeliveryId) ?? DELIVERY_CORRIDORS[0];

  const cakeTotalNaira =
    cakeTier.basePriceNaira +
    cakeFlavour.surchargeNaira +
    cakeFinish.surchargeNaira +
    cakeDelivery.feeNaira;
  const cakeDepositNaira = Math.round(cakeTotalNaira * 0.5);

  const whatsappBase = `https://wa.me/${studioConfig.whatsappNumber}`;
  const phoneHref = `tel:+${studioConfig.whatsappNumber}`;

  const cakeWhatsAppHref = useMemo(() => {
    const msg = `Hello ${studioConfig.brandName} (Fesu, Iwo),\nI configured a custom cake on your website:\n- Size: ${cakeTier.label} (${cakeTier.servings})\n- Flavour: ${cakeFlavour.name}\n- Finish: ${cakeFinish.name}\n- Delivery: ${cakeDelivery.name}\n- Estimated Total: ${formatNaira(cakeTotalNaira)} (50% Bake Deposit: ${formatNaira(cakeDepositNaira)})`;
    return `${whatsappBase}?text=${encodeURIComponent(msg)}`;
  }, [
    studioConfig.brandName,
    whatsappBase,
    cakeTier,
    cakeFlavour,
    cakeFinish,
    cakeDelivery,
    cakeTotalNaira,
    cakeDepositNaira,
  ]);

  const activeMonth = PEAK_SEASON_AVAILABILITY[selectedMonthIdx];

  const renderDualPrice = (amountNaira: number) => {
    if (currency === 'NGN') return formatNaira(amountNaira);
    return `${formatNaira(amountNaira)} (~${formatDisplayMoney(amountNaira, currency)})`;
  };

  const handleBookTasting = async (e: React.FormEvent) => {
    e.preventDefault();
    setTastingError('');
    setTastingSubmitting(true);

    try {
      const response = await fetch('/api/tasting-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: tastingName,
          phone: tastingPhone,
          email: tastingEmail,
          bookingType: tastingType,
          preferredDate: tastingDate,
          preferredSlot: tastingSlot,
          deliveryZone: tastingZone,
          flavourNotes: tastingNotes,
        }),
      });
      const data = (await response.json()) as {
        booking?: TastingBookingRecord;
        error?: string;
      };
      if (!response.ok || !data.booking) {
        setTastingError(data.error || 'Could not schedule tasting request.');
        return;
      }
      setTastingConfirmation(data.booking);
    } catch {
      setTastingError('Network error submitting tasting request.');
    } finally {
      setTastingSubmitting(false);
    }
  };

  return (
    <section id="booking-tools" className="bg-[#F9F8F5] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-display text-base italic text-[#7D5D28]">
            Instant Scope, Cake Configurator, Tastings &amp; Calendar
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
            Plan your budget, configure your cake, and lock your weekend
          </h2>

          <div className="mt-6 flex flex-col items-center gap-3">
            <div
              role="tablist"
              aria-label="Booking and pricing tools"
              className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-lg bg-[#EFECE5] p-1"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                      active ? 'text-[#F9F8F5]' : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="salesConversionTabPill"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 rounded-md bg-[#141210]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#575048]">
              <span>Display Currency:</span>
              <div
                role="group"
                aria-label="Display currency selector"
                className="inline-flex items-center gap-1 rounded-md border border-[#141210]/12 bg-white p-0.5"
              >
                {(['NGN', 'USD', 'GBP'] as DisplayCurrency[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeCurrency(code)}
                    className={`min-h-[30px] rounded px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                      currency === code
                        ? 'bg-[#141210] text-[#F9F8F5]'
                        : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    {CURRENCY_RATES[code].label}
                  </button>
                ))}
              </div>
              {currency !== 'NGN' && (
                <span className="text-[11px] text-[#7D5D28]">
                  Indicative diaspora view · Checkout settles in NGN
                </span>
              )}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'estimator' && (
            <motion.div
              key="estimator"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="space-y-6 rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8 lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                    01. Choose Hospitality Tier
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {packageTiers.map((tier) => {
                      const active = tier.id === selectedTierId;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedTierId(tier.id)}
                          className={`flex min-h-[44px] items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors duration-150 ${
                            active
                              ? 'border-[#141210] bg-[#F9F8F5]'
                              : 'border-[#141210]/12 bg-white hover:border-[#7D5D28]'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#141210]">{tier.name}</p>
                            <p className="mt-1 text-xs leading-relaxed text-[#575048]">
                              {tier.tagline}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="font-mono text-xs font-semibold text-[#141210] tabular-nums">
                              From {formatDisplayMoney(tier.baseSetupNaira, currency)}
                            </p>
                            {tier.bundleDiscountPct > 0 && (
                              <p className="mt-0.5 text-xs font-medium text-[#7D5D28]">
                                Save {tier.bundleDiscountPct}% bundled
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 border-t border-[#141210]/10 pt-6 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="estimator-guests"
                        className="text-xs font-semibold text-[#141210]"
                      >
                        02. Guest Capacity
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                        {guestCount} guests
                      </span>
                    </div>
                    <input
                      id="estimator-guests"
                      type="range"
                      min={30}
                      max={600}
                      step={10}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="studio-range mt-4 w-full"
                    />
                    <div className="mt-2 flex justify-between font-mono text-[11px] text-[#575048] tabular-nums">
                      <span>30</span>
                      <span>300</span>
                      <span>600</span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#141210]">03. Venue Corridor</p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCorridor('iwo')}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                          corridor === 'iwo'
                            ? 'border-[#141210] bg-[#141210] text-[#F9F8F5]'
                            : 'border-[#141210]/15 text-[#575048] hover:border-[#7D5D28] hover:text-[#141210]'
                        }`}
                      >
                        Iwo / Fesu (₦0)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCorridor('osogbo')}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                          corridor === 'osogbo'
                            ? 'border-[#141210] bg-[#141210] text-[#F9F8F5]'
                            : 'border-[#141210]/15 text-[#575048] hover:border-[#7D5D28] hover:text-[#141210]'
                        }`}
                      >
                        Osogbo (+₦45k)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#141210]/10 pt-6">
                  <p className="text-xs font-semibold text-[#141210]">
                    04. Optional Styling &amp; Patisserie Upgrades
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setAddonFreshFlorals((v) => !v)}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${
                        addonFreshFlorals
                          ? 'border-[#141210] bg-[#F9F8F5] font-semibold text-[#141210]'
                          : 'border-[#141210]/12 text-[#575048] hover:border-[#7D5D28]'
                      }`}
                    >
                      <span>Fresh Orchid Florals</span>
                      <span className="font-mono text-[11px] text-[#7D5D28] tabular-nums">
                        +{formatDisplayMoney(85000, currency)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddonPrintedMenus((v) => !v)}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${
                        addonPrintedMenus
                          ? 'border-[#141210] bg-[#F9F8F5] font-semibold text-[#141210]'
                          : 'border-[#141210]/12 text-[#575048] hover:border-[#7D5D28]'
                      }`}
                    >
                      <span>Printed Table Menus</span>
                      <span className="font-mono text-[11px] text-[#7D5D28] tabular-nums">
                        +{formatDisplayMoney(45000, currency)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddonThreeTierCake((v) => !v)}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${
                        addonThreeTierCake
                          ? 'border-[#141210] bg-[#F9F8F5] font-semibold text-[#141210]'
                          : 'border-[#141210]/12 text-[#575048] hover:border-[#7D5D28]'
                      }`}
                    >
                      <span>Add 3-Tier Cake</span>
                      <span className="font-mono text-[11px] text-[#7D5D28] tabular-nums">
                        +{formatDisplayMoney(studioConfig.pricingOverrides.tier3CakeNaira, currency)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddonRoomSurprise((v) => !v)}
                      className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors duration-150 ${
                        addonRoomSurprise
                          ? 'border-[#141210] bg-[#F9F8F5] font-semibold text-[#141210]'
                          : 'border-[#141210]/12 text-[#575048] hover:border-[#7D5D28]'
                      }`}
                    >
                      <span>Hotel Room Surprise</span>
                      <span className="font-mono text-[11px] text-[#7D5D28] tabular-nums">
                        +{formatDisplayMoney(75000, currency)}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#141210]/12 bg-[#141210] p-6 text-[#F9F8F5] sm:p-8 lg:col-span-5">
                <p className="text-xs font-medium tracking-[0.16em] text-[#C8A46B] uppercase">
                  Estimated Celebration Folio
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{selectedTier.name}</h3>
                <p className="mt-1 text-xs text-[#F9F8F5]/70">
                  {guestCount} Guests ·{' '}
                  {corridor === 'iwo' ? 'Fesu / Iwo Zero-Haulage Zone' : 'Osogbo Corridor'}
                </p>

                <div className="mt-6 space-y-3 border-y border-[#F9F8F5]/12 py-5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#F9F8F5]/75">Gross Styling &amp; Scope</span>
                    <span className="font-mono tabular-nums">
                      {renderDualPrice(estimatorMetrics.rawTotal)}
                    </span>
                  </div>
                  {estimatorMetrics.savings > 0 && (
                    <div className="flex items-center justify-between gap-2 text-[#C8A46B]">
                      <span>Single-Studio Bundle Savings ({selectedTier.bundleDiscountPct}%)</span>
                      <span className="font-mono tabular-nums">
                        -{formatDisplayMoney(estimatorMetrics.savings, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 border-t border-[#F9F8F5]/10 pt-3 text-base font-semibold">
                    <span>Estimated Total</span>
                    <span className="text-right font-mono text-lg text-[#F9F8F5] tabular-nums sm:text-xl">
                      {renderDualPrice(estimatorMetrics.finalTotal)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-lg border border-[#C8A46B]/30 bg-[#C8A46B]/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#C8A46B]">
                      25% Date-Hold Deposit Option
                    </span>
                    <span className="font-mono text-sm font-semibold text-[#F9F8F5] tabular-nums">
                      {renderDualPrice(estimatorMetrics.deposit25)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F9F8F5]/75">
                    Lock your weekend date immediately via Paystack / Nigerian Bank Transfer once
                    our studio confirms availability.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onApplyBudgetToEnquiry({
                      courses: [
                        ...selectedTier.includedCourses,
                        ...(addonThreeTierCake
                          ? ['Multi-Tier Bridal & Traditional Engagement Cakes']
                          : []),
                        ...(addonRoomSurprise
                          ? ['Surprise Hotel Room & Milestone Balloon Styling']
                          : []),
                      ],
                      guestCount,
                      estimatedBudgetNaira: estimatorMetrics.finalTotal,
                      depositAmountNaira: estimatorMetrics.deposit25,
                      venueZone:
                        corridor === 'iwo'
                          ? 'Dee Royal Hotel / Fesu Corridor, Iwo'
                          : 'Osogbo / Iwo–Osogbo Highway',
                      source: 'Budget Estimator',
                      note: `Budget Estimate: ${selectedTier.name} for ${guestCount} guests (${formatNaira(
                        estimatorMetrics.finalTotal
                      )}). Upgrades: ${
                        [
                          addonFreshFlorals && 'Fresh Orchid Florals',
                          addonPrintedMenus && 'Printed Table Menus',
                          addonThreeTierCake && '3-Tier Cake',
                          addonRoomSurprise && 'Hotel Room Surprise',
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Standard'
                      }.`,
                    })
                  }
                  className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8A46B] px-5 py-3 text-xs font-semibold text-[#141210] transition-colors duration-150 hover:bg-[#D6B57E]"
                >
                  Lock Estimate &amp; Proceed to Date-Hold
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'cake' && (
            <motion.div
              key="cake"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="space-y-6 rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8 lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                    01. Select Tier Architecture
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {cakeTiers.map((option) => {
                      const active = option.id === cakeTierId;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setCakeTierId(option.id)}
                          className={`min-h-[44px] rounded-xl border p-4 text-left transition-colors duration-150 ${
                            active
                              ? 'border-[#141210] bg-[#F9F8F5]'
                              : 'border-[#141210]/12 hover:border-[#7D5D28]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#141210]">
                              {option.label}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                              {formatDisplayMoney(option.basePriceNaira, currency)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#575048]">
                            {option.servings}
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            {option.leadTime}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 border-t border-[#141210]/10 pt-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cake-flavour"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      02. Sponge Flavour Pairing
                    </label>
                    <select
                      id="cake-flavour"
                      value={cakeFlavourId}
                      onChange={(e) => setCakeFlavourId(e.target.value)}
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#7D5D28] focus:outline-none"
                    >
                      {CAKE_FLAVOURS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} (+{formatNaira(f.surchargeNaira)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cake-finish"
                      className="block text-xs font-semibold text-[#141210]"
                    >
                      03. Exterior Finish &amp; Florals
                    </label>
                    <select
                      id="cake-finish"
                      value={cakeFinishId}
                      onChange={(e) => setCakeFinishId(e.target.value)}
                      className="mt-2 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2.5 text-sm text-[#141210] focus:border-[#7D5D28] focus:outline-none"
                    >
                      {CAKE_FINISHES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} (+{formatNaira(f.surchargeNaira)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border-t border-[#141210]/10 pt-6">
                  <p className="text-xs font-semibold text-[#141210]">
                    04. Studio Pickup or Venue Delivery
                  </p>
                  <div className="mt-3 space-y-2">
                    {DELIVERY_CORRIDORS.map((d) => {
                      const active = d.id === cakeDeliveryId;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setCakeDeliveryId(d.id)}
                          className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-xs transition-colors duration-150 ${
                            active
                              ? 'border-[#141210] bg-[#141210] font-semibold text-[#F9F8F5]'
                              : 'border-[#141210]/12 text-[#575048] hover:border-[#7D5D28] hover:text-[#141210]'
                          }`}
                        >
                          <span>{d.name}</span>
                          <span className="font-mono tabular-nums">
                            {d.feeNaira === 0
                              ? 'Free'
                              : `+${formatDisplayMoney(d.feeNaira, currency)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#141210]/12 bg-[#141210] p-6 text-[#F9F8F5] sm:p-8 lg:col-span-5">
                <p className="text-xs font-medium tracking-[0.16em] text-[#C8A46B] uppercase">
                  {studioConfig.brandName} Patisserie Spec Sheet
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{cakeTier.label}</h3>
                <p className="mt-1 text-xs text-[#F9F8F5]/70">
                  {cakeTier.servings} · Minimum {cakeTier.leadTime}
                </p>

                <div className="mt-6 space-y-3 border-y border-[#F9F8F5]/12 py-5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#F9F8F5]/75">Tier Base Craft</span>
                    <span className="font-mono tabular-nums">
                      {formatDisplayMoney(cakeTier.basePriceNaira, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#F9F8F5]/75">{cakeFlavour.name}</span>
                    <span className="font-mono tabular-nums">
                      +{formatDisplayMoney(cakeFlavour.surchargeNaira, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#F9F8F5]/75">{cakeFinish.name}</span>
                    <span className="font-mono tabular-nums">
                      +{formatDisplayMoney(cakeFinish.surchargeNaira, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#F9F8F5]/75">Delivery &amp; Pedestal Placement</span>
                    <span className="font-mono tabular-nums">
                      {cakeDelivery.feeNaira === 0
                        ? formatDisplayMoney(0, currency)
                        : `+${formatDisplayMoney(cakeDelivery.feeNaira, currency)}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-[#F9F8F5]/10 pt-3 text-base font-semibold">
                    <span>Estimated Cake Total</span>
                    <span className="text-right font-mono text-lg tabular-nums sm:text-xl">
                      {renderDualPrice(cakeTotalNaira)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onApplyBudgetToEnquiry({
                        courses: [
                          cakeTier.id === '1-tier'
                            ? 'Milestone Birthday & Anniversary Cakes'
                            : 'Multi-Tier Bridal & Traditional Engagement Cakes',
                        ],
                        guestCount: cakeTier.id === '4-tier-bridal' ? 220 : 80,
                        estimatedBudgetNaira: cakeTotalNaira,
                        depositAmountNaira: cakeDepositNaira,
                        source: 'Cake Configurator',
                        note: `Cake Spec: ${cakeTier.label} (${cakeTier.servings}), Flavour: ${cakeFlavour.name}, Finish: ${cakeFinish.name}, ${cakeDelivery.name}. Total: ${formatNaira(
                          cakeTotalNaira
                        )}.`,
                      })
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#C8A46B] px-5 py-3 text-xs font-semibold text-[#141210] transition-colors duration-150 hover:bg-[#D6B57E]"
                  >
                    Add Cake Spec to Enquiry Ledger
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href={cakeWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#F9F8F5]/20 px-5 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors duration-150 hover:bg-[#F9F8F5]/10"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                    Order This Cake via WhatsApp
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'calendar' && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8"
            >
              <div className="flex flex-col gap-4 border-b border-[#141210]/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#141210]">
                    {activeMonth.monthLabel}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#575048]">{activeMonth.seasonTag}</p>
                </div>
                <div className="flex flex-wrap gap-1 self-start rounded-lg bg-[#EFECE5] p-1 sm:self-auto">
                  {PEAK_SEASON_AVAILABILITY.map((m, idx) => (
                    <button
                      key={m.monthLabel}
                      type="button"
                      onClick={() => setSelectedMonthIdx(idx)}
                      className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                        idx === selectedMonthIdx
                          ? 'bg-[#141210] text-[#F9F8F5]'
                          : 'text-[#575048] hover:text-[#141210]'
                      }`}
                    >
                      {m.monthLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {activeMonth.slots.map((slot) => {
                  const isBookedOnServer = bookedDates.includes(slot.dateIso);
                  const effectiveStatus = isBookedOnServer ? 'Booked' : slot.status;
                  const disabled = effectiveStatus === 'Booked';

                  return (
                    <div
                      key={slot.dateIso}
                      className={`flex flex-col justify-between rounded-xl border p-4 ${
                        disabled
                          ? 'border-[#141210]/10 bg-[#F9F8F5] opacity-75'
                          : 'border-[#141210]/15 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold text-[#141210] tabular-nums">
                            {slot.label}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              effectiveStatus === 'Open'
                                ? 'text-[#166534]'
                                : effectiveStatus === 'Limited'
                                  ? 'text-[#7D5D28]'
                                  : 'text-[#5C1D24]'
                            }`}
                          >
                            {effectiveStatus}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#575048]">{slot.dayName}</p>
                        <p className="mt-3 text-xs leading-relaxed text-[#575048]">
                          {isBookedOnServer ? 'Date Reserved on Studio Server' : slot.note}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onApplyBudgetToEnquiry({
                            courses: ['The Nissi House Suite (Decor + Cake + Coordination)'],
                            guestCount: 180,
                            estimatedBudgetNaira:
                              studioConfig.pricingOverrides.suiteSetupNaira + 180 * 2800,
                            depositAmountNaira: Math.round(
                              (studioConfig.pricingOverrides.suiteSetupNaira + 180 * 2800) * 0.25
                            ),
                            eventDate: slot.dateIso,
                            source: 'Availability Calendar',
                            note: `Holding weekend slot for ${slot.label} (${slot.dayName} — ${slot.note}).`,
                          })
                        }
                        className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
                          disabled
                            ? 'cursor-not-allowed border border-[#141210]/10 text-[#141210]/40'
                            : 'bg-[#141210] text-[#F9F8F5] hover:bg-[#5C1D24]'
                        }`}
                      >
                        {disabled ? (
                          'Unavailable'
                        ) : (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#C8A46B]" aria-hidden="true" />
                            Hold {slot.label}
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#141210]/10 pt-5 text-xs text-[#575048]">
                <p className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#7D5D28]" aria-hidden="true" />
                  Live studio availability synced with server reservations.
                </p>
                <a
                  href={phoneHref}
                  className="font-mono font-semibold text-[#141210] tabular-nums hover:text-[#7D5D28]"
                >
                  Urgent Date Check: {studioConfig.phoneDisplay}
                </a>
              </div>
            </motion.div>
          )}

          {activeTab === 'tasting' && (
            <motion.div
              key="tasting"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
            >
              <div className="rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8 lg:col-span-7">
                {tastingConfirmation ? (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#7D5D28]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                          {tastingConfirmation.id} · Saved to Studio Desk
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#141210]">
                          {tastingConfirmation.bookingType === 'tasting-box'
                            ? '6-Flavour Tasting Box Logged'
                            : 'Studio Walkthrough Scheduled'}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#575048]">
                          Thank you, {tastingConfirmation.clientName}. Date:{' '}
                          <span className="font-mono font-medium">
                            {tastingConfirmation.preferredDate}
                          </span>{' '}
                          ({tastingConfirmation.preferredSlot}).
                          {tastingConfirmation.feeNaira > 0 &&
                            ` Tasting box fee: ${renderDualPrice(tastingConfirmation.feeNaira)}.`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <a
                        href={`${whatsappBase}?text=${encodeURIComponent(
                          `Hello ${studioConfig.brandName}, I just booked ${tastingConfirmation.id} (${
                            tastingConfirmation.bookingType === 'tasting-box'
                              ? '6-Flavour Tasting Box'
                              : 'Walk-In Studio Inspection'
                          }) for ${tastingConfirmation.preferredDate} (${tastingConfirmation.preferredSlot}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#141210] px-5 py-2.5 text-xs font-semibold text-[#F9F8F5] hover:bg-[#5C1D24]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#C8A46B]" aria-hidden="true" />
                        Confirm Time on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setTastingConfirmation(null)}
                        className="min-h-[44px] rounded-lg border border-[#141210]/20 px-4 py-2 text-xs font-semibold text-[#141210] hover:border-[#7D5D28]"
                      >
                        Book Another Slot
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookTasting} className="space-y-5">
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                        01. Choose Experience
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setTastingType('tasting-box')}
                          className={`min-h-[44px] rounded-xl border p-4 text-left transition-colors ${
                            tastingType === 'tasting-box'
                              ? 'border-[#141210] bg-[#F9F8F5]'
                              : 'border-[#141210]/12 hover:border-[#7D5D28]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#141210]">
                              6-Flavour Tasting Box
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#7D5D28] tabular-nums">
                              {formatDisplayMoney(
                                studioConfig.pricingOverrides.tastingBoxNaira,
                                currency
                              )}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#575048]">
                            Vanilla, red velvet, chocolate fudge, fruitcake &amp; buttercream
                            samples.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTastingType('walk-in-visit')}
                          className={`min-h-[44px] rounded-xl border p-4 text-left transition-colors ${
                            tastingType === 'walk-in-visit'
                              ? 'border-[#141210] bg-[#F9F8F5]'
                              : 'border-[#141210]/12 hover:border-[#7D5D28]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#141210]">
                              Walk-In Studio Visit
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#166534]">
                              Complimentary
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#575048]">
                            Inspect fabrics, tableware &amp; floral samples beside Dee Royal Hotel.
                          </p>
                        </button>
                      </div>
                    </div>

                    {tastingError && (
                      <div
                        role="alert"
                        className="rounded-lg border border-[#5C1D24]/30 bg-[#5C1D24]/5 px-4 py-2.5 text-xs font-medium text-[#5C1D24]"
                      >
                        {tastingError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="tasting-name"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Your Name
                        </label>
                        <input
                          id="tasting-name"
                          type="text"
                          required
                          value={tastingName}
                          onChange={(e) => setTastingName(e.target.value)}
                          placeholder="Full name"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="tasting-phone"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Phone / WhatsApp
                        </label>
                        <input
                          id="tasting-phone"
                          type="tel"
                          required
                          value={tastingPhone}
                          onChange={(e) => setTastingPhone(e.target.value)}
                          placeholder="0803 123 4567"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 font-mono text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="tasting-date"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Preferred Date
                        </label>
                        <input
                          id="tasting-date"
                          type="date"
                          required
                          value={tastingDate}
                          onChange={(e) => setTastingDate(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 font-mono text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="tasting-slot"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Time Window
                        </label>
                        <select
                          id="tasting-slot"
                          value={tastingSlot}
                          onChange={(e) => setTastingSlot(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 text-sm"
                        >
                          {TASTING_VISIT_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="tasting-zone"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Pickup or Delivery Corridor
                        </label>
                        <select
                          id="tasting-zone"
                          value={tastingZone}
                          onChange={(e) => setTastingZone(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 text-sm"
                        >
                          {DELIVERY_CORRIDORS.map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="tasting-email"
                          className="block text-xs font-semibold text-[#141210]"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="tasting-email"
                          type="email"
                          value={tastingEmail}
                          onChange={(e) => setTastingEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="tasting-notes"
                        className="block text-xs font-semibold text-[#141210]"
                      >
                        Preferred Sponges or Decor Inspiration
                      </label>
                      <input
                        id="tasting-notes"
                        type="text"
                        value={tastingNotes}
                        onChange={(e) => setTastingNotes(e.target.value)}
                        placeholder="e.g. Rich fruitcake, red velvet, emerald & champagne reception"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#141210]/18 bg-[#F9F8F5] px-3.5 py-2 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={tastingSubmitting}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#141210] px-5 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#5C1D24] disabled:opacity-60"
                    >
                      {tastingSubmitting
                        ? 'Scheduling...'
                        : tastingType === 'tasting-box'
                          ? `Reserve Tasting Box (${formatDisplayMoney(
                              studioConfig.pricingOverrides.tastingBoxNaira,
                              currency
                            )})`
                          : 'Schedule Complimentary Studio Visit'}
                    </button>
                  </form>
                )}
              </div>

              <div className="rounded-xl border border-[#141210]/12 bg-[#141210] p-6 text-[#F9F8F5] sm:p-8 lg:col-span-5">
                <p className="text-xs font-medium tracking-[0.16em] text-[#C8A46B] uppercase">
                  Studio Consultation &amp; Patisserie Sampling
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold">
                  Taste &amp; inspect before committing a wedding deposit
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#F9F8F5]/75">
                  Designed for couples, parents, and diaspora representatives visiting Iwo. Taste
                  six signature cake pairings or inspect charger plates, floral arches, and table
                  linens in person beside Dee Royal Hotel.
                </p>
                <ul className="mt-6 space-y-3 border-t border-[#F9F8F5]/12 pt-5 text-xs text-[#F9F8F5]/85">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[#C8A46B]">01.</span>
                    <span>100% of tasting box fees credit toward any 3-tier or 4-tier bridal booking.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[#C8A46B]">02.</span>
                    <span>Live WhatsApp video walkthroughs available for UK/US/Lagos sponsors.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-[#C8A46B]">03.</span>
                    <span>Zero-haulage access right off Km 3 Iwo–Osogbo Highway, Fesu.</span>
                  </li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
