# Campus Connect

Campus Connect is an unofficial app for students and teachers who want to see what's happening at IU Campus Bad Honnef. Browse upcoming events and discover campus groups without signing in. I built it for IU's **Project: Java & Web Development** course.

**[Try Campus Connect](https://campus-connect.rafy.dev/)**

## Phase 2

With an account, you can follow groups, mark interest in events, register for events with limited capacity, and manage your responses in **My activity**. You can also publish personal events or publish on behalf of a group you manage.

See the [Phase 2 core release checks](docs/evidence/phase-2/checks/16-core-release.md) for the tested journeys and deployed revision, and the [Phase 1 conception](docs/phase-1/conception-phase.md) for the original scope.

## Stack

SvelteKit with the Node adapter, Svelte 5, TypeScript, Tailwind CSS, shadcn-svelte, Better Auth, Drizzle ORM, SQLite/libSQL, Bun, Vite+ (Oxlint, Oxfmt, and Vitest), Playwright, GitHub Actions, and Railway.

## Local setup

Install the [global Vite+ CLI](https://viteplus.dev/guide/global-cli) with environment management enabled. Open a new terminal in the repository root. Run `vp env current` to confirm Vite+ selects Node.js 24.22.0 from `.node-version` and Bun 1.4.3 from `package.json`.

Install dependencies. If you don't already have a local `.env`, copy the environment template.

```sh
vp install --frozen-lockfile
cp .env.example .env # macOS and Linux
```

In PowerShell, use `Copy-Item .env.example .env` for the copy step. Replace the example `BETTER_AUTH_SECRET` before using authentication and keep `.env` out of version control.

Set up the local database and start the development server:

```sh
vp run db:migrate
vp run db:seed
vp dev
```

On a fresh local database, open [http://localhost:5173](http://localhost:5173) and confirm Discover shows seeded events without signing in.

## Development commands

Use the global `vp` command for the workflow below. It selects the declared environment and delegates project tooling to the pinned local Vite+ 1.0.0 package.

| Operation                                          | Command                                    |
| -------------------------------------------------- | ------------------------------------------ |
| Install the committed dependencies                 | `vp install --frozen-lockfile`             |
| Add or remove a dependency                         | `vp add <package>` / `vp remove <package>` |
| Update dependencies and the lockfile intentionally | `vp update`                                |
| Start development                                  | `vp dev`                                   |
| Build the Node application                         | `vp build`                                 |
| Preview the build locally                          | `vp preview`                               |
| Format files                                       | `vp fmt .`                                 |
| Run Oxlint                                         | `vp lint .`                                |
| Run unit and browser-component tests               | `vp test --run`                            |
| Run the complete acceptance gate                   | `vp run quality`                           |

Commit dependency and lockfile changes together. See [Preview a production build locally](docs/deployment.md#preview-a-production-build-locally) for build and runtime environment settings.

Run custom package tasks with `vp run <name>`, such as `vp run test:install`. `vp run check` runs Svelte/type checking. `vp run lint` checks formatting, Oxlint, and Svelte-aware ESLint template rules. `vp run test` includes unit, browser-component, and end-to-end tests; `vp run test:e2e` runs the end-to-end suite alone. Built-ins such as `vp check`, `vp lint`, and `vp test` do not invoke these custom tasks. Use `vp run quality` for acceptance.

`vp run test:updates` builds two isolated candidates and verifies offline-safe, user-controlled updates across browser tabs. It is included in `vp run test` and uses a temporary database and local ports 4193–4195. It rebuilds the local `build` output, so run it separately from any other local build or preview session. Physical Android/iPhone installed upgrades remain a separate manual check.

Ordinary browser journeys block service workers so request mocks cannot be bypassed during worker activation. The real offline-fallback journey and the separate two-build upgrade suite explicitly enable service workers.

## Quality checks

```sh
vp run test:install # one-time Chromium download
vp run quality
```

The quality command checks formatting, linting, Svelte and TypeScript, runs the automated tests, and creates a production build. Browser tests create a disposable database. Run the gate in an isolated checkout when its build or preview would conflict with another local session. GitHub Actions uses the exact official `setup-vp@v1.21.2` integration, reads the same Node and Bun pins, installs from the frozen lockfile, installs Chromium with system dependencies, and runs `vp run quality` for every push, pull requests targeting `main`, and manual dispatch. CI does not cache project task results.

Vite+ tooling settings live in `vite.config.ts`. Svelte type checking still uses `svelte-check`, and ESLint checks Svelte files because Oxlint does not enforce their template rules. The `vite` alias and Vitest override keep framework and test-helper dependencies on the same toolchain. Library imports use the `#lib` Node subpath mappings in `package.json` with explicit file extensions. `components.json` uses the same aliases for component generation. The TypeScript config extends `$app/tsconfig` and explicitly includes application, Vite, Drizzle, and Playwright sources.

## Database

```sh
vp run db:generate # generate migration after schema change
vp run db:migrate  # apply committed migrations to database
vp run db:seed     # routine setup: create missing demonstration records, keep existing ones
vp run db:studio   # visually inspect local database
```

The committed migrations create Better Auth's `user`, `session`, `account`, and `verification` tables plus the public personal Event records (`post`, `event`, `tag`, `event_tag`, and `location`). The seed is routine setup. It creates demonstration records that are missing by stable identifier and leaves existing ones untouched: manual edits, Event dates, Group subscriptions and Participation survive a re-run. A seeded Event's demonstration Participation and a seeded Group's memberships are created only together with that Event or Group. Routine seeding never refreshes dates or resets demonstration state; that needs a separate, deliberate operation.

Failure and security examples (a deliberately missing image and literal HTML/script text) are not part of the demonstration. The browser tests add them to their disposable database with `src/lib/server/testing/adversarial-fixtures/cli.ts`, which deliberately overwrites its records. Never run it, or other `testing/` commands, against a real database.

If `vp run db:migrate` reports that a table already exists, this SQLite file was created before tracked migrations (for example by an earlier `db:push`). Delete or rename `local.db` and run `vp run db:migrate` again. Local SQLite is disposable; tests do not use this file.

For production SQLite, first deploy the committed migration, then run `bun run db:migrate` once from the Railway service console. Run `bun run db:seed` from the same runtime when demonstration content is required. The `/data` volume is available only at runtime, so do not migrate in Railway's build or pre-deploy phase. See [deployment.md](docs/deployment.md) for the full process.

### Explicit address search

Signed-in Creators can submit Search in Event authoring, then choose an address
under Location. Typing and page loads never contact Nominatim. Plain-text
Locations remain available when search is empty, busy, invalid or unavailable.

Read the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/).
This application uses explicit searches only, an identifying User-Agent, persistent
caching and a global maximum of one provider request per second. Keep the existing
single-instance SQLite deployment. Do not send private or confidential addresses.
Address results are © OpenStreetMap contributors, licensed under
[ODbL](https://www.openstreetmap.org/copyright).

Optional runtime environment variables:

- `NOMINATIM_BASE_URL`: complete search endpoint, defaults to
  `https://nominatim.openstreetmap.org/search`. Replace the provider here without rebuilding.
- `GEOCODING_BOUNDS`: west,south,east,north, defaults to `6.7,50.5,7.5,51.1`,
  a bounding rectangle around greater Bonn-Cologne. Germany is also checked on each result.
- `GEOCODING_SCOPE_VERSION`: defaults to `bonn-cologne-v1`. Increment when changing
  regional policy. Both version and actual bounds form part of the persistent cache key.

Queries use Unicode normalization, collapsed whitespace and lowercase. Successful
responses, including empty results, are cached indefinitely. Failed requests are
not cached. Search returns at most five permitted fields per result and times out
after five seconds. There are no automatic retries. Busy searches ask the Creator
to try again or use plain text. The database atomically reserves provider slots and releases the queue before
network I/O, so provider timeouts do not block manual publication. Apply the
generated migration using the normal runtime migration procedure before release.
Do not delete the address cache while Events still reference selected results.

Browser acceptance tests use a local replacement provider on port 4197 and never
the public service. Set `PLAYWRIGHT_PORT` to isolate the test application if the
default preview port is occupied.
