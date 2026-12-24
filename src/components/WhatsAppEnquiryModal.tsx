"use client";

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';

// Replace with your actual WhatsApp number (country code, no + or spaces)
const WA_NUMBER = '601133231963';

function WhatsAppIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/** The product a visitor is ordering, when the modal is opened from a product page. */
export interface EnquiryProduct {
  name: string;
  price: number;
  /** Canonical collection URL so the team can open the exact item being queried. */
  url: string;
}

function buildWaUrl({
  year,
  model,
  categories,
  otherCategory,
  product,
}: {
  year: string;
  model: string;
  categories: string[];
  otherCategory: string;
  product?: EnquiryProduct;
}) {
  const trimmedModel = model.trim();
  const trimmedYear = year.trim();
  const carInfo = trimmedModel && trimmedYear
    ? `${trimmedModel} (${trimmedYear})`
    : trimmedModel || trimmedYear;
  const interests = categories.join(', ');
  const others = otherCategory.trim();

  // Ordering a specific product: lead with it, then attach the car details.
  if (product) {
    let message = `Hi Steermaster! 👋 I'm interested in the ${product.name} (RM${product.price.toLocaleString()}).`;
    message += '\n\nCould you please confirm the compatibility and installation details for my car? Thank you! 😊';
    if (carInfo) message += `\n\n🚘 Car Model: ${carInfo}`;
    message += `\n🔗 Product: ${product.url}`;
    if (others) message += `\n\nOthers: ${others}`;
    return `https://api.whatsapp.com/send/?phone=${WA_NUMBER}&text=${encodeURIComponent(message)}`;
  }

  // Every field is optional, so don't promise details that won't follow
  let message = carInfo || interests || others
    ? "Hi Steermaster! 👋 I would like to do an interior upgrade of my car, here's the details below:"
    : 'Hi Steermaster! 👋 I would like to do an interior upgrade of my car. Can you help me find the right fit?';

  // *…* renders as bold in WhatsApp; blank lines separate each detail
  if (carInfo) message += `\n\nCar: *${carInfo}*`;
  if (interests) message += `\n\nInterested in: *${interests}*`;
  if (others) message += `\n\nOthers: *${others}*`;

  return `https://api.whatsapp.com/send/?phone=${WA_NUMBER}&text=${encodeURIComponent(message)}`;
}

interface WhatsAppEnquiryModalProps {
  open: boolean;
  onClose: () => void;
  /** Live catalog categories — see getCatalogTaxonomy(). Ignored in product mode. */
  categories?: string[];
  /**
   * When set, the modal orders this specific product: the category checklist is
   * replaced by a fixed product summary, since the choice is already made.
   */
  product?: EnquiryProduct;
}

