import type { Metadata } from 'next';

/** Appended by the `template` in layout.tsx. */
const BRAND_SUFFIX = ' | Steermaster';

/** Google truncates titles at roughly 600px, which is about 60 characters. */
export const MAX_TITLE_LENGTH = 60;

/** Meta descriptions truncate at roughly 155-160 characters. */
export const MAX_DESCRIPTION_LENGTH = 155;

/**
 * Returns the first candidate title that fits in a search result.
 *
 * - If the candidate plus the layout's ` | Steermaster` fits, returns a plain
 *   string and lets the template add the brand.
 * - Otherwise returns `{ absolute }`, which skips the template, so the brand is
 *   dropped instead of the product name being cut off. On a product page the
 *   name and price are what earn the click; the brand is already in the URL.
 *
 * Titles were running to 68-78 characters on category pages and up to 72 on
 * products, so Google was truncating the part that described the page.
 */
export function fitTitle(...candidates: string[]): NonNullable<Metadata['title']> {
  const clean = candidates.map((candidate) => candidate.trim()).filter(Boolean);

  // Candidates are in priority order. Exhaust each one (with brand, then
  // without) before falling back to the next — trying every candidate with the
  // brand first dropped the price from long product names to keep the brand,
  // which is backwards: the price is what earns the click.
  for (const candidate of clean) {
    if (candidate.length + BRAND_SUFFIX.length <= MAX_TITLE_LENGTH) return candidate;
    if (candidate.length <= MAX_TITLE_LENGTH) return { absolute: candidate };
  }

  // Nothing fits even without the brand: cut the last (shortest) candidate at a
  // word boundary rather than mid-word.
  const last = clean[clean.length - 1] ?? 'Steermaster';
  const cut = last.slice(0, MAX_TITLE_LENGTH - 1);
  const atWord = cut.lastIndexOf(' ') > 20 ? cut.slice(0, cut.lastIndexOf(' ')) : cut;
  return { absolute: `${atWord}…` };
}

/**
 * Joins whole sentences until the next one would overflow `max`.
 *
 * The product pages previously sliced a long answer block at 157 characters and
 * appended "…", so every product snippet ended mid-word ("…OEM Compati…").
 * Sentences that do not fit are skipped, not cut.
 */
export function fitDescription(sentences: string[], max = MAX_DESCRIPTION_LENGTH): string {
  let out = '';

  for (const sentence of sentences.map((item) => item.trim()).filter(Boolean)) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length <= max) {
      out = next;
    } else if (!out) {
      // Even the first sentence is too long: fall back to a word-boundary cut.
      const cut = sentence.slice(0, max - 1);
      out = `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`;
    }
  }

  return out;
}
