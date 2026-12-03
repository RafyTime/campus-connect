# 15: Restore Better Auth schema generation

**What to build:** Make the `auth:schema` script generate the Better Auth Drizzle schema again, without giving up the lazy database and authentication initialization that ADR 0001 requires.

**Blocked by:** None (can start immediately).

**Status:** ready

**Category:** bug

## Acceptance criteria

- [ ] `bun run auth:schema` reads the project's Better Auth configuration and writes the Drizzle schema without errors.
- [ ] Run against the current configuration, the generated schema matches the committed auth schema, or each difference is explained and accepted.
- [ ] The CLI and the runtime build Better Auth from one shared options definition, so plugins, user fields and other table-affecting settings cannot drift apart.
- [ ] Importing the server auth code still creates no database client or Better Auth instance. A production build still succeeds without a database volume, as ADR 0001 requires.
- [ ] The CLI path does not depend on SvelteKit's private environment module. It fails with a clear message when a required value is missing, and never invents a production secret.
- [ ] README or the architecture guide says when to run `auth:schema` and how its output relates to the committed SQL migrations.
- [ ] Complete quality passes on disposable local data.

## Implementation tasks

- [ ] Reproduce the current failure and record the CLI's error.
- [ ] Separate the table-affecting Better Auth options from runtime-only wiring (cookies, request access, environment values), then point the CLI at a configuration built from those shared options.
- [ ] Compare the generated output with the committed schema and record the result.

## Comments

2026-12-03: Found during the Phase 2 cleanup (tickets 07, 11 and 12). The script has failed since 2026-08-09 ("🔧 Refactor auth and db handling…"), when the exported `auth` instance was replaced by lazy `getAuth()`. The Better Auth CLI requires a default export or an export named `auth`, and reports: "Couldn't read your auth config … Make sure to default export your auth instance or to export as a variable named auth." Ticket 11 only updated the script's path. The app, migrations and tests do not use the script, because the auth tables come from the committed schema and SQL migrations. The schema was last generated on 2026-07-28. Leo chose to defer the fix. Do it before or with the first Better Auth change that alters tables, such as a new plugin or additional user fields. It does not block the Phase 2 release.
