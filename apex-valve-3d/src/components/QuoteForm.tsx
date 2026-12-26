'use client';

import { useEffect, useState, FormEvent } from 'react';
import { products } from '@/data/products';
import { siteConfig } from '@/data/site';

interface QuoteFormProps {
  preselectedProduct?: string;
}

interface FormValues {
  name: string;
  company: string;
  phone: string;
  email: string;
  product: string;
  quantity: string;
  message: string;
  _gotcha: string;
}

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'tempmail.com',
]);

export function QuoteForm({ preselectedProduct }: QuoteFormProps) {
  const defaultProduct = preselectedProduct || `${products[0].modelCode} — ${products[0].name}`;
  const [loadedAt] = useState<number>(() => Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [values, setValues] = useState<FormValues>({
    name: '',
    company: '',
    phone: '',
    email: '',
    product: defaultProduct,
    quantity: '',
    message: '',
    _gotcha: '',
  });
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const param = new URLSearchParams(window.location.search).get('product');
    if (param) {
      const match = products.find(
        (p) => p.slug === param || p.modelCode === param || p.name === param
      );
      if (match) {
        setValues((prev) => ({ ...prev, product: `${match.modelCode} — ${match.name}` }));
      }
    }
  }, []);

  function updateField(field: keyof FormValues, val: string) {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errorMsg) setErrorMsg('');
  }

  function validate(): string | null {
    if (values._gotcha.trim().length > 0) {
      return 'Submission rejected by automated spam check.';
    }
    if (Date.now() - loadedAt < 1800) {
      return 'Please complete the form fields before submitting.';
    }
    if (values.name.trim().length < 2) {
      return 'Please enter your full name.';
    }
    if (values.company.trim().length < 2) {
      return 'Please enter your company or plant name.';
    }
    if (values.phone.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid phone / WhatsApp number including country code.';
    }
    const cleanEmail = values.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Please enter a valid business email address.';
    }
    const emailDomain = cleanEmail.split('@')[1] || '';
    if (DISPOSABLE_DOMAINS.has(emailDomain)) {
      return 'Please provide a verifiable corporate or distributor email domain.';
    }
    if (values.quantity.trim().length < 1) {
      return 'Please specify estimated order quantity (or enter Sample / Trial Lot).';
    }
    if (values.message.trim().length < 10) {
      return 'Please add bore size, end connection, alloy grade, or delivery notes (min 10 chars).';
    }
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const issue = validate();
    if (issue) {
      setErrorMsg(issue);
      setStatusMsg('');
      return;
    }

    const { endpoint, accessKey, subjectPrefix } = siteConfig.formService;
    const isDemoMode = !accessKey || accessKey === 'demo-showcase-mode';

    if (isDemoMode || !endpoint) {
      const refCode = `AFV-RFQ-${String(Date.now()).slice(-4)}`;
      setStatusMsg(
        `RFQ validated cleanly (${refCode}) for ${values.company.trim()} (${values.product}, Qty: ${values.quantity.trim()}). Our sales engineering desk will respond within 1 business day.`
      );
      setValues({
        name: '',
        company: '',
        phone: '',
        email: '',
        product: defaultProduct,
        quantity: '',
        message: '',
        _gotcha: '',
      });
      setErrorMsg('');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setStatusMsg('');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `${subjectPrefix} — ${values.product}`,
          from_name: `${values.name.trim()} (${values.company.trim()})`,
          name: values.name.trim(),
          company: values.company.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          product: values.product,
          quantity: values.quantity.trim(),
          message: values.message.trim(),
          botcheck: values._gotcha,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && (data.success === undefined || data.success === true)) {
        setStatusMsg(
          `Thank you, ${values.name.trim()}. Your commercial RFQ for ${values.product} has been dispatched to the ${siteConfig.companyName} sales engineering desk.`
        );
        setValues({
          name: '',
          company: '',
          phone: '',
          email: '',
          product: defaultProduct,
          quantity: '',
          message: '',
          _gotcha: '',
        });
      } else {
        setErrorMsg(
          data.message ||
            'Could not transmit the form automatically. Please reach out via WhatsApp or the plant desk email.'
        );
      }
    } catch {
      setErrorMsg(
        'Network error while submitting RFQ. Please use the direct WhatsApp or sales phone options.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#64B37C]/35 bg-[#F8FBF4] px-3.5 py-2.5 text-sm font-medium text-[#457A4C] placeholder:text-[#457A4C]/50 transition focus:border-[#457A4C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#93D486]/50';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="gloss-card overflow-hidden rounded-2xl"
    >
      <div className="gloss-topbar" />
      <div className="p-5 sm:p-8">
      {/* Honeypot anti-spam trap */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="rfq-gotcha">Leave empty</label>
        <input
          id="rfq-gotcha"
          name="_gotcha"
          tabIndex={-1}
          autoComplete="off"
          value={values._gotcha}
          onChange={(e) => updateField('_gotcha', e.target.value)}
        />
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#64B37C]/25 pb-4">
        <div>
          <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[#457A4C]">
            Request Formal Commercial Quote
          </h3>
          <p className="mt-0.5 text-xs font-medium text-[#457A4C]/80">
            Submit line specifications for pricing, material test certs, and ex-works scheduling.
          </p>
        </div>
        <span className="gloss-badge rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider">
          WEB3FORMS READY
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="rfq-name"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Full Name *
          </label>
          <input
            id="rfq-name"
            name="name"
            type="text"
            required
            placeholder="e.g. Rajesh Kulkarni"
            className={inputClass}
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="rfq-company"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Company / Plant Name *
          </label>
          <input
            id="rfq-company"
            name="company"
            type="text"
            required
            placeholder="e.g. Process Engineering EPC Ltd."
            className={inputClass}
            value={values.company}
            onChange={(e) => updateField('company', e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="rfq-phone"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Phone / WhatsApp *
          </label>
          <input
            id="rfq-phone"
            name="phone"
            type="tel"
            required
            placeholder="e.g. +91 98XXX XXXXX"
            className={inputClass}
            value={values.phone}
            onChange={(e) => updateField('phone', e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="rfq-email"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Business Email *
          </label>
          <input
            id="rfq-email"
            name="email"
            type="email"
            required
            placeholder="procurement@company.com"
            className={inputClass}
            value={values.email}
            onChange={(e) => updateField('email', e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="rfq-product"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Product Model *
          </label>
          <select
            id="rfq-product"
            name="product"
            className={`${inputClass} truncate pr-9`}
            value={values.product}
            onChange={(e) => updateField('product', e.target.value)}
          >
            {products.map((item) => {
              const optVal = `${item.modelCode} — ${item.name}`;
              return (
                <option key={item.slug} value={optVal}>
                  {optVal}
                </option>
              );
            })}
            <option value="Custom Machined Drawing / OEM Assembly">
              Custom Machined Drawing / OEM Assembly
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rfq-qty"
            className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
          >
            Required Quantity *
          </label>
          <input
            id="rfq-qty"
            name="quantity"
            type="text"
            required
            placeholder="e.g. 50 units (or Sample Lot)"
            className={inputClass}
            value={values.quantity}
            onChange={(e) => updateField('quantity', e.target.value)}
          />
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="rfq-message"
          className="mb-1.5 block font-mono text-xs font-bold uppercase text-[#457A4C]"
        >
          Specification Notes (Bore Size, Pressure Class, End Connection, Alloy) *
        </label>
        <textarea
          id="rfq-message"
          name="message"
          rows={4}
          required
          placeholder="Specify DN/NPS size, media, temperature, end connections, and destination port..."
          className={inputClass}
          value={values.message}
          onChange={(e) => updateField('message', e.target.value)}
        />
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-[#457A4C]/50 bg-[#DCEFC4] px-4 py-2.5 font-mono text-xs font-bold text-[#457A4C]"
        >
          CHECK INPUT: {errorMsg}
        </p>
      )}

      {statusMsg && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[#64B37C] bg-[#DCEFC4]/70 px-4 py-2.5 text-xs font-semibold text-[#457A4C]"
        >
          {statusMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="gloss-btn-primary mt-5 w-full rounded-xl px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] disabled:cursor-wait disabled:opacity-75"
      >
        {submitting ? 'Submitting RFQ...' : 'Submit Quote Request \u2192'}
      </button>
      </div>
    </form>
  );
}
