import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Expand,
  Film,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PORTFOLIO_WORKS,
  PortfolioWork,
  ServiceCategory,
  TASTING_MENU_COURSES,
} from '../data/nissiData';
import { MediaFrame } from './BrandCrest';

interface PortfolioSectionProps {
  customWorks?: PortfolioWork[];
  selectedCourses: string[];
  onToggleCourse: (courseName: string) => void;
  onOpenLightbox: (work: PortfolioWork) => void;
  onEnquireWithWork: (work: PortfolioWork) => void;
}

const CATEGORIES: ServiceCategory[] = [
  'All Works',
  'Event Decor',
  'Bespoke Cakes',
  'Interior Styling',
  'Table Service',
];

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  customWorks = [],
  selectedCourses,
  onToggleCourse,
  onOpenLightbox,
  onEnquireWithWork,
}) => {
  const [activeFilter, setActiveFilter] = useState<ServiceCategory>('All Works');
  const [reelIndex, setReelIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);

  const allWorks = [...customWorks, ...PORTFOLIO_WORKS];

  const filteredWorks =
    activeFilter === 'All Works'
      ? allWorks
      : allWorks.filter((item) => item.category === activeFilter);

  const activeReelItem = PORTFOLIO_WORKS[reelIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setReelIndex((idx) => (idx + 1) % PORTFOLIO_WORKS.length);
          return 0;
        }
        return prev + 2;
      });
    }, 120);

    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const handleSelectChapter = (idx: number) => {
    setReelIndex(idx);
    setProgress(0);
  };

  const planningCourses = TASTING_MENU_COURSES.filter(
    (c) => c.courseGroup === 'Planning & Venue Styling'
  );
  const cakeCourses = TASTING_MENU_COURSES.filter(
    (c) => c.courseGroup === 'Patisserie & Custom Cakes'
  );

  return (
    <>
      <section id="portfolio" className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col gap-6 border-b border-[#141210]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-base italic text-[#7D5D28]">Curated Portfolio</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
              Banquet tables, stage architecture, and tiered patisserie
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE5] p-1"
            role="tablist"
            aria-label="Filter portfolio works"
          >
            {CATEGORIES.map((category) => {
              const active = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(category)}
                  className={`relative min-h-[40px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                    active ? 'text-[#F9F8F5]' : 'text-[#575048] hover:text-[#141210]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="portfolioCategoryIndicator"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-md bg-[#141210]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredWorks.map((work, idx) => {
            const isGridFull = activeFilter === 'All Works';
            return (
              <motion.article
                key={work.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.24,
                  delay: Math.min(idx * 0.04, 0.16),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group flex flex-col justify-between overflow-hidden rounded-xl border border-[#141210]/10 bg-white transition-transform duration-200 hover:-translate-y-0.5 ${
                  isGridFull ? work.spanClass : ''
                }`}
              >
                <div className="relative overflow-hidden bg-[#1D1A18]">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(work)}
                    className={`block w-full text-left ${
                      isGridFull && work.id === 'four-tier-gold-leaf-cake'
                        ? 'aspect-[3/4] lg:aspect-auto lg:h-[430px]'
                        : isGridFull && work.id === 'grand-candlelit-banquet'
                          ? 'aspect-[16/10] lg:h-[430px]'
                          : 'aspect-[4/3]'
                    }`}
                    aria-label={`Inspect ${work.title}`}
                  >
                    <MediaFrame
                      src={work.image}
                      alt={work.title}
                      fallbackTitle={work.title}
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#F9F8F5]/85">
                          {work.category}
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          {work.location}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-semibold text-[#F9F8F5]">
                          {work.title}
                        </h3>
                      </div>
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#141210]/90 text-[#F9F8F5] transition-colors duration-150 group-hover:bg-[#7D5D28]">
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div>
                    <p className="text-xs font-medium text-[#7D5D28]">{work.setting}</p>
                    <p className="mt-2 text-sm leading-relaxed text-[#575048]">{work.summary}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#141210]/8 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(work)}
                      className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#141210] underline decoration-[#141210]/30 underline-offset-4 transition-colors hover:text-[#7D5D28] hover:decoration-[#7D5D28]"
                    >
                      Inspect Setup
                    </button>
                    <button
                      type="button"
                      onClick={() => onEnquireWithWork(work)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-[#5C1D24] transition-colors hover:text-[#7D5D28]"
                    >
                      Request Similar
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>

      <section id="showreel" className="bg-[#141210] py-16 text-[#F9F8F5] lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
          <div className="flex flex-col gap-4 border-b border-[#F9F8F5]/12 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-base italic text-[#C8A46B]">Studio Motion Showreel</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl [text-wrap:balance]">
                From bare hall to candlelit reception
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#F9F8F5]/75">
              Preview our 6-chapter visual reel covering banquet staging, floral arches, patisserie
              detailing, and pre-service table walkthroughs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#F9F8F5]/12 bg-[#1D1A18] sm:aspect-[16/9]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeReelItem.id}
                    initial={{ opacity: 0.45 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.45 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="h-full w-full"
                  >
                    <div className="h-full w-full animate-ken-burns">
                      <MediaFrame
                        src={activeReelItem.image}
                        alt={activeReelItem.reelCaption}
                        fallbackTitle={activeReelItem.title}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/25" />

                <div className="absolute top-4 right-4 left-4 flex items-center justify-between text-xs text-[#F9F8F5]/90">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Film className="h-3.5 w-3.5 text-[#C8A46B]" aria-hidden="true" />
                    {activeReelItem.location}
                  </span>
                  <span className="font-mono tabular-nums text-[#F9F8F5]/80">
                    {String(reelIndex + 1).padStart(2, '0')} /{' '}
                    {String(PORTFOLIO_WORKS.length).padStart(2, '0')} ·{' '}
                    {activeReelItem.reelDuration}
                  </span>
                </div>

                <div className="absolute right-4 bottom-4 left-4 sm:right-5 sm:bottom-5 sm:left-5">
                  <p className="text-xs text-[#C8A46B]">{activeReelItem.setting}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#F9F8F5] sm:text-3xl">
                    {activeReelItem.reelCaption}
                  </h3>

                  <div className="mt-3.5 h-1 w-full overflow-hidden rounded-full bg-[#F9F8F5]/20">
                    <div
                      className="h-full bg-[#C8A46B] transition-[width] duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectChapter(
                            (reelIndex - 1 + PORTFOLIO_WORKS.length) % PORTFOLIO_WORKS.length
                          )
                        }
                        aria-label="Previous reel chapter"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#F9F8F5]/20 text-[#F9F8F5] transition-colors hover:bg-[#F9F8F5]/10"
                      >
                        <SkipBack className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#C8A46B] px-4 text-xs font-semibold text-[#141210] transition-colors hover:bg-[#D6B57E]"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            Pause Reel
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            Play Reel
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectChapter((reelIndex + 1) % PORTFOLIO_WORKS.length)
                        }
                        aria-label="Next reel chapter"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#F9F8F5]/20 text-[#F9F8F5] transition-colors hover:bg-[#F9F8F5]/10"
                      >
                        <SkipForward className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenLightbox(activeReelItem)}
                      className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-medium text-[#F9F8F5] underline decoration-[#F9F8F5]/35 underline-offset-4 hover:text-[#C8A46B]"
                    >
                      Open Fullscreen View
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#F9F8F5]/12 bg-[#1B1816] p-5 lg:col-span-4">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-[#C8A46B] uppercase">
                  Reel Chapters
                </p>
                <div className="mt-4 divide-y divide-[#F9F8F5]/10">
                  {PORTFOLIO_WORKS.map((item, idx) => {
                    const active = idx === reelIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectChapter(idx)}
                        className={`flex min-h-[48px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors ${
                          active ? 'text-[#F9F8F5]' : 'text-[#F9F8F5]/65 hover:text-[#F9F8F5]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title}</p>
                          <p className="mt-0.5 text-xs text-[#F9F8F5]/55">
                            {item.category}
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            {item.location}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-xs tabular-nums shrink-0 ${
                            active ? 'text-[#C8A46B]' : 'text-[#F9F8F5]/45'
                          }`}
                        >
                          {item.reelDuration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 border-t border-[#F9F8F5]/12 pt-4">
                <button
                  type="button"
                  onClick={() => onEnquireWithWork(activeReelItem)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#C8A46B]/45 bg-[#C8A46B]/10 px-4 py-2.5 text-xs font-semibold text-[#F9F8F5] transition-colors hover:bg-[#C8A46B] hover:text-[#141210]"
                >
                  Enquire About This Setup
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="menu" className="border-b border-[#141210]/10 bg-[#EFECE5] py-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-display text-base italic text-[#7D5D28]">The House Service Menu</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
                Compose your celebration courses
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#575048]">
                Select any planning, interior styling, or patisserie course beside your folio to
                pre-load your enquiry ledger—structured like reserving a private tasting table.
              </p>
              <div className="mt-6 border-t border-[#141210]/12 pt-5">
                <p className="font-mono text-xs font-semibold text-[#141210] tabular-nums">
                  {selectedCourses.length} {selectedCourses.length === 1 ? 'course' : 'courses'}{' '}
                  currently in folio
                </p>
                <a
                  href="#enquiry"
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#5C1D24] underline decoration-[#5C1D24]/30 underline-offset-4 hover:text-[#7D5D28]"
                >
                  Review Enquiry Folio
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-12 lg:col-span-8">
              <div>
                <h3 className="border-b border-[#141210]/15 pb-3 font-display text-2xl font-semibold text-[#141210]">
                  01. Event Planning &amp; Venue Styling
                </h3>
                <div className="divide-y divide-[#141210]/10">
                  {planningCourses.map((course) => {
                    const included = selectedCourses.includes(course.name);
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-base font-semibold text-[#141210]">{course.name}</p>
                          <p className="mt-1 text-sm leading-relaxed text-[#575048]">
                            {course.subtitle}
                          </p>
                          <p className="mt-2 font-mono text-xs text-[#7D5D28] tabular-nums">
                            {course.scopeTag}
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            {course.leadTime}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCourse(course.name)}
                          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
                            included
                              ? 'bg-[#141210] text-[#F9F8F5]'
                              : 'border border-[#141210]/20 bg-white text-[#141210] hover:border-[#7D5D28] hover:text-[#7D5D28]'
                          }`}
                        >
                          {included ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#C8A46B]" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Add
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="border-b border-[#141210]/15 pb-3 font-display text-2xl font-semibold text-[#141210]">
                  02. Patisserie &amp; Custom Cakes
                </h3>
                <div className="divide-y divide-[#141210]/10">
                  {cakeCourses.map((course) => {
                    const included = selectedCourses.includes(course.name);
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="text-base font-semibold text-[#141210]">{course.name}</p>
                          <p className="mt-1 text-sm leading-relaxed text-[#575048]">
                            {course.subtitle}
                          </p>
                          <p className="mt-2 font-mono text-xs text-[#7D5D28] tabular-nums">
                            {course.scopeTag}
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            {course.leadTime}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCourse(course.name)}
                          className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
                            included
                              ? 'bg-[#141210] text-[#F9F8F5]'
                              : 'border border-[#141210]/20 bg-white text-[#141210] hover:border-[#7D5D28] hover:text-[#7D5D28]'
                          }`}
                        >
                          {included ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#C8A46B]" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Add
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
