import { ArrowRight, Check } from 'lucide-react';
import {
  GENERATED_IMAGES,
  WHOLESALE_TIERS,
  type WholesaleTier,
} from '../data/catalog';

interface WholesaleSectionProps {
  onSelectTier: (tier: WholesaleTier) => void;
}

export function WholesaleSection({ onSelectTier }: WholesaleSectionProps) {
  return (
    <section
      id="wholesale"
      aria-labelledby="wholesale-heading"
      className="dive-stage relative overflow-hidden bg-white py-24 lg:py-32 dark:bg-[#090C12]"
    >
      <div className="hairline-divider absolute inset-x-0 top-0" aria-hidden="true" />

      {/* Atmospheric Showroom Backdrop with theme-aware contrast scrim covering center signage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-16 dark:opacity-34"
      >
        <img
          src={GENERATED_IMAGES.showroomWarehouse}
          alt=""
          referrerPolicy="no-referrer"
          className="parallax-media h-full w-full scale-110 object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/82 to-white dark:from-[#090C12] dark:via-[#090C12]/76 dark:to-[#090C12]" />
        <div className="absolute inset-0 bg-gradient-to-r from-white/88 via-white/94 to-white/88 dark:from-[#090C12]/80 dark:via-[#090C12]/90 dark:to-[#090C12]/80" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="dive-card flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
              Wholesale Solutions
            </p>
            <h2
              id="wholesale-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
            >
              Structured dealer partnerships designed for recurring margin and stock certainty.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Select a supply slab matching your monthly bay throughput and request customized
            distributor pricing directly from our Coimbatore desk.
          </p>
        </div>

        {/* 3-Column Dealer Tier Architecture */}
        <div className="dive-stagger-grid mt-14 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {WHOLESALE_TIERS.map((tier, idx) => {
            const isHighlighted = idx === 1;
            return (
              <div
                key={tier.id}
                className={`dive-stagger-item flex h-full flex-col rounded-2xl p-7 transition-transform duration-300 hover:-translate-y-1.5 ${
                  isHighlighted
                    ? 'glass-surface-strong ring-1 ring-[#2563EB]/30 dark:ring-[#3B82F6]/45'
                    : 'glass-surface'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                    {tier.name}
                  </h3>
                  <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums dark:text-[#60A5FA]">
                    Up to {tier.discountPercent}% off
                  </span>
                </div>

                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {tier.volumeLabel}
                </p>

                <dl className="mt-6 space-y-2.5 border-y border-slate-900/10 py-4 text-xs dark:border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Dispatch SLA</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {tier.dispatchSla}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400">Credit Window</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {tier.creditTerms}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-5 flex-1 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {tier.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectTier(tier)}
                  className={`mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold cursor-pointer ${
                    isHighlighted
                      ? 'glass-button-primary text-white'
                      : 'glass-button-secondary text-slate-900 dark:text-slate-100'
                  }`}
                >
                  Apply for {tier.name}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

