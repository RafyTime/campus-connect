<script lang="ts">
	import type { Snippet } from 'svelte';
	import InstallApp from './install-app.svelte';
	import ConnectionNotice from './connection-notice.svelte';
	import UpdateApp from './update-app.svelte';
	import AppearanceSelect from './appearance-select.svelte';
	import { resolve } from '$app/paths';
	import { navigating, page } from '$app/state';
	import {
		Add01Icon,
		Calendar03Icon,
		CompassIcon,
		UserGroupIcon
	} from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import {
		accountDestinations,
		isCurrentDestination,
		primaryDestinations,
		signedInAccountDestinations,
		signedInPrimaryDestinations
	} from '#lib/shell/navigation.js';
	import type { SessionUser } from '#lib/modules/accounts/session-user.js';

	let { children, user }: { children: Snippet; user: SessionUser | null } = $props();

	const pathname = $derived(page.url.pathname);
	const currentPrimaryDestinations = $derived(
		user ? signedInPrimaryDestinations : primaryDestinations
	);
	const isNavigating = $derived(Boolean(navigating.to));
	// Keep same-page filter controls mounted while loading to preserve keyboard focus.
	const isChangingPage = $derived(navigating.from?.url.pathname !== navigating.to?.url.pathname);
	const currentAccountDestinations = $derived(
		user ? signedInAccountDestinations : accountDestinations
	);

	const primaryIcons = {
		'/': CompassIcon,
		'/groups': UserGroupIcon,
		'/create': Add01Icon,
		'/my-activity': Calendar03Icon,
		'/my-events': Calendar03Icon
	} as const;
</script>

<a
	href="#main-content"
	class="sr-only z-20 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus-visible:ring-3 focus-visible:ring-ring/30"
>
	Skip to main content
</a>

<div class="flex min-h-dvh flex-col">
	<header class="app-header sticky top-0 z-10 border-b bg-background">
		<div
			class="safe-inline mx-auto flex min-h-14 w-full max-w-5xl flex-wrap items-center gap-2 px-3 py-2 [--safe-inline-space:0.75rem] md:gap-3 md:px-4 md:[--safe-inline-space:1rem]"
		>
			<a
				href={resolve('/')}
				class="inline-flex min-h-11 min-w-0 items-center truncate rounded-md font-heading text-base font-medium tracking-tight focus-visible:ring-3 focus-visible:ring-ring/30"
			>
				Campus Connect
			</a>

			<nav
				aria-label="Primary"
				class={['hidden min-w-0 flex-1 items-center gap-1', user ? 'lg:flex' : 'md:flex']}
			>
				{#each currentPrimaryDestinations as destination (destination.href)}
					{@const current = isCurrentDestination(pathname, destination.href)}
					<Button
						href={resolve(destination.href)}
						variant={current ? 'secondary' : 'ghost'}
						class="min-h-11 min-w-11"
						aria-current={current ? 'page' : undefined}
					>
						{destination.label}
					</Button>
				{/each}
			</nav>

			<div class="ml-auto flex items-center gap-1 md:gap-2">
				<AppearanceSelect />
				<nav aria-label="Account" class="flex items-center gap-1 md:gap-2">
					{#each currentAccountDestinations as destination (destination.href)}
						{@const current = isCurrentDestination(pathname, destination.href)}
						<Button
							href={resolve(destination.href)}
							variant={destination.href === '/register' || destination.href === '/account'
								? 'default'
								: 'outline'}
							class="min-h-11 min-w-11 px-3"
							aria-current={current ? 'page' : undefined}
						>
							{destination.label}
						</Button>
					{/each}
				</nav>
			</div>
		</div>
	</header>

	<UpdateApp />
	<InstallApp banner />
	<ConnectionNotice />

	<main
		id="main-content"
		tabindex="-1"
		aria-busy={isNavigating}
		class={[
			'safe-inline mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] focus-visible:ring-3 focus-visible:ring-ring/30',
			user ? 'lg:py-8 lg:pb-8' : 'md:py-8 md:pb-8'
		]}
	>
		{#if isNavigating}
			<div
				class="mb-4 flex items-center gap-2 text-sm text-muted-foreground"
				role="status"
				aria-label="Loading page"
			>
				<Spinner role="presentation" aria-hidden="true" />
				Loading page
			</div>
		{/if}
		{#if isNavigating && isChangingPage}
			<div class="flex flex-col gap-4">
				<Skeleton class="h-8 w-48" />
				<Skeleton class="h-24 w-full" />
				<Skeleton class="h-24 w-full" />
			</div>
		{:else}
			{@render children()}
		{/if}
	</main>

	<nav
		aria-label="Primary"
		data-mobile-navigation
		class={[
			'fixed inset-x-0 bottom-0 z-10 border-t bg-background pb-[env(safe-area-inset-bottom)]',
			user ? 'lg:hidden' : 'md:hidden'
		]}
	>
		<div class="safe-inline flex items-stretch gap-1 px-2 py-1">
			{#each currentPrimaryDestinations as destination (destination.href)}
				{@const current = isCurrentDestination(pathname, destination.href)}
				<Button
					href={resolve(destination.href)}
					variant={current ? 'secondary' : 'ghost'}
					class="min-h-11 min-w-0 flex-1 flex-col gap-0.5 px-1 py-2 text-xs"
					aria-current={current ? 'page' : undefined}
				>
					<HugeiconsIcon icon={primaryIcons[destination.href]} />
					{destination.label}
				</Button>
			{/each}
		</div>
	</nav>
</div>
