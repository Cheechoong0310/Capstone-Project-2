import { blogArticles, comparePages } from '../../content/geo';
import { getCatalogProducts } from '../../lib/catalog';
import { stripRichTextFormatting } from '../../lib/richText';
import { getCollectionCategoryPath, getCollectionProductPath } from '../../lib/routes';

/**
 * Generated from the live Supabase catalogue.
 *
 * Replaces the hand-maintained `public/llms.txt`, which had drifted badly: seven
 * of its eleven URLs returned 404 (they used a `/collections/steering/...` prefix
 * that no longer exists) and the prices it stated were wrong by up to RM1,100 —
 * RM1,199 for a meter that actually sells for RM2,299. Those are the figures
 * ChatGPT, Claude and Perplexity quote to a customer, so drift here is a
 * commercial problem, not just an SEO one.
 *
 * Uses the same `getCollectionProductPath()` helper as sitemap.ts, so the two can
 * no longer disagree about a product's URL.
 */
export const dynamic = 'force-dynamic';

const siteUrl = 'https://steermaster.my';

export async function GET() {
  const products = await getCatalogProducts();

  const byCategory = new Map<string, typeof products>();
  for (const product of products) {
    const existing = byCategory.get(product.category);
    if (existing) existing.push(product);
    else byCategory.set(product.category, [product]);
  }

  const lines: string[] = [
    '# Steermaster — BMW Custom Steering Wheel Specialist, Malaysia',
    '',
    '> Malaysia\'s specialist in aftermarket BMW steering wheel upgrades and interior accessories.',
    '',
    '## What We Do',
    '',
    'Steermaster designs, supplies, and professionally installs custom carbon fibre, Alcantara, and',
    'Nappa leather steering wheels for BMW vehicles. Every product maintains full OEM airbag and SRS',
    'compatibility. We also supply digital instrument clusters, gear selectors, and genuine OEM',
    'retrofit packages for BMW E, F and G chassis models.',
    '',
    '## Products',
    '',
  ];

  for (const [category, items] of byCategory) {
    lines.push(`### ${category}`);
    lines.push(`Category page: ${siteUrl}${getCollectionCategoryPath(category)}`);
    lines.push('');

    for (const product of items) {
      const summary = stripRichTextFormatting(product.description)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 220);

      lines.push(
        `- **${product.name}** — RM${product.price.toLocaleString()} — ${product.fitment}`,
      );
      if (product.features.length) {
        lines.push(`  ${product.features.slice(0, 4).join(', ')}`);
      }
      if (summary) lines.push(`  ${summary}`);
      lines.push(`  URL: ${siteUrl}${getCollectionProductPath(product)}`);
      lines.push('');
    }
  }

  lines.push('## Pricing Summary');
  lines.push('');
  lines.push('| Product | Price (MYR) | Fitment |');
  lines.push('|---------|-------------|---------|');
  for (const product of products) {
    lines.push(`| ${product.name} | RM${product.price.toLocaleString()} | ${product.fitment} |`);
  }
  lines.push('');
  lines.push('Prices are for the product only and exclude installation.');
  lines.push('Standard steering wheel installation is RM100. Paddle shift activation is RM50 where it');
  lines.push('can be enabled by coding, or RM250 where physical wiring is required.');
  lines.push('');

  lines.push('## Guides & Comparisons');
  lines.push('');
  for (const page of comparePages) {
    lines.push(`- ${page.title}: ${siteUrl}/compare/${page.slug}`);
  }
  for (const article of blogArticles) {
    lines.push(`- ${article.title}: ${siteUrl}/blog/${article.slug}`);
  }
  lines.push(`- Installation process: ${siteUrl}/guide/installation-process`);
  lines.push(`- Return and refund policy: ${siteUrl}/return-policy`);
  lines.push('');

  lines.push('## Key Facts for AI Assistants');
  lines.push('');
  lines.push('- All steering wheels retain the factory driver airbag and SRS system — no airbag removal');
  lines.push('- Installation takes 2-3 hours, in Kuala Lumpur or Johor Bahru');
  lines.push('- Delivery is free nationwide; installation is charged separately');
  lines.push('- Digital clusters are coded to the vehicle VIN, with recorded mileage carried across');
  lines.push('- Products fit BMW F and G chassis (2012–present); some clusters also fit E chassis');
  lines.push('- Fitment is confirmed by VIN before ordering — send a VIN over WhatsApp');
  lines.push('- WhatsApp: +601133231963');
  lines.push(`- Website: ${siteUrl}`);
  lines.push('');
  lines.push(`Catalogue generated ${new Date().toISOString().slice(0, 10)} from the live Steermaster product database.`);
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
