import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { COMPANY_CONTACT } from '../data/catalog';
import {
  buildWhatsAppUrl,
  generateEnquiryReference,
  validateEnquiryForm,
  type EnquiryFormInput,
} from '../utils/catalogLogic';

interface SubmittedRecord {
  reference: string;
  businessName: string;
  contactName: string;
  category: string;
  quantity: string;
  productRef: string;
  submittedAt: string;
}

interface ContactSectionProps {
  prefillProduct?: string;
  prefillCategory?: string;
  prefillQuantity?: string;
  prefillMessage?: string;
  prefillNonce: number;
}

const STORAGE_KEY = 'kasthuri_last_enquiry';

const INITIAL_FORM: EnquiryFormInput = {
  businessName: '',
  contactName: '',
  email: '',
  phone: '',
  category: 'Tyres',
  quantity: '25',
  productRef: '',
  message: '',
};

export function ContactSection({
  prefillProduct = '',
  prefillCategory = 'Tyres',
  prefillQuantity = '25',
  prefillMessage = '',
  prefillNonce,
}: ContactSectionProps) {
  const [form, setForm] = useState<EnquiryFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryFormInput, string>>>({});
  const [submitted, setSubmitted] = useState<SubmittedRecord | null>(null);
  const [lastSavedRef, setLastSavedRef] = useState<string | null>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SubmittedRecord;
      return parsed.reference || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (prefillNonce === 0) return;
    setSubmitted(null);
    setErrors({});
    setForm((prev) => ({
      ...prev,
      productRef: prefillProduct,
      category: prefillCategory || prev.category,
      quantity: prefillQuantity || prev.quantity,
      message: prefillMessage || prev.message,
    }));
  }, [prefillNonce, prefillProduct, prefillCategory, prefillQuantity, prefillMessage]);

  const updateField = <K extends keyof EnquiryFormInput>(
    field: K,
    value: EnquiryFormInput[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateEnquiryForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const record: SubmittedRecord = {
      reference: generateEnquiryReference(Date.now()),
      businessName: form.businessName.trim(),
      contactName: form.contactName.trim(),
      category: form.category,
      quantity: form.quantity.trim(),
      productRef: form.productRef.trim(),
      submittedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota errors
    }

    setLastSavedRef(record.reference);
    setSubmitted(record);
    setErrors({});
  };

  const whatsappQuickUrl = buildWhatsAppUrl(COMPANY_CONTACT.whatsappNumber, {
    contactName: form.contactName || undefined,
    businessName: form.businessName || undefined,
    productRef: form.productRef || undefined,
    category: form.category,
    quantity: form.quantity || undefined,
    message: form.message || undefined,
  });

  const inputClass =
    'min-h-[44px] w-full rounded-lg border border-slate-900/12 bg-slate-50/80 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#3B82F6] dark:focus:bg-white/[0.06]';

  const labelClass = 'mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300';
  const errorClass = 'mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400';

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="dive-stage relative bg-white py-24 lg:py-32 dark:bg-[#090C12]"
    >
      <div className="hairline-divider absolute inset-x-0 top-0" aria-hidden="true" />
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Contact Information Desk */}
          <div className="dive-card lg:col-span-5">
            <p className="mb-3 text-xs font-semibold tracking-wide text-[#1D4ED8] dark:text-[#60A5FA]">
              Contact & Dealer Desk
            </p>
            <h2
              id="contact-heading"
              className="font-display text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white"
            >
              Request today’s wholesale rate sheet or confirm stock.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              Our B2B supply coordinators respond within two business hours with batch dates,
              landed pricing, and regional transport schedules.
            </p>

            <div className="mt-10 space-y-6 border-t border-slate-900/10 pt-8 text-sm dark:border-white/10">
              <div className="flex items-start gap-3.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Wholesale Desk Phone</p>
                  <a
                    href={`tel:${COMPANY_CONTACT.phoneRaw}`}
                    className="mt-0.5 block font-mono font-medium text-slate-900 tabular-nums transition-colors hover:text-[#1D4ED8] dark:text-white dark:hover:text-[#60A5FA]"
                  >
                    {COMPANY_CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Direct Email</p>
                  <a
                    href={`mailto:${COMPANY_CONTACT.email}`}
                    className="mt-0.5 block font-medium text-slate-900 transition-colors hover:text-[#1D4ED8] dark:text-white dark:hover:text-[#60A5FA]"
                  >
                    {COMPANY_CONTACT.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Showroom & Dispatch Hub
                  </p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-200">
                    {COMPANY_CONTACT.addressLine1}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {COMPANY_CONTACT.addressLine2}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Operating Hours</p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-200">
                    {COMPANY_CONTACT.hours}
                  </p>
                </div>
              </div>
            </div>

            <a
              href={whatsappQuickUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-button-secondary mt-9 inline-flex min-h-[46px] items-center gap-2.5 rounded-lg px-5 py-3 text-sm font-semibold text-slate-900 dark:text-white"
            >
              <MessageCircle
                className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]"
                aria-hidden="true"
              />
              Chat on WhatsApp Business
            </a>

            {lastSavedRef && !submitted && (
              <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
                Recent enquiry reference on this device:{' '}
                <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-slate-200">
                  {lastSavedRef}
                </span>
              </p>
            )}
          </div>

          {/* Validated Wholesale Enquiry Form */}
          <div className="dive-card lg:col-span-7">
            <div className="glass-surface-strong rounded-2xl p-6 sm:p-8 lg:p-10">
              {submitted ? (
                <div className="py-8" data-testid="enquiry-confirmation">
                  <CheckCircle2
                    className="h-10 w-10 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                    Wholesale enquiry recorded
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Thank you, {submitted.contactName}. Our dealer desk has logged your request
                    for{' '}
                    <span className="font-medium text-slate-950 dark:text-white">
                      {submitted.businessName}
                    </span>
                    .
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-900/10 bg-slate-50/90 p-5 text-xs sm:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03]">
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Reference Number</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums dark:text-[#60A5FA]">
                        {submitted.reference}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Category & Volume</dt>
                      <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                        {submitted.category} · {submitted.quantity} units
                      </dd>
                    </div>
                    {submitted.productRef && (
                      <div className="sm:col-span-2">
                        <dt className="text-slate-500 dark:text-slate-400">
                          Selected Product / Slab
                        </dt>
                        <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                          {submitted.productRef}
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400">Date</dt>
                      <dd className="mt-1 text-slate-800 dark:text-slate-200">
                        {submitted.submittedAt}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={whatsappQuickUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-button-primary inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Send Reference on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setForm(INITIAL_FORM);
                      }}
                      className="glass-button-secondary inline-flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-xs font-semibold text-slate-900 cursor-pointer dark:text-slate-100"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-900/10 pb-4 dark:border-white/10">
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      Wholesale Enquiry Form
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Fields marked * are required
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-business" className={labelClass}>
                        Company / Dealership Name *
                      </label>
                      <input
                        id="enquiry-business"
                        type="text"
                        required
                        value={form.businessName}
                        onChange={(e) => updateField('businessName', e.target.value)}
                        placeholder="e.g. Sri Murugan Tyre House"
                        aria-invalid={Boolean(errors.businessName)}
                        className={inputClass}
                      />
                      {errors.businessName && (
                        <p className={errorClass} role="alert">
                          {errors.businessName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enquiry-contact" className={labelClass}>
                        Contact Person *
                      </label>
                      <input
                        id="enquiry-contact"
                        type="text"
                        required
                        value={form.contactName}
                        onChange={(e) => updateField('contactName', e.target.value)}
                        placeholder="Full name"
                        aria-invalid={Boolean(errors.contactName)}
                        className={inputClass}
                      />
                      {errors.contactName && (
                        <p className={errorClass} role="alert">
                          {errors.contactName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-email" className={labelClass}>
                        Business Email *
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="name@dealership.com"
                        aria-invalid={Boolean(errors.email)}
                        className={inputClass}
                      />
                      {errors.email && (
                        <p className={errorClass} role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enquiry-phone" className={labelClass}>
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        placeholder="+91 98422 00000"
                        aria-invalid={Boolean(errors.phone)}
                        className={inputClass}
                      />
                      {errors.phone && (
                        <p className={errorClass} role="alert">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="enquiry-category" className={labelClass}>
                        Primary Category
                      </label>
                      <select
                        id="enquiry-category"
                        value={form.category}
                        onChange={(e) => updateField('category', e.target.value)}
                        className="min-h-[44px] w-full rounded-lg border border-slate-900/12 bg-slate-50 px-3.5 text-sm text-slate-900 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-[#0D1118] dark:text-white dark:focus:border-[#3B82F6]"
                      >
                        <option value="Tyres">Tyres (Passenger / SUV / Commercial)</option>
                        <option value="Batteries">Automotive Batteries (AGM / EFB)</option>
                        <option value="Accessories">Vehicle Accessories & Lubricants</option>
                        <option value="Mixed Wholesale Order">Mixed Wholesale Order</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="enquiry-quantity" className={labelClass}>
                        Estimated Quantity (Units) *
                      </label>
                      <input
                        id="enquiry-quantity"
                        type="number"
                        min={1}
                        required
                        value={form.quantity}
                        onChange={(e) => updateField('quantity', e.target.value)}
                        aria-invalid={Boolean(errors.quantity)}
                        className={`${inputClass} font-mono tabular-nums`}
                      />
                      {errors.quantity && (
                        <p className={errorClass} role="alert">
                          {errors.quantity}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-product" className={labelClass}>
                      Product SKU / Dealer Slab Reference
                    </label>
                    <input
                      id="enquiry-product"
                      type="text"
                      value={form.productRef}
                      onChange={(e) => updateField('productRef', e.target.value)}
                      placeholder="Optional — auto-filled when clicking Request Quote on a product"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="enquiry-message" className={labelClass}>
                      Delivery Location & Requirements
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={3}
                      value={form.message}
                      onChange={(e) => updateField('message', e.target.value)}
                      placeholder="Share preferred tyre sizes, battery capacities, city, or recurring monthly demand."
                      className="w-full rounded-lg border border-slate-900/12 bg-slate-50/80 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none dark:border-white/12 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#3B82F6] dark:focus:bg-white/[0.06]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="glass-button-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Submit Wholesale Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

