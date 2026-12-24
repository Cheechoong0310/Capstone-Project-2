# GEO Content Rollout Design

## Goal

Improve Steermaster's visibility in AI search and generative engines by expanding the site with citation-friendly comparison content, a focused installation-process page, a blog content hub, and page-level schema that stays aligned with verified repository facts only.

## Scope

This rollout includes:

- A `/compare` index page
- Three comparison pages:
  - `/compare/carbon-fiber-vs-leather`
  - `/compare/flat-bottom-vs-round`
  - `/compare/f30-vs-g20-compatibility`
- A dedicated installation-process page at `/guide/installation-process`
- A `/blog` index page
- Three blog articles:
  - `/blog/bmw-steering-wheel-upgrade-guide-malaysia`
  - `/blog/bmw-f30-g20-steering-compatibility`
  - `/blog/choosing-bmw-steering-wheel-material`
- Page-level `HowTo` and `Article` schema where appropriate
- Sitemap updates and internal links for the new GEO pages

This rollout does not include:

- Founder or team biography claims not verified in the repository
- Placeholder business metrics such as founding year, installation counts, or years in operation
- Review or rating claims not directly supported by repository content
- New location landing pages
- Third-party citation or backlink work

## Current Context

The site already includes:

- A homepage with answer-first SEO sections
- A general long-form guide at `src/app/guide/page.tsx`
- Product pages with existing Product schema
- Machine-readable business content in `public/llms.txt`
- Verified repository facts around pricing ranges, installation time, supported fitment, materials, weight figures, and warranty coverage

The largest remaining GEO gap is not discoverability alone, but extractable topical coverage. The site still lacks structured comparison pages, a narrower process page optimized for step-by-step extraction, and a blog hub that creates a denser topical cluster around BMW steering wheel upgrades in Malaysia.

## Design

### 1. Compare Hub And Comparison Pages

Create a `/compare` index page that introduces Steermaster's comparison content and links to three detailed comparison pages.

Each comparison page should follow a repeatable structure:

- Metadata with a query-shaped title and description
- Definition block in the opening section
- A structured comparison table
- Short pros and cons sections
- Compatibility or fitment notes
- A concise expert recommendation block
- Related product links
- Internal links to the guide and blog where relevant

The copy should emphasize extractability over brand voice. AI engines should be able to pull the answer from the first screenful and from the comparison table without needing to infer missing details.

Verified-only content means each page must use figures already supported in `src/data.ts`, `public/llms.txt`, existing product content, or the current guide. If a claim is not clearly grounded in repository content, it should be omitted.

### 2. Installation-Process Page

Create `/guide/installation-process` as a narrower, process-first page that complements the broader guide.

This page should include:

- A short definition block explaining what BMW steering wheel installation involves
- A step-by-step installation flow
- What is included in the installation
- What is optional or excluded when supported by verified repository content
- Time expectations, compatibility framing, and safety/factory airbag language
- A CTA that connects back to products and the broader guide

This page should carry `HowTo` schema using only verified step descriptions and time expectations already present in repository content.

### 3. Blog Hub And Articles

Create `/blog` as an index page with a clean introduction to Steermaster's educational content. It should link to three launch articles.

Each article should follow a common answer-first structure:

- Metadata and `Article` schema
- Definition block in the first section
- Clear H2/H3 sections shaped around searchable questions
- Tables where helpful
- Verified numbers and compatibility details only
- FAQ section when useful
- Internal links to products, compare pages, and guides

The three initial articles serve different GEO intents:

- `bmw-steering-wheel-upgrade-guide-malaysia`: broad commercial-educational intent
- `bmw-f30-g20-steering-compatibility`: compatibility intent
- `choosing-bmw-steering-wheel-material`: material selection intent

### 4. Shared Content Patterns

To keep the GEO rollout maintainable, create small reusable components for repeatable content sections where the benefit is clear. Candidate patterns include:

- Page hero / intro block
- Definition block
- Comparison table shell
- FAQ section shell
- Related links / CTA section

These components should reduce duplication without forcing an over-abstracted CMS-like structure.

### 5. Schema Strategy

Schema should stay tightly aligned with visible page content.

- Use `HowTo` schema on `/guide/installation-process`
- Use `Article` schema on blog posts
- Preserve existing organization and product schema without inventing new unsupported person-level or review-level claims

Comparison pages do not need special schema unless the markup remains clearly supported and useful; the main value there is well-structured visible content.

### 6. Internal Linking And Sitemap

Update the sitemap to include all new compare, guide, and blog pages.

Add internal links so the content cluster is navigable:

- Homepage and About should point toward guide and compare content where sensible
- Compare pages should link to relevant products and the guide
- Blog posts should cross-link to compare pages and products
- The installation-process page should link to products and the broader guide

This strengthens crawl paths and helps AI systems understand the site's topical graph.

## Implementation Phases

### Phase A: Compare Hub

- Build `/compare`
- Build the three comparison pages
- Add internal links from comparison pages to products and guide pages

### Phase B: Installation-Process Page

- Build `/guide/installation-process`
- Add `HowTo` schema
- Link it to the guide and products

### Phase C: Blog Hub

- Build `/blog`
- Build the three launch articles
- Add `Article` schema and internal links

### Phase D: Sitemap And Finishing Pass

- Update sitemap with all new routes
- Review copy for unsupported claims
- Run full build verification

## Implementation Notes

- Follow existing Next.js App Router patterns already in the repo
- Keep copy ASCII-only
- Prefer reusable server components for repeated content structures unless the abstraction becomes heavier than the duplication
- Reuse verified data already available in `src/data.ts`, `public/llms.txt`, `src/app/guide/page.tsx`, and existing product content
- Avoid any authored-by-person phrasing unless it is verifiably supported

## Testing

Verification for this rollout should include:

- Running the project build after each major phase when feasible
- Confirming all new routes are generated successfully
- Checking that schema scripts render on the intended pages
- Confirming sitemap coverage for all new compare, guide, and blog routes
- Reviewing copy for unsupported claims before completion

## Risks And Constraints

- Verified-only content is safer for GEO, but it limits the strength of E-E-A-T language until more business facts are available
- Comparison and blog content can become repetitive if shared structure is too rigid, so reusable components should stay lightweight
- The current repo does not have a dedicated content system, so all new content will initially be static route files or static data-backed pages
