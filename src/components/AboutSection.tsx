import { COMPANY_METRICS, GENERATED_IMAGES } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="dive-stage relative bg-[#F4F6FA] dark:bg-[#07090D] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Story Column */}
          <div className="dive-card flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="mb-3 text-xs font-medium tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
                About Kasthuri Automobiles
              </p>
              <h2
                id="about-heading"
                className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl"
              >
                Built for dealers who demand authentic stock without delay.
              </h2>
              <p className="mt-6 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                Founded on Coimbatore’s Peelamedu industrial corridor, Kasthuri Automobiles
                has grown from a regional tyre depot into a multi-category wholesale supply
                partner serving independent showrooms, OEM workshops, and commercial fleets.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                Every pallet entering our climate-managed warehouse is inspected for DOT
                manufacturing week freshness, battery open-circuit voltage, and tamper-free
                factory seals — so your business delivers total confidence on every fitment.
              </p>
            </div>

            <div className="mt-10 border-t border-slate-900/10 pt-6 dark:border-white/10">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ISO-aligned storage · GST-registered B2B invoicing · Authorized distributor desk
              </p>
            </div>
          </div>

          {/* Architectural Hub Photograph with Scroll-Parallax Dive */}
          <div className="dive-media lg:col-span-7">
            <div className="glass-surface relative aspect-[16/10] w-full overflow-hidden rounded-2xl lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <div className="parallax-media h-[112%] w-full -mt-[6%]">
                <ProductVisual
                  src={GENERATED_IMAGES.fleetBay}
                  alt="Kasthuri Automobiles wholesale tyre racks and dealer partner bay at twilight"
                  fallbackTitle="Kasthuri Distribution Hub"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/82 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-baseline justify-between gap-2 sm:bottom-5 sm:left-6 sm:right-6">
                <p className="text-xs font-medium text-white sm:text-sm">
                  Coimbatore Flagship Distribution Hub
                </p>
                <p className="font-mono text-[11px] text-slate-200 tabular-nums sm:text-xs">
                  42,000 sq ft · Climate-Managed Racking
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Quantitative Trust Grid */}
        <div className="dive-card mt-12 grid grid-cols-2 gap-4 border-t border-slate-900/10 pt-8 sm:mt-14 sm:gap-8 sm:pt-10 dark:border-white/10 lg:grid-cols-4">
          {COMPANY_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-slate-900/8 bg-white/60 p-4 sm:border-0 sm:bg-transparent sm:p-0 dark:border-white/8 dark:bg-white/[0.02] dark:sm:bg-transparent"
            >
              <p className="font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white tabular-nums sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs text-slate-600 sm:mt-1.5 sm:text-sm dark:text-slate-400">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
