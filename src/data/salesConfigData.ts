import { DisplayCurrency, MonthAvailability, PricingOverrides } from '../types/studio';

export const DEFAULT_PRICING_OVERRIDES: PricingOverrides = {
  intimateSetupNaira: 185000,
  classicSetupNaira: 340000,
  suiteSetupNaira: 580000,
  tier1CakeNaira: 65000,
  tier2CakeNaira: 125000,
  tier3CakeNaira: 185000,
  tier4CakeNaira: 275000,
  tastingBoxNaira: 30000,
};

export const CURRENCY_RATES: Record<DisplayCurrency, { symbol: string; perNaira: number; label: string }> = {
  NGN: { symbol: '₦', perNaira: 1, label: 'NGN ₦' },
  USD: { symbol: '$', perNaira: 1 / 1550, label: 'USD $' },
  GBP: { symbol: '£', perNaira: 1 / 1960, label: 'GBP £' },
};

export const formatNaira = (amount: number): string =>
  `₦${Math.round(amount).toLocaleString('en-NG')}`;

export const formatDisplayMoney = (
  amountNaira: number,
  currency: DisplayCurrency = 'NGN'
): string => {
  if (currency === 'NGN') {
    return formatNaira(amountNaira);
  }
  const { symbol, perNaira } = CURRENCY_RATES[currency];
  const converted = amountNaira * perNaira;
  return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
};

export interface PackageTierConfig {
  id: string;
  overrideKey: keyof Pick<
    PricingOverrides,
    'intimateSetupNaira' | 'classicSetupNaira' | 'suiteSetupNaira'
  >;
  name: string;
  tagline: string;
  baseSetupNaira: number;
  perGuestNaira: number;
  bundleDiscountPct: number;
  includedCourses: string[];
}

export const EVENT_PACKAGE_TIERS: PackageTierConfig[] = [
  {
    id: 'intimate-salon',
    overrideKey: 'intimateSetupNaira',
    name: 'Intimate Residence & Salon Styling',
    tagline:
      'Curated table setting, ambient lounge florals, and welcome vignette for home celebrations & milestone dinners.',
    baseSetupNaira: 185000,
    perGuestNaira: 1800,
    bundleDiscountPct: 0,
    includedCourses: ['Residential Interior & Private Lounge Styling'],
  },
  {
    id: 'classic-hall',
    overrideKey: 'classicSetupNaira',
    name: 'Classic Hall Decor & Traditional Dais',
    tagline:
      'Pleated backdrop stage, couple sweetheart seating, table runners, and warm perimeter lighting.',
    baseSetupNaira: 340000,
    perGuestNaira: 2200,
    bundleDiscountPct: 5,
    includedCourses: [
      'Full Hall Drapery, Lighting & Stage Architecture',
      'Traditional Engagement Styling & VIP Table Service',
    ],
  },
  {
    id: 'nissi-house-suite',
    overrideKey: 'suiteSetupNaira',
    name: 'The Nissi House Suite (Decor + Cake + Coordination)',
    tagline:
      'Flagship single-studio wedding & reception package combining banquet styling, floral stage arch, and bespoke tiered patisserie.',
    baseSetupNaira: 580000,
    perGuestNaira: 2800,
    bundleDiscountPct: 10,
    includedCourses: ['The Nissi House Suite (Decor + Cake + Coordination)'],
  },
];

export interface CakeTierOption {
  id: string;
  overrideKey: keyof Pick<
    PricingOverrides,
    'tier1CakeNaira' | 'tier2CakeNaira' | 'tier3CakeNaira' | 'tier4CakeNaira'
  >;
  label: string;
  servings: string;
  leadTime: string;
  basePriceNaira: number;
}

export const CAKE_TIER_OPTIONS: CakeTierOption[] = [
  {
    id: '1-tier',
    overrideKey: 'tier1CakeNaira',
    label: '1-Tier Signature Celebration',
    servings: '25–35 Guests',
    leadTime: '5 Days',
    basePriceNaira: 65000,
  },
  {
    id: '2-tier',
    overrideKey: 'tier2CakeNaira',
    label: '2-Tier Engagement / Milestone',
    servings: '60–85 Guests',
    leadTime: '10 Days',
    basePriceNaira: 125000,
  },
  {
    id: '3-tier',
    overrideKey: 'tier3CakeNaira',
    label: '3-Tier Reception Centerpiece',
    servings: '120–160 Guests',
    leadTime: '2 Weeks',
    basePriceNaira: 185000,
  },
  {
    id: '4-tier-bridal',
    overrideKey: 'tier4CakeNaira',
    label: '4-Tier Grand Bridal Monolith',
    servings: '200–280 Guests',
    leadTime: '3 Weeks',
    basePriceNaira: 275000,
  },
];

export const CAKE_FLAVOURS = [
  { id: 'vanilla-fruit', name: 'Madagascar Vanilla & Light Fruit', surchargeNaira: 0 },
  { id: 'red-velvet-cream', name: 'Red Velvet, Chocolate Fudge & Vanilla Triad', surchargeNaira: 18000 },
  { id: 'rich-fruit-brandy', name: 'Aged Spiced Fruitcake & Almond Marzipan', surchargeNaira: 32000 },
  { id: 'salted-caramel-mocha', name: 'Espresso Mocha & Salted Caramel Crunch', surchargeNaira: 24000 },
];

