import type { PublicEventSummary } from '#lib/modules/events/public-event.js';

export type PublicGroupOwner = {
	id: string;
	displayName: string;
};

export type PublicGroupSummary = {
	id: string;
	name: string;
	description: string;
	imageUrl: string | null;
	imageAttribution: string | null;
	initials: string;
	owner: PublicGroupOwner;
	subscriberCount: number;
	systemManaged: boolean;
};

export type PublicGroupDetail = PublicGroupSummary & {
	upcomingEvents: PublicEventSummary[];
	viewerRole: 'owner' | 'representative' | 'subscriber' | null;
};

export type GroupFollowResult =
	| { ok: true; following: boolean; subscriberCount: number }
	| {
			ok: false;
			reason: 'unauthenticated' | 'not-found' | 'role-restricted' | 'unavailable';
	  };
