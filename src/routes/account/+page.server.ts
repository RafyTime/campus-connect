import { redirect } from '@sveltejs/kit';
import { authenticationHref } from '#lib/modules/accounts/auth-paths.js';
import { toSessionUser } from '#lib/modules/accounts/session-user.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) {
		redirect(303, authenticationHref('/sign-in', '/account'));
	}

	return {
		displayName: toSessionUser(locals.user).displayName
	};
};
