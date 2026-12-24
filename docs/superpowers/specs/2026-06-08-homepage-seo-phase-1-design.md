# Homepage SEO Phase 1 Design

## Goal

Improve Steermaster's near-term SEO and AI extractability by adding clearer answer-first homepage content, a verified statistics section, an About page, and sitemap coverage for important pages that already exist.

## Scope

This phase includes:

- Adding a homepage definition block directly below the hero
- Adding a homepage statistics/proof section using only verified claims already present in the repository
- Creating an About page with credibility-focused, organization-level content using verified business claims only
- Updating the sitemap to include `/about` and `/guide`

This phase does not include:

- Founder or team biography claims not verified in the repository
- Placeholder business metrics such as founding year or installation counts
- New location pages
- Comparison pages
- Blog infrastructure
- Additional schema beyond what is naturally required by the new page content

## Current Context

The site already includes:

- Homepage metadata in `src/app/page.tsx`
- A long-form guide page in `src/app/guide/page.tsx`
- Product structured data in `src/app/product/[id]/ProductClient.tsx`
- Machine-readable business content in `public/llms.txt`

The homepage currently emphasizes visual sections and brand presentation, but it does not yet provide a strong, extractable answer-first summary near the top of the page. The sitemap currently includes the homepage and product pages only.

## Design

### 1. Homepage Definition Block

Add a new section immediately after the hero on the homepage. This section should answer, in direct language:

- What Steermaster does
- Which BMW models or chassis families it supports
- Where it operates in Malaysia
- What key differentiators it offers, such as factory airbag compatibility and installation service

The section should be short, scannable, and structurally simple so both users and search systems can extract the meaning quickly.

### 2. Homepage Statistics Section

Add a new proof-focused section after the definition block. This section will highlight only verified facts already supported in repository content:

- `2-3 hours` professional installation
- `Up to 38%` weight reduction for carbon fiber models
- `7+` BMW chassis codes supported
- `Lifetime` warranty on fitment and craftsmanship

The section should use short labels and supporting copy rather than marketing-heavy language.

### 3. About Page

Create `src/app/about/page.tsx` as a static page with metadata. The page should strengthen E-E-A-T without inventing founder or team details.

Content should cover:

- Steermaster's specialization in BMW steering wheel upgrades
- Supported product/material categories
- Safety and factory airbag compatibility emphasis
- Malaysian climate suitability and service coverage
- Professional installation workflow and warranty positioning

The tone should be credible and specific, with direct wording similar to the guide and `llms.txt`.

### 4. Sitemap Updates

Update `src/app/sitemap.ts` to include:

- `/guide`
- `/about`

This ensures the existing guide page and the new About page are discoverable through the sitemap.

## Implementation Notes

- Follow existing Next.js App Router patterns already used in `src/app/page.tsx` and `src/app/guide/page.tsx`
- Prefer small, reusable homepage components if that keeps `src/app/page.tsx` readable
- Keep copy ASCII-only and aligned with verified repository facts
- Avoid introducing unsupported numeric or credential claims

## Testing

Verification for this phase should include:

- Running the relevant lint or build command for the project
- Confirming the new homepage sections render without breaking existing layout
- Confirming `/about` is routable
- Confirming sitemap output includes `/guide` and `/about`

## Risks And Constraints

- The strongest missing E-E-A-T signals from the audit involve real people, credentials, and business history, but this phase intentionally avoids unsupported claims
- Verified-only content is safer, but it limits how strong the About page can be until more business facts are available
- The homepage additions must improve extractability without clashing with the existing high-design landing experience
