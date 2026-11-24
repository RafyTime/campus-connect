import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from '@playwright/test';

// Node mode uses the existing artifact so verification can preserve the build-time database boundary.
const builtNode = process.env.PLAYWRIGHT_SERVER === 'node';
const port = process.env.PLAYWRIGHT_PORT ?? (builtNode ? '4183' : '4173');
const publicOrigin = `http://127.0.0.1:${port}`;
const serverCommand = builtNode
	? 'node build/index.js'
	: 'vp build && vp preview --host 127.0.0.1 --port ' + port;

const testDatabaseDirectory = mkdtempSync(join(tmpdir(), 'campus-connect-e2e-'));
const testDatabaseUrl = pathToFileURL(join(testDatabaseDirectory, 'test.db')).href;

process.once('exit', () => {
	rmSync(testDatabaseDirectory, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
});

export default defineConfig({
	// Keep multi-route accessibility audits within their budgets on shared CI runners.
	workers: process.env.CI ? 2 : undefined,
	// Request-mocking journeys must not race a worker taking ownership of network traffic.
	// The dedicated offline and upgrade journeys explicitly enable real service workers.
	use: { baseURL: publicOrigin, serviceWorkers: 'block' },
	webServer: [
		{ command: 'bun scripts/testing/geocoding-provider.ts', port: 4197 },
		{
			command: `vp run db:migrate && bun src/lib/server/seed/cli.ts && bun src/lib/server/testing/adversarial-fixtures/cli.ts && bun src/lib/server/testing/seed-accounts/cli.ts && ${serverCommand}`,
			url: publicOrigin,
			timeout: 300_000,
			env: {
				...(process.env as Record<string, string>),
				DATABASE_URL: testDatabaseUrl,
				HOST: '127.0.0.1',
				PORT: port,
				ORIGIN: publicOrigin,
				BETTER_AUTH_SECRET: 'test-only-secret-that-is-at-least-32-chars',
				AUTH_RATE_LIMIT: 'off',
				NOMINATIM_BASE_URL: 'http://127.0.0.1:4197/search'
			}
		}
	],
	// Journeys sit directly in e2e/; the two-build update suite in e2e/updates has its own config.
	testDir: './e2e',
	testMatch: '*.e2e.ts'
});
