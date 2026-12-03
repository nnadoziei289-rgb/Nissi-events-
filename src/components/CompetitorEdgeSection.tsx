import React, { useState } from 'react';
import { ArrowUpRight, CheckSquare, Compass, ShieldCheck, Square } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  GROWTH_CHECKLIST_ITEMS,
  NEARBY_COMPETITORS,
  NISSI_PROFILE,
  NearbyCompetitor,
} from '../data/nissiData';

type CorridorFilter = 'All Nearby' | 'Iwo Township' | 'Osogbo Corridor';

export const CompetitorEdgeSection: React.FC = () => {
  const [corridorFilter, setCorridorFilter] = useState<CorridorFilter>('All Nearby');
  const [selectedId, setSelectedId] = useState<string>(NEARBY_COMPETITORS[0].id);
  const [completedChecklist, setCompletedChecklist] = useState<string[]>(['bundle-offer']);

  const filteredCompetitors =
    corridorFilter === 'All Nearby'
      ? NEARBY_COMPETITORS
      : NEARBY_COMPETITORS.filter((c) => c.corridor === corridorFilter);

  const selectedCompetitor: NearbyCompetitor =
    filteredCompetitors.find((c) => c.id === selectedId) ?? filteredCompetitors[0];

  const toggleChecklist = (id: string) => {
    setCompletedChecklist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="competitors"
      className="border-y border-[#141210]/10 bg-[#EFECE5] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
        <div className="flex flex-col gap-6 border-b border-[#141210]/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-display text-base italic text-[#7D5D28]">
              Local Market Intelligence · Iwo &amp; Osogbo
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#141210] sm:text-4xl [text-wrap:balance]">
              Nearby competitors &amp; how Nissi Events wins the corridor
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#575048]">
              {NISSI_PROFILE.onlineScaleDiagnosis} Below is a live field breakdown of active local
              rivals indexed online across Iwo and Osogbo—and the exact positioning plays that
              outperform them.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-[#E4DFD5] p-1 lg:self-end"
            role="tablist"
            aria-label="Filter nearby competitors by area"
          >
            {(['All Nearby', 'Iwo Township', 'Osogbo Corridor'] as CorridorFilter[]).map(
              (tab) => {
                const active = corridorFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCorridorFilter(tab);
                      const firstMatch =
                        tab === 'All Nearby'
                          ? NEARBY_COMPETITORS[0]
                          : NEARBY_COMPETITORS.find((c) => c.corridor === tab);
                      if (firstMatch) setSelectedId(firstMatch.id);
                    }}
                    className={`relative min-h-[40px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                      active ? 'text-[#F9F8F5]' : 'text-[#575048] hover:text-[#141210]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="competitorCorridorPill"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 rounded-md bg-[#141210]"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              }
            )}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {filteredCompetitors.map((comp) => {
              const active = comp.id === selectedCompetitor.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedId(comp.id)}
                  className={`min-h-[44px] w-full rounded-xl border p-5 text-left transition-colors duration-150 ${
                    active
                      ? 'border-[#141210] bg-[#141210] text-[#F9F8F5]'
                      : 'border-[#141210]/12 bg-white text-[#141210] hover:border-[#7D5D28]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-xs font-medium ${active ? 'text-[#C8A46B]' : 'text-[#7D5D28]'}`}>
                        {comp.corridor}
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono tabular-nums">{comp.distanceLabel}</span>
                      </p>
                      <h3 className="mt-1 font-display text-xl font-semibold">{comp.name}</h3>
                    </div>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#C8A46B]' : 'text-[#141210]/40'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      active ? 'text-[#F9F8F5]/75' : 'text-[#575048]'
                    }`}
                  >
                    {comp.primaryFocus}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#141210]/12 bg-white p-6 sm:p-9 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCompetitor.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#141210]/10 pb-6">
                  <div>
                    <p className="text-xs font-medium text-[#7D5D28]">
                      {selectedCompetitor.locationDetail}
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      {selectedCompetitor.onlinePresence}
                    </p>
                    <h3 className="mt-1.5 font-display text-3xl font-semibold text-[#141210]">
                      Beating {selectedCompetitor.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C1D24]">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    {selectedCompetitor.distanceLabel}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#575048] uppercase">
                      Observed Competitor Scope
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#141210]/85">
                      {selectedCompetitor.services.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#5C1D24] uppercase">
                      Structural Weakness / Gap
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#141210]/85">
                      {selectedCompetitor.weaknessGap}
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-[#141210]/10 pt-6">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#7D5D28]" aria-hidden="true" />
                    <h4 className="text-sm font-semibold text-[#141210]">
                      How Nissi Events Wins This Matchup
                    </h4>
                  </div>

                  <ol className="mt-4 space-y-3">
                    {selectedCompetitor.howNissiBeatsThem.map((point, index) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[#141210]/85"
                      >
                        <span className="mt-0.5 font-mono text-xs font-medium text-[#7D5D28] tabular-nums">
                          0{index + 1}.
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 rounded-lg border border-[#141210]/10 bg-[#F9F8F5] p-4">
                    <p className="text-xs font-semibold text-[#141210]">Immediate Tactical Move</p>
                    <p className="mt-1 text-sm text-[#575048]">
                      {selectedCompetitor.recommendedAction}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8 lg:col-span-7">
            <h3 className="font-display text-2xl font-semibold text-[#141210]">
              Corridor Capability Comparison
            </h3>
            <p className="mt-1 text-xs text-[#575048]">
              Comparing Nissi Events (Fesu) against local Iwo bakers and Osogbo decor agencies.
            </p>
            <div className="-mx-1 mt-5 overflow-x-auto px-1">
              <table className="w-full min-w-[480px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#141210]/12 text-[#575048]">
                    <th className="py-3 pr-4 font-semibold">Capability</th>
                    <th className="py-3 px-3 font-semibold text-[#141210]">Nissi Events</th>
                    <th className="py-3 px-3 font-semibold">Iwo Cake-Only Studios</th>
                    <th className="py-3 pl-3 font-semibold">Osogbo Decor Firms</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141210]/8 text-[#141210]/85">
                  <tr>
                    <td className="py-3 pr-4 font-medium">Custom Wedding &amp; Party Cakes</td>
                    <td className="py-3 px-3 font-semibold text-[#141210]">In-House Studio</td>
                    <td className="py-3 px-3">In-House</td>
                    <td className="py-3 pl-3 text-[#575048]">Outsourced</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">Interior &amp; Hall Venue Decor</td>
                    <td className="py-3 px-3 font-semibold text-[#141210]">In-House Studio</td>
                    <td className="py-3 px-3 text-[#575048]">Not Offered</td>
                    <td className="py-3 pl-3">In-House</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">Iwo / Fesu Zero-Haulage Proximity</td>
                    <td className="py-3 px-3 font-semibold text-[#141210]">Km 3, Dee Royal Hub</td>
                    <td className="py-3 px-3">Local</td>
                    <td className="py-3 pl-3 text-[#575048]">~38 km Travel Fee</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">Direct Web Portfolio &amp; Booking</td>
                    <td className="py-3 px-3 font-semibold text-[#141210]">Live Reservation Hub</td>
                    <td className="py-3 px-3 text-[#575048]">Jiji / Directory Only</td>
                    <td className="py-3 pl-3 text-[#575048]">Directory Listings</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-xl border border-[#141210]/12 bg-white p-5 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-semibold text-[#141210]">
                90-Day Online Dominance Plan
              </h3>
              <span className="font-mono text-xs font-medium text-[#7D5D28] tabular-nums">
                {completedChecklist.length}/{GROWTH_CHECKLIST_ITEMS.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#575048]">
              Built for Nissi Events&apos; transition from directory listings to full local market
              capture.
            </p>
            <div className="mt-5 space-y-3">
              {GROWTH_CHECKLIST_ITEMS.map((item) => {
                const checked = completedChecklist.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    className="flex min-h-[44px] w-full items-start gap-3 rounded-lg border border-[#141210]/10 bg-[#F9F8F5] p-3.5 text-left transition-colors duration-150 hover:border-[#7D5D28]"
                  >
                    {checked ? (
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#7D5D28]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#141210]/40"
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <p
                        className={`text-xs font-semibold ${
                          checked ? 'text-[#141210] line-through opacity-75' : 'text-[#141210]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#575048]">{item.impact}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
