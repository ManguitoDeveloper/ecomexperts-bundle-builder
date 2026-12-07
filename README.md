<p align="center">
  <img src="docs/banner.svg" width="100%" alt="Wyze Home Security Bundle Builder banner" />
</p>

<p align="center">
  <strong>Interactive 4-step Wyze home security bundle configurator built with Next.js 16, React 19, and TypeScript.</strong>
</p>

<p align="center">
  <a href="https://ecomexperts-bundle-builder-sigma.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Live Demo on Vercel" /></a>
  <img src="https://img.shields.io/badge/Test_ID-47918-F5A623?style=flat-square" alt="Test ID 47918" />
  <img src="https://img.shields.io/badge/Next.js-16.5-1F1F1F?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Zod-4.6-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod 4.6" />
  <img src="https://img.shields.io/badge/Zustand-5.1-443E38?style=flat-square" alt="Zustand 5.1" />
  <img src="https://img.shields.io/badge/TanStack_Query-5.108-FF4154?style=flat-square&logo=reactquery&logoColor=white" alt="TanStack Query 5.108" />
  <img src="https://img.shields.io/badge/Vitest-4-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest 4" />
  <img src="https://img.shields.io/badge/Styling-CSS_Modules-4E2FD2?style=flat-square" alt="CSS Modules" />
  <img src="https://img.shields.io/badge/Assets-WebP_%2B_SVG-2CAF99?style=flat-square" alt="WebP + SVG" />
  <img src="https://img.shields.io/badge/i18n-Ready_(en)-2CAF99?style=flat-square" alt="i18n-Ready (en)" />
  <img src="https://img.shields.io/badge/Responsive-Desktop%20%7C%20Tablet%20%7C%20Mobile-4E2FD2?style=flat-square" alt="Responsive Desktop, Tablet, and Mobile" />
</p>

---

## Table of Contents

