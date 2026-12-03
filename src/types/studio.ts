import type { PortfolioWork } from '../data/nissiData';

export type DisplayCurrency = 'NGN' | 'USD' | 'GBP';

export interface PricingOverrides {
  intimateSetupNaira: number;
  classicSetupNaira: number;
  suiteSetupNaira: number;
  tier1CakeNaira: number;
  tier2CakeNaira: number;
  tier3CakeNaira: number;
  tier4CakeNaira: number;
  tastingBoxNaira: number;
}

export interface StudioPublicConfig {
  brandName: string;
  registeredListing: string;
  phoneDisplay: string;
  whatsappNumber: string;
  addressFull: string;
  customLogoDataUrl: string;
  instagramHandle: string;
  tiktokHandle: string;
  facebookHandle: string;
  pricingOverrides: PricingOverrides;
}

export interface EnquiryRecord {
  id: string;
  createdAt: string;
  clientName: string;
  phone: string;
  email?: string;
  eventDate: string;
  eventType: string;
  guestCount: number;
  venueZone: string;
  selectedCourses: string[];
  estimatedBudgetNaira: number;
  depositAmountNaira: number;
  depositRequested: boolean;
  notes: string;
  source:
    | 'Direct Enquiry'
    | 'Budget Estimator'
    | 'Cake Configurator'
    | 'Availability Calendar'
    | 'Portfolio';
  status: 'New Lead' | 'Quote Sent' | 'Deposit Held' | 'Confirmed';
  paymentReference?: string;
  paymentStatus?: 'pending' | 'verified' | 'failed';
}

export interface TastingBookingRecord {
  id: string;
  createdAt: string;
  clientName: string;
  phone: string;
  email?: string;
  bookingType: 'tasting-box' | 'walk-in-visit';
  preferredDate: string;
  preferredSlot: string;
  deliveryZone: string;
  flavourNotes: string;
  feeNaira: number;
  status: 'Requested' | 'Scheduled' | 'Completed';
  paymentReference?: string;
  paymentStatus?: 'pending' | 'verified' | 'failed';
}

export interface ServerPaymentRecord {
  reference: string;
  bookingReference: string;
  clientName: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  amountNaira: number;
  channel: 'paystack' | 'bank_transfer';
  status: 'pending' | 'verified' | 'failed';
  gatewayMessage?: string;
  paidAt?: string;
  createdAt: string;
}

export interface StudioBankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
}

export interface StudioTestimonial {
  id: string;
  clientName: string;
  eventLabel: string;
  location: string;
  quote: string;
  createdAt: string;
}

export interface DateSlot {
  dateIso: string;
  label: string;
  dayName: string;
  status: 'Open' | 'Limited' | 'Booked';
  note: string;
}

export interface MonthAvailability {
  monthLabel: string;
  seasonTag: string;
  slots: DateSlot[];
}

export interface StudioPublicPayload {
  config: StudioPublicConfig;
  customWorks: PortfolioWork[];
  testimonials: StudioTestimonial[];
  bookedDates: string[];
}

export interface OwnerReadinessStatus {
  paystackConfigured: boolean;
  ownerPasscodeViaEnv: boolean;
  ownerPasscodeClaimed: boolean;
  bankTransferConfigured: boolean;
  mapsKeyPresent: boolean;
  appUrlConfigured: boolean;
}
