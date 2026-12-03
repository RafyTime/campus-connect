<script lang="ts">
	import { page } from '$app/state';
	import EventCancellation from '#lib/modules/events/event-cancellation.svelte';
	import EventDetailsForm from '#lib/modules/events/event-details-form.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import {
		loadEventAuthoringOptions,
		loadEventForManagement
	} from '#lib/modules/events/events.remote.js';
	const event = $derived(await loadEventForManagement(page.params.eventId ?? ''));
	const options = await loadEventAuthoringOptions();
</script>

<svelte:head><title>Edit {event.title} · Campus Connect</title></svelte:head>

<div class="mx-auto flex w-full max-w-2xl flex-col gap-6 lg:max-w-5xl">
	<header class="flex max-w-2xl flex-col gap-2">
		<h1 class="font-heading text-2xl font-medium tracking-tight">Edit Event</h1>
		<p class="text-muted-foreground">Update your public Event. The host stays the same.</p>
	</header>
	{#if event.status === 'scheduled'}
		{#key event.id}<EventDetailsForm mode="edit" {options} initial={event} />{/key}
		<div class="max-w-2xl"><EventCancellation eventId={event.id} /></div>
	{:else}
		<Alert.Root
			><Alert.Title>Event is read-only</Alert.Title><Alert.Description
				>{event.status === 'cancelled'
					? 'This Event is cancelled. Cancellation is final; its details and Participation are retained.'
					: 'This Event has ended. Its details and Participation are retained as read-only history.'}</Alert.Description
			></Alert.Root
		>
		<Button href={`/events/${event.id}`} variant="outline" class="min-h-11">View Event</Button>
	{/if}
</div>
