# Campus Connect

Campus Connect is an unofficial app for students and teachers who want to see what's happening at IU Campus Bad Honnef. Browse upcoming events and discover campus groups without signing in. I built it for IU's **Project: Java & Web Development** course.

**[Try Campus Connect](https://campus-connect.rafy.dev/)**

## Phase 2

With an account, you can follow groups, mark interest in events, register for events with limited capacity, and manage your responses in **My activity**. You can also publish personal events or publish on behalf of a group you manage.

See the [Phase 2 core release checks](docs/evidence/phase-2/checks/16-core-release.md) for the tested journeys and deployed revision, and the [Phase 1 conception](docs/phase-1/conception-phase.md) for the original scope.

## Project links

- [Phase 2 acceptance evidence](docs/.work/01-phase-2-campus-connect/acceptance-evidence.md)
- [Architecture guide](docs/architecture.md), including the [directory map](docs/architecture.md#directory-map)
- [Application routes](src/routes)
- [Domain glossary](GLOSSARY.md)
- [Architecture decisions](docs/adr/)
- [Deployment guide](docs/deployment.md)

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

| Task                      | Command           |
| ------------------------- | ----------------- |
| Start the dev server      | `vp dev`          |
| Check Svelte and types    | `vp run check`    |
| Check formatting and lint | `vp run lint`     |
| Run end-to-end tests      | `vp run test:e2e` |
| Build the Node app        | `vp build`        |

To run the build, follow the [local preview instructions](docs/deployment.md#preview-a-production-build-locally).

## Quality checks

```sh
vp run test:install # one-time Chromium install
vp run quality
```

`vp run quality` runs the same checks as CI. Browser tests use disposable databases. The update suite rebuilds `build`, so run the quality gate or `vp run test:updates` separately from any local build or preview in the same checkout.

## Database

```sh
vp run db:generate # generate a migration after a schema change
vp run db:migrate  # apply pending migrations
vp run db:seed     # add missing demo records without changing existing ones
vp run db:studio   # inspect the local database
```

Reseeding preserves existing demo dates and activity. For production migrations and seeding, follow the [deployment guide](docs/deployment.md#production-migration-procedure).

## Address search

Signed-in creators can explicitly search for an address when publishing an event. A plain-text location works without search. Keep private addresses out of searches.

For provider settings and regional bounds, see [`.env.example`](.env.example). The [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) requires a maximum of one request per second. Keep the single-instance deployment and retain cache entries referenced by events. Address results are © OpenStreetMap contributors under the [ODbL](https://www.openstreetmap.org/copyright).
