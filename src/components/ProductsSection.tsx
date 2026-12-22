import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  type ProductCategory,
  type ProductItem,
} from '../data/catalog';
import { filterProducts, formatInr } from '../utils/catalogLogic';
import { ProductVisual } from './ProductVisual';

interface ProductsSectionProps {
  onSelectProduct: (product: ProductItem) => void;
  onEnquireProduct: (product: ProductItem) => void;
}

const CATEGORY_TABS: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: 'All Products' },
  { id: 'tyres', label: 'Tyres' },
  { id: 'batteries', label: 'Batteries' },
  { id: 'accessories', label: 'Accessories' },
];

export function ProductsSection({
  onSelectProduct,
  onEnquireProduct,
}: ProductsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(
    () => filterProducts(CATALOG_PRODUCTS, activeCategory, searchQuery),
    [activeCategory, searchQuery],
  );

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="dive-stage relative bg-white dark:bg-[#090C12] py-24 lg:py-32"
    >
      <div className="hairline-divider absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* Header & Filter Controls */}
        <div className="dive-card flex flex-col justify-between gap-6 lg:flex-row lg:items-end lg:gap-8">
          <div className="max-w-xl">
            <p className="mb-3 text-xs font-medium tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
              Wholesale Catalog
            </p>
            <h2
              id="products-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl"
            >
              Precision-engineered stock ready for pallet or mixed dispatch.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-row sm:items-center">
            <label className="relative flex items-center">
              <span className="sr-only">Search catalog by SKU, brand, or size</span>
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU, brand, size..."
                className="min-h-[42px] w-full rounded-lg border border-slate-900/12 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none dark:border-white/12 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-400 dark:focus:border-[#3B82F6] sm:w-56"
              />
            </label>

            <div
              role="tablist"
              aria-label="Filter products by category"
              className="grid grid-cols-2 gap-1 rounded-lg border border-slate-900/10 bg-slate-100 p-1 sm:flex sm:items-center dark:border-white/10 dark:bg-[#07090D]/80"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-center text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer sm:min-h-[34px] ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Result Count Metadata */}
        <div className="mt-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p className="tabular-nums">
            Showing {filteredProducts.length} of {CATALOG_PRODUCTS.length} wholesale SKUs
          </p>
          <p className="hidden sm:block">Prices shown are indicative ex-hub dealer rates</p>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-900/10 bg-slate-50 px-6 py-16 text-center dark:border-white/10 dark:bg-white/[0.02]">
            <SlidersHorizontal className="mx-auto mb-3 h-6 w-6 text-slate-400" aria-hidden="true" />
            <p className="text-base font-medium text-slate-900 dark:text-white">
              No products matched your filter
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Try clearing your search or switching back to All Products.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="glass-button-secondary mt-5 rounded-lg px-5 py-2.5 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="dive-stagger-grid mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="dive-stagger-item group glass-surface flex h-full flex-col overflow-hidden rounded-2xl hover:-translate-y-1 hover:border-[#2563EB]/35 dark:hover:border-white/25"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-900/8 dark:border-white/8">
                  <ProductVisual
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    crop={product.imageCrop}
                    fallbackTitle={product.name}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/50 to-transparent"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{product.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{product.sku}</span>
                  </div>

                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-950 dark:text-white">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {product.shortTagline}
                  </p>

                  <div className="mt-4 flex flex-col gap-1.5 border-t border-slate-900/8 pt-3.5 text-xs dark:border-white/8">
                    {product.specs.slice(0, 2).map((spec) => (
                      <div key={spec.label} className="flex items-baseline justify-between gap-3">
                        <span className="text-slate-500 dark:text-slate-400">{spec.label}</span>
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-200 tabular-nums text-right">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Wholesale MOQ</span>
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-200 tabular-nums">
                        {product.moq} units
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto pt-5">
                    <div className="mb-3.5 flex items-baseline justify-between border-t border-slate-900/8 pt-3.5 dark:border-white/8">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Indicative Unit
                      </span>
                      <span className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                        {formatInr(product.unitPriceInr)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEnquireProduct(product)}
                        className="glass-button-primary flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                      >
                        Request Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        aria-label={`View specifications for ${product.name}`}
                        className="glass-button-secondary inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Specs
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