- [Overview](#overview)
- [Figma vs. Implementation](#figma-vs-implementation)
- [Requirements Coverage](#requirements-coverage)
- [Tech Stack](#tech-stack)
- [Design Palette](#design-palette)
- [Features at a Glance](#features-at-a-glance)
- [Getting Started](#getting-started)
- [Architecture](#architecture)
- [Multi-Language Ready (i18n)](#multi-language-ready-i18n)
- [API Contract](#api-contract)
- [Key Decisions & Tradeoffs](#key-decisions--tradeoffs)
- [Testing](#testing)

---

## Overview

Submission by **Daniel Hernández** (Manguito Developer) for the **EcomExperts Frontend Recruitment Exercise** (Test ID: `47918`).

**Live Demo:** [ecomexperts-bundle-builder-sigma.vercel.app](https://ecomexperts-bundle-builder-sigma.vercel.app/) · **API:** [`/api/bundle`](https://ecomexperts-bundle-builder-sigma.vercel.app/api/bundle)

**Wyze Home Security Bundle Builder** is an interactive, multi-step e-commerce bundle configurator. Shoppers customize cameras across color finishes, pick a cloud monitoring plan, add smart sensors and extra protection accessories, inspect product details in accessible modals, and save or restore their configured system directly in the browser.

The initial starter bundle renders immediately on the server from a validated static catalog (`getBundleCatalog()`), while client hydration restores saved `localStorage` state and synchronizes with `GET /api/bundle` without layout shift or hydration mismatches.

---

## Figma vs. Implementation

Side-by-side comparison across all three target viewports (**Desktop**, **Tablet**, and **Mobile**):

### Desktop (`>= 1024px` — Frame 1735)

| Figma Design | Live Implementation |
| :---: | :---: |
| <img src="docs/screenshots/figma-desktop.webp" alt="Figma desktop design (Frame 1735)" width="460" /> | <img src="docs/screenshots/app-desktop.webp?v=8" alt="Built desktop implementation (1280px)" width="460" /> |

### Tablet (`768px–1023px` — Frame 1736)

| Figma Design | Live Implementation |
| :---: | :---: |
| <img src="docs/screenshots/figma-tablet.webp" alt="Figma tablet suggested layout (Frame 1736)" width="420" /> | <img src="docs/screenshots/app-tablet.webp?v=8" alt="Built tablet implementation (840px)" width="420" /> |

### Mobile (`< 768px` — iPhone 13 & 14)

| Figma Design | Live Implementation |
| :---: | :---: |
| <img src="docs/screenshots/figma-mobile.webp" alt="Figma mobile design (iPhone 13 & 14)" width="260" /> | <img src="docs/screenshots/app-mobile.webp?v=8" alt="Built mobile implementation (390px)" width="260" /> |

---

## Requirements Coverage

Full traceability against the **EcomExperts Frontend Take-Home Bundle Builder** specification ([Figma reference](https://www.figma.com/design/JYf61etQVqeseX7oY5alGz/Frontend-Test-Figma?node-id=68-8088)):

| Requirement | Status | Implementation & Verification |
| --- | :---: | --- |
| **Two-Column Builder + Review Layout** | Done | Sticky `396px` **Your security system** panel beside the 4-step accordion (`BundleBuilder.tsx`, `ReviewPanel.tsx`). |
| **4-Step Accordion & `Next:` CTAs** | Done | **Step 1: Choose your cameras** (open on load), **Step 2: Choose your plan**, **Step 3: Choose your sensors**, **Step 4: Add extra protection**. Each header renders `STEP X OF 4`, its Figma `26×26` icon, `22px` `Gilroy-SemiBold` title, `N selected` count, rounded `10×7` triangle indicator, and a `Next: …` step-advance button (`StepAccordion.tsx`). |
| **Product Cards & Optional Elements** | Done | Data-driven rendering of optional discount pills (`Save 22%`, `Save 12%`), studio WebP photo, title, description + `Learn More` modal trigger, optional color variant chips, split quantity stepper, and compare-at/active pricing. Cards with total quantity `> 0` render the selected `#4E2FD2` border (`ProductCard.tsx`, `PlanCard.tsx`). |
| **Desktop Fidelity** | Done | Matched to Figma inspector values: self-hosted full `Gilroy` weights (`Regular`, `Italic`, `Medium`, `SemiBold`, `Bold`), `16px` card/panel radii, `2px` (`26px` tall, `22×22` thumb) variant chips, `4px` split stepper buttons with distinct enabled/disabled states, `4px` rounded financing badge, and `41×41` white review thumbnails (including `Fast Shipping`). |
| **Responsiveness (Tablet & Mobile)** | Done | **Tablet (`768px–1023px`)**: 3-column vertical product grid with centered bottom pair over a 2-column Review Panel with `"30-day hassle-free returns"`. **Mobile (`< 768px`)**: centered `"Let's get started!"` heading, full-bleed `0px`-radius lavender step & review panels, `N selected` visible on every header, zero horizontal overflow down to `375px`. |
| **Per-Variant Quantity Selector** | Done | Every finish (`White`, `Grey`, `Black`) tracks an independent quantity keyed by `${productId}:${variantId}` (`reducer.ts`). Switching finishes switches the card stepper to that finish's count without altering other finishes; every finish with count `> 0` appears as its own Review Panel line. Variantless items (e.g., `Wyze Duo Cam Doorbell`) omit the selector. |
| **Synchronized Quantity Steppers** | Done | Card steppers and Review Panel steppers share a single Zustand store (`useBundleStore.ts`). Changing either updates both controls, card selection state, step counters, shipping, financing, savings, and totals immediately. |
| **`"N selected"` Step Counter** | Done | Counts distinct selected items in each step (`pricing.ts`), dynamically updating on every add, remove, variant split, or plan change. |
| **Live Review Panel & Pricing Math** | Done | Groups active items under **Cameras, Sensors, Accessories, Plan** with `Fast Shipping` (`$5.99` -> `FREE`), vector 100% satisfaction guarantee badge, `as low as .../mo` 12-month financing estimate, struck-through compare-at total, active total, and savings callout — computed in integer cents (`pricing.ts`). |
| **Data-Driven JSON + Seeded Initial State** | Done | Entire catalog and starter selections live in `src/features/bundle-builder/data/bundle-catalog.json` and are validated at runtime with Zod (`catalog.schemas.ts`). Loads matching Figma Frame 1735 (including pre-populated sensors, microSD accessory, and `Cam Unlimited` plan). |
| **Backend API Route (`GET /api/bundle`)** | Bonus | Served via a Next.js App Router Route Handler (`src/app/api/bundle/route.ts`) with `Cache-Control` headers and TanStack Query background synchronization (`bundleApi.ts`). |
| **Persistence (`"Save my system for later"`)** | Done | Saves full bundle state (per-variant quantities, active finishes, selected plan, open step) to `localStorage` (`wyze-bundle-builder-v1`) with Zod validation (`storage.ts`). Reloading restores the exact saved system, plus a `"Reset to default"` action to return to the starter bundle. |
| **Checkout & `Learn More` Modals** | Done | Accessible modals (`Modal.tsx`, `CheckoutModal.tsx`, `LearnMoreModal.tsx`) with `Escape` / backdrop dismiss, itemized checkout receipt, and empty-bundle guard (`"Restore starter bundle"`). |
| **Clean-Clone Deliverable & Automated Tests** | Done | Public GitHub repo, live Vercel deployment, zero-config `npm install && npm run dev` / `npm run build`, and 82 automated Vitest + React Testing Library tests covering domain math, variant state, storage persistence, API route, i18n, and UI flows. |

---

## Tech Stack

| Layer | Technology | Version | Role |
| --- | --- | --- | --- |
| Framework | Next.js (App Router) | `16.5.0` | SSR shell, `GET /api/bundle` Route Handler, `cacheComponents`, `partialPrefetching` |
| UI Runtime | React & React DOM | `19.3.1` | Component rendering, hooks, accessible modals |
| Language | TypeScript | `^5` | Strict static contracts across domain, storage, API, and UI |
| Schema Validation | Zod | `^4.6.7` | Runtime validation for catalog payloads and `localStorage` persistence |
| Client State | Zustand | `^5.1.0` | Isolated per-mount vanilla store wrapping pure domain reducers |
| Data Fetching & Cache | TanStack Query (`@tanstack/react-query`) | `^5.108.6` | Client catalog synchronization, caching, and abort-safe background refetching |
| Styling | CSS Modules + CSS Custom Properties | Built-in | Scoped component styles and centralized tokens in `globals.css` |
| Typography | `next/font/local` (`Gilroy`) | Built-in | Self-hosted zero-CLS Wyze brand typography (`Regular`, `Italic`, `Medium`, `SemiBold`, `Bold`) |
| Unit & DOM Testing | Vitest + React Testing Library + `jsdom` | `^4.1.12` / `^16.3.3` | Domain pricing, reducer, storage, API route, and RTL interaction tests |
| User Interaction & Assertions | `@testing-library/user-event` & `jest-dom` | `^14.6.14` / `^7.0.1` | Realistic pointer/keyboard test coverage and DOM matchers |
| Linting | ESLint + `eslint-config-next` | `^10` / `16.5.0` | Code quality and Next.js rule enforcement |

---

## Design Palette

All color tokens are defined in `src/app/globals.css` under `:root` and consumed via CSS Custom Properties.

| Role | Swatch | Token | Hex | Usage |
| --- | --- | --- | --- | --- |
| Brand Purple | ![#4E2FD2](https://img.shields.io/badge/%234E2FD2-4E2FD2?style=flat-square) | `--color-brand` | `#4E2FD2` | Primary CTAs, focus rings, active borders |
| Brand Hover | ![#3F23B5](https://img.shields.io/badge/%233F23B5-3F23B5?style=flat-square) | `--color-brand-hover` | `#3F23B5` | Button and interactive hover state |
| Surface Lavender | ![#EDF4FF](https://img.shields.io/badge/%23EDF4FF-EDF4FF?style=flat-square) | `--color-surface` | `#EDF4FF` | Builder section surface and summary canvas |
| Teal Accent | ![#2CAF99](https://img.shields.io/badge/%232CAF99-2CAF99?style=flat-square) | `--color-teal` | `#2CAF99` | Savings badges, `FREE` indicators, active highlights |
| Active Chip Tint | ![#F6FFFC](https://img.shields.io/badge/%23F6FFFC-F6FFFC?style=flat-square) | `--color-chip-active-bg` | `#F6FFFC` | Selected card/chip subtle mint fill |
| Compare-At Red | ![#DE574B](https://img.shields.io/badge/%23DE574B-DE574B?style=flat-square) | `--color-price-strike` | `#DE574B` | Strikethrough compare-at prices |
| Primary Ink | ![#1F1F1F](https://img.shields.io/badge/%231F1F1F-1F1F1F?style=flat-square) | `--color-text-primary` / `--color-price-active` | `#1F1F1F` | Headings, body copy, active prices |
| Secondary Ink | ![#5C6470](https://img.shields.io/badge/%235C6470-5C6470?style=flat-square) | `--color-text-secondary` | `#5C6470` | Product descriptions and supporting labels |
| Muted Ink | ![#8A94A6](https://img.shields.io/badge/%238A94A6-8A94A6?style=flat-square) | `--color-text-muted` | `#8A94A6` | Step labels, footnotes, secondary captions |
| Border | ![#E5E9F2](https://img.shields.io/badge/%23E5E9F2-E5E9F2?style=flat-square) | `--color-border` | `#E5E9F2` | Card outlines and input boundaries |
| Card Surface | ![#FFFFFF](https://img.shields.io/badge/%23FFFFFF-FFFFFF?style=flat-square) | `--color-surface-card` / `--color-bg` | `#FFFFFF` | Page background and elevated card surfaces |
| Divider | ![#D6E0F0](https://img.shields.io/badge/%23D6E0F0-D6E0F0?style=flat-square) | `--color-divider` | `#D6E0F0` | Section separators inside Review Panel |
| Stepper Surface | ![#F5F7FA](https://img.shields.io/badge/%23F5F7FA-F5F7FA?style=flat-square) | `--color-stepper-bg` | `#F5F7FA` | Quantity stepper track background |
| Brand Tint | ![#F3F0FF](https://img.shields.io/badge/%23F3F0FF-F3F0FF?style=flat-square) | `--color-brand-tint` | `#F3F0FF` | Selected pill and subtle brand tint |

---

## Features at a Glance

| Feature | Behavior |
| --- | --- |
| **4-Step Accordion Builder** | Walks through `Choose your cameras`, `Choose your plan`, `Choose your sensors`, and `Add extra protection` (`STEP 1 OF 4` open by default) with live `N selected` counters and `Next:` step-advance buttons. |
| **Per-Variant Quantity Tracking** | Multi-color cameras track quantities independently per finish (`White`, `Grey`, `Black`) while highlighting the product card whenever total quantity across finishes is `> 0`. Variantless hardware (such as `Wyze Duo Cam Doorbell`) binds directly to a single stepper. |
| **Bidirectional Live Review Panel** | Groups active selections under `CAMERAS`, `SENSORS`, `ACCESSORIES`, and `PLAN` with synchronized steppers, dynamic `Fast Shipping` (`$5.99` -> `FREE`), 100% satisfaction guarantee badge, 12-month financing estimate, compare-at vs. active totals, and bundle savings banner. |
| **Catalog API (`GET /api/bundle`)** | Serves the validated JSON catalog (`bundle-catalog.json`) from a Next.js Route Handler with `Cache-Control` headers. |
| **Save & Restore (`localStorage`)** | `"Save my system for later"` persists the configured bundle under `wyze-bundle-builder-v1`, restores it automatically on reload, and reveals `"Reset to default"` when modified or saved. |
| **Accessible Modals & Empty State** | Includes `Learn More` product/plan detail modals and an itemized `Checkout` summary modal. When all items are removed, Checkout disables, shipping/financing/savings rows hide cleanly, and `"Restore starter bundle"` appears. |
| **Responsive Breakpoints** | **Desktop (`>= 1024px`)**: sticky `396px` Review Panel beside horizontal cards. **Tablet (`768px–1023px`)**: 3-column vertical camera grid (centered bottom pair) over a two-column Review Panel. **Mobile (`< 768px`)**: centered heading, per-step `N selected` badges on all headers, and single-column flow. |

---

## Getting Started

### Prerequisites

- **Node.js 20+** and **npm**

### Clean-Clone Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts Reference

| Command | Underlying Script | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start the local Next.js development server |
| `npm run build` | `next build` | Build the production bundle and prerender routes |
| `npm run start` | `next start` | Serve the production build |
| `npm run lint` | `eslint` | Run ESLint across the workspace |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type checking |
| `npm run test` | `vitest run` | Run Vitest unit, API route, and RTL test suites |
| `npm run test:watch` | `vitest` | Run Vitest in interactive watch mode |

---

## Architecture

The codebase follows a **Screaming Architecture** layout separating thin Next.js route entrypoints, the `bundle-builder` domain/UI feature, reusable UI primitives, and static product assets:

```text
ecomexperts-bundle-builder/
├── public/
│   └── images/products/               # Optimized WebP photography & plan/sensor SVGs
└── src/
    ├── __tests__/
    │   └── setup.ts                   # Vitest + jest-dom global setup
    ├── app/
    │   ├── api/bundle/route.ts        # GET /api/bundle Route Handler
    │   ├── globals.css                # Design tokens & base styles
    │   ├── layout.tsx                 # Gilroy local font, QueryProvider, I18nProvider & metadata
    │   └── page.tsx                   # Static-shell SSR entrypoint
    ├── features/bundle-builder/
    │   ├── __tests__/
    │   │   ├── api-bundle.test.ts     # GET /api/bundle contract & header tests
    │   │   ├── bundle-builder.test.tsx# End-to-end RTL interaction tests
    │   │   ├── data-layer.test.ts     # bundleApi & isolated Zustand store tests
    │   │   ├── pricing-and-state.test.ts # Integer-cent math, reducer & Hub lock tests
    │   │   └── storage.test.ts        # localStorage schema & normalization tests
    │   ├── api/
    │   │   └── bundleApi.ts           # Typed /api/bundle fetcher, error class & query key
    │   ├── components/
    │   │   ├── icons/                 # StepCameraIcon, SatisfactionGuaranteeBadge & SVGs
    │   │   ├── BundleBuilder.tsx      # Stateful container wired to useBundleBuilder
    │   │   ├── BundleBuilder.types.ts # Container props contract
    │   │   ├── BundleBuilderView.tsx  # Responsive layout shell
    │   │   ├── BundleBuilderView.types.ts # Layout shell props contract
    │   │   ├── CheckoutModal.tsx      # Itemized checkout summary dialog
    │   │   ├── CheckoutModal.types.ts # Checkout dialog props contract
    │   │   ├── ColorVariantSelector.tsx # Color finish chip selector
    │   │   ├── ColorVariantSelector.types.ts # Color selector props contract
    │   │   ├── LearnMoreModal.tsx     # Product/plan highlight modal
    │   │   ├── LearnMoreModal.constants.ts # Step-to-eyebrow lookup map
    │   │   ├── LearnMoreModal.types.ts # Learn More modal props & target union
    │   │   ├── PlanCard.tsx           # Monitoring plan selection card
    │   │   ├── PlanCard.types.ts      # Plan card props contract
    │   │   ├── ProductCard.tsx        # Hardware card with variant & stepper controls
    │   │   ├── ProductCard.types.ts   # Product card props contract
    │   │   ├── ReviewPanel.tsx        # Live grouped summary, shipping & financing
    │   │   ├── ReviewPanel.types.ts   # Review panel props contract
    │   │   ├── StepAccordion.tsx      # Collapsible 4-step accordion container
    │   │   ├── StepAccordion.constants.ts # Step icon & copy key lookup maps
    │   │   └── StepAccordion.types.ts # Step accordion props contract
    │   ├── constants/
    │   │   └── bundle.ts              # Shared category label key mappings
    │   ├── data/
    │   │   └── bundle-catalog.json    # Single-source catalog & starter quantities
    │   ├── domain/
    │   │   ├── catalog.schemas.ts     # Zod schemas for catalog validation & safe image paths
    │   │   ├── catalog.ts             # Static catalog loader & Zod parser wrapper
    │   │   ├── pricing.ts             # Integer-cent pricing, totals, savings & financing
    │   │   ├── reducer.ts             # Pure state reducer, variant tracking & Hub rules
    │   │   ├── storage.schemas.ts     # Zod schemas & prototype-pollution key filters
    │   │   └── storage.ts             # Validated localStorage persistence
    │   ├── hooks/
    │   │   └── useBundleBuilder.ts    # Zustand store + TanStack Query + localStorage hydration
    │   ├── store/
    │   │   ├── useBundleStore.ts      # Vanilla Zustand store factory & selector hook
    │   │   └── useBundleStore.types.ts# Store state, actions & API contracts
    │   └── types/
    │       └── bundle.ts              # Shared TypeScript contracts
    └── shared/
        ├── lib/i18n/                  # Typed i18n registry, provider, utils & en locales
        ├── providers/
        │   ├── QueryProvider.tsx      # Per-client TanStack QueryClientProvider
        │   └── QueryProvider.types.ts # QueryProvider props contract
        └── ui/
            ├── Badge/                 # Badge.tsx, Badge.types.ts, Badge.module.css
            ├── Button/                # Button.tsx, Button.types.ts, Button.module.css
            ├── Collapsible/           # Collapsible.tsx, Collapsible.types.ts, Collapsible.module.css
            ├── Eyebrow/               # Eyebrow.tsx, Eyebrow.types.ts, Eyebrow.module.css
            ├── LinkButton/            # LinkButton.tsx, LinkButton.types.ts, LinkButton.module.css
            ├── Modal/                 # Modal.tsx, Modal.types.ts, Modal.constants.ts, Modal.module.css
            ├── PriceTag/              # PriceTag.tsx, PriceTag.types.ts, PriceTag.module.css
            ├── QuantityStepper/       # QuantityStepper.tsx, QuantityStepper.types.ts, QuantityStepper.module.css
            └── Thumbnail/             # Thumbnail.tsx, Thumbnail.types.ts, Thumbnail.module.css
```

### Path Aliases

Both `tsconfig.json` and `vitest.config.mts` map explicit path aliases for cross-folder imports. Barrel `index.ts` files are intentionally omitted—all cross-folder imports target concrete modules directly, while same-directory companions (`./ProductCard.types`, `./ProductCard.module.css`) use relative `./` imports.

| Alias | Target | Usage |
| --- | --- | --- |
| `@/*` | `./src/*` | App Router routes and root-level source modules |
| `@features/*` | `./src/features/*` | Feature domain logic, hooks, types, constants, and components |
| `@shared/*` | `./src/shared/*` | Shared cross-feature modules |
| `@lib/*` | `./src/shared/lib/*` | Shared libraries (such as `@lib/i18n/I18nProvider`) |
| `@ui/*` | `./src/shared/ui/*` | Reusable UI primitives (`@ui/Modal/Modal`, `@ui/QuantityStepper/QuantityStepper`) |

### Next.js 16 Rendering & Data Flow

`next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`:

1. **Server Entry (`src/app/page.tsx`)**: Reads the statically imported catalog via `getBundleCatalog()` and passes `initialCatalog` into `<BundleBuilder />`, ensuring the starter bundle renders on the initial SSR response with zero layout shift.
2. **Catalog Route (`GET /api/bundle`)**: `src/app/api/bundle/route.ts` serves the validated catalog with `Cache-Control: public, max-age=0, must-revalidate`, enabling static prerendering at build time while ensuring browsers always revalidate updated asset paths.
3. **Client Hydration (`useBundleBuilder` + Zustand + TanStack Query)**: A per-mount Zustand store (`createBundleStore`) initializes synchronously from `initialCatalog`, a single `useEffect` (guarded by `hasHydratedRef`) restores any saved `localStorage` state validated by `StoredBundleStateSchema`, and TanStack Query (`fetchBundleCatalog` + `BundleCatalogSchema`) synchronizes `/api/bundle` in the background without blocking SSR or causing hydration mismatches.

---

## Multi-Language Ready (i18n)

All UI copy, ARIA labels, modal headings, status messages, and pricing callouts are centralized under `src/shared/lib/i18n/` and consumed via `useI18n()` / `t(key, params)`:

- **Default Locale (`en`)**: Configured with English (`en`) out of the box via static JSON dictionaries (`translations/en/common.json` and `translations/en/bundleBuilder.json`), keeping Next.js 16 `cacheComponents: true` prerendering and SSR hydration deterministic.
- **Strictly Typed Keys**: `I18n.config.ts` derives a compile-time `TranslationKey` dot-path union directly from the `en` dictionaries and resolves `{{param}}` interpolations with automatic fallback to `DEFAULT_LANGUAGE`.
- **Provider & Persistence**: `<I18nProvider>` wraps the root layout (`src/app/layout.tsx`), syncs `wyze_bundle_language` from `localStorage` after mount, and provides a standalone default fallback so isolated component tests run without extra wrappers.

### Adding a New Language (e.g. `es`)

1. **Add locale JSON files**: Create `src/shared/lib/i18n/translations/es/common.json` and `src/shared/lib/i18n/translations/es/bundleBuilder.json` matching the `en` key structure.
2. **Register the locale**: Add `es: { name: "Spanish", nativeName: "Español" }` to `SUPPORTED_LANGUAGES` in `src/shared/lib/i18n/I18n.constants.ts`, import both JSON files in `src/shared/lib/i18n/I18n.config.ts`, and add the `es` entry to `RESOURCES`.

---

## API Contract

### `GET /api/bundle`

Returns the full validated bundle catalog used by both SSR initialization and client synchronization.

- **Status**: `200 OK`
- **Headers**:
  - `Content-Type: application/json`
  - `Cache-Control: public, max-age=0, must-revalidate`
- **Response Shape (`BundleCatalog`)**:

```json
{
  "initialOpenStepId": "cameras",
  "initialPlanId": "cam-unlimited",
  "defaultMaxQuantity": 99,
  "financingMonths": 12,
  "shipping": {
    "label": "Fast Shipping",
    "compareAtPrice": 5.99,
    "activePrice": 0,
    "isFree": true
  },
  "steps": [
    {
      "id": "cameras",
      "stepLabel": "STEP 1 OF 4",
      "title": "Choose your cameras",
      "nextLabel": "Next: Choose your plan",
      "nextStepId": "plan"
    }
  ],
  "products": [
    {
      "id": "wyze-cam-v4",
      "stepId": "cameras",
      "name": "Wyze Cam v4",
      "description": "The clearest Wyze Cam ever made.",
      "badge": "Save 22%",
      "unitPrice": 27.98,
      "compareAtPrice": 35.98,
      "imageSrc": "/images/products/wyze-cam-v4-white.webp",
      "initialQuantity": 0,
      "maxQuantity": 99,
      "variants": [
        {
          "id": "white",
          "label": "White",
          "swatchHex": "#FFFFFF",
          "imageSrc": "/images/products/wyze-cam-v4-white.webp",
          "initialQuantity": 1
        }
      ],
      "learnMore": {
        "summary": "2.5K QHD clarity with enhanced color night vision and Wi-Fi 6 support for indoor or outdoor coverage.",
        "highlights": ["2.5K QHD resolution with Wide Dynamic Range"]
      }
    }
  ],
  "plans": [
    {
      "id": "cam-unlimited",
      "name": "Cam Unlimited",
      "description": "Unlimited cameras, AI detection, and 14-day cloud recording.",
      "badge": "Save 23%",
      "unitPrice": 9.99,
      "compareAtPrice": 12.99,
      "billingPeriod": "mo",
      "imageSrc": "/images/products/cam-unlimited.svg",
      "learnMore": {
        "summary": "...",
        "highlights": ["..."]
      }
    }
  ]
}
```

---

## Key Decisions & Tradeoffs

| Topic | Decision & Rationale |
| --- | --- |
| **Wyze Cam Pan v3 Pricing Discrepancy** | The Figma Step 1 product card lists `Wyze Cam Pan v3` at `$39.98` compare-at / `$34.98` active (`Save 12%`), whereas the static Review Panel mockup displays `$57.98 / $47.98` at quantity `2` (`$238.81` compare / `$187.89` active, `$50.92` savings). Card unit pricing (`$39.98` / `$34.98`) is treated as the single source of truth across cards, Review Panel, and Checkout so qty `2` computes `$79.96 / $69.96`, yielding starter totals of `$260.79` compare / `$209.87` active while preserving the exact `$50.92` bundle savings. All currency calculations run in integer cents (`toCents` / `formatCents`) to eliminate floating-point drift. |
| **Smart Hub Dependency Rule** | `Wyze Sense Hub (Required)` (`$29.92` -> `FREE`) is capped at `maxQuantity: 1` to avoid inflating `$0` savings. Whenever any non-hub sensor transitions from `0` to `>= 1`, the Hub is automatically set to `1` and locked against decrementing below `1`; once all non-hub sensors return to `0`, the Hub unlocks and can be decremented to `0`. |
| **Variant Labels & 12-Month Financing** | Review Panel and Checkout rows keep clean product titles (e.g., `Wyze Cam v4`) when only the default first color (`White`) is selected, appending `(Color)` whenever a non-default finish or 2+ finishes of the same product have `qty > 0`. The 12-month financing pill is computed dynamically as `Math.round(totalActiveCents / 12)` (`$17.49/mo` on the `$209.87` starter bundle) and hidden when the active total is `$0.00`. |
| **`localStorage` Persistence & Zero-Config Deploy** | Saved bundles persist client-side under `wyze-bundle-builder-v1` with strict version and schema validation (`parseStoredBundleState` + `normalizeBundleState`) instead of an external database, keeping the app self-contained from a clean clone and deployable with zero environment variables. |
| **Product Photography & Vector Assets** | Real Figma studio product photography for cameras, sensors, and storage accessories is optimized to WebP (`public/images/products/*.webp`, including `White`, `Grey`, and `Black` finishes), paired with the Figma SVG camera icon (`StepCameraIcon`), a traced vector 100% satisfaction guarantee seal, and crisp SVG icons for bonus hardware, monitoring plans, steps, and shipping. |
| **Steps 2–4 Optional Catalog Items** | Steps 2–4 include realistic zero-quantity optional Wyze catalog items (`Cam Plus`, `No Monitoring Plan`, `Wyze Sense Entry Sensor v2`, and `Wyze Solar Panel`) so expanding Steps 2–4 provides a full multi-option shopping flow while keeping initial load identical to Figma; official Wyze studio photography for `Wyze Sense Entry Sensor v2` and `Wyze Solar Panel` is also optimized to WebP alongside the Figma originals. |

---

## Testing

The test suite lives in `src/features/bundle-builder/__tests__/` and runs under Vitest + jsdom (`src/__tests__/setup.ts`):

| Suite | File | Coverage |
| --- | --- | --- |
| Domain & Pricing | `pricing-and-state.test.ts` | Catalog defensive cloning, integer-cent math (`toCents` / `formatCents`), Smart Hub auto-lock/unlock rules, variant tracking, and financing calculation |
| Persistence | `storage.test.ts` | `wyze-bundle-builder-v1` serialization, schema rejection, empty-bundle restoration, and state normalization |
| API Route | `api-bundle.test.ts` | `GET /api/bundle` `200` status, `Cache-Control` headers, and validated catalog payload counts |
| Data Layer | `data-layer.test.ts` | `fetchBundleCatalog` validation/errors and per-mount Zustand store isolation & sync |
| UI Integration | `bundle-builder.test.tsx` | Step accordion flow, color swatch & stepper synchronization, Review Panel updates, `Learn More` / `Checkout` modals, save/reset, and empty-state recovery |

Run the full verification checks:

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

---

<p align="center"><img src="docs/manguito-dev.webp" height="22" alt="Manguito Developer" /> Built by <strong>Daniel Hernández</strong> (Manguito Developer) · <a href="https://github.com/ManguitoDeveloper">GitHub</a> · <a href="https://www.linkedin.com/in/manguito-dev/">LinkedIn</a></p>
