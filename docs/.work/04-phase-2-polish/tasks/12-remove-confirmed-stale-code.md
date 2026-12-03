# 12: Remove confirmed starter code and obsolete Group tests

**What to build:** Delete verified unused examples and Group helpers, retaining meaningful behavior tests and required preview fixtures.

**Blocked by:** [11: Organize library code by module ownership](11-organize-library-modules.md)

**Status:** completed

**Category:** enhancement

**Spec:** [Accepted cleanup scope](../cleanup-decision.md)

## Acceptance criteria

- [x] Current repository-wide reference checks confirm each deletion candidate remains unused, including links from submission documents.
- [x] Remove confirmed demo routes, greeting implementations/tests and destination-placeholder; retain routes/preview and its acceptance-test consumers.
- [x] Remove recordGroupMembership and assertGroupMutable, their unused result types and three helper-only Group cases when no active callers remain.
- [x] Remove only the redundant Groups failed-owner rollback case; retain the stronger memory/file transaction test, direct database constraints and current-operation cases.
- [x] If lib/index.ts and bare #lib are removed, verify no consumers require them and preserve #lib/* and UI generator alias resolution.
- [x] Review the sole greeting browser-component test, the empty client Vitest project and unused vitest-browser-svelte/@vitest/browser-playwright dependencies together. Preserve real Playwright E2E and server test infrastructure; keep dependency lockfiles consistent.
- [x] Deletion and necessary dependency/configuration changes are separate from path moves. No new smoke tests are added solely to prove deleted examples are absent.
- [x] Complete quality passes; the result record names removed cases and the current requirements or stronger evidence retained.
- [x] The clock-helper test and email non-disclosure assertion remain untouched pending an explicit requirement decision; no broad test-suite pruning occurs.

## Implementation tasks

- [x] Use the stale-code inventory and case-level evidence in the [organization audit](../organization-audit.md), rechecking references at the implementation revision.
- [x] Delete confirmed items in focused commits; update current documentation references.
- [x] Run retained meaningful tests and the complete quality gate with disposable data.

## Comments

The dependency on 11 serializes changes to the same Group operations and imports. Unused seed exports remain ticket 04 follow-up rather than an excuse to change seed semantics here. Test pruning is requirement-specific; the audit is not permission to remove whole Group suites.

2026-11-24: Completed on top of 23856ee. A repository-wide reference check (source, config, README, docs, deployment notes) found no consumers outside the deleted files themselves; no submission document links to the demo URLs.

- Removed starter code: all of `src/routes/demo/` (including its separate Better Auth login actions), `src/lib/components/destination-placeholder.svelte` and `src/lib/vitest-examples/` (greeting implementation, `greet.spec.ts`, `Welcome.svelte.spec.ts`). `routes/preview` and its E2E consumers are unchanged.
- With the only browser-component test gone, removed the client Vitest project, so `vite.config.ts` runs one Node test project over `src/**/*.{test,spec}.{js,ts}`, and removed `vitest-browser-svelte` and `@vitest/browser-playwright` with `bun remove` (`bun install --frozen-lockfile` reports no changes). Playwright E2E, `@playwright/test`, `playwright` and the update config are untouched. README and `docs/deployment.md` no longer mention browser-component tests.
- Removed the empty `src/lib/index.ts` and the bare `#lib` import. No source imports bare `#lib`. `#lib/*` remains. shadcn-svelte resolves the `components.json` alias `"lib": "#lib"` by resolving `#lib/noop.js` against the package imports, which `#lib/*` still covers (`import.meta.resolve('#lib/noop.js')` → `src/lib/noop.js`).
- Removed `recordGroupMembership`, `assertGroupMutable` and their `GroupMembershipRecordResult` and `GroupMutationAccess` types. Removed four `groups.spec.ts` cases: "rejects a second membership for the same User and Group", "rejects a second owner for the same Group", "blocks ordinary Users from editing the system-managed Campus Updates Group" and "rolls back Group creation when the owner membership cannot be inserted". The remaining evidence: "lets the database reject a duplicate membership and a second owner" (direct database constraints), "returns explicit results for missing and system-managed Groups" (actual `editGroup`), and `group-transactions.spec.ts` "leaves neither a Group nor a membership after failed owner insertion" (memory and file-backed SQLite, also checks memberships).
- Kept untouched: `server/testing/clock.spec.ts`, the email non-disclosure assertion in `core-security.e2e.ts`, and all other Group cases. No tests were added.
- Counts: unit 196 tests / 19 files before, 190 / 17 after (−2 greeting, −4 Group). E2E 140 in 17 files and 3 update tests before and after. `vp run quality` passed on disposable local data.

2026-12-03: Deviation accepted by Leo. The ticket 13 review fixes also removed the unused `campusTags`/`campusLocations` re-export in `seed.ts`, which this ticket had left as ticket 04 follow-up, and two unused public type re-exports in the Events and Groups server operations. A repo-wide search found no consumers, and the cleanup decision excludes pass-through code, so they stay removed.
