import { WHY_CHOOSE_ITEMS } from '../data/catalog';

export function WhyChooseUsSection() {
  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      className="dive-stage relative bg-[#F4F6FA] py-24 lg:py-32 dark:bg-[#07090D]"
    >
      <div className="hairline-divider absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="dive-card max-w-2xl">
          <p className="mb-3 text-xs font-semibold tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
            Why Choose Kasthuri
          </p>
          <h2
            id="why-us-heading"
            className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
          >
            Four operational standards behind every shipment we release.
          </h2>
        </div>

        <div className="dive-stagger-grid mt-14 grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
          {WHY_CHOOSE_ITEMS.map((item) => (
            <div
              key={item.index}
              className="dive-stagger-item flex flex-col border-t border-slate-900/12 pt-7 transition-colors duration-300 hover:border-[#1D4ED8]/60 dark:border-white/12 dark:hover:border-[#60A5FA]/60"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums dark:text-[#60A5FA]">
                  {item.index}
                </span>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                  {item.title}
                </h3>
              </div>
              <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                {item.body}
              </p>
              <p className="mt-4 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {item.proof}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

