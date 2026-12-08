import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ArrowLeftRight, ExternalLink, MapPin, Navigation, Star } from 'lucide-react';
import { NISSI_PROFILE, PORTFOLIO_WORKS } from '../data/nissiData';
import { LOCAL_SEO_TARGETS } from '../data/salesConfigData';
import { StudioPublicConfig, StudioTestimonial } from '../types/studio';
import { MediaFrame } from './BrandCrest';

interface LocalTrustAndMapSectionProps {
  testimonials: StudioTestimonial[];
  studioConfig?: StudioPublicConfig;
  onOpenOwnerConsole: () => void;
}

interface LandmarkPlace {
  key: string;
  label: string;
  query: string;
  role: string;
  position?: { lat: number; lng: number };
  address?: string;
  mapsUri?: string;
}

const LANDMARK_QUERIES: LandmarkPlace[] = [
  {
    key: 'nissi-corridor',
    label: 'Nissi Events (Beside Dee Royal Hotel)',
    query: 'Dee Royal Hotel Fesu Iwo Osun State Nigeria',
    role: 'Primary Studio Landmark · Km 3 Iwo–Osogbo Road',
  },
  {
    key: 'bowen',
    label: 'Bowen University Corridor',
    query: 'Bowen University Iwo Osun State Nigeria',
    role: 'Campus & Graduation Celebrations Hub',
  },
  {
    key: 'osogbo',
    label: 'Osogbo Event Corridor',
    query: 'Osogbo Osun State Nigeria',
    role: 'Extended Regional Venue Coverage',
  },
];

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

