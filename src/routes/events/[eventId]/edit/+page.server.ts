import { redirect } from '@sveltejs/kit';
import { authenticationHref } from '#lib/modules/accounts/auth-paths.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, params }) => {
	if (!locals.user) redirect(303, authenticationHref('/sign-in', `/events/${params.eventId}/edit`));
};
