<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
	import { HugeiconsIcon } from '@hugeicons/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import HostAvatar from '#lib/shared/host-avatar.svelte';
	import EventMap from '#lib/modules/locations/event-map.svelte';
	import { capacityStateIcon, eventStatusIcon } from '#lib/modules/events/event-icons.js';
	import { eventStatusLabel, responseModeLabel } from '#lib/modules/events/event-labels.js';
	import RegistrationControls from '#lib/modules/participation/registration-controls.svelte';
	import InterestControls from '#lib/modules/participation/interest-controls.svelte';
	import { loadPublicEvent } from '#lib/modules/events/events.remote.js';

	const event = $derived(await loadPublicEvent(page.params.eventId ?? ''));
</script>

<svelte:head>
	<title>{event.title} · Campus Connect</title>
</svelte:head>

<article class="mx-auto flex w-full max-w-2xl flex-col gap-6">
	<p>
		<Button href={resolve('/')} variant="ghost" class="min-h-11 px-3">
			<HugeiconsIcon icon={ArrowLeft01Icon} data-icon="inline-start" size={16} />
			Back to Discover
		</Button>
	</p>

	<header class="flex flex-col gap-3">
		<div class="flex flex-wrap gap-1.5">
			<Badge variant="secondary">
				<HugeiconsIcon icon={eventStatusIcon(event.status)} data-icon="inline-start" size={12} />
				{eventStatusLabel(event.status)}
			</Badge>
			<Badge variant="outline">
				<HugeiconsIcon
					icon={capacityStateIcon(event.responseMode, event.capacityState)}
					data-icon="inline-start"
					size={12}
				/>
				{event.capacityState}
			</Badge>
		</div>
		<h1 class="font-heading text-2xl font-medium tracking-tight">{event.title}</h1>
		<p class="text-muted-foreground">
			<time datetime={event.startsAt.toISOString()}>{event.exactTimeLabel}</time>
		</p>
	</header>

	{#if event.status !== 'scheduled'}
		<Alert.Root>
			<Alert.Title>{event.status === 'cancelled' ? 'Event cancelled' : 'Event ended'}</Alert.Title>
			<Alert.Description
				>{event.status === 'cancelled'
					? 'This Event will not take place. Cancellation is final. Your Participation remains in My activity.'
					: 'This Event is read-only. Its details and Participation are retained in history.'}</Alert.Description
			>
		</Alert.Root>
	{/if}

	{#if event.responseMode === 'interest'}
		<InterestControls eventId={event.id} user={page.data.user} />
	{:else if event.responseMode === 'registration'}
		<RegistrationControls eventId={event.id} user={page.data.user} />
	{/if}

	<section class="flex flex-col gap-4" aria-labelledby="event-host-heading">
		<h2 id="event-host-heading" class="font-heading text-lg font-medium tracking-tight">Host</h2>
		<div class="flex items-center gap-3">
			<HostAvatar
				displayName={event.host.displayName}
				imageUrl={event.host.imageUrl}
				imageAttribution={event.host.imageAttribution}
				initials={event.host.initials}
				size="lg"
			/>
			<div class="min-w-0">
				{#if event.host.type === 'group'}
					<p>
						<Button
							href={resolve('/groups/[groupId]', { groupId: event.host.id })}
							variant="link"
							class="min-h-11 px-0"
						>
							{event.host.displayName}
						</Button>
					</p>
					<p class="text-sm text-muted-foreground">Group</p>
				{:else}
					<p class="font-medium">{event.host.displayName}</p>
				{/if}
			</div>
		</div>
		{#if event.host.imageAttribution}
			<p class="text-xs text-muted-foreground">{event.host.imageAttribution}</p>
		{/if}
	</section>

	<section class="flex flex-col gap-2" aria-labelledby="event-location-heading">
		<h2 id="event-location-heading" class="font-heading text-lg font-medium tracking-tight">
			Location
		</h2>
		<p>{event.locationLabel}</p>
		{#if event.location.latitude !== null && event.location.longitude !== null}
			{#key event.id}
				<EventMap
					label={event.location.label}
					latitude={event.location.latitude}
					longitude={event.location.longitude}
				/>
			{/key}
		{/if}
	</section>

	<section class="flex flex-col gap-2" aria-labelledby="event-details-heading">
		<h2 id="event-details-heading" class="font-heading text-lg font-medium tracking-tight">
			Details
		</h2>
		<p class="text-sm">
			<span class="text-muted-foreground">Response mode</span>
			{responseModeLabel(event.responseMode)}
		</p>
		<div class="flex flex-wrap gap-1.5">
			{#each event.tags as tag (tag.id)}
				<Badge variant="outline">{tag.name}</Badge>
			{/each}
		</div>
	</section>

	<section class="flex flex-col gap-2" aria-labelledby="event-description-heading">
		<h2 id="event-description-heading" class="font-heading text-lg font-medium tracking-tight">
			Description
		</h2>
		<p class="break-words whitespace-pre-wrap">{event.description}</p>
	</section>
</article>