export const CAKE_FINISHES = [
  { id: 'buttercream-gold', name: 'Velvet Buttercream & 24k Gold Leaf', surchargeNaira: 0 },
  { id: 'fondant-sugar-florals', name: 'Sculpted Fondant & Hand-Sugar Orchids', surchargeNaira: 28000 },
  { id: 'textured-stone-wafer', name: 'Textured Travertine & Wafer Paper Ruffles', surchargeNaira: 35000 },
];

export const DELIVERY_CORRIDORS = [
  { id: 'pickup-fesu', name: 'Studio Collection (Beside Dee Royal Hotel, Fesu)', feeNaira: 0 },
  { id: 'iwo-venue', name: 'Chilled Delivery & Setup (Iwo / Bowen Corridor)', feeNaira: 12000 },
  { id: 'osogbo-venue', name: 'Chilled Delivery & Setup (Osogbo / Ede Corridor)', feeNaira: 25000 },
];

export const TASTING_VISIT_SLOTS = [
  'Morning Slot (10:00 AM – 12:00 PM)',
  'Afternoon Slot (1:30 PM – 3:30 PM)',
  'Late Afternoon Slot (4:00 PM – 5:30 PM)',
];

export const PEAK_SEASON_AVAILABILITY: MonthAvailability[] = [
  {
    monthLabel: 'May 2026',
    seasonTag: 'Spring Wedding & Convocation Rush · Iwo & Osogbo',
    slots: [
      {
        dateIso: '2026-05-09',
        label: 'May 09',
        dayName: 'Saturday',
        status: 'Booked',
        note: 'Full Banquet Suite · Dee Royal Corridor',
      },
      {
        dateIso: '2026-05-16',
        label: 'May 16',
        dayName: 'Saturday',
        status: 'Limited',
        note: '1 Interior Styling or 2 Cake Commissions Left',
      },
      {
        dateIso: '2026-05-23',
        label: 'May 23',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full House Suite Available (Decor + Cake)',
      },
      {
        dateIso: '2026-05-29',
        label: 'May 29',
        dayName: 'Friday',
        status: 'Open',
        note: 'Traditional Engagement Slot Open',
      },
      {
        dateIso: '2026-05-30',
        label: 'May 30',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full Banquet & Cake Crew Open',
      },
    ],
  },
  {
    monthLabel: 'June 2026',
    seasonTag: 'Mid-Year Celebrations & Bridal Receptions',
    slots: [
      {
        dateIso: '2026-06-06',
        label: 'Jun 06',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full House Suite Available',
      },
      {
        dateIso: '2026-06-13',
        label: 'Jun 13',
        dayName: 'Saturday',
        status: 'Limited',
        note: '1 Venue Decor Crew Remaining',
      },
      {
        dateIso: '2026-06-20',
        label: 'Jun 20',
        dayName: 'Saturday',
        status: 'Booked',
        note: 'Committed · Bowen Corridor Reception',
      },
      {
        dateIso: '2026-06-26',
        label: 'Jun 26',
        dayName: 'Friday',
        status: 'Open',
        note: 'Traditional Engagement & Cake Open',
      },
      {
        dateIso: '2026-06-27',
        label: 'Jun 27',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full House Suite Available',
      },
    ],
  },
  {
    monthLabel: 'July 2026',
    seasonTag: 'Early Summer Family Thanksgiving & Weddings',
    slots: [
      {
        dateIso: '2026-07-04',
        label: 'Jul 04',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full Banquet & Cake Crew Open',
      },
      {
        dateIso: '2026-07-11',
        label: 'Jul 11',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full Banquet & Cake Crew Open',
      },
      {
        dateIso: '2026-07-18',
        label: 'Jul 18',
        dayName: 'Saturday',
        status: 'Limited',
        note: 'Cake & Intimate Lounge Slots Open',
      },
      {
        dateIso: '2026-07-24',
        label: 'Jul 24',
        dayName: 'Friday',
        status: 'Open',
        note: 'Traditional Engagement Date Open',
      },
      {
        dateIso: '2026-07-25',
        label: 'Jul 25',
        dayName: 'Saturday',
        status: 'Open',
        note: 'Full House Suite Available',
      },
    ],
  },
];

export const LOCAL_SEO_TARGETS = [
  {
    query: 'Event decorator near Dee Royal Hotel Fesu Iwo',
    advantage:
      'Captures high-intent hotel guests and wedding families walking or driving along Km 3 Iwo–Osogbo Road with zero haulage fees.',
  },
  {
    query: 'Wedding and birthday cakes in Iwo Osun State',
    advantage:
      'Intercepts local and diaspora searches previously lost to classifieds ads, routing them straight into the live Naira Cake Configurator.',
  },
  {
    query: 'Wedding reception planner Iwo to Osogbo corridor',
    advantage:
      'Positions Nissi Events as the boutique single-studio alternative to fragmented Osogbo rental yards and separate bakers.',
  },
];
