# Homepage SEO Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add answer-first homepage SEO content, a verified proof section, an About page, and sitemap coverage for key static pages.

**Architecture:** Keep the current homepage composition intact and add two small content sections as focused components immediately after the hero. Add a static About route that follows the site's existing App Router patterns and update the sitemap to include both the existing guide page and the new About page.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS

---

### Task 1: Homepage SEO Sections

**Files:**
- Create: `src/components/HomepageDefinitionSection.tsx`
- Create: `src/components/HomepageStatsSection.tsx`
- Modify: `src/app/page.tsx`
- Verify: `npm run build`

- [ ] **Step 1: Create the homepage definition component**

Create `src/components/HomepageDefinitionSection.tsx` with a short, extractable section that states what Steermaster does, supported BMW chassis families, Malaysian service areas, and factory airbag compatibility.

- [ ] **Step 2: Create the homepage stats component**

Create `src/components/HomepageStatsSection.tsx` with four verified metrics:
- `2-3 hours` installation time
- `Up to 38%` weight reduction
- `7+` BMW chassis codes
- `Lifetime` warranty

- [ ] **Step 3: Compose both sections into the homepage**

Modify `src/app/page.tsx` to import both new components and render them immediately after `<Hero />`.

- [ ] **Step 4: Run build verification**

Run: `npm run build`
Expected: successful production build with no type or route errors from the new homepage sections

### Task 2: About Page

**Files:**
- Create: `src/app/about/page.tsx`
- Verify: `npm run build`

- [ ] **Step 1: Add the About route**

Create `src/app/about/page.tsx` with metadata and page content that uses verified claims only:
- BMW steering wheel specialization
- Carbon fiber and Nappa leather product categories
- factory airbag compatibility
- Malaysia service coverage
- Professional installation and lifetime warranty

- [ ] **Step 2: Run build verification**

Run: `npm run build`
Expected: successful production build with the `/about` route included

### Task 3: Sitemap Coverage

**Files:**
- Modify: `src/app/sitemap.ts`
- Verify: `npm run build`

- [ ] **Step 1: Extend sitemap routes**

Update `src/app/sitemap.ts` so the static route list includes:
- `/`
- `/guide`
- `/about`

- [ ] **Step 2: Run build verification**

Run: `npm run build`
Expected: successful build and generated sitemap including `/guide` and `/about`

### Task 4: Final Verification

**Files:**
- Verify: `npm run build`

- [ ] **Step 1: Run the final verification command**

Run: `npm run build`
Expected: full project build passes after all Phase 1 changes
