# 13: Refresh the codebase navigation guide

**What to build:** Give a teacher an accurate entry point and short architecture guide reflecting the implemented layout and capabilities.

**Blocked by:** [12: Remove confirmed starter code and obsolete Group tests](12-remove-confirmed-stale-code.md)

**Status:** completed

**Category:** enhancement

**Spec:** [Accepted cleanup scope](../cleanup-decision.md)

## Acceptance criteria

- [x] README describes source-verified capabilities, removes stale Participation status and links the directory map, architecture guide, glossary and ADRs.
- [x] The short guide traces Event publication, registration and Location search through routes, remote functions, operations, persistence and tests.
- [x] The guide explains module-local server code, central policy/infrastructure exceptions, direct imports, colocated operation tests, E2E discovery and disposable data.
- [x] docs/agents/domain.md reflects the final layout without changing domain meanings; historical evidence remains attributable to its original revision.
- [x] Current file links resolve; prose formatting and diff checks pass. No new product tests are written for documentation.
- [x] No local-source assertion is presented as verification of the live deployment.

## Implementation tasks

- [x] Reconcile documentation with the final implemented tree, not just the proposed map.
- [x] Keep detailed migration bookkeeping in the work tracker and stable concepts in the permanent guide.
- [x] Apply writing-for-agents guidance when updating docs/agents/domain.md, and check all affected links.

## Comments

Final documentation follows source restructuring and deletion so it does not describe a future layout as implemented. Each earlier ticket still updates references it directly breaks.

2026-11-24: Completed on top of 8ac1bac. Added `docs/architecture.md` with a directory map of the current tree, the Event publication, registration and Location search reading paths (route, remote function, server operation, tables, tests), and the conventions for module-local `server/` code, the central `src/lib/server/` exceptions (ADR 0001 and 0002), direct `#lib/*` imports, colocated operation specs, Playwright `e2e/*.e2e.ts` discovery and disposable data. Every path and function named in it was checked against the source. README now lists source-verified capabilities, drops the stale "Participation remains a later ticket" line, lists the current migration tables, says its statements describe local source rather than the live service, and links the guide, directory map, glossary, ADRs and deployment notes. `docs/agents/domain.md` names the module layout and points to the guide; domain meanings are unchanged. Historical evidence and earlier ticket comments are untouched. Validation: `vp fmt --check .` passed, every relative link and anchor in the changed files resolves (scripted check), and `git diff --check` is clean. No product tests were added.

2026-11-24: Review fixes. The guide now says Discover reads through the `listPublicEvents` query in `events.remote.ts`, which calls `searchPublicEvents`. It describes the real import convention, including relative imports within `server/` directories and in `src/lib/server/`, and notes the cross-module server imports (groups and participation read Events through `events/server/events.ts`, Event authoring reads geocoding selections through `locations/server/geocoding.ts`). The accounts server files now import their siblings relatively. Unused type re-exports in `events/server/events.ts` and `groups/server/groups.ts` and the catalog re-export in `seed.ts` were removed after a repo-wide search found no consumers. Ticket 11 now points to ticket 13 for documentation. Link targets in the ticket 08, 09 and 10 local evidence files now point to the current test and ticket paths; their claims are unchanged. A scripted check finds no broken relative links in `docs/` or README.

2026-12-03: Second review fixes. The guide's directory map lists the committed SQL migrations in root `drizzle/`. The remote-function overview now describes `getDb()` and `systemClock` as the common pattern, with Better Auth calls in account remotes. Event publication says a `location` row is written only for a selected address or plain-text Location. Registration documents when each query refreshes. Browser journeys describe both the default build-and-preview server and `PLAYWRIGHT_SERVER=node`. README describes Discover's filters instead of a search it does not have and names the pinned Vite+ 1.4.0. In code, Group remote aliases no longer refer to the removed `application/` layer, and the Event form's timezone messages read `campusTimeZone` instead of repeating its value.
