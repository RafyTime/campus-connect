# 11: Organize library code by module ownership

**What to build:** Apply the accepted module-local server layout so Events, Participation, Groups, Accounts and Locations have predictable homes, with explicit imports and preserved behavior.

**Blocked by:** [07: Consolidate browser journeys under e2e](07-implement-selected-cleanup.md)

**Status:** completed

**Category:** enhancement

**Spec:** [Accepted cleanup scope](../cleanup-decision.md)

## Acceptance criteria

- [x] Retained library files follow the accepted [file map](../organization-file-map.md), adjusted explicitly for changes since fee222a. No source file is silently omitted.
- [x] Product code lives under lib/modules/<name>/ with module-local server/ implementations; shell and named shared presentation/time helpers have their documented homes.
- [x] Generated UI primitives, lib/utils.ts, central database/migrations, Group-key policy, campus catalog and production/test fixture writers retain the documented locations.
- [x] Direct imports remain traceable; no universal barrels, pass-through abstractions, speculative interfaces or product behavior changes are introduced.
- [x] Imports, auth generation command, seed/CLI references, service-worker offline-page import and the map test's Vite manifest source key follow the moves.
- [x] Lazy DB/auth initialization, server-only import protection and Unicode Group-name uniqueness remain intact.
- [x] Timezone ownership moves to shared campus-time policy in a distinct commit; the value and formatting behavior stay unchanged.
- [x] All valid tests move with their implementation. Starter deletion and test pruning are left to ticket 12.
- [x] Complete quality passes using the existing disposable setup, including worker typechecking, browser journeys, real two-build updates and production build. Discovery and browser/server import protection are verified.
- [x] A concise implementation record explains the final locations and any justified deviation from the map.

## Implementation tasks

- [x] Reconcile the mapping with the current tree, especially any ticket 04 seed changes; retain intentional policies rather than restoring old paths blindly.
- [x] Move code and update imports/configuration in a behavior-preserving commit.
- [x] Correct timezone ownership separately, then record proportionate checks and full quality results.

## Comments

The dependency on 07 serializes edits to browser tests and avoids moving an already-changing test tree. Ticket 04 remains independent and owns seed safety; if it runs first, adapt this map to its result. Do not redesign fixtures or deeper module interfaces here. No UI redesign or prototype is needed for import-only changes.

### 2026-11-24 implementation record

Commits: `670e763` moves files and updates imports, and `ec5a9dd` corrects timezone ownership. The second commit has no behavior change.

**Final locations.** Product code lives under `src/lib/modules/{events,participation,groups,accounts,locations}/`. Each module keeps its server operations and their tests in a module-local `server/` folder. Shell code is in `src/lib/shell/`. Explicit shared helpers (`campus-time.ts`, `display-initials.ts`, `host-avatar.svelte`) are in `src/lib/shared/`. Remote-image policy is now `src/lib/server/remote-images.ts`, and the seed library is `src/lib/server/seed/seed.ts` beside its CLI. These items stay in place: `components/ui/`, `utils.ts`, `server/db/`, `group-name.ts`, `campus-catalog.ts`, `clock.ts`, `fixtures.ts` and `server/testing/`. The old `server/application/` folder is gone.

**Reconciliation with the fee222a map.** All 68 `Move` rows were applied as written. Ticket 07 had already applied the e2e rows. The map does not list `server/testing/adversarial-fixtures.ts` or its `cli.ts`, because ticket 04 added them. They stay in `server/testing/` as test-only fixture writers, and their imports follow the seed and remote-image moves. Remove candidates (`destination-placeholder.svelte`, `index.ts`, `vitest-examples/`, `routes/demo/`) are untouched and left to ticket 12.

**Import deviation.** Same-module imports keep the original relative style. Relative imports that crossed a module boundary after the move, such as `../../../server/remote-images`, were rewritten as direct `#lib/...` imports to keep them traceable. No barrels or wrappers were added.

**Config and references updated:** the `auth:schema` config path, the Vite manifest key in `e2e/event-maps.e2e.ts` (`src/lib/modules/locations/event-map.ts`) and the service-worker `offline.html?raw` import. The seed and fixture CLI paths are unchanged. Historical evidence files under `docs/evidence/` still cite the old paths as records of earlier checks. Permanent documentation is refreshed in ticket 12.

**Timezone.** `campusTimeZone = 'Europe/Berlin'` is now owned by `shared/campus-time.ts`. Event authoring and server discovery import it from there. The redundant `CAMPUS_TIME_ZONE` alias was removed. The value and formatting are unchanged.

**Checks.**

- Discovery before and after, compared by test name with no differences: unit 196 tests in 19 files, Playwright 140 tests in 17 files, and two-build updates 3 tests in 1 file.
- `vp run quality` passed 10/10 on disposable data: lint, check including worker `tsc`, 196 unit tests, 140 e2e, 3 updates and the production build.
- Server-only protection: a temporary import of `#lib/modules/events/server/events.js` into `routes/+page.svelte` failed the build with `server_only_import`. The probe was reverted.
- Lazy DB/auth modules and `group-name.ts` moved without content changes, or stayed in place.

**Pre-existing issue, not fixed:** `bun run auth:schema` fails both before and after this ticket. better-auth expects an exported `auth` instance, but ADR 0001 exposes only the lazy `getAuth()`. The script path is updated for the new location.
