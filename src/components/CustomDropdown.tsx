"use client";

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type DropdownOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export default function CustomDropdown({
  value,
  options,
  onChange,
  disabled = false,
  className = '',
  buttonClassName = '',
  menuClassName = '',
}: {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; width: number; maxWidth: number } | null>(null);
  const dropdownId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value) || options[0];

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateCoords = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = window.innerWidth;
    let left = rect.left;
    // Keep the menu within the viewport so it can't overflow the right edge on mobile.
    if (left + rect.width > viewportWidth - margin) {
      left = Math.max(margin, viewportWidth - margin - rect.width);
    }
    const maxWidth = viewportWidth - left - margin;

    const menuHeight = Math.min(264 + 8, options.length * 44 + 8);
    const spaceBelow = window.innerHeight - rect.bottom;
    // Flip the menu above the button when there isn't room below but there is above.
    const flipUp = spaceBelow < menuHeight + 12 && rect.top > spaceBelow;
    const top = flipUp ? Math.max(8, rect.top - 6 - menuHeight) : rect.bottom + 6;
    setCoords({ left, top, width: rect.width, maxWidth });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;

    updateCoords();

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    // Capture phase so scrolling any ancestor container repositions the menu.
    window.addEventListener('scroll', updateCoords, true);
    window.addEventListener('resize', updateCoords);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', updateCoords, true);
      window.removeEventListener('resize', updateCoords);
    };
  }, [open, updateCoords]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={dropdownId}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-11 w-full items-center rounded-2xl border border-zinc-200 bg-white px-3 text-left text-sm font-semibold text-zinc-700 outline-none transition hover:border-steer-red focus:border-steer-red disabled:cursor-not-allowed disabled:opacity-60 ${buttonClassName}`}
      >
        <span className="truncate">{selected?.label || 'Select'}</span>
      </button>

      {open && mounted && coords &&
        createPortal(
          <div
            ref={menuRef}
            id={dropdownId}
            role="listbox"
            style={{ position: 'fixed', left: coords.left, top: coords.top, minWidth: coords.width, maxWidth: coords.maxWidth }}
            className={`z-[120] overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1 shadow-2xl shadow-zinc-950/10 ${menuClassName}`}
          >
            <div className="max-h-64 overflow-y-auto overscroll-contain" data-lenis-prevent>
              {options.map((option) => {
                const selectedOption = option.value === value;

                return (
                  <button
                    key={option.value || option.label}
                    type="button"
                    role="option"
                    aria-selected={selectedOption}
                    disabled={option.disabled}
                    onClick={() => {
                      if (option.disabled) return;
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={`block w-full truncate rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
                      selectedOption
                        ? 'bg-steer-red text-white'
                        : 'text-zinc-600 hover:bg-zinc-50 hover:text-steer-red'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
