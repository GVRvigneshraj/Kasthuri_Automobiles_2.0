import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onQuoteClick: () => void;
  scrollBarRef: React.RefObject<HTMLDivElement | null>;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Brands', href: '#brands' },
  { label: 'Wholesale', href: '#wholesale' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onQuoteClick, scrollBarRef }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="glass-nav fixed top-0 left-0 right-0 z-40">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          Kasthuri Automobiles
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-slate-950 dark:hover:text-white after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#2563EB] dark:after:bg-[#60A5FA] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onQuoteClick}
            className="hidden md:inline-flex glass-button-primary items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            Wholesale Quote
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-900/12 bg-slate-900/5 text-slate-900 transition-colors hover:bg-slate-900/10 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-Dive Progress Hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-slate-900/5 dark:bg-white/5 overflow-hidden"
      >
        <div
          ref={scrollBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#1D4ED8] via-[#3B82F6] to-[#60A5FA]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-900/10 bg-white/98 px-6 pb-6 pt-4 dark:border-white/10 dark:bg-[#090C12]/98">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border-b border-slate-900/6 text-base font-medium text-slate-700 hover:text-slate-950 dark:border-white/5 dark:text-slate-200 dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onQuoteClick();
            }}
            className="glass-button-primary mt-5 flex min-h-[46px] w-full items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-white"
          >
            Request Wholesale Quote
          </button>
        </div>
      )}
    </header>
  );
}
