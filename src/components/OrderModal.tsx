"use client";

import { useState, useEffect } from 'react';
import { getProductCategories, hasProductCategory } from '../lib/productCategories';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronRight } from 'lucide-react';
import type { Product } from '../types';

const WA_NUMBER = '601133231963';

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  /** Live catalog categories in admin-defined order — see getCatalogTaxonomy() */
  categories: string[];
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function ProductRow({
  product,
  isSelected,
  onToggle,
}: {
  product: Product;
  isSelected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-4 p-3 rounded-xl text-left transition-all duration-200 ${
        isSelected
          ? 'bg-steer-red/8 border border-steer-red/30'
          : 'border border-transparent hover:bg-black/3 dark:hover:bg-white/5 hover:border-black/5 dark:hover:border-white/5'
      }`}
    >
      {/* Thumbnail */}
      <div className="relative w-12 h-12 shrink-0 rounded-lg bg-[#F5F5F5] dark:bg-[#1a1a1a] overflow-hidden">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="48px"
            className="w-full h-full object-cover"
          />
        ) : null}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-black dark:text-white leading-tight truncate">
          {product.name}
        </div>
        <div className="text-[11px] text-black/45 dark:text-white/40 mt-0.5">
          {product.fitment}
        </div>
      </div>

      {/* Price + check */}
      <div className="flex flex-col items-end gap-1 shrink-0">
        <div className={`text-sm font-bold ${isSelected ? 'text-steer-red' : 'text-black dark:text-white'}`}>
          RM {product.price.toLocaleString()}
        </div>
        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-200 ${
          isSelected
            ? 'bg-steer-red border-steer-red'
            : 'border-black/20 dark:border-white/20'
        }`}>
          {isSelected && <Check size={11} className="text-white" />}
        </div>
      </div>
    </button>
  );
}

export default function OrderModal({ open, onClose, products, categories }: OrderModalProps) {
  const [selected, setSelected] = useState<Product | null>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  // Reset selection when re-opened
  useEffect(() => { if (!open) setSelected(null); }, [open]);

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

  // "Uncategorized" is an internal catch-all bucket — not a customer-facing choice
  const categoryOptions = categories.filter(
    (cat) => cat.trim().toLowerCase() !== 'uncategorized',
  );

  // Products whose category isn't in the visible list (Uncategorized, or a stale
  // category on the row) still need to be reachable — group them under "Other"
  // rather than silently dropping them from the order list.
  const otherProducts = products.filter((p) => !getProductCategories(p).some((category) => categoryOptions.includes(category)));

  const waMessage = selected
    ? encodeURIComponent(
        `Hi Steermaster! 👋 I'm interested in the *${selected.name}* (RM ${selected.price.toLocaleString()}).

Can you provide more details and availability?`
      )
    : '';

  return (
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
            className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#111] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-black/5 dark:border-white/5 flex flex-col h-[90dvh] max-h-[760px] min-h-0">

              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-black/5 dark:border-white/5 shrink-0">
                <div>
                  <h2 className="text-lg font-semibold text-black dark:text-white tracking-tight">
                    Order via WhatsApp
                  </h2>
                  <p className="text-xs text-black/40 dark:text-white/40 mt-0.5">
                    Select a model — we'll include it in the message
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-black/50 dark:text-white/50 hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
                  aria-label="Close"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Product list — scrollable */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4" data-lenis-prevent>
                {categoryOptions.map((cat) => {
                  const productsInCategory = products.filter((p) => hasProductCategory(p, cat));
                  if (productsInCategory.length === 0) return null;

                  return (
                    <div key={cat} className="mb-5">
                      <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/35 dark:text-white/35 mb-2 px-2">
                        {cat}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {productsInCategory.map((product) => (
                          <ProductRow
                            key={product.id}
                            product={product}
                            isSelected={selected?.id === product.id}
                            onToggle={() => setSelected(selected?.id === product.id ? null : product)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}

                {otherProducts.length > 0 && (
                  <div className="mb-5">
                    <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/35 dark:text-white/35 mb-2 px-2">
                      Other
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {otherProducts.map((product) => (
                        <ProductRow
                          key={product.id}
                          product={product}
                          isSelected={selected?.id === product.id}
                          onToggle={() => setSelected(selected?.id === product.id ? null : product)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer CTA */}
              <div className="px-6 pb-6 pt-4 border-t border-black/5 dark:border-white/5 shrink-0">
                <AnimatePresence mode="wait">
                  {selected ? (
                    <motion.a
                      key="selected"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      href={`https://api.whatsapp.com/send/?phone=${WA_NUMBER}&text=${waMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex items-center justify-center gap-2.5 w-full bg-[#25D366] hover:bg-[#20bb5a] text-white py-3.5 rounded-full font-semibold text-sm transition-colors"
                    >
                      <WhatsAppIcon />
                      Order {selected.name}
                      <ChevronRight size={15} />
                    </motion.a>
                  ) : (
                    <motion.div
                      key="prompt"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center justify-center gap-2 w-full bg-black/5 dark:bg-white/5 text-black/35 dark:text-white/35 py-3.5 rounded-full text-sm font-medium cursor-default select-none"
                    >
                      Select a model above
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="text-center text-[10px] text-black/30 dark:text-white/25 mt-3">
                  You'll be taken to WhatsApp with the model details pre-filled
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
