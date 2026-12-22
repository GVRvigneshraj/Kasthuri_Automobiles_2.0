import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Moon,
  Rotate3d,
  Sun,
} from 'lucide-react';
import { ShowroomCanvas } from './ShowroomCanvas';
import type { ShowroomTheme } from '../three/buildShowroomScene';
import type { ShowroomViewPreset } from '../utils/catalogLogic';

interface HeroSectionProps {
  activePreset: ShowroomViewPreset;
  onPresetChange: (preset: ShowroomViewPreset) => void;
  theme: ShowroomTheme;
  onThemeChange: (theme: ShowroomTheme) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  onWholesaleEnquiry: () => void;
}

const PRESET_OPTIONS: Array<{ id: ShowroomViewPreset; label: string }> = [
  { id: 'showroom', label: 'Showroom' },
  { id: 'tyre', label: 'Tyre & Brake' },
  { id: 'battery', label: 'AGM Battery' },
  { id: 'exploded', label: 'Exploded View' },
];

export function HeroSection({
  activePreset,
  onPresetChange,
  theme,
  onThemeChange,
  scrollProgressRef,
  onWholesaleEnquiry,
}: HeroSectionProps) {
  const [dockExpanded, setDockExpanded] = useState(true);

  return (
    <section
      id="home"
      aria-label="Kasthuri Automobiles 3D Showroom"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-[#EEF2F7] dark:bg-[#07090D] pt-16"
    >
      {/* Full-Viewport Interactive Three.js Showroom Canvas */}
      <div className="absolute inset-0 z-0">
        <ShowroomCanvas
          activePreset={activePreset}
          theme={theme}
          scrollProgressRef={scrollProgressRef}
        />
        {/* Theme-aware studio contrast scrims for crisp readable typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#EEF2F7]/92 via-[#EEF2F7]/35 to-transparent dark:from-[#07090D]/90 dark:via-[#07090D]/35 dark:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#F4F6FA] via-[#EEF2F7]/65 to-transparent dark:from-[#07090D] dark:via-[#07090D]/60 dark:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[54%] bg-gradient-to-r from-[#EEF2F7]/95 via-[#EEF2F7]/75 to-transparent dark:from-[#07090D]/95 dark:via-[#07090D]/74 dark:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#EEF2F7]/82 dark:bg-[#07090D]/80 md:hidden"
        />
      </div>

      {/* Left-Aligned Enterprise Headline & Actions (right 55% stays open for the 3D showcase) */}
      <div className="pointer-events-none relative z-10 mx-auto grid w-full max-w-[1280px] flex-1 grid-cols-1 items-center px-4 py-10 sm:px-6 md:grid-cols-12 md:py-12 lg:px-10">
        <div className="hero-stagger pointer-events-auto max-w-xl md:col-span-6 lg:col-span-5">
          <p className="mb-3.5 text-xs font-medium tracking-wide text-slate-700 dark:text-slate-300">
            Tyres · Batteries · Vehicle Accessories · Light &amp; Dark Studio
          </p>
          <h1
            className="hero-headline font-display font-semibold tracking-tight leading-[1.05] text-slate-950 dark:text-white"
            style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.85rem)' }}
          >
            <span className="metallic-text">Everything Your Vehicle Needs.</span>{' '}
            <span className="text-[#1D4ED8] dark:text-[#60A5FA]">All in One Place.</span>
          </h1>
          <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-slate-800 sm:mt-5 sm:text-[15px] dark:text-slate-200">
            Authorized wholesale supply for dealerships, multi-brand service bays, and
            commercial fleets across South India — backed by verified stock, 24–48h dispatch,
            and interactive 3D product views in Light or Dark studio lighting.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
            <button
              type="button"
              onClick={onWholesaleEnquiry}
              className="glass-button-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-6 sm:text-sm"
            >
              Wholesale Enquiries
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <a
              href="#products"
              className="glass-button-secondary inline-flex min-h-[46px] items-center justify-center rounded-lg px-4 py-3 text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:px-6 sm:text-sm"
            >
              Explore Products
            </a>
          </div>

          <p className="mt-5 text-xs text-slate-600 sm:mt-6 dark:text-slate-400">
            Scroll down to dive smoothly through the 3D wheel assembly &amp; wholesale catalog
          </p>
        </div>
      </div>

      {/* Collapsible Bottom 3D Showroom Control Dock + Integrated Light / Dark Theme Switch */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-center justify-end px-4 pb-5 sm:px-6 sm:pb-6 lg:px-10">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          aria-expanded={dockExpanded}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-900/12 bg-white/92 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 transition-colors hover:text-slate-950 dark:border-white/15 dark:bg-[#0B0F16]/90 dark:text-slate-300 dark:hover:text-white cursor-pointer"
        >
          <Rotate3d className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
          <span>{dockExpanded ? 'Hide Showroom Controls' : 'Show Showroom Controls'}</span>
          {dockExpanded ? (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {dockExpanded && (
          <div className="glass-surface-strong flex w-full max-w-sm flex-col gap-2 rounded-xl p-1.5 sm:w-auto sm:max-w-full sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-1.5">
            {/* 3D Camera View Presets */}
            <div
              role="tablist"
              aria-label="3D showroom camera views"
              className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center"
            >
              {PRESET_OPTIONS.map((preset) => {
                const active = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onPresetChange(preset.id)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                        : 'text-slate-700 hover:bg-slate-900/6 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div
              aria-hidden="true"
              className="hidden h-6 w-px bg-slate-900/12 dark:bg-white/12 sm:block"
            />

            {/* Integrated Light / Dark Theme Studio Switcher */}
            <div
              role="group"
              aria-label="Display theme mode"
              className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900/[0.05] p-1 dark:bg-white/[0.05] sm:flex sm:items-center"
            >
              <button
                type="button"
                aria-pressed={theme === 'light'}
                onClick={() => onThemeChange('light')}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                Light Theme
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                onClick={() => onThemeChange('dark')}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#1E293B] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                Dark Theme
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
