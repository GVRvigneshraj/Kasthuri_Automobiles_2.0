import { BRAND_PARTNERS, type BrandPartner } from '../data/catalog';

function BrandWordmark({ partner }: { partner: BrandPartner }) {
  const styleClass =
    partner.markStyle === 'wide'
      ? 'tracking-[0.22em] font-semibold text-base sm:text-lg'
      : partner.markStyle === 'italic'
        ? 'italic font-bold tracking-[0.14em] text-lg sm:text-xl'
        : partner.markStyle === 'serif'
          ? 'font-medium tracking-[0.04em] text-xl sm:text-2xl'
          : partner.markStyle === 'geometric'
            ? 'font-semibold tracking-[-0.02em] text-xl sm:text-2xl'
            : 'font-bold tracking-[0.12em] text-base sm:text-lg';

  return (
    <div className="dive-stagger-item group flex flex-col items-start justify-between gap-4 border-t border-slate-900/12 pt-6 pb-2 transition-colors duration-300 hover:border-[#1D4ED8]/70 dark:border-white/10 dark:hover:border-[#60A5FA]/70">
      <div className="flex w-full items-center justify-between gap-3">
        <span
          className={`font-display whitespace-nowrap text-slate-900 transition-colors duration-200 group-hover:text-[#1D4ED8] dark:text-slate-100 dark:group-hover:text-[#60A5FA] ${styleClass}`}
        >
          {partner.name}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-slate-400 transition-transform duration-300 group-hover:rotate-45 group-hover:text-[#1D4ED8] dark:text-slate-500 dark:group-hover:text-[#60A5FA]"
        >
          <rect x="2" y="8" width="14" height="2" rx="1" fill="currentColor" opacity="0.45" />
          <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1" opacity="0.45" />
        </svg>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        {partner.category} · {partner.division}
      </p>
    </div>
  );
}

export function BrandsSection() {
  return (
    <section
      id="brands"
      aria-labelledby="brands-heading"
      className="dive-stage relative bg-[#F4F6FA] py-24 lg:py-28 dark:bg-[#07090D]"
    >
      <div className="hairline-divider absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="dive-card flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="mb-3 text-xs font-semibold tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
              Partner Brands
            </p>
            <h2
              id="brands-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
            >
              Authorized stock across globally trusted automotive marques.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Consistent availability in passenger, SUV, EV-ready, and commercial specifications
            with direct warranty registration support.
          </p>
        </div>

        <div className="dive-stagger-grid mt-14 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {BRAND_PARTNERS.map((partner) => (
            <BrandWordmark key={partner.id} partner={partner} />
          ))}
        </div>
      </div>
    </section>
  );
}

