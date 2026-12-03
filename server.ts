import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'nissi-studio-store.json');

interface PricingOverrides {
  intimateSetupNaira: number;
  classicSetupNaira: number;
  suiteSetupNaira: number;
  tier1CakeNaira: number;
  tier2CakeNaira: number;
  tier3CakeNaira: number;
  tier4CakeNaira: number;
  tastingBoxNaira: number;
}

interface StudioPublicConfig {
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

interface EnquiryRecord {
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

interface TastingBookingRecord {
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

interface StoredPortfolioWork {
  id: string;
  title: string;
  category: 'Event Decor' | 'Bespoke Cakes' | 'Interior Styling' | 'Table Service';
  location: string;
  setting: string;
  image: string;
  aspectClass: string;
  spanClass: string;
  summary: string;
  deliverables: string[];
  reelDuration: string;
  reelCaption: string;
}

interface StudioTestimonial {
  id: string;
  clientName: string;
  eventLabel: string;
  location: string;
  quote: string;
  createdAt: string;
}

interface PaymentRecord {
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

interface BankDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  instructions: string;
}

interface StudioStore {
  ownerPasswordHash: string | null;
  ownerPasswordSalt: string | null;
  config: StudioPublicConfig;
  bankDetails: BankDetails;
  payments: PaymentRecord[];
  enquiries: EnquiryRecord[];
  tastingBookings: TastingBookingRecord[];
  customWorks: StoredPortfolioWork[];
  testimonials: StudioTestimonial[];
}

const DEFAULT_PRICING: PricingOverrides = {
  intimateSetupNaira: 185000,
  classicSetupNaira: 340000,
  suiteSetupNaira: 580000,
  tier1CakeNaira: 65000,
  tier2CakeNaira: 125000,
  tier3CakeNaira: 185000,
  tier4CakeNaira: 275000,
  tastingBoxNaira: 30000,
};

const DEFAULT_CONFIG: StudioPublicConfig = {
  brandName: 'Nissi Events',
  registeredListing: 'Nissi Cakes and Decor',
  phoneDisplay: '0706 842 6274',
  whatsappNumber: '2347068426274',
  addressFull:
    'Beside Dee Royal Hotel (The Royale Premium Inn), Km 3 Iwo–Osogbo Road, Fesu, Iwo, Osun State 232102',
  customLogoDataUrl: '',
  instagramHandle: '',
  tiktokHandle: '',
  facebookHandle: '',
  pricingOverrides: { ...DEFAULT_PRICING },
};

const DEFAULT_STORE: StudioStore = {
  ownerPasswordHash: null,
  ownerPasswordSalt: null,
  config: { ...DEFAULT_CONFIG, pricingOverrides: { ...DEFAULT_PRICING } },
  bankDetails: {
    bankName: '',
    accountName: 'Nissi Events (Nissi Cakes & Decor)',
    accountNumber: '',
    instructions:
      'Call or WhatsApp 0706 842 6274 for verified studio account details if direct bank transfer details are not yet published.',
  },
  payments: [],
  enquiries: [],
  tastingBookings: [],
  customWorks: [],
  testimonials: [],
};

function readStore(): StudioStore {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {
        ...DEFAULT_STORE,
        config: { ...DEFAULT_CONFIG, pricingOverrides: { ...DEFAULT_PRICING } },
        bankDetails: { ...DEFAULT_STORE.bankDetails },
        payments: [],
        enquiries: [],
        tastingBookings: [],
        customWorks: [],
        testimonials: [],
      };
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioStore>;
    return {
      ownerPasswordHash: parsed.ownerPasswordHash ?? null,
      ownerPasswordSalt: parsed.ownerPasswordSalt ?? null,
      config: {
        ...DEFAULT_CONFIG,
        ...(parsed.config ?? {}),
        pricingOverrides: {
          ...DEFAULT_PRICING,
          ...(parsed.config?.pricingOverrides ?? {}),
        },
      },
      bankDetails: {
        ...DEFAULT_STORE.bankDetails,
        ...(parsed.bankDetails ?? {}),
      },
      payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      tastingBookings: Array.isArray(parsed.tastingBookings) ? parsed.tastingBookings : [],
      customWorks: Array.isArray(parsed.customWorks) ? parsed.customWorks : [],
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
    };
  } catch {
    return {
      ...DEFAULT_STORE,
      config: { ...DEFAULT_CONFIG, pricingOverrides: { ...DEFAULT_PRICING } },
      bankDetails: { ...DEFAULT_STORE.bankDetails },
      payments: [],
      enquiries: [],
      tastingBookings: [],
      customWorks: [],
      testimonials: [],
    };
  }
}

function writeStore(store: StudioStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const resolved = path.resolve(DATA_DIR, 'nissi-studio-store.json');
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(resolved, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(payload: { role: 'owner'; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeEqualText(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.header('authorization') || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  const token = header.slice(7).trim();
  if (!verifyToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function resolveTrustedOrigin(req: Request): string {
  const configured = process.env.APP_URL;
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = req.protocol === 'https' ? 'https' : 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function isValidReference(val: unknown): val is string {
  return typeof val === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(val.trim());
}

function isValidEmail(val: unknown): val is string {
  return typeof val === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function isValidNigerianPhone(val: unknown): val is string {
  if (typeof val !== 'string') return false;
  const digits = val.replace(/[\s\-()]/g, '');
  return /^(\+?234|0)[789][01]\d{8}$/.test(digits);
}

function isValidIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function isSafeRasterDataUrl(val: unknown, maxBytes = 3_500_000): val is string {
  if (typeof val !== 'string') return false;
  if (val === '') return true;
  return (
    val.length <= maxBytes &&
    /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val)
  );
}

function syncLinkedBookingPayment(
  store: StudioStore,
  bookingRef: string,
  paymentRef: string,
  paymentStatus: 'pending' | 'verified' | 'failed'
): void {
  const enquiry = store.enquiries.find((e) => e.id === bookingRef);
  if (enquiry) {
    enquiry.paymentReference = paymentRef;
    enquiry.paymentStatus = paymentStatus;
    if (paymentStatus === 'verified') {
      enquiry.status = 'Confirmed';
    } else if (paymentStatus === 'pending' && enquiry.status === 'New Lead') {
      enquiry.status = 'Deposit Held';
    }
  }

  const tasting = store.tastingBookings.find((t) => t.id === bookingRef);
  if (tasting) {
    tasting.paymentReference = paymentRef;
    tasting.paymentStatus = paymentStatus;
    if (paymentStatus === 'verified') {
      tasting.status = 'Scheduled';
    }
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Capture raw body for Paystack webhook signature verification
  app.use(
    '/api/payments/webhook',
    express.raw({ type: 'application/json', limit: '512kb' })
  );

  app.use(express.json({ limit: '5mb' }));

  // SEO discovery routes for commercial deployment
  app.get('/robots.txt', (req, res) => {
    const origin = resolveTrustedOrigin(req);
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveTrustedOrigin(req);
    const today = new Date().toISOString().slice(0, 10);
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url>\n` +
        `    <loc>${origin}/</loc>\n` +
        `    <lastmod>${today}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>1.0</priority>\n` +
        `  </url>\n` +
        `</urlset>\n`
    );
  });

  // Public studio state (strictly anonymized availability + public branding/gallery/reviews)
  app.get('/api/studio/public', (_req, res) => {
    const store = readStore();
    const bookedDates = Array.from(
      new Set(
        store.enquiries
          .filter((e) => e.status === 'Deposit Held' || e.status === 'Confirmed')
          .map((e) => e.eventDate)
      )
    );

    res.json({
      config: store.config,
      customWorks: store.customWorks,
      testimonials: store.testimonials,
      bookedDates,
    });
  });

  // Public client enquiry creation (server-persisted)
  app.post('/api/enquiries', (req, res) => {
    const {
      clientName,
      phone,
      email,
      eventDate,
      eventType,
      guestCount,
      venueZone,
      selectedCourses,
      estimatedBudgetNaira,
      depositAmountNaira,
      depositRequested,
      notes,
      source,
    } = req.body ?? {};

    if (typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidNigerianPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid Nigerian phone number.' });
      return;
    }
    if (typeof email === 'string' && email.trim() && !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidIsoDate(eventDate)) {
      res.status(400).json({ error: 'Please provide a valid celebration date (YYYY-MM-DD).' });
      return;
    }

    const numericGuests = Number(guestCount);
    const cleanGuests =
      Number.isFinite(numericGuests) && numericGuests >= 10 && numericGuests <= 2000
        ? Math.round(numericGuests)
        : 150;

    const cleanBudget = Number(estimatedBudgetNaira);
    if (!Number.isFinite(cleanBudget) || cleanBudget < 10000 || cleanBudget > 50000000) {
      res.status(400).json({ error: 'Estimated budget must be within valid Naira bounds.' });
      return;
    }

    const cleanDeposit = Number(depositAmountNaira);
    const validDeposit =
      Number.isFinite(cleanDeposit) && cleanDeposit >= 5000 && cleanDeposit <= cleanBudget
        ? Math.round(cleanDeposit)
        : Math.round(cleanBudget * 0.25);

    const allowedSources = new Set([
      'Direct Enquiry',
      'Budget Estimator',
      'Cake Configurator',
      'Availability Calendar',
      'Portfolio',
    ]);

    const cleanCourses = Array.isArray(selectedCourses)
      ? selectedCourses
          .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
          .slice(0, 15)
          .map((c) => c.trim().slice(0, 120))
      : [];

    const code = `NISSI-${new Date().getFullYear().toString().slice(-2)}${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const wantsDeposit = Boolean(depositRequested);
    const record: EnquiryRecord = {
      id: code,
      createdAt: new Date().toISOString(),
      clientName: clientName.trim().slice(0, 100),
      phone: phone.trim().slice(0, 24),
      email: typeof email === 'string' && email.trim() ? email.trim().slice(0, 120) : undefined,
      eventDate: eventDate.trim(),
      eventType:
        typeof eventType === 'string' && eventType.trim()
          ? eventType.trim().slice(0, 80)
          : 'Wedding Reception',
      guestCount: cleanGuests,
      venueZone:
        typeof venueZone === 'string' && venueZone.trim()
          ? venueZone.trim().slice(0, 120)
          : 'Dee Royal Hotel / Fesu Corridor, Iwo',
      selectedCourses: cleanCourses,
      estimatedBudgetNaira: Math.round(cleanBudget),
      depositAmountNaira: validDeposit,
      depositRequested: wantsDeposit,
      notes: typeof notes === 'string' ? notes.trim().slice(0, 600) : '',
      source:
        typeof source === 'string' && allowedSources.has(source)
          ? (source as EnquiryRecord['source'])
          : 'Direct Enquiry',
      status: wantsDeposit ? 'Deposit Held' : 'New Lead',
    };

    const store = readStore();
    store.enquiries.unshift(record);
    writeStore(store);

    res.status(201).json({ enquiry: record });
  });

  // Public tasting box / studio consultation booking
  app.post('/api/tasting-bookings', (req, res) => {
    const {
      clientName,
      phone,
      email,
      bookingType,
      preferredDate,
      preferredSlot,
      deliveryZone,
      flavourNotes,
    } = req.body ?? {};

    if (typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidNigerianPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid Nigerian phone number.' });
      return;
    }
    if (typeof email === 'string' && email.trim() && !isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidIsoDate(preferredDate)) {
      res.status(400).json({ error: 'Please choose a valid preferred date.' });
      return;
    }
    if (bookingType !== 'tasting-box' && bookingType !== 'walk-in-visit') {
      res.status(400).json({ error: 'Invalid tasting or studio booking type.' });
      return;
    }

    const store = readStore();
    const tastingBoxFee =
      bookingType === 'tasting-box' ? store.config.pricingOverrides.tastingBoxNaira : 0;

    const record: TastingBookingRecord = {
      id: `TST-${new Date().getFullYear().toString().slice(-2)}${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`,
      createdAt: new Date().toISOString(),
      clientName: clientName.trim().slice(0, 100),
      phone: phone.trim().slice(0, 24),
      email: typeof email === 'string' && email.trim() ? email.trim().slice(0, 120) : undefined,
      bookingType,
      preferredDate: preferredDate.trim(),
      preferredSlot:
        typeof preferredSlot === 'string' && preferredSlot.trim()
          ? preferredSlot.trim().slice(0, 80)
          : 'Afternoon Slot (1:30 PM – 3:30 PM)',
      deliveryZone:
        typeof deliveryZone === 'string' && deliveryZone.trim()
          ? deliveryZone.trim().slice(0, 100)
          : 'Studio Collection (Beside Dee Royal Hotel, Fesu)',
      flavourNotes: typeof flavourNotes === 'string' ? flavourNotes.trim().slice(0, 400) : '',
      feeNaira: tastingBoxFee,
      status: 'Requested',
    };

    store.tastingBookings.unshift(record);
    writeStore(store);

    res.status(201).json({ booking: record });
  });

  app.get('/api/payments/config', (_req, res) => {
    const store = readStore();
    const paystackConfigured = Boolean(process.env.PAYSTACK_SECRET_KEY?.trim());
    res.json({
      paystackConfigured,
      currency: 'NGN',
      bankTransferConfigured: Boolean(
        store.bankDetails.bankName.trim() && store.bankDetails.accountNumber.trim()
      ),
      bankDetails: store.bankDetails,
    });
  });

  app.post('/api/payments/initialize', async (req, res) => {
    const {
      bookingReference,
      clientName,
      phone,
      email,
      eventType,
      eventDate,
      amountNaira,
    } = req.body ?? {};

    if (!isValidReference(bookingReference)) {
      res.status(400).json({ error: 'Valid booking reference is required.' });
      return;
    }
    if (typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'Client full name is required.' });
      return;
    }
    if (!isValidNigerianPhone(phone)) {
      res.status(400).json({ error: 'Valid Nigerian phone number is required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid email address is required for Paystack checkout.' });
      return;
    }

    const numericAmount = Number(amountNaira);
    if (!Number.isFinite(numericAmount) || numericAmount < 5000 || numericAmount > 25000000) {
      res.status(400).json({
        error: 'Deposit amount must be between ₦5,000 and ₦25,000,000.',
      });
      return;
    }

    const roundedNaira = Math.round(numericAmount);
    const amountKobo = roundedNaira * 100;
    const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();

    if (!paystackKey) {
      res.status(503).json({
        code: 'PAYSTACK_NOT_CONFIGURED',
        error:
          'Online Paystack checkout is awaiting PAYSTACK_SECRET_KEY in AI Studio Secrets. Use Direct Studio Bank Transfer below in the meantime.',
      });
      return;
    }

    const txReference = `${bookingReference.trim()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const origin = resolveTrustedOrigin(req);
    const callbackUrl = `${origin}/?payment_ref=${encodeURIComponent(txReference)}#enquiry`;

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          amount: amountKobo,
          currency: 'NGN',
          reference: txReference,
          callback_url: callbackUrl,
          metadata: {
            bookingReference: bookingReference.trim(),
            clientName: clientName.trim(),
            phone: phone.trim(),
            eventType: typeof eventType === 'string' ? eventType.slice(0, 80) : 'Event Deposit',
            eventDate: typeof eventDate === 'string' ? eventDate.slice(0, 20) : '',
          },
        }),
        signal: AbortSignal.timeout(12000),
      });

      const data = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; access_code?: string; reference?: string };
      };

      if (!response.ok || !data.status || !data.data?.authorization_url) {
        res.status(502).json({
          error: data.message || 'Unable to initialize Paystack transaction.',
        });
        return;
      }

      const store = readStore();
      store.payments.unshift({
        reference: txReference,
        bookingReference: bookingReference.trim(),
        clientName: clientName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        eventType: typeof eventType === 'string' ? eventType.slice(0, 80) : 'Event Deposit',
        eventDate: typeof eventDate === 'string' ? eventDate.slice(0, 20) : '',
        amountNaira: roundedNaira,
        channel: 'paystack',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
      syncLinkedBookingPayment(store, bookingReference.trim(), txReference, 'pending');
      writeStore(store);

      res.json({
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        reference: data.data.reference ?? txReference,
        amountNaira: roundedNaira,
      });
    } catch {
      res.status(502).json({
        error: 'Network timeout connecting to Paystack. Please retry or use bank transfer.',
      });
    }
  });

  app.get('/api/payments/verify/:reference', async (req, res) => {
    const { reference } = req.params;
    if (!isValidReference(reference)) {
      res.status(400).json({ error: 'Invalid payment reference format.' });
      return;
    }

    const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    const store = readStore();
    const existing = store.payments.find((p) => p.reference === reference);

    if (!paystackKey) {
      if (existing) {
        res.json({ payment: existing });
        return;
      }
      res.status(404).json({ error: 'Transaction record not found.' });
      return;
    }

    try {
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${paystackKey}`,
          },
          signal: AbortSignal.timeout(12000),
        }
      );

      const data = (await response.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          amount?: number;
          currency?: string;
          paid_at?: string;
          gateway_response?: string;
          customer?: { email?: string };
          metadata?: {
            bookingReference?: string;
            clientName?: string;
            phone?: string;
            eventType?: string;
            eventDate?: string;
          };
        };
      };

      if (!response.ok || !data.status || !data.data) {
        res.status(502).json({ error: data.message || 'Verification failed with Paystack.' });
        return;
      }

      const verifiedSuccess =
        data.data.status === 'success' && data.data.currency === 'NGN';
      const nextStatus: PaymentRecord['status'] = verifiedSuccess ? 'verified' : 'failed';
      const paidNaira = Math.round((data.data.amount ?? 0) / 100);

      if (existing) {
        existing.status = nextStatus;
        existing.gatewayMessage = data.data.gateway_response;
        existing.paidAt = data.data.paid_at;
        if (paidNaira > 0) existing.amountNaira = paidNaira;
        syncLinkedBookingPayment(store, existing.bookingReference, existing.reference, nextStatus);
        writeStore(store);
        res.json({ payment: existing });
        return;
      }

      const bookingRef = data.data.metadata?.bookingReference || reference;
      const created: PaymentRecord = {
        reference,
        bookingReference: bookingRef,
        clientName: data.data.metadata?.clientName || 'Client',
        phone: data.data.metadata?.phone || '',
        email: data.data.customer?.email || '',
        eventType: data.data.metadata?.eventType || 'Event Deposit',
        eventDate: data.data.metadata?.eventDate || '',
        amountNaira: paidNaira,
        channel: 'paystack',
        status: nextStatus,
        gatewayMessage: data.data.gateway_response,
        paidAt: data.data.paid_at,
        createdAt: new Date().toISOString(),
      };
      store.payments.unshift(created);
      syncLinkedBookingPayment(store, bookingRef, reference, nextStatus);
      writeStore(store);
      res.json({ payment: created });
    } catch {
      res.status(502).json({ error: 'Unable to reach Paystack verification endpoint.' });
    }
  });

  app.post('/api/payments/bank-transfer-intent', (req, res) => {
    const {
      bookingReference,
      clientName,
      phone,
      email,
      eventType,
      eventDate,
      amountNaira,
    } = req.body ?? {};

    if (!isValidReference(bookingReference)) {
      res.status(400).json({ error: 'Valid booking reference is required.' });
      return;
    }
    if (typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'Client full name is required.' });
      return;
    }
    if (!isValidNigerianPhone(phone)) {
      res.status(400).json({ error: 'Valid Nigerian phone number is required.' });
      return;
    }
    const numericAmount = Number(amountNaira);
    if (!Number.isFinite(numericAmount) || numericAmount < 5000 || numericAmount > 25000000) {
      res.status(400).json({ error: 'Deposit amount must be between ₦5,000 and ₦25,000,000.' });
      return;
    }

    const transferRef = `TRF-${bookingReference.trim()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const store = readStore();
    const record: PaymentRecord = {
      reference: transferRef,
      bookingReference: bookingReference.trim(),
      clientName: clientName.trim(),
      phone: phone.trim(),
      email: isValidEmail(email) ? email.trim() : '',
      eventType: typeof eventType === 'string' ? eventType.slice(0, 80) : 'Event Deposit',
      eventDate: typeof eventDate === 'string' ? eventDate.slice(0, 20) : '',
      amountNaira: Math.round(numericAmount),
      channel: 'bank_transfer',
      status: 'pending',
      gatewayMessage: 'Awaiting studio bank transfer confirmation',
      createdAt: new Date().toISOString(),
    };

    store.payments.unshift(record);
    syncLinkedBookingPayment(store, bookingReference.trim(), transferRef, 'pending');
    writeStore(store);
    res.status(201).json({ payment: record });
  });

  app.post('/api/payments/webhook', (req, res) => {
    const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!paystackKey) {
      res.status(400).send('Paystack secret not configured.');
      return;
    }

    const signature = req.header('x-paystack-signature') || '';
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
    const expected = crypto.createHmac('sha512', paystackKey).update(rawBody).digest('hex');

    if (!safeEqualText(signature, expected)) {
      res.status(401).send('Invalid signature.');
      return;
    }

    try {
      const event = JSON.parse(rawBody.toString('utf8')) as {
        event?: string;
        data?: { reference?: string; paid_at?: string; gateway_response?: string; amount?: number };
      };
      if (event.event === 'charge.success' && event.data?.reference) {
        const store = readStore();
        const target = store.payments.find((p) => p.reference === event.data?.reference);
        if (target) {
          target.status = 'verified';
          target.paidAt = event.data.paid_at;
          target.gatewayMessage = event.data.gateway_response || 'Verified via Paystack webhook';
          syncLinkedBookingPayment(store, target.bookingReference, target.reference, 'verified');
          writeStore(store);
        }
      }
    } catch {
      // Ignore malformed JSON after signature validation
    }

    res.status(200).send('OK');
  });

  // Owner authentication routes (server-verified)
  app.get('/api/owner/auth-status', (_req, res) => {
    const store = readStore();
    const configuredViaEnv = Boolean(process.env.OWNER_CONSOLE_PASSCODE?.trim());
    const claimed = Boolean(store.ownerPasswordHash && store.ownerPasswordSalt);
    res.json({ configuredViaEnv, claimed });
  });

  app.post('/api/owner/setup', (req, res) => {
    const envPasscode = process.env.OWNER_CONSOLE_PASSCODE?.trim();
    if (envPasscode) {
      res.status(409).json({ error: 'Owner passcode is already configured via environment secrets.' });
      return;
    }

    const store = readStore();
    if (store.ownerPasswordHash) {
      res.status(409).json({ error: 'Owner console passcode has already been claimed.' });
      return;
    }

    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || passcode.trim().length < 6) {
      res.status(400).json({ error: 'Choose a studio passcode of at least 6 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(passcode.trim(), salt);
    store.ownerPasswordSalt = salt;
    store.ownerPasswordHash = hash;
    writeStore(store);

    const token = signToken({ role: 'owner', exp: Date.now() + 1000 * 60 * 60 * 8 });
    res.status(201).json({ token });
  });

  app.post('/api/owner/login', (req, res) => {
    const { passcode } = req.body ?? {};
    if (typeof passcode !== 'string' || !passcode.trim()) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.OWNER_CONSOLE_PASSCODE?.trim();
    if (envPasscode) {
      if (!safeEqualText(passcode.trim(), envPasscode)) {
        res.status(401).json({ error: 'Incorrect studio passcode.' });
        return;
      }
      const token = signToken({ role: 'owner', exp: Date.now() + 1000 * 60 * 60 * 8 });
      res.json({ token });
      return;
    }

    const store = readStore();
    if (!store.ownerPasswordHash || !store.ownerPasswordSalt) {
      res.status(409).json({ error: 'Studio passcode not set up yet.' });
      return;
    }

    const candidateHash = hashPassword(passcode.trim(), store.ownerPasswordSalt);
    if (!safeEqualText(candidateHash, store.ownerPasswordHash)) {
      res.status(401).json({ error: 'Incorrect studio passcode.' });
      return;
    }

    const token = signToken({ role: 'owner', exp: Date.now() + 1000 * 60 * 60 * 8 });
    res.json({ token });
  });

  // Authenticated owner management routes
  app.get('/api/owner/enquiries', requireOwnerAuth, (_req, res) => {
    const store = readStore();
    res.json({
      enquiries: store.enquiries,
      tastingBookings: store.tastingBookings,
    });
  });

  app.patch('/api/owner/enquiries/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    if (!isValidReference(id)) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    if (
      status !== 'New Lead' &&
      status !== 'Quote Sent' &&
      status !== 'Deposit Held' &&
      status !== 'Confirmed'
    ) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }

    const store = readStore();
    const target = store.enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }

    target.status = status;
    writeStore(store);
    res.json({ enquiry: target });
  });

  app.patch('/api/owner/tasting-bookings/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};
    if (!isValidReference(id)) {
      res.status(400).json({ error: 'Invalid tasting booking ID.' });
      return;
    }
    if (status !== 'Requested' && status !== 'Scheduled' && status !== 'Completed') {
      res.status(400).json({ error: 'Invalid tasting booking status.' });
      return;
    }

    const store = readStore();
    const target = store.tastingBookings.find((t) => t.id === id);
    if (!target) {
      res.status(404).json({ error: 'Tasting booking not found.' });
      return;
    }

    target.status = status;
    writeStore(store);
    res.json({ booking: target });
  });

  app.get('/api/owner/payments', requireOwnerAuth, (_req, res) => {
    const store = readStore();
    res.json({
      payments: store.payments,
      bankDetails: store.bankDetails,
    });
  });

  app.patch('/api/owner/payments/:reference', requireOwnerAuth, (req, res) => {
    const { reference } = req.params;
    const { status } = req.body ?? {};
    if (!isValidReference(reference)) {
      res.status(400).json({ error: 'Invalid payment reference.' });
      return;
    }
    if (status !== 'pending' && status !== 'verified' && status !== 'failed') {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }

    const store = readStore();
    const record = store.payments.find((p) => p.reference === reference);
    if (!record) {
      res.status(404).json({ error: 'Payment record not found.' });
      return;
    }

    record.status = status;
    if (status === 'verified' && !record.paidAt) {
      record.paidAt = new Date().toISOString();
      record.gatewayMessage = 'Confirmed by Nissi Events studio desk';
    }
    syncLinkedBookingPayment(store, record.bookingReference, record.reference, status);
    writeStore(store);
    res.json({ payment: record });
  });

  app.put('/api/owner/bank-details', requireOwnerAuth, (req, res) => {
    const { bankName, accountName, accountNumber, instructions } = req.body ?? {};
    if (
      typeof bankName !== 'string' ||
      typeof accountName !== 'string' ||
      typeof accountNumber !== 'string'
    ) {
      res.status(400).json({ error: 'Bank name, account name, and account number are required.' });
      return;
    }

    const cleanAcct = accountNumber.replace(/\s+/g, '');
    if (cleanAcct && !/^\d{10}$/.test(cleanAcct)) {
      res.status(400).json({ error: 'Nigerian NUBAN account number must be 10 digits.' });
      return;
    }

    const store = readStore();
    store.bankDetails = {
      bankName: bankName.trim().slice(0, 80),
      accountName: accountName.trim().slice(0, 100),
      accountNumber: cleanAcct,
      instructions:
        typeof instructions === 'string' && instructions.trim()
          ? instructions.trim().slice(0, 240)
          : DEFAULT_STORE.bankDetails.instructions,
    };
    writeStore(store);
    res.json({ bankDetails: store.bankDetails });
  });

  app.put('/api/owner/studio-config', requireOwnerAuth, (req, res) => {
    const {
      brandName,
      registeredListing,
      phoneDisplay,
      whatsappNumber,
      addressFull,
      customLogoDataUrl,
      instagramHandle,
      tiktokHandle,
      facebookHandle,
      pricingOverrides,
    } = req.body ?? {};

    if (typeof brandName !== 'string' || brandName.trim().length < 2) {
      res.status(400).json({ error: 'Brand name is required.' });
      return;
    }
    if (typeof phoneDisplay !== 'string' || !isValidNigerianPhone(phoneDisplay)) {
      res.status(400).json({ error: 'Valid Nigerian studio phone number is required.' });
      return;
    }
    if (!isSafeRasterDataUrl(customLogoDataUrl ?? '', 1_600_000)) {
      res.status(400).json({
        error: 'Logo upload must be a PNG, JPG, or WebP image under 1.5 MB.',
      });
      return;
    }

    const sanitizePrice = (val: unknown, fallback: number): number => {
      const n = Number(val);
      return Number.isFinite(n) && n >= 5000 && n <= 20000000 ? Math.round(n) : fallback;
    };

    const store = readStore();
    const rawWa = typeof whatsappNumber === 'string' ? whatsappNumber.replace(/\D/g, '') : '';
    const cleanWa =
      /^234\d{10}$/.test(rawWa)
        ? rawWa
        : phoneDisplay.replace(/\D/g, '').replace(/^0/, '234');

    const prevPrices = store.config.pricingOverrides;
    const incomingPrices = (pricingOverrides ?? {}) as Partial<PricingOverrides>;

    store.config = {
      brandName: brandName.trim().slice(0, 80),
      registeredListing:
        typeof registeredListing === 'string' && registeredListing.trim()
          ? registeredListing.trim().slice(0, 100)
          : store.config.registeredListing,
      phoneDisplay: phoneDisplay.trim().slice(0, 24),
      whatsappNumber: cleanWa,
      addressFull:
        typeof addressFull === 'string' && addressFull.trim()
          ? addressFull.trim().slice(0, 240)
          : store.config.addressFull,
      customLogoDataUrl: typeof customLogoDataUrl === 'string' ? customLogoDataUrl : '',
      instagramHandle:
        typeof instagramHandle === 'string' ? instagramHandle.trim().replace(/^@+/, '').slice(0, 60) : '',
      tiktokHandle:
        typeof tiktokHandle === 'string' ? tiktokHandle.trim().replace(/^@+/, '').slice(0, 60) : '',
      facebookHandle:
        typeof facebookHandle === 'string' ? facebookHandle.trim().slice(0, 80) : '',
      pricingOverrides: {
        intimateSetupNaira: sanitizePrice(
          incomingPrices.intimateSetupNaira,
          prevPrices.intimateSetupNaira
        ),
        classicSetupNaira: sanitizePrice(
          incomingPrices.classicSetupNaira,
          prevPrices.classicSetupNaira
        ),
        suiteSetupNaira: sanitizePrice(incomingPrices.suiteSetupNaira, prevPrices.suiteSetupNaira),
        tier1CakeNaira: sanitizePrice(incomingPrices.tier1CakeNaira, prevPrices.tier1CakeNaira),
        tier2CakeNaira: sanitizePrice(incomingPrices.tier2CakeNaira, prevPrices.tier2CakeNaira),
        tier3CakeNaira: sanitizePrice(incomingPrices.tier3CakeNaira, prevPrices.tier3CakeNaira),
        tier4CakeNaira: sanitizePrice(incomingPrices.tier4CakeNaira, prevPrices.tier4CakeNaira),
        tastingBoxNaira: sanitizePrice(incomingPrices.tastingBoxNaira, prevPrices.tastingBoxNaira),
      },
    };

    writeStore(store);
    res.json({ config: store.config });
  });

  app.post('/api/owner/works', requireOwnerAuth, (req, res) => {
    const { title, category, setting, summary, image } = req.body ?? {};
    const validCategories = new Set([
      'Event Decor',
      'Bespoke Cakes',
      'Interior Styling',
      'Table Service',
    ]);

    if (typeof title !== 'string' || title.trim().length < 2) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    if (typeof category !== 'string' || !validCategories.has(category)) {
      res.status(400).json({ error: 'Valid portfolio category is required.' });
      return;
    }
    if (!isSafeRasterDataUrl(image, 4_000_000) || image === '') {
      res.status(400).json({ error: 'Please upload a valid PNG, JPG, or WebP photo under 3 MB.' });
      return;
    }

    const work: StoredPortfolioWork = {
      id: `custom-${crypto.randomBytes(4).toString('hex')}`,
      title: title.trim().slice(0, 90),
      category: category as StoredPortfolioWork['category'],
      location: 'Fesu · Iwo Studio Upload',
      setting:
        typeof setting === 'string' && setting.trim()
          ? setting.trim().slice(0, 100)
          : 'Recent Weekend Setup',
      image,
      aspectClass: 'aspect-[4/3]',
      spanClass: 'lg:col-span-1',
      summary:
        typeof summary === 'string' && summary.trim()
          ? summary.trim().slice(0, 320)
          : 'Recent studio installation published directly from the studio owner desk.',
      deliverables: [
        'Bespoke studio styling & setup',
        'Coordinated palette & lighting',
        'On-site handover in Osun State',
      ],
      reelDuration: '00:15',
      reelCaption: `Studio Upload · ${title.trim().slice(0, 60)}`,
    };

    const store = readStore();
    store.customWorks.unshift(work);
    writeStore(store);
    res.status(201).json({ work });
  });

  app.delete('/api/owner/works/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    if (!isValidReference(id)) {
      res.status(400).json({ error: 'Invalid work ID.' });
      return;
    }
    const store = readStore();
    store.customWorks = store.customWorks.filter((w) => w.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/owner/reviews', requireOwnerAuth, (req, res) => {
    const { clientName, eventLabel, location, quote } = req.body ?? {};
    if (typeof clientName !== 'string' || clientName.trim().length < 2) {
      res.status(400).json({ error: 'Client name is required.' });
      return;
    }
    if (typeof quote !== 'string' || quote.trim().length < 8) {
      res.status(400).json({ error: 'Client review quote is required.' });
      return;
    }

    const review: StudioTestimonial = {
      id: `rev-${crypto.randomBytes(4).toString('hex')}`,
      clientName: clientName.trim().slice(0, 80),
      eventLabel:
        typeof eventLabel === 'string' && eventLabel.trim()
          ? eventLabel.trim().slice(0, 80)
          : 'Wedding Reception',
      location:
        typeof location === 'string' && location.trim()
          ? location.trim().slice(0, 80)
          : 'Fesu, Iwo',
      quote: quote.trim().slice(0, 420),
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.testimonials.unshift(review);
    writeStore(store);
    res.status(201).json({ testimonial: review });
  });

  app.delete('/api/owner/reviews/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    if (!isValidReference(id)) {
      res.status(400).json({ error: 'Invalid review ID.' });
      return;
    }
    const store = readStore();
    store.testimonials = store.testimonials.filter((t) => t.id !== id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/owner/readiness', requireOwnerAuth, (_req, res) => {
    const store = readStore();
    res.json({
      paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY?.trim()),
      ownerPasscodeViaEnv: Boolean(process.env.OWNER_CONSOLE_PASSCODE?.trim()),
      ownerPasscodeClaimed: Boolean(store.ownerPasswordHash && store.ownerPasswordSalt),
      bankTransferConfigured: Boolean(
        store.bankDetails.bankName.trim() && store.bankDetails.accountNumber.trim()
      ),
      mapsKeyPresent: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY?.trim()),
      appUrlConfigured: Boolean(
        process.env.APP_URL?.trim() && /^https?:\/\//i.test(process.env.APP_URL.trim())
      ),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nissi Events server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
