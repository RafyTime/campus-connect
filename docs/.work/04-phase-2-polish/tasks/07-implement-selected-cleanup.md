# 07: Consolidate browser journeys under e2e

**What to build:** Move cross-feature Playwright journeys out of application routes into root e2e/, keeping their behavior and disposable-data setup intact.

**Blocked by:** [05: Review architecture and select bounded cleanup](05-review-architecture-and-select-cleanup.md)

**Status:** completed

**Category:** enhancement

**Spec:** [Accepted cleanup scope](../cleanup-decision.md)

## Acceptance criteria

- [x] All route-level *.e2e.ts files move directly to e2e/; event-form.testing.ts moves to e2e/support/ with imports updated.
- [x] The ordinary Playwright config explicitly discovers these journeys without discovering e2e/updates/pwa.spec.ts; the separate two-build update config retains its own discovery.
- [x] Existing journey assertions, service-worker policies, temporary database setup and test-account tools are preserved.
- [x] Unit and operation tests remain colocated; no product routes, URLs or behavior change.
- [x] Test discovery is checked for omissions or duplicates; the complete existing quality command passes on disposable local data.
- [x] Documentation and current references affected by this move are updated, without rewriting historical test results.

## Implementation tasks

- [x] Follow the E2E entries in the [file map](../organization-file-map.md), and update configuration, helper imports and relevant source references.
- [x] Record discovery comparison and quality results. Do not add tests of file locations.

## Comments

2026-11-13: Ticket 05 selected this as ticket 07's bounded implementation. Other cleanup is split into tickets 11-14. No deployment, production data changes, push or PR is authorized by this ticket.

2026-11-24 implementation: Moved the 17 route-level journeys from `src/routes/` to `e2e/` and `event-form.testing.ts` to `e2e/support/`, updating the five helper imports. `playwright.config.ts` now sets `testDir: './e2e'` with `testMatch: '*.e2e.ts'`. `playwright.updates.config.ts` is unchanged. Service-worker policy, the temporary database, seed/fixture/test-account commands and all assertions are unchanged. Discovery check (`playwright test --list`, paths normalized): ordinary config 140 tests in 17 files before and after, identical test lists, no duplicates, and `e2e/updates/pwa.spec.ts` not discovered. The update config lists 3 tests in 1 file before and after. No current docs (README, ADRs, GLOSSARY) referenced the old paths. Historical evidence and earlier ticket comments keep their original paths. Validation: `vp run quality` passed on disposable data: 196 unit, 140 e2e, 3 update journeys, build. A fresh worktree without `.env` fails `authentication-logging.spec.ts` with "ORIGIN is not set", on the base commit too. A gitignored `.env` copied from `.env.example` fixes it.
