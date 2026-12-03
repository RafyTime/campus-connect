# Architecture guide

This guide is a reading map of the source as it is in the repository. It does not describe the deployed service. Terms such as Event, Participation and Location follow [GLOSSARY.md](../GLOSSARY.md). Decisions that constrain this layout are in [docs/adr/](adr/).

## Directory map

```text
src/
├── routes/                  SvelteKit pages, layouts and page loads
│   └── preview/             fixed UI states that browser tests open
├── hooks.server.ts          Better Auth session handling and payload-free error logging
├── service-worker/          offline fallback and app updates
└── lib/
    ├── modules/
    │   ├── events/          Event cards, forms, discovery and authoring
    │   ├── participation/   interest and registration controls
    │   ├── groups/          Group pages, forms and subscriptions
    │   ├── accounts/        sign-in, registration and account pages
    │   └── locations/       address search and Event maps
    │       └── server/      (each module) server operations and their tests
    ├── server/              shared server policy and infrastructure
    │   ├── db/              Drizzle schema, client and migration runner
    │   ├── seed/            demonstration seed and its CLI
    │   └── testing/         disposable databases, test clock and test-only fixture writers
    ├── shell/               app shell, navigation, connectivity and install/update UI
    ├── shared/              campus time, display initials and host avatar
    ├── components/ui/       generated shadcn-svelte primitives
    └── utils.ts             generated class-name helper
drizzle/                     committed SQL migrations
e2e/                         Playwright browser journeys (*.e2e.ts)
├── support/                 shared journey helpers
└── updates/                 two-build update suite with its own config
scripts/testing/             local replacement geocoding provider
```

## Reading paths

Each path starts at a route and ends at its tests. A route imports a module's components and remote functions. A remote function (`*.remote.ts`) usually reads the request's User when the action needs one, then calls a server operation with `getDb()` and, where time matters, `systemClock`. Account remote functions call Better Auth through `getAuth()` instead. The operation returns an explicit result object, and the remote function turns failures into HTTP errors or form messages.

### Event publication

1. `src/routes/create/+page.server.ts` redirects a Visitor to sign-in. `+page.svelte` renders `modules/events/event-details-form.svelte` with options from `loadEventAuthoringOptions`.
2. The form submits `createEventForm` in `modules/events/events.remote.ts`. Editing uses `editEventForm`, and cancellation uses the `cancelManagedEvent` command.
3. `createEvent` in `modules/events/server/event-authoring.ts` checks that the actor may host for the chosen Group. It parses the fields with `parseEventDetails` from `modules/events/event-authoring.ts`, which the form also uses. It then writes the `post`, `event` and `event_tag` rows in one transaction. It adds a `location` row only for a selected address or a plain-text Location; a campus place reuses its existing row.
4. The remote function refreshes the Discover and My events queries and redirects to `/events/<id>`. Discover reads through the `listPublicEvents` query in `modules/events/events.remote.ts`, which calls `searchPublicEvents` in `modules/events/server/events.ts`.
5. Tests: `modules/events/server/event-authoring.spec.ts`, `group-event-authoring.spec.ts` and `event-lifecycle.spec.ts`, and `e2e/event-authoring.e2e.ts`, `e2e/group-event-authoring.e2e.ts` and `e2e/event-lifecycle.e2e.ts`.

### Registration

1. `src/routes/events/[eventId]/+page.svelte` loads the Event with `loadPublicEvent` and renders `modules/participation/registration-controls.svelte`.
2. The controls call `loadRegistrationState` and the `changeRegistration` command in `modules/participation/participation.remote.ts`.
3. `setRegistration` in `modules/participation/server/participation.ts` checks the Event, the author and the response mode, then checks capacity and inserts the `participation` row inside one SQLite write transaction. A repeated request from a registered User succeeds even when the Event is full.
4. When registration succeeds, or fails because the Event is full or no longer accepts registrations, the command refreshes the registration state, the Event and Discover. It refreshes My activity (`src/routes/my-activity/`) only on success.
5. Tests: `modules/participation/server/registration.spec.ts` covers retries, concurrent attempts for the final place and persistence failure. `e2e/registration.e2e.ts` covers the browser journey. Interest follows the same shape through `interest-controls.svelte`, `changeInterest`, `setInterest`, `participation.spec.ts` and `e2e/participation.e2e.ts`.

