import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { COMPANY_CONTACT, type ProductItem } from '../data/catalog';
import {
  buildWhatsAppUrl,
  calculateBulkEstimate,
  formatInr,
} from '../utils/catalogLogic';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToEnquiry: (product: ProductItem, estimatedQty: number) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToEnquiry,
}: ProductModalProps) {
  const [qty, setQty] = useState(25);

  useEffect(() => {
    if (product) {
      setQty(Math.max(product.moq, 25));
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const estimate = calculateBulkEstimate(product.unitPriceInr, qty);
  const waUrl = buildWhatsAppUrl(COMPANY_CONTACT.whatsappNumber, {
    productRef: `${product.name} (${product.sku})`,
    category: product.category,
    quantity: String(qty),
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-surface-strong relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product specifications"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-900/15 bg-white/90 text-slate-700 transition-colors hover:text-slate-950 dark:border-white/15 dark:bg-[#090C12]/80 dark:text-slate-300 dark:hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/3] w-full md:aspect-auto md:min-h-[380px]">
            <ProductVisual
              src={product.imageUrl}
              alt={product.imageAlt}
              crop={product.imageCrop}
              fallbackTitle={product.name}
            />
          </div>

          <div className="flex flex-col p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{product.sku}</span>
            </div>
            <h3
              id="product-modal-title"
              className="mt-2 font-display text-2xl font-semibold text-slate-950 dark:text-white"
            >
              {product.name}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              {product.availability}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {product.description}
            </p>

            <dl className="mt-5 divide-y divide-slate-900/10 border-y border-slate-900/10 text-xs dark:divide-white/8 dark:border-white/8">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                  <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-slate-500 dark:text-slate-400">Warranty</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {product.warranty}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl border border-slate-900/10 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="modal-qty-slider"
                  className="font-medium text-slate-800 dark:text-slate-200"
                >
                  Order Volume Estimate
                </label>
                <span className="font-mono text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
                  {qty} units · {estimate.tierName}
                </span>
              </div>
              <input
                id="modal-qty-slider"
                type="range"
                min={product.moq}
                max={300}
                step={1}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="mt-3 w-full accent-[#2563EB] cursor-pointer"
              />
              <div className="mt-3 flex items-baseline justify-between">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Net Est. Unit</p>
                  <p className="font-mono text-sm font-semibold text-slate-950 dark:text-white tabular-nums">
                    {formatInr(estimate.unitPriceAfterDiscount)}
                    {estimate.discountPercent > 0 && (
                      <span className="ml-2 text-[11px] font-normal text-emerald-600 dark:text-emerald-400">
                        -{estimate.discountPercent}% slab
                      </span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Est. Subtotal</p>
                  <p className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                    {formatInr(estimate.subtotal)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onAddToEnquiry(product, qty)}
                className="glass-button-primary flex min-h-[44px] flex-1 items-center justify-center rounded-lg px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
              >
                Add to Enquiry Form
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <MessageCircle
                  className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
