<script lang="ts">
	import { resolve } from '$app/paths';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import HostAvatar from '#lib/shared/host-avatar.svelte';
	import { responseModeLabel } from '#lib/modules/events/event-labels.js';
	import type { PublicEventSummary } from '#lib/modules/events/public-event.js';

	// A preview renders the same card without linking to an unsaved Event.
	let { event, preview = false }: { event: PublicEventSummary; preview?: boolean } = $props();
</script>

{#snippet card()}
	<Card.Root class="flex h-full flex-col">
		<Card.Header>
			<Card.Title>
				<h2 class="font-heading text-base font-medium">{event.title}</h2>
			</Card.Title>
			<Card.Description>
				<time datetime={event.startsAt.toISOString()}>{event.scheduleLabel}</time>
			</Card.Description>
		</Card.Header>
		<Card.Content class="flex flex-1 flex-col gap-3">
			<div class="flex items-center gap-2 text-sm">
				<HostAvatar
					displayName={event.host.displayName}
					imageUrl={event.host.imageUrl}
					imageAttribution={event.host.imageAttribution}
					initials={event.host.initials}
				/>
				<div class="w-0 flex-1">
					<p class="truncate font-medium">{event.host.displayName}</p>
					<p class="truncate text-muted-foreground">
						<span class="font-medium text-foreground">Location</span>
						{event.locationLabel}
					</p>
				</div>
			</div>
			<div class="mt-auto flex min-h-12 flex-wrap content-start gap-1.5">
				{#if event.host.type === 'group'}
					<Badge variant="outline">Group</Badge>
				{/if}
				<Badge variant="secondary">{responseModeLabel(event.responseMode)}</Badge>
				<Badge variant="outline">{event.capacityState}</Badge>
				{#each event.tags as tag (tag.id)}
					<Badge variant="outline">{tag.name}</Badge>
				{/each}
			</div>
		</Card.Content>
	</Card.Root>
{/snippet}

{#if preview}
	{@render card()}
{:else}
	<a
		href={resolve('/events/[eventId]', { eventId: event.id })}
		class="block h-full rounded-[min(var(--radius-4xl),24px)] focus-visible:ring-3 focus-visible:ring-ring/30"
	>
		{@render card()}
	</a>
{/if}