### Location search

1. In the Event form, the Search button calls the `searchEventLocations` command in `modules/locations/geocoding.remote.ts`. Typing alone sends nothing.
2. `searchLocations` in `modules/locations/server/geocoding.ts` normalizes the query and returns a cached result if one exists. Otherwise it reserves the global one-request-per-second slot in a transaction, then calls the provider after the transaction ends. `server/geocoding-provider.ts` holds the Nominatim client and reads the scope from runtime environment variables.
3. The `geocoding_cache` and `geocoding_throttle` tables hold the cache and the slot. When an Event is saved with a selected result, `findGeocodingSelection` reads that result back from the cache.
4. `modules/locations/event-map.svelte` and `event-map.ts` draw a mapped Location on the Event page and in the form preview.
5. Tests: `modules/locations/server/geocoding.spec.ts` uses a fake provider. The address-search journey in `e2e/event-authoring.e2e.ts` uses the local provider in `scripts/testing/geocoding-provider.ts`, and `e2e/event-maps.e2e.ts` covers maps.

## Conventions

**Module-local server code.** Each module keeps its server operations in `modules/<name>/server/`. SvelteKit refuses to bundle these files into browser code. Client components and types for the same module sit one level up. Remote functions sit beside the components because both sides import them. A few server operations call another module's server code directly: `groups/server/groups.ts` and `participation/server/participation.ts` read Events through `events/server/events.ts`, and `events/server/event-authoring.ts` reads a selected address through `locations/server/geocoding.ts`.

**Central exceptions.** Policy and infrastructure that several modules share stay in `src/lib/server/`: the database client and schema, the injected `Clock`, the campus Tag and Location catalog, the Group-name key from [ADR 0002](adr/0002-unicode-group-name-uniqueness.md), remote-image policy, seed and fixture writers, and test helpers. The database and Better Auth instances are created on first use, as [ADR 0001](adr/0001-lazy-runtime-initialization.md) requires. Use `getDb()` and `getAuth()` rather than module-level instances.

**Direct imports.** Code imports the file that defines a function, usually through the `#lib/*` mapping in `package.json` with an explicit `.js` extension. Files in the same `server/` directory import each other relatively without an extension. So do `fixtures.ts`, `db/`, `seed/` and the fixture CLIs in `src/lib/server/`. Other same-directory imports may be relative or use `#lib/*`. Modules have no catch-all barrel files. The exceptions are the generated `components/ui/*/index.ts` files and `server/db/schema.ts`, which combines the two Drizzle schema files.

**Operation tests.** A server operation's tests sit beside it as `*.spec.ts` and call the operation with a disposable database, usually the in-memory one from `server/testing/database.ts`, and a test clock from `server/testing/clock.ts`. Vitest runs every `src/**/*.{test,spec}.{js,ts}` file in one Node project.

**Browser journeys.** Playwright discovers `e2e/*.e2e.ts` only. Before the journeys run, `playwright.config.ts` creates a temporary SQLite database, migrates and seeds it, adds test-only fixtures and accounts, and starts the app. By default it builds and previews the app; with `PLAYWRIGHT_SERVER=node` it runs the existing `build/index.js` instead. It deletes the database when the run ends. `e2e/updates/` runs through `playwright.updates.config.ts`, and its setup creates a separate temporary database.

**Disposable data.** Tests never read `local.db` or a production database. The writers in `src/lib/server/testing/` overwrite their records and are meant only for those temporary databases.