const StudioMapInner: React.FC = () => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [landmarks, setLandmarks] = useState<LandmarkPlace[]>(LANDMARK_QUERIES);
  const [selectedKey, setSelectedKey] = useState<string>('nissi-corridor');
  const [mapError, setMapError] = useState<string>('');
  const [markerRef, marker] = useAdvancedMarkerRef();

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const resolveLandmarks = async () => {
      try {
        const resolved = await Promise.all(
          LANDMARK_QUERIES.map(async (item) => {
            try {
              const { places } = await placesLib.Place.searchByText({
                textQuery: item.query,
                fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
                maxResultCount: 1,
              });
              const place = places?.[0];
              if (place?.location) {
                return {
                  ...item,
                  position: {
                    lat: place.location.lat(),
                    lng: place.location.lng(),
                  },
                  address: place.formattedAddress ?? undefined,
                  mapsUri: place.googleMapsURI ?? undefined,
                };
              }
              return item;
            } catch {
              return item;
            }
          })
        );
        if (!cancelled) {
          setLandmarks(resolved);
          const primary = resolved.find((l) => l.key === 'nissi-corridor');
          if (primary?.position && map) {
            map.setCenter(primary.position);
            map.setZoom(13);
          }
        }
      } catch {
        if (!cancelled) {
          setMapError('Unable to load landmark pins right now. Use direct Google Maps link below.');
        }
      }
    };

    resolveLandmarks();
    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  const activeLandmark = landmarks.find((l) => l.key === selectedKey) ?? landmarks[0];

  const handleFocusLandmark = (item: LandmarkPlace) => {
    setSelectedKey(item.key);
    if (item.position && map) {
      map.panTo(item.position);
      map.setZoom(item.key === 'osogbo' ? 11 : 14);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-4">
        {landmarks.map((item) => {
          const active = item.key === selectedKey;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleFocusLandmark(item)}
              className={`min-h-[44px] w-full rounded-xl border p-4 text-left transition-colors duration-150 ${
                active
                  ? 'border-[#141210] bg-[#141210] text-[#F9F8F5]'
                  : 'border-[#141210]/12 bg-white text-[#141210] hover:border-[#7D5D28]'
              }`}
            >
              <p className={`text-xs font-medium ${active ? 'text-[#C8A46B]' : 'text-[#7D5D28]'}`}>
                {item.role}
              </p>
              <p className="mt-1 font-display text-xl font-semibold">{item.label}</p>
              {item.address && (
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? 'text-[#F9F8F5]/75' : 'text-[#575048]'
                  }`}
                >
                  {item.address}
                </p>
              )}
            </button>
          );
        })}

        <a
          href={
            activeLandmark.mapsUri ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              'Dee Royal Hotel Fesu Iwo Osun State Nigeria'
            )}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#7D5D28] px-4 py-3 text-xs font-semibold text-[#F9F8F5] transition-colors duration-150 hover:bg-[#664A1E]"
        >
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          Open Turn-by-Turn Directions
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <div className="lg:col-span-8">
        <div className="relative h-[320px] w-full overflow-hidden rounded-xl border border-[#141210]/12 bg-[#EFECE5] sm:h-[420px]">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultZoom={12}
            defaultCenter={{ lat: 7.635, lng: 4.181 }}
            gestureHandling="greedy"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            {landmarks.map((item) => {
              if (!item.position) return null;
              const isSelected = item.key === selectedKey;
              return (
                <AdvancedMarker
                  key={item.key}
                  ref={isSelected ? markerRef : undefined}
                  position={item.position}
                  title={item.label}
                  onClick={() => setSelectedKey(item.key)}
                >
                  <Pin
                    background={item.key === 'nissi-corridor' ? '#141210' : '#7D5D28'}
                    borderColor="#F9F8F5"
                    glyphColor="#F9F8F5"
                    scale={isSelected ? 1.25 : 1}
                  />
                </AdvancedMarker>
              );
            })}

            {activeLandmark?.position && marker && (
              <InfoWindow anchor={marker} maxWidth={260} onCloseClick={() => setSelectedKey('')}>
                <div className="p-1 text-[#141210]">
                  <p className="text-xs font-semibold">{activeLandmark.label}</p>
                  <p className="mt-0.5 text-[11px] text-[#575048]">{activeLandmark.role}</p>
                  {activeLandmark.address && (
                    <p className="mt-1 text-[11px] text-[#575048]">{activeLandmark.address}</p>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>

          {mapError && (
            <div className="absolute right-4 bottom-4 left-4 rounded-lg border border-[#141210]/15 bg-white p-3 text-xs text-[#141210]">
              {mapError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const LocalTrustAndMapSection: React.FC<LocalTrustAndMapSectionProps> = ({
  testimonials,
  studioConfig,
  onOpenOwnerConsole,
}) => {
  const activeAddress = studioConfig?.addressFull || NISSI_PROFILE.addressFull;
  const activePhone = studioConfig?.phoneDisplay || NISSI_PROFILE.phoneDisplay;
  const [sliderValue, setSliderValue] = useState<number>(62);
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const compareRef = useRef<HTMLDivElement>(null);

  const transformScenes = [
    {
      title: 'Grand Banquet Transformation',
      afterImage: PORTFOLIO_WORKS[0].image,
      subtitle: 'Empty Fesu reception floor → Candlelit long-table fine-dining layout',
    },
    {
      title: 'Floral Stage & Lounge Transformation',
      afterImage: PORTFOLIO_WORKS[2].image,
      subtitle: 'Plain hall stage → Sculpted floral arch, drapery & warm amber uplighting',
    },
  ];
  const activeScene = transformScenes[sceneIndex] ?? transformScenes[0];

  const updateSliderFromPointer = (clientX: number) => {
    const rect = compareRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(95, Math.max(5, Math.round(rawPct)));
    setSliderValue(clamped);
  };

  return (
    <section
      id="location-proof"
      className="border-t border-[#141210]/10 bg-[#F9F8F5] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] space-y-16 px-5 sm:px-6 lg:space-y-20">
        <div>
          <div className="flex flex-col gap-4 border-b border-[#141210]/12 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-base italic text-[#7D5D28]">
                Studio Directions &amp; Landmarks
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
                Find Nissi Events beside Dee Royal Hotel, Fesu
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-[#575048]">{activeAddress}</p>
          </div>

          <div className="mt-8">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} language="en" region="NG" libraries={['places', 'marker']}>
                <StudioMapInner />
              </APIProvider>
            ) : (
              <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#141210]/12 bg-white p-6 sm:flex-row sm:items-center">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-[#141210]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#7D5D28]" aria-hidden="true" />
                    {activeAddress}
                  </p>
                  <p className="mt-1 text-xs text-[#575048]">
                    Situated right along Km 3 Iwo–Osogbo Road beside The Royale Premium Inn (Dee
                    Royal Hotel).
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    'Dee Royal Hotel Fesu Iwo Osun State Nigeria'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg bg-[#141210] px-4 py-2.5 text-xs font-semibold text-[#F9F8F5] hover:bg-[#5C1D24]"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#141210]/10 pt-8 md:grid-cols-3">
            {LOCAL_SEO_TARGETS.map((seo, index) => (
              <div key={seo.query}>
                <p className="font-mono text-xs font-medium text-[#7D5D28] tabular-nums">
                  0{index + 1}. Local Search Capture
                </p>
                <p className="mt-1.5 font-display text-xl font-semibold text-[#141210]">
                  “{seo.query}”
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#575048]">{seo.advantage}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 border-t border-[#141210]/12 pt-14 lg:grid-cols-12 lg:pt-16">
          <div className="lg:col-span-5">
            <p className="font-display text-base italic text-[#7D5D28]">
              Before &amp; After Venue Reveal
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
              Drag across the room to inspect the styling shift
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#575048]">
              See how plain architectural hall space becomes a candlelit dining room with floral
              runners, champagne flatware, and cohesive table service.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {transformScenes.map((sc, idx) => (
                <button
                  key={sc.title}
                  type="button"
                  onClick={() => setSceneIndex(idx)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                    idx === sceneIndex
                      ? 'bg-[#141210] text-[#F9F8F5]'
                      : 'border border-[#141210]/15 bg-white text-[#575048] hover:border-[#7D5D28] hover:text-[#141210]'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-[#141210]/10 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#141210]">
                <span>Bare Hall Canvas</span>
                <span className="font-mono text-[#7D5D28] tabular-nums">{sliderValue}%</span>
                <span>Nissi Styled Finish</span>
              </div>
              <input
                type="range"
                min={5}
                max={95}
                value={sliderValue}
                onChange={(e) => setSliderValue(Number(e.target.value))}
                aria-label="Before and after transformation comparison slider"
                className="studio-range mt-3.5 w-full"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              ref={compareRef}
              onPointerDown={(e) => {
                setIsDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateSliderFromPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (isDragging) updateSliderFromPointer(e.clientX);
              }}
              onPointerUp={() => setIsDragging(false)}
              onPointerCancel={() => setIsDragging(false)}
              className="relative aspect-[16/10] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-xl border border-[#141210]/12 bg-[#1D1A18]"
            >
              <MediaFrame
                src={activeScene.afterImage}
                alt={`${activeScene.title} styled finish`}
                fallbackTitle={activeScene.title}
              />

              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderValue}% 0 0)` }}
              >
                <div className="relative h-full w-full bg-[#D8D3CA]">
                  <MediaFrame
                    src={activeScene.afterImage}
                    alt={`${activeScene.title} bare venue structure`}
                    fallbackTitle="Bare Venue Blueprint"
                    imgClassName="grayscale contrast-75 brightness-110 opacity-35"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(20,18,16,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(20,18,16,0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />
                  <span className="absolute top-3 left-3 rounded bg-[#141210]/85 px-2.5 py-1 text-xs font-medium text-[#F9F8F5] sm:top-4 sm:left-4">
                    Before Styling · Empty Hall
                  </span>
                </div>
              </div>

              <span className="pointer-events-none absolute top-3 right-3 rounded bg-[#7D5D28] px-2.5 py-1 text-xs font-medium text-[#F9F8F5] sm:top-4 sm:right-4">
                After · Nissi Events
              </span>

              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#F9F8F5] shadow"
                style={{ left: `${sliderValue}%` }}
              >
                <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#141210]/20 bg-[#F9F8F5] text-[#141210] shadow-md">
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-[#575048]">{activeScene.subtitle}</p>
          </div>
        </div>

        <div className="border-t border-[#141210]/12 pt-14 lg:pt-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-base italic text-[#7D5D28]">
                Verified Directory Record &amp; Client Proof
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210]">
                Trusted across Iwo &amp; Diaspora Family Celebrations
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenOwnerConsole}
              className="min-h-[40px] whitespace-nowrap self-start rounded-lg border border-[#141210]/20 bg-white px-4 py-2 text-xs font-semibold text-[#141210] transition-colors hover:border-[#7D5D28] hover:text-[#7D5D28] md:self-end"
            >
              Add Client Review in Owner Console
            </button>
          </div>

          {testimonials.length === 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-[#141210]/10 bg-white p-6 md:col-span-2">
                <p className="text-xs font-semibold text-[#7D5D28]">
                  Verified Nigerian Directory Listings
                </p>
                <p className="mt-2 font-display text-2xl font-semibold text-[#141210]">
                  Publicly indexed on Review9ja &amp; Maptons with zero fabricated reviews
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#575048]">
                  Public directory profiles currently show address and phone verification (
                  {activePhone}) with no published customer comments yet. Use the Studio Owner
                  Console to publish real WhatsApp client screenshots and host quotes as events
                  complete.
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-[#141210]/10 bg-[#141210] p-6 text-[#F9F8F5]">
                <div>
                  <Star className="h-5 w-5 text-[#C8A46B]" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl font-semibold">
                    Diaspora &amp; Hotel Guest Assurance
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F9F8F5]/75">
                    Walk-in studio inspections beside Dee Royal Hotel plus live WhatsApp video
                    walkthroughs for sponsors abroad.
                  </p>
                </div>
                <a
                  href="#enquiry"
                  className="mt-4 inline-flex min-h-[40px] items-center text-xs font-semibold text-[#C8A46B] underline underline-offset-4"
                >
                  Schedule Site Walkthrough
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="rounded-xl border border-[#141210]/10 bg-white p-6"
                >
                  <p className="text-xs font-medium text-[#7D5D28]">
                    {t.eventLabel}
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    {t.location}
                  </p>
                  <p className="mt-3 font-display text-xl leading-snug text-[#141210]">
                    “{t.quote}”
                  </p>
                  <p className="mt-4 text-xs font-semibold text-[#575048]">— {t.clientName}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
