import heroBanquetImg from '../assets/images/hero_banquet_hall_1796198727027.jpg';
import bespokeCakeImg from '../assets/images/portfolio_bespoke_cake_1796198727762.jpg';
import interiorStylingImg from '../assets/images/portfolio_interior_styling_1796198728620.jpg';
import traditionalTableImg from '../assets/images/portfolio_traditional_table_1796198729203.jpg';
import weddingDecorImg from '../assets/images/portfolio_wedding_decor_1796198726731.jpg';
import behindScenesImg from '../assets/images/showreel_behind_scenes_1796198730348.jpg';

export type ServiceCategory =
  | 'All Works'
  | 'Event Decor'
  | 'Bespoke Cakes'
  | 'Interior Styling'
  | 'Table Service';

export interface PortfolioWork {
  id: string;
  title: string;
  category: Exclude<ServiceCategory, 'All Works'>;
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

export interface TastingCourseItem {
  id: string;
  courseGroup: 'Planning & Venue Styling' | 'Patisserie & Custom Cakes';
  name: string;
  subtitle: string;
  scopeTag: string;
  leadTime: string;
}

export interface NearbyCompetitor {
  id: string;
  name: string;
  corridor: 'Iwo Township' | 'Osogbo Corridor';
  distanceLabel: string;
  locationDetail: string;
  primaryFocus: string;
  services: string[];
  onlinePresence: string;
  weaknessGap: string;
  howNissiBeatsThem: string[];
  recommendedAction: string;
}

export const NISSI_PROFILE = {
  brandName: 'Nissi Events',
  registeredListing: 'Nissi Cakes and Decor',
  phoneDisplay: '0706 842 6274',
  phoneHref: 'tel:+2347068426274',
  whatsappHref: 'https://wa.me/2347068426274',
  addressFull:
    'Beside Dee Royal Hotel (The Royale Premium Inn), Km 3 Iwo–Osogbo Road, Fesu, Iwo, Osun State 232102',
  verifiedDirectories: ['Review9ja (Iwo)', 'Maptons Nigeria'],
  onlineScaleDiagnosis:
    'Nissi Cakes and Decor is verified on Review9ja and Maptons along Km 3 Iwo–Osogbo Road, yet has lacked a dedicated portfolio hub and instant deposit booking flow.',
};

export const PORTFOLIO_WORKS: PortfolioWork[] = [
  {
    id: 'grand-candlelit-banquet',
    title: 'Candlelit Banquet Choreography',
    category: 'Event Decor',
    location: 'Fesu · Iwo',
    setting: '240-Guest Wedding Reception · Dee Royal Corridor',
    image: heroBanquetImg,
    aspectClass: 'aspect-[16/10]',
    spanClass: 'lg:col-span-2',
    summary:
      'Long-table hospitality styling pairing champagne charger plates, crystal taper candles, overhead greenery runners, and warm uplighting across the main reception floor.',
    deliverables: [
      'Full banquet table scaping for 240 guests',
      'Overhead floral canopy & perimeter drapery',
      'Warm ambient uplighting & sweetheart stage',
    ],
    reelDuration: '00:18',
    reelCaption: 'Candlelit dining tables & champagne place settings',
  },
  {
    id: 'four-tier-gold-leaf-cake',
    title: 'Four-Tier Gold Leaf Patisserie',
    category: 'Bespoke Cakes',
    location: 'Km 3 Studio · Iwo',
    setting: 'Signature Bridal Cake · Hand-Wafer Florals',
    image: bespokeCakeImg,
    aspectClass: 'aspect-[3/4]',
    spanClass: 'lg:col-span-1',
    summary:
      'Sculpted fondant architecture alternating rich fruitcake, red velvet, and Madagascar vanilla sponge finished with 24k edible gold leaf and sugar orchids.',
    deliverables: [
      'Four-tier balanced structural dowelling',
      'Custom flavour pairing & tasting box',
      'On-venue chilled delivery & pedestal styling',
    ],
    reelDuration: '00:14',
    reelCaption: 'Hand-gilded four-tier wedding patisserie showcase',
  },
  {
    id: 'floral-arch-stage',
    title: 'Couple Stage & Floral Archway',
    category: 'Event Decor',
    location: 'Bowen Road · Iwo',
    setting: '180-Guest Traditional & White Reception',
    image: weddingDecorImg,
    aspectClass: 'aspect-[4/3]',
    spanClass: 'lg:col-span-1',
    summary:
      'Asymmetric ivory rose and dried palm installation framing the couple dais, balanced with pleated ivory silk backdrops and brass lantern aisles.',
    deliverables: [
      'Custom timber & floral couple backdrop',
      'Bridal aisle pedestals & brass lanterns',
      'Coordinated cocktail & cake-cutting corner',
    ],
    reelDuration: '00:16',
    reelCaption: 'Symmetrical floral arch & illuminated bridal stage',
  },
  {
    id: 'fesu-interior-salon',
    title: 'Private Residence Salon Styling',
    category: 'Interior Styling',
    location: 'Fesu · Iwo',
    setting: 'Intimate 45-Guest Family Thanksgiving Lounge',
    image: interiorStylingImg,
    aspectClass: 'aspect-[4/3]',
    spanClass: 'lg:col-span-1',
    summary:
      'Residential living-room and courtyard transformation with tailored linen upholstery accents, sculptural vase arrangements, and intimate lounge seating.',
    deliverables: [
      'Residential space layout & flow optimization',
      'Bespoke soft furnishings & floral focal pieces',
      'Evening mood lighting & welcoming vignette',
    ],
    reelDuration: '00:15',
    reelCaption: 'Private residential lounge & warm interior styling',
  },
  {
    id: 'traditional-engagement-table',
    title: 'Royal Yoruba Engagement Table',
    category: 'Table Service',
    location: 'Iwo · Osun State',
    setting: 'Traditional Engagement & Gift Presentation',
    image: traditionalTableImg,
    aspectClass: 'aspect-[4/3]',
    spanClass: 'lg:col-span-1',
    summary:
      'Heritage-inspired engagement centerpiece featuring champagne velvet runners, gold-rimmed tableware, curated gift display plinths, and coordinated family seating.',
    deliverables: [
      'Themed Aso-Oke & gold table runners',
      'Engaged couple & elders VIP table service',
      'Gift display plinths & coordinated calligraphy menus',
    ],
    reelDuration: '00:15',
    reelCaption: 'Traditional Yoruba engagement table & heritage place settings',
  },
  {
    id: 'studio-patisserie-prep',
    title: 'Pre-Service Atelier Walkthrough',
    category: 'Bespoke Cakes',
    location: 'Fesu Studio · Iwo',
    setting: 'Behind-the-Scenes Craft & Final Placement',
    image: behindScenesImg,
    aspectClass: 'aspect-[16/9]',
    spanClass: 'lg:col-span-1',
    summary:
      'Final palette inspection and cake tier assembly at our Km 3 Iwo–Osogbo workshop before coordinated setup handover beside Dee Royal Hotel.',
    deliverables: [
      'In-house ganache & buttercream finishing',
      'Climate-controlled transport to venue',
      'Pre-guest lighting & table symmetry audit',
    ],
    reelDuration: '00:12',
    reelCaption: 'Studio craft inspection before venue handover',
  },
];

export const TASTING_MENU_COURSES: TastingCourseItem[] = [
  {
    id: 'house-suite',
    courseGroup: 'Planning & Venue Styling',
    name: 'The Nissi House Suite (Decor + Cake + Coordination)',
    subtitle:
      'Complete hall transformation, bridal stage focal arch, VIP table scaping, and a custom celebration cake handled under one studio team.',
    scopeTag: '100–400 Guests',
    leadTime: '4–8 Weeks Notice',
  },
  {
    id: 'hall-architecture',
    courseGroup: 'Planning & Venue Styling',
    name: 'Full Hall Drapery, Lighting & Stage Architecture',
    subtitle:
      'Ceiling fabric rigging, warm pin-spot table illumination, aisle walkways, and custom sweetheart dais staging for hotels and civic halls.',
    scopeTag: 'Up to 500 Guests',
    leadTime: '3 Weeks Notice',
  },
  {
    id: 'interior-makeover',
    courseGroup: 'Planning & Venue Styling',
    name: 'Residential Interior & Private Lounge Styling',
    subtitle:
      'Tailored home, hotel suite, and courtyard styling for housewarmings, naming ceremonies, bridal showers, and milestone family dinners.',
    scopeTag: '15–80 Guests',
    leadTime: '10–14 Days Notice',
  },
  {
    id: 'engagement-table',
    courseGroup: 'Planning & Venue Styling',
    name: 'Traditional Engagement Styling & VIP Table Service',
    subtitle:
      'Color-matched family tables, velvet runners, calligraphy place cards, and gift presentation stands tailored to your Aso-Ebi palette.',
    scopeTag: '50–300 Guests',
    leadTime: '2–4 Weeks Notice',
  },
  {
    id: 'hotel-room-surprise',
    courseGroup: 'Planning & Venue Styling',
    name: 'Surprise Hotel Room & Milestone Balloon Styling',
    subtitle:
      'Same-day private bedroom & suite transformations beside Dee Royal Hotel featuring helium ceiling balloons, organic garlands, foil numbers, and rose-petal dressing.',
    scopeTag: 'Private Suite · 1–12 Guests',
    leadTime: '48–72 Hours Notice',
  },
  {
    id: 'banquet-buffet-dressing',
    courseGroup: 'Planning & Venue Styling',
    name: 'Silver Chafing Buffet & Satin Bow Table Dressing',
    subtitle:
      'Box-pleated white buffet skirting, polished dome chafing station layout, dish calligraphy cards, and colour-coordinated satin napkin bows.',
    scopeTag: '100–500 Guests',
    leadTime: '1–3 Weeks Notice',
  },
  {
    id: 'bridal-cakes',
    courseGroup: 'Patisserie & Custom Cakes',
    name: 'Multi-Tier Bridal & Traditional Engagement Cakes',
    subtitle:
      'Two-to-five-tier architectural wedding cakes in rich fruitcake, red velvet, chocolate fudge, and vanilla bean with sugar florals or gold leaf.',
    scopeTag: '60–350 Servings',
    leadTime: '3–6 Weeks Notice',
  },
  {
    id: 'milestone-cakes',
    courseGroup: 'Patisserie & Custom Cakes',
    name: 'Milestone Birthday & Anniversary Cakes',
    subtitle:
      'Sculpted fondant or silky Swiss meringue buttercream cakes crafted fresh in Fesu for 1st birthdays, 50th/60th celebrations, and graduations.',
    scopeTag: '20–100 Servings',
    leadTime: '5–10 Days Notice',
  },
  {
    id: 'dessert-tower',
    courseGroup: 'Patisserie & Custom Cakes',
    name: 'Dessert Plinths, Cupcake Towers & Parfait Bar',
    subtitle:
      'Styled sweet table companion featuring mini celebration cakes, spiced puff-pastries, and individual glass parfaits matched to your decor.',
    scopeTag: '40–250 Portions',
    leadTime: '7–14 Days Notice',
  },
];

export const NEARBY_COMPETITORS: NearbyCompetitor[] = [
  {
    id: 'adesola-iwo',
    name: 'Adesola Catering And Event Decoration',
    corridor: 'Iwo Township',
    distanceLabel: 'Iwo Town · Local Rival',
    locationDetail: 'Iwo, Osun State',
    primaryFocus: 'General catering and traditional event setup across Iwo township.',
    services: ['Event catering', 'Basic tent & hall decoration', 'Party rentals'],
    onlinePresence: 'Local directory & word-of-mouth referrals only; no interactive booking web app.',
    weaknessGap:
      'Splits focus across heavy food catering without dedicated luxury interior styling or instant cake-and-decor pricing transparency.',
    howNissiBeatsThem: [
      'Dedicated fine-hospitality visual aesthetic with editorial stage & table design rather than generic canopy setups.',
      'In-house patisserie paired directly with venue colour palettes—zero third-party cake coordination risk.',
      'Instant online budget estimator and 25% Paystack date-hold checkout for diaspora and busy local hosts.',
    ],
    recommendedAction:
      'Lead every Iwo wedding consultation with the bundled Decor + Cake folio showing 10% single-studio savings.',
  },
  {
    id: 'funmi-artistry',
    name: 'Cakes by Funmi Artistry',
    corridor: 'Iwo Township',
    distanceLabel: '~3.2 km · Irewolede',
    locationDetail: '9D Irewolede St, Iwo',
    primaryFocus: 'Specialty birthday and celebration cake baking inside Iwo township.',
    services: ['Custom birthday cakes', 'Cupcake boxes', 'Small celebration cakes'],
    onlinePresence: 'Indexed street address and social mentions without full-venue event styling.',
    weaknessGap:
      'Offers cakes only—hosts planning weddings or home celebrations still have to hire and coordinate a separate decorator and interior stylist.',
    howNissiBeatsThem: [
      'One studio roof beside Dee Royal Hotel handles the venue room, engagement tables, lighting, and centerpiece cake together.',
      'Guaranteed colour & floral match between bridal stage florals and tiered cake sugar-work.',
      'Prime Km 3 highway access makes venue delivery and out-of-town guest inspection effortless.',
    ],
    recommendedAction:
      'Position Nissi Events on Google Business Profile for both "event decorator in Iwo" and "wedding cakes Fesu Iwo".',
  },
  {
    id: 'ikeola-iwo',
    name: 'IKEOLA Cakes and More',
    corridor: 'Iwo Township',
    distanceLabel: 'Iwo · Jiji Marketplace',
    locationDetail: 'Iwo, Osun State',
    primaryFocus: 'Classifieds-listed cakes, small chops, and celebration treats.',
    services: ['Birthday cakes', 'Small chops', 'Event snacks'],
    onlinePresence: 'Relies on third-party Jiji classifieds listings next to competing ads.',
    weaknessGap:
      'No owned brand destination, no verified hospitality portfolio gallery, and no online weekend calendar or instant deposit checkout.',
    howNissiBeatsThem: [
      'Dedicated branded showcase (`Nissi Events`) free of marketplace clutter and competitor ads.',
      'Direct Google Maps landmark directions beside Dee Royal Hotel build instant confidence with diaspora sponsors.',
      'Interactive Cake Configurator quotes Naira prices clearly by tier, flavour, and finish before WhatsApp handover.',
    ],
    recommendedAction:
      'Print Nissi studio QR stickers on every cake box so Bowen University and birthday recipients scan straight to the studio site.',
  },
  {
    id: 'emmdy-iwo',
    name: 'Emmdy Cakes & Al Hussaene Kitchen',
    corridor: 'Iwo Township',
    distanceLabel: 'Iwo · Cybo Directory',
    locationDetail: 'Iwo, Osun State',
    primaryFocus: 'Neighborhood baking and home-cooked event kitchen services.',
    services: ['Home cakes', 'Local catering', 'Small gatherings'],
    onlinePresence: 'Basic directory entry on Cybo without curated photography or pricing tools.',
    weaknessGap:
      'Lacks modern architectural decor capabilities, candlelit banquet styling, and corporate/hotel hospitality standards.',
    howNissiBeatsThem: [
      'Premium candlelit dining choreography engineered for hotel halls like Dee Royal and Bowen University receptions.',
      'Before-and-after transformation showcase proves visual execution before clients commit a Naira.',
      'Server-verified deposit receipts and formal PDF-printable booking folios.',
    ],
    recommendedAction:
      'Share Before/After transformation links in response to every WhatsApp price enquiry.',
  },
  {
    id: 'titson-osogbo',
    name: 'Titson Events',
    corridor: 'Osogbo Corridor',
    distanceLabel: '~38 km · Osogbo',
    locationDetail: 'Osogbo, Osun State',
    primaryFocus: 'Established Osogbo full-service event planning and hall decor.',
    services: ['Wedding planning', 'Hall decor', 'Vendor management'],
    onlinePresence: 'Strong Osogbo directory presence targeting state-capital wedding budgets.',
    weaknessGap:
      'Travelling 38 km from Osogbo into Iwo adds logistics haulage fees and setup delays, and cakes are typically outsourced.',
    howNissiBeatsThem: [
      'Zero haulage surcharge inside Fesu, Bowen University, and Iwo township—positioned right beside Dee Royal Hotel.',
      'Delivers Osogbo-grade luxury dining and floral staging locally with an in-house bakery team.',
      'Fast physical walk-in inspections along Km 3 Iwo–Osogbo Road without a 45-minute drive.',
    ],
    recommendedAction:
      'Highlight "Osogbo-calibre styling without Osogbo haulage fees" on hero and budget estimator cards.',
  },
  {
    id: 'fba-osogbo',
    name: 'FBA Global Ventures (GV)',
    corridor: 'Osogbo Corridor',
    distanceLabel: '~40 km · Ayekale',
    locationDetail: 'Ayekale, Osogbo, Osun State',
    primaryFocus: 'Decor rentals, planning, and regional event coordination from Ayekale.',
    services: ['Event decoration', 'Chair & canopy rentals', 'Regional planning'],
    onlinePresence: 'Broad rental catalog listed across Osogbo regional directories.',
    weaknessGap:
      'Operates as a high-volume rental outfit rather than a curated boutique cake-and-interior styling house.',
    howNissiBeatsThem: [
      'Bespoke design-led styling tailored per host rather than standard rental templates.',
      'Unified cake craft + interior room styling for intimate family events and VIP bridal receptions.',
      'Transparent 25% online deposit workflow that locks dates weeks before seasonal peak rush.',
    ],
    recommendedAction:
      'Publish real weekend installation photos inside the Owner Console every Monday morning to stay fresh in search.',
  },
];

export const GROWTH_CHECKLIST_ITEMS = [
  {
    id: 'bundle-offer',
    title: 'Promote the 10% Single-Studio Decor + Cake Bundle',
    impact:
      'Converts cake-only shoppers into full reception decor bookings by eliminating double vendor delivery fees.',
  },
  {
    id: 'gbp-claim',
    title: 'Pin Google Business Profile Beside Dee Royal Hotel, Fesu',
    impact:
      'Captures "event planner near Dee Royal Hotel" and "cake shop Iwo Osogbo road" intent with Turn-by-Turn Maps.',
  },
  {
    id: 'cake-box-qr',
    title: 'Place Studio QR Stickers on Every Cake Box & Menu Card',
    impact:
      'Turns wedding guests and birthday recipients into direct website enquiries using the built-in QR flyer generator.',
  },
  {
    id: 'weekly-uploads',
    title: 'Publish 2 Real Weekend Setups Weekly via Owner Console',
    impact:
      'Replaces static directory text listings with live proof tailored to Iwo, Bowen, and Osogbo halls.',
  },
];