export default function WhatsAppEnquiryModal({
  open,
  onClose,
  categories = [],
  product,
}: WhatsAppEnquiryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [year, setYear] = useState('');
  const [model, setModel] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [otherCategory, setOtherCategory] = useState('');

  useEffect(() => setMounted(true), []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Reset the form each time it re-opens
  useEffect(() => {
    if (open) {
      setYear('');
      setModel('');
      setSelectedCategories([]);
      setOtherCategory('');
    }
  }, [open]);

  // Lock page scroll (and Lenis) while open
  useEffect(() => {
    if (!open) return;

    const scrollY = window.scrollY;
    const originalBodyStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
      overflow: document.body.style.overflow,
    };

    document.documentElement.classList.add('lenis-stopped');
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.classList.remove('lenis-stopped');
      document.body.style.position = originalBodyStyles.position;
      document.body.style.top = originalBodyStyles.top;
      document.body.style.width = originalBodyStyles.width;
      document.body.style.overflow = originalBodyStyles.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  if (!mounted) return null;

  // "Uncategorized" is an internal catch-all bucket — not a customer-facing choice
  const categoryOptions = categories.filter(
    (cat) => cat.trim().toLowerCase() !== 'uncategorized',
  );

  const inputClass =
    'w-full text-sm rounded-xl border border-black/10 dark:border-white/15 bg-transparent px-3.5 py-3 text-black dark:text-white placeholder:text-black/35 dark:placeholder:text-white/30 focus:outline-none focus:border-steer-red transition-colors';

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
          />

          {/* Panel — full page on mobile, centred card on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-[201] flex items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={product ? `Order ${product.name} on WhatsApp` : 'Enquire on WhatsApp'}
          >
            <div className="bg-white dark:bg-steer-darker w-full h-full sm:h-auto sm:max-h-[90dvh] sm:max-w-lg sm:rounded-3xl shadow-2xl border border-black/5 dark:border-white/5 flex flex-col min-h-0">

              {/* Header */}
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-black/5 dark:border-white/5 shrink-0">
                <div>
                  <div className="w-8 h-0.5 bg-steer-red mb-3" />
                  <h2 className="text-lg font-semibold text-black dark:text-white tracking-tight">
                    {product ? 'Order via WhatsApp' : 'Tell us about your car'}
                  </h2>
                  <p className="text-xs text-black/45 dark:text-white/40 mt-1">
                    {product
                      ? 'Add your car details so we can confirm fitment before you order.'
                      : "We'll send these details along so we can recommend the right fit."}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 shrink-0 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-black/50 dark:text-white/50 hover:bg-steer-red hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Body — scrollable */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5" data-lenis-prevent>
                {product && (
                  <div className="mb-5 flex items-start justify-between gap-4 rounded-xl border border-steer-red/25 bg-steer-red/5 px-3.5 py-3">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-1">
                        Ordering
                      </div>
                      <p className="text-sm font-semibold text-black dark:text-white leading-snug">
                        {product.name}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-steer-red">
                      RM {product.price.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div>
                    <label htmlFor="wa-model" className="block text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                      Model
                    </label>
                    <input
                      id="wa-model"
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="BMW F30 330i"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="wa-year" className="block text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                      Year
                    </label>
                    <input
                      id="wa-year"
                      type="text"
                      inputMode="numeric"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2026"
                      className={inputClass}
                    />
                  </div>
                </div>

                {!product && categoryOptions.length > 0 && (
                  <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                    Interested in
                  </div>
                )}
                <div className="flex flex-col gap-1.5 mb-4">
                  {(product ? [] : categoryOptions).map((cat) => {
                    const isSelected = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        aria-pressed={isSelected}
                        className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl text-left transition-all duration-200 ${
                          isSelected
                            ? 'bg-steer-red/8 border border-steer-red/30'
                            // Neutral hover, and only on hover-capable devices — a red hover
                            // border is indistinguishable from the selected state, and :hover
                            // sticks after a tap on touch screens.
                            : 'border border-black/8 dark:border-white/8 [@media(hover:hover)]:hover:border-black/25 dark:[@media(hover:hover)]:hover:border-white/25 [@media(hover:hover)]:hover:bg-black/3 dark:[@media(hover:hover)]:hover:bg-white/5'
                        }`}
                      >
                        <span className={`text-sm font-medium ${isSelected ? 'text-steer-red' : 'text-black/75 dark:text-white/75'}`}>
                          {cat}
                        </span>
                        <span
                          className={`w-5 h-5 shrink-0 rounded-full border flex items-center justify-center transition-all duration-200 ${
                            isSelected ? 'bg-steer-red border-steer-red' : 'border-black/20 dark:border-white/20'
                          }`}
                        >
                          {isSelected && <Check size={11} className="text-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label htmlFor="wa-other" className="block text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40 mb-2">
                  Anything else
                </label>
                <input
                  id="wa-other"
                  type="text"
                  value={otherCategory}
                  onChange={(e) => setOtherCategory(e.target.value)}
                  placeholder={product ? 'Paddle shift, colour, questions…' : "Type what you're looking for…"}
                  className={inputClass}
                />
              </div>

              {/* Footer CTA */}
              <div className="px-6 pb-6 pt-4 border-t border-black/5 dark:border-white/5 shrink-0">
                <a
                  href={buildWaUrl({
                    year,
                    model,
                    categories: selectedCategories,
                    otherCategory,
                    product,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="flex items-center justify-center gap-2.5 w-full bg-steer-red hover:bg-steer-red-hover text-white py-3.5 rounded-full font-semibold text-sm transition-colors"
                >
                  <WhatsAppIcon size={16} />
                  {product ? 'Send Order' : 'Start Chat'}
                </a>
                <p className="text-[11px] text-center text-black/35 dark:text-white/30 mt-3">
                  All fields optional — skip anything you&apos;re unsure of.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
