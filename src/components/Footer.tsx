import { COMPANY_CONTACT } from '../data/catalog';

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Brands', href: '#brands' },
  { label: 'Wholesale Solutions', href: '#wholesale' },
  { label: 'Contact', href: '#contact' },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-slate-900/10 bg-[#EEF2F7] pt-14 pb-0 dark:border-white/10 dark:bg-[#06080B]">
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-12 md:gap-10">
          <div className="sm:col-span-2 md:col-span-5">
            <a
              href="#home"
              className="font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white"
            >
              Kasthuri Automobiles
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Enterprise wholesale supplier of radial tyres, start-stop automotive batteries,
              and OEM-grade vehicle accessories.
            </p>
          </div>

          <div className="sm:col-span-1 md:col-span-3">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Navigation</p>
            <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600 sm:grid-cols-1 dark:text-slate-400">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#1D4ED8] dark:hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-1 md:col-span-4">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Hub Address</p>
            <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {COMPANY_CONTACT.addressLine1}
              <br />
              {COMPANY_CONTACT.addressLine2}
            </p>
            <p className="mt-3 font-mono text-xs text-slate-800 tabular-nums dark:text-slate-300">
              {COMPANY_CONTACT.phoneDisplay}
              <br className="sm:hidden" />
              <span className="hidden sm:inline"> · </span>
              <span className="whitespace-nowrap">{COMPANY_CONTACT.email}</span>
            </p>
            <p className="mt-1.5 text-xs text-slate-500">{COMPANY_CONTACT.hours}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2.5 border-t border-slate-900/10 py-6 text-xs text-slate-500 sm:flex-row sm:items-center dark:border-white/8">
          <p>© {new Date().getFullYear()} Kasthuri Automobiles. All rights reserved.</p>
          <p>GST-Registered Wholesale Automotive Distributor</p>
        </div>
      </div>

      {/* End-of-screen monumental half-hidden brand watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mt-1 select-none overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 88%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 88%)',
        }}
      >
        <div className="mx-auto max-w-[1600px] px-2 text-center sm:px-4">
          <p
            className="font-display font-bold uppercase tracking-[-0.03em] leading-[0.7] whitespace-nowrap text-slate-950/[0.075] dark:text-white/[0.07] translate-y-[40%]"
            style={{ fontSize: 'clamp(2.35rem, 11.4vw, 10.5rem)' }}
          >
            Kasthuri Auto
          </p>
        </div>
        <div className="h-[clamp(0.9rem,2.6vw,2.4rem)] w-full" />
      </div>
    </footer>
  );
}


