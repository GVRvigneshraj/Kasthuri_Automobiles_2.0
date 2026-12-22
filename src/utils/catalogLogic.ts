import type { ProductCategory, ProductItem } from '../data/catalog';

export interface EnquiryFormInput {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  quantity: string;
  productRef: string;
  message: string;
}

export interface EnquiryValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof EnquiryFormInput, string>>;
}

export type ShowroomViewPreset = 'showroom' | 'tyre' | 'battery' | 'exploded';

export interface ShowroomCameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  explodeFactor: number;
  turntableYaw: number;
}

export function filterProducts(
  products: ProductItem[],
  category: ProductCategory,
  searchQuery: string,
): ProductItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return products.filter((item) => {
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;
    const haystack = [
      item.name,
      item.brand,
      item.sku,
      item.shortTagline,
      item.category,
      ...item.specs.map((s) => `${s.label} ${s.value}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function getTierDiscountForQuantity(quantity: number): {
  tierName: string;
  discountPercent: number;
} {
  if (!Number.isFinite(quantity) || quantity < 25) {
    return { tierName: 'Standard Wholesale', discountPercent: 0 };
  }
  if (quantity < 75) {
    return { tierName: 'Silver Dealer', discountPercent: 8 };
  }
  if (quantity < 250) {
    return { tierName: 'Gold Partner', discountPercent: 14 };
  }
  return { tierName: 'Enterprise Fleet', discountPercent: 20 };
}

export function calculateBulkEstimate(
  unitPriceInr: number,
  quantity: number,
  overrideDiscountPercent?: number,
): {
  unitPriceAfterDiscount: number;
  subtotal: number;
  discountPercent: number;
  tierName: string;
  savings: number;
} {
  const safePrice = Math.max(0, Number.isFinite(unitPriceInr) ? unitPriceInr : 0);
  const safeQty = Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1));
  const resolvedTier = getTierDiscountForQuantity(safeQty);
  const discountPercent =
    overrideDiscountPercent !== undefined
      ? Math.min(40, Math.max(0, overrideDiscountPercent))
      : resolvedTier.discountPercent;

  const gross = safePrice * safeQty;
  const savings = Math.round(gross * (discountPercent / 100));
  const subtotal = gross - savings;
  const unitPriceAfterDiscount = Math.round(subtotal / safeQty);

  return {
    unitPriceAfterDiscount,
    subtotal,
    discountPercent,
    tierName: resolvedTier.tierName,
    savings,
  };
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function validateEnquiryForm(input: EnquiryFormInput): EnquiryValidationResult {
  const errors: Partial<Record<keyof EnquiryFormInput, string>> = {};

  if (!input.contactName.trim() || input.contactName.trim().length < 2) {
    errors.contactName = 'Enter the contact person name.';
  }

  if (!input.businessName.trim() || input.businessName.trim().length < 2) {
    errors.businessName = 'Enter your dealership or company name.';
  }

  const email = input.email.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!emailOk) {
    errors.email = 'Enter a valid business email address.';
  }

  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    errors.phone = 'Enter a valid 10–15 digit phone or WhatsApp number.';
  }

  const qtyNum = Number(input.quantity);
  if (!input.quantity.trim() || !Number.isFinite(qtyNum) || qtyNum < 1) {
    errors.quantity = 'Enter an estimated unit quantity (at least 1).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  payload: {
    contactName?: string;
    businessName?: string;
    productRef?: string;
    category?: string;
    quantity?: string;
    message?: string;
  },
): string {
  const cleanNumber = whatsappNumber.replace(/\D/g, '');
  const lines = [
    'Hello Kasthuri Automobiles,',
    payload.productRef
      ? `I would like wholesale pricing for: ${payload.productRef}.`
      : 'I would like to discuss a wholesale automotive enquiry.',
  ];
  if (payload.category && payload.category !== 'All Categories') {
    lines.push(`Category: ${payload.category}`);
  }
  if (payload.quantity) {
    lines.push(`Estimated Qty: ${payload.quantity} units`);
  }
  if (payload.businessName) {
    lines.push(`Business: ${payload.businessName}`);
  }
  if (payload.contactName) {
    lines.push(`Contact: ${payload.contactName}`);
  }
  if (payload.message) {
    lines.push(`Notes: ${payload.message}`);
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function generateEnquiryReference(timestampMs: number): string {
  const date = new Date(timestampMs);
  const yy = String(date.getUTCFullYear()).slice(-2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const tail = String(Math.abs(Math.floor(timestampMs)) % 9000 + 1000);
  return `KA-${yy}${mm}${dd}-${tail}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Pure scroll + preset camera choreography calculator for the Three.js showroom.
 * Keeps camera math deterministic and decoupled from the WebGL component.
 */
export function computeShowroomCameraState(
  scrollProgress: number,
  activePreset: ShowroomViewPreset,
): ShowroomCameraTarget {
  const s = Math.min(1, Math.max(0, Number.isFinite(scrollProgress) ? scrollProgress : 0));
  // Smooth ease-in-out curve for cinematic scroll dive
  const dive = s * s * (3 - 2 * s);

  if (activePreset === 'tyre') {
    return {
      position: [1.55 + dive * 0.65, 1.52 - dive * 0.14, 4.15 - dive * 0.5],
      lookAt: [-1.18, 1.12, 0.1],
      explodeFactor: lerp(0.18, 0.52, dive),
      turntableYaw: 0.22 + dive * 0.62,
    };
  }

  if (activePreset === 'battery') {
    return {
      position: [3.35 - dive * 0.4, 1.88 - dive * 0.12, 3.75 - dive * 0.42],
      lookAt: [1.42, 0.72, 0.35],
      explodeFactor: 0.03,
      turntableYaw: -0.28 + dive * 0.42,
    };
  }

  if (activePreset === 'exploded') {
    return {
      position: [2.05 + dive * 0.45, 1.92 - dive * 0.18, 5.2 - dive * 0.55],
      lookAt: [-1.1, 1.12, 0.28],
      explodeFactor: 1.0,
      turntableYaw: 0.64 + dive * 0.48,
    };
  }

  // Default 'showroom' preset frames the full realistic ensemble cleanly right of the hero copy,
  // then smoothly dives in & orbits toward the forged wheel assembly as the user scrolls down.
  return {
    position: [
      lerp(-0.12, 1.95, dive),
      lerp(2.08, 1.58, dive),
      lerp(8.45, 4.65, dive),
    ],
    lookAt: [
      lerp(-1.12, -0.58, dive),
      lerp(1.06, 1.02, dive),
      lerp(0.0, 0.12, dive),
    ],
    explodeFactor: lerp(0.0, 0.72, Math.min(1, dive * 1.25)),
    turntableYaw: lerp(-0.18, 0.78, dive),
  };
}
