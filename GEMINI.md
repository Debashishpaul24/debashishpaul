# Project UI, Conversion & Content Rules

Follow these standards across all pages, components, and edits in this portfolio and services repository.

## 1. Zero Duplicate Summary or Bio Sections
- Never add redundant "Quick Summary", "Entity Definition", or repeated bio cards (such as `#entity-summary`) on any page that already presents that information via primary sections (`#about`, `#services`, `#pricing`, `#faq`) or dedicated pages (`/about`, `/services`, `/dineflow/`).
- Put machine-readable entity details in `<script type="application/ld+json">` (`Schema.org`) rather than duplicating narrative summaries in the visible DOM.

## 2. Never Mix INR and USD Pricing Statically Side-by-Side
- Never display India INR starter packages (`₹4,999+`) alongside Global USD tiers (`$1,500–$15,000+`) in the same static paragraph, sidebar box, or callout—especially on consultation/checkout pages like `/contact`.
- Always isolate pricing by currency and region using:
  - Dynamic currency switchers (`$ USD` / `₹ INR` buttons + timezone detection) on shared pages (`/`, `/services`, `/contact`), or
  - Dedicated regional landing pages (`/website-development-india` for INR; global pages for USD).

## 3. Keep Consultation Sidebars Conversion-Focused
- Next to lead capture forms (`/contact`), keep the surrounding UI clean: action channels (Calendly, Email, WhatsApp) and concise process/SLA reassurance (response window, next steps, zero-obligation quote).
- Do not repeat budget ranges in static sidebar copy when the adjacent `#lead-budget` selector already handles currency-scoped pricing.

## 4. Fix Minor Redundancy Automatically; Flag Major Conflicts
- For minor cleanup matching these rules (removing duplicate bio/entity cards, unused CSS, small wording alignment, schema-to-DOM sync, or layout glitches), proceed automatically and report what was fixed.
- Before modifying or deleting core sections or conflicting conversion flows, inform the user clearly with exact file references and options.

## 5. Mandatory Responsive Verification & Fixes on Every UI Change
- Whenever any element, component, or section is added, modified, or updated, explicitly verify and fix its responsiveness across **desktop (`1440px`)**, **tablet (`768px`)**, and **mobile (`360px`–`375px`)** viewports before finishing.
- Confirm zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), no clipped or overlapping text, crisp button/pill sizing (single-line or cleanly stacked full-width on narrow screens), balanced grid/card heights, and inspect updated screenshots directly.

## 6. Autonomy Threshold: Auto-Proceed on Small Tasks, Ask Only for Critical Changes
- **Proceed automatically without asking permission** for small/routine items: typo fixes, spacing/alignment/responsive adjustments, broken-link fixes, JSON-LD/DOM sync, unused CSS/code cleanup, SEO meta polish, and running local verification checks.
- **Ask permission first** only for serious, destructive, or high-impact actions: changing prices/tiers/offers, removing entire primary sections/pages or core functionality, changing overall brand/service positioning, or pushing changes to Git/production unless explicitly requested.


