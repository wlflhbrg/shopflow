# ShopFlow – Project Goals

Last updated: 2026-08-09

## Product vision

ShopFlow is a German-language shopping-list app that makes shopping in a specific supermarket faster and more reliable than a generic checklist. Its main differentiator is a guided shopping mode that orders products by the actual aisle sequence of the selected store.

The first reference store is **REWE Sachsenheim**. The first version is intended to be publicly releasable, while the name ShopFlow remains a working title until trademark, domain, and app-store checks are complete.

## Product principles

- The app UI is German.
- Code, APIs, variables, comments, and database identifiers are English.
- Business logic stays outside route and UI components.
- New work is developed on feature branches, not directly on `main`.
- The target architecture separates Presentation, Application, Domain, and Infrastructure responsibilities.
- Store-layout data must be replaceable and must not be hard-coded into screens.
- The app remains useful offline; cloud synchronization is additive, not a prerequisite for opening a list in a store.

## Current baseline

Implemented on `main` at commit `92f3900`:

- Create, open, rename, and delete shopping lists.
- Select and change the supported store for a list.
- Add and check off shopping items, including undo support.
- Edit item names and quantities from 1 to 999, including migration of older saved lists.
- Reorder open items manually within the same store section and retain that order offline.
- German product catalog with aliases and quantity-aware matching.
- Product autocomplete plus recent and frequent quick-add entries.
- Preliminary REWE Sachsenheim layout and section-based sorting.
- Planning mode and guided shopping mode.
- Shopping progress, section navigation, and automatic section advancement.
- Versioned local persistence for lists and product history on iOS, Android, and web.
- Safe hydration, storage-error handling, UUID-based IDs, delete/undo actions, and CI validation.
- Automated coverage for persistence, product matching, store sorting, and shopping-session behavior.

Important technical facts:

- Expo SDK 54, React Native 0.81, React 19, Expo Router 6, and strict TypeScript.
- Supabase is not installed or configured in the repository.
- The REWE Sachsenheim aisle order is explicitly provisional and still needs in-store validation.

## Current working branch

Progress on `feat/m2-finish-shopping`:

- Builds on the device-tested and merged manual item ordering from PR #4.
- Separates open and completed items in planning mode without changing the guided store route.
- Adds an explicit, confirmed finish-shopping action in guided mode.
- Archives each completed shopping trip with timestamp, store, item quantities, and checked state.
- Clears the active list after finishing while preserving the list and its shopping history.
- Supports undo for a completed trip and migrates version 1–3 local data to storage version 4.
- Shows completed-trip counts in the list overview and a persistent per-list history; 66 tests pass.

## Milestones

### M1 – Reliable local app

Goal: A shopping list survives app restarts and the core flow is testable.

- Introduce a repository interface for shopping lists.
- Implement native local persistence with an Expo-compatible storage solution.
- Hydrate state safely and show loading/error states.
- Persist list, item, store, checked-state, and undo-relevant changes.
- Replace timestamp-based IDs with collision-safe IDs.
- Add unit tests for product matching, store sorting, shopping-session progression, and persistence mapping.
- Add `typecheck` and `test` scripts and a basic GitHub Actions workflow.
- Remove unused Expo starter screens and components.

Definition of done: Lists survive a full app restart on iOS and Android; lint, typecheck, and tests pass in CI.

### M2 – Complete single-user MVP

Goal: A user can manage a real weekly shop without developer defaults.

- Add store selection when creating or editing a list.
- Support deleting, editing, reordering, and setting quantities for items.
- Separate completed items cleanly and provide a finish-shopping action.
- Improve empty, loading, error, and unsupported-store states.
- Validate the REWE Sachsenheim section order in the physical store.
- Expand and test the product catalog based on real shopping-list inputs.
- Add accessibility labels/states and basic analytics-safe error reporting.

Definition of done: A fresh install can create a list, select REWE Sachsenheim, plan the shop, complete the guided route, and retain the result offline.

### M3 – Account and synchronization

Goal: Lists synchronize reliably across devices and can later be shared.

- Introduce Supabase through the Infrastructure layer.
- Add authentication with a low-friction sign-in flow.
- Design list ownership, membership, items, stores, and layouts with Row Level Security.
- Implement offline-first synchronization and deterministic conflict handling.
- Add shared-list invitations and near-real-time updates.
- Document schema migrations and environment setup without committing secrets.

Definition of done: Two signed-in devices can edit the same shared list, recover from temporary offline use, and converge without silently losing data.

### M4 – Store intelligence

Goal: ShopFlow becomes meaningfully better than Bring! for a known store.

- Support multiple stores and versioned store layouts.
- Provide selectable shopping strategies: fastest route, savings mode, freshness first, and family mode.
- Add a workflow for reporting and correcting product-to-section assignments.
- Introduce offer data only through lawful and maintainable sources.
- Match offers to list items and send opt-in, relevant notifications.

Definition of done: The same list can produce a useful route for multiple stores and explain why an offer or route recommendation was shown.

### M5 – Public release readiness

Goal: Publish a stable first public version.

- Finalize branding after trademark, domain, and app-store checks.
- Add privacy policy, terms, consent handling, account deletion, and data export.
- Complete security, performance, accessibility, and crash-recovery reviews.
- Add production builds, release channels, monitoring, and store metadata.
- Run a limited beta before the public launch.

## Immediate next step

Verify completed-item separation, finish confirmation, undo, persistence, and shopping history on a physical iPhone, then merge the feature branch. Continue M2 with empty/loading/error-state improvements. Do not add Supabase until the complete single-user MVP is reliable offline.
